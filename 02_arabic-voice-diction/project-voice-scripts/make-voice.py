"""Narration for an episode (default ep01; run with ep03 etc.) (ElevenLabs, spends the owner's credits only for lines that have no raw take yet).
  raw takes   public/voice/takes/<ep>/<id>.mp3   (kept; delete one file to re-record that line)
  clean lines public/voice/<ep>/<id>.wav          (trimmed, voice chain, about -16 LUFS, 48 kHz mono)
  durations   remotion/saudi/voice/<ep>.ts          (the episode stretches read / reveal time to fit each line)
Run:  python -I scripts/make-voice.py ep03       (add  check  to print what Scribe hears for every line)
To change the narrator: set VOICE, move public/voice/takes/ep01 away, run again, re-render.
"""
import importlib.util, json, os, re, subprocess, sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
HERE = os.path.dirname(os.path.abspath(__file__))
def _load(name):
    sp = importlib.util.spec_from_file_location(name, os.path.join(HERE, f"{name}.py")); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
eleven, fish = _load("eleven"), _load("fish")

VOICE, MODEL = "IKne3meq5aSn9XLyUdCD", "eleven_v3"   # Charlie — same voice as the channel intro / outro (ep01)
# per-episode engine: from ep03 Fish Audio s3-pro (ElevenLabs blocked by a payment issue 2026-11-21)
FISH_DEFAULT = "1c3294e9c96b47dc8621dc8b2283bc97"   # «صوت رجل عربي فصيح», user choice 2026-12-13 (clean −67 dB floor, 100% ASR)
FISH_VOICE = {k: FISH_DEFAULT for k in ("ep03", "ep04", "ep05", "shorts")}
FISH_TAGS = {"[excited]": "(excited)", "[cheerful]": "(happy)", "[laughs]": "(laughing)"}

CHAIN = "highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2"
TRIM = "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04"
PAUSES = "silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-42dB:stop_silence=0.24,atempo=1.05"   # cap inner pauses, a touch faster
TARGET = -16.0

# id -> spoken text (numbers as words, no emoji), one JSON file per episode in scripts/voice-lines/. Wording follows remotion/saudi/episodes/*.ts.
SPEED = 1.0
for idx, arg in enumerate(sys.argv[1:], 1):
    if arg == "--speed" and idx + 1 < len(sys.argv):
        SPEED = float(sys.argv[idx + 1])
    elif arg.startswith("--speed="):
        SPEED = float(arg.split("=", 1)[1])
EP = next((x for i, x in enumerate(sys.argv[1:], 1) if x != "check" and not x.startswith("--") and (i == 1 or sys.argv[i - 1] != "--speed")), "ep01")
LINES = json.load(open(f"scripts/voice-lines/{EP}.json", encoding="utf-8"))
# Pronunciation fixes (user 2026-11-25: «علم» was read عِلم instead of عَلَم): diacritics for ambiguous words, applied to every line.
LEXICON = json.load(open("scripts/voice-lexicon.json", encoding="utf-8")) if os.path.exists("scripts/voice-lexicon.json") else []
def fix(t):
    for a, b in LEXICON:
        t = t.replace(a, b)
    # Interrogative "من" (Who?) before a question mark gets misread as preposition "مِن" (from) unless vocalized.
    if "؟" in t:
        t = re.sub(r"(^|[:!…]\s+)من\s+ال", r"\1مَنِ ال", t)
        t = re.sub(r"(^|[:!…]\s+)من\s+(?!ال)", r"\1مَنْ ", t)
        # Prevent verb/noun homograph misreads in questions:
        t = re.sub(r"\bما جمع\b", "ما جَمْعُ", t)
        t = re.sub(r"\bفتح المسلمون\b", "فَتَحَ المسلمون", t)
        t = re.sub(r"\bفتح مصر\b", "فَتَحَ مصر", t)
        t = re.sub(r"\bفتح القدس\b", "فَتَحَ القدس", t)
    return t
LINES = {k: fix(v) for k, v in LINES.items()}
RAW, OUT, TS = f"public/voice/takes/{EP}", f"public/voice/{EP}", f"remotion/saudi/voice/{EP}.ts"

def run(args):
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode: sys.exit(r.stderr[-800:])
    return r

def lufs(p):
    e = run(["ffmpeg", "-i", p, "-af", "ebur128", "-f", "null", "-"]).stderr
    m = re.search(r"I:\s+(-?[\d.]+) LUFS", e[e.rfind("Summary:"):])
    return float(m.group(1)) if m else -70.0

def peak(p):
    m = re.search(r"max_volume:\s+(-?[\d.]+) dB", run(["ffmpeg", "-i", p, "-af", "volumedetect", "-f", "null", "-"]).stderr)
    return float(m.group(1))

def dur(p):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).stdout.strip())

os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True)
check = "check" in sys.argv[1:]
ENGINE = "eleven" if EP == "ep01" else "fish"   # every episode after test-01 uses Fish
before = fish.credit() if ENGINE == "fish" else eleven.quota()[0]
durs = {}
for k, text in LINES.items():
    raw, tmp, out = f"{RAW}/{k}.mp3", f"{OUT}/_{k}.wav", f"{OUT}/{k}.wav"
    sidecar = raw + ".txt"   # re-synthesise when the (fixed) text or speed changed
    stamp = text if SPEED == 1.0 else f"[speed={SPEED:.2f}] {text}"
    if os.path.exists(raw) and (not os.path.exists(sidecar) or open(sidecar, encoding="utf-8").read() != stamp):
        if os.path.exists(sidecar) or any(a in text for a, b in LEXICON) or any(b in text for a, b in LEXICON): os.remove(raw)
    if not os.path.exists(raw):
        if ENGINE == "fish":
            for t in FISH_TAGS: text = text.replace(t + " ", "").replace(t, "")   # Fish: plain text, no emotion tags
            fish.tts(raw, FISH_VOICE.get(EP, FISH_DEFAULT), text, speed=SPEED)
        else: eleven.tts(raw, VOICE, MODEL, text)
        open(sidecar, "w", encoding="utf-8").write(stamp)
    if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(raw):
        durs[k] = round(dur(out), 2)
        continue
    # Fish (user 2026-11-21): keep the natural delivery — only trim edge silence, no speed-up, no pause cutting, no compressor
    chain = f"{TRIM},areverse,{TRIM},areverse" if ENGINE == "fish" else f"{TRIM},areverse,{TRIM},areverse,{PAUSES},{CHAIN}"
    run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", chain, "-ar", "48000", "-ac", "1", tmp])
    i = lufs(tmp)
    gain = TARGET - i if i > -60 else -3.0 - peak(tmp)       # very short lines: fall back to peak
    run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:attack=2:release=60:level=false,afade=t=in:d=0.01", "-ar", "48000", "-ac", "1", out])
    os.remove(tmp)
    durs[k] = round(dur(out), 2)
    heard = ("  heard: " + eleven.stt(raw)[0]) if check else ""
    print(f"{k:8} {durs[k]:5.2f}s  {lufs(out):6.1f} LUFS{heard}")

with open(TS, "w", encoding="utf-8", newline="\n") as f:
    f.write("/** Generated by scripts/make-voice.py — narration line lengths in seconds. Do not edit by hand. */\n")
    f.write("export const VOICE_DUR: Record<string, number> = " + json.dumps(durs, indent=2) + ";\n")
print("credits used:", (before - fish.credit()) if ENGINE == "fish" else (eleven.quota()[0] - before), "| total speech:", round(sum(durs.values()), 1), "s")
