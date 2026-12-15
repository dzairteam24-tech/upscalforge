"""Round-trip pronunciation check: synthesised Arabic speech -> Whisper -> compare with the script.

Usage:
  <python with faster-whisper> -I asr_check.py <lines.json> <audio_dir> [--model large-v3] [--device cuda] [--keys hook,setup]
  lines.json = {"key": "<fully vowelled line>", ...}; audio_dir holds <key>.wav / .mp3

For every line it reports:
  - word accuracy (diacritics and spelling variants normalised: أ/إ/آ->ا, ة->ه, ى->ي, tatweel removed)
  - every substituted / missing / extra word  (= a word the listener will probably hear wrongly)
  - speaking rate (words per second and letters per second) and long pauses with what precedes them
  - leading / trailing silence
Exit code 1 if any line is below --min-acc (default 0.92).
Why: a narrator voice can read a homograph wrongly, swallow a weak letter or merge words; Whisper hears it like
an untrained listener would. It does not judge harakat (Whisper outputs undiacritised text) — use diction_lint.py
for that, and your own ears for makharij.
"""
import argparse, difflib, json, os, re, sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

DIAC = re.compile("[ؐ-ًؚ-ٰٟۖ-ۭـ]")
PUNCT = re.compile(r"[^\w\s]|_", re.UNICODE)
DIGITS = {"0": "صفر", "1": "واحد", "2": "اثنان", "3": "ثلاثه", "4": "اربعه", "5": "خمسه", "6": "سته", "7": "سبعه", "8": "ثمانيه", "9": "تسعه"}
AR_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")


def norm(t: str) -> list[str]:
    t = DIAC.sub("", t).translate(AR_DIGITS)
    t = re.sub("[أإآٱ]", "ا", t).replace("ة", "ه").replace("ى", "ي").replace("ؤ", "و").replace("ئ", "ي")
    t = PUNCT.sub(" ", t)
    out = []
    for w in t.split():
        if w.isdigit():
            out += [DIGITS.get(c, c) for c in w]
        else:
            out.append(w)
    return out


def load16k(path: str):
    """Decode with ffmpeg (avoids PyAV version issues) -> mono float32 16 kHz."""
    import subprocess, numpy as np
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def same(a: str, b: str) -> bool:
    if a == b:
        return True
    # tolerate the article/conjunction being glued or split, and final alif of tanween fath (waqf)
    # also tolerate ASR spelling of case endings: manqus تحدٍّ→تحدي, a voiced -u/-a heard as ه (العودُ→العوده)
    strip = lambda w: re.sub(r"[اهي]+$", "", re.sub(r"^(و|ف|ب|ل|ك)?(ال)?", "", w))
    return strip(a) == strip(b) and len(strip(a)) >= 2


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("lines")
    ap.add_argument("audio_dir")
    ap.add_argument("--model", default="large-v3")
    ap.add_argument("--device", default="cuda")
    ap.add_argument("--keys", default="")
    ap.add_argument("--min-acc", type=float, default=0.92)
    ap.add_argument("--json", default="")
    a = ap.parse_args()
    # Windows: CUDA libs from the pip wheels nvidia-cublas-cu12 / nvidia-cudnn-cu12
    if os.name == "nt":
        import glob, site
        for sp in site.getsitepackages():
            for d in glob.glob(os.path.join(sp, "nvidia", "*", "bin")):
                os.add_dll_directory(d); os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
    from faster_whisper import WhisperModel

    lines = json.load(open(a.lines, encoding="utf-8"))
    keys = [k for k in (a.keys.split(",") if a.keys else lines.keys()) if k]
    model = WhisperModel(a.model, device=a.device, compute_type="float16" if a.device == "cuda" else "int8")
    report, bad = [], 0
    for k in keys:
        path = next((os.path.join(a.audio_dir, k + e) for e in (".wav", ".mp3") if os.path.exists(os.path.join(a.audio_dir, k + e))), None)
        if not path:
            print(f"[{k}] no audio"); continue
        audio = load16k(path)
        segs, info = model.transcribe(audio, language="ar", beam_size=5, word_timestamps=True, vad_filter=False,
                                      condition_on_previous_text=False, initial_prompt=None)
        words = [w for s in segs for w in (s.words or [])]
        heard = " ".join(w.word.strip() for w in words)
        ref, hyp = norm(lines[k]), norm(heard)
        sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
        errs, ok = [], 0
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                ok += i2 - i1
                continue
            r, h = ref[i1:i2], hyp[j1:j2]
            if tag == "replace" and len(r) == len(h) and all(same(x, y) for x, y in zip(r, h)):
                ok += len(r)
                continue
            errs.append({"type": tag, "script": " ".join(r), "heard": " ".join(h)})
        acc = ok / max(1, len(ref))
        dur = info.duration
        speech = (words[-1].end - words[0].start) if words else 0
        letters = sum(len(w) for w in ref)
        pauses = []
        for w1, w2 in zip(words, words[1:]):
            g = w2.start - w1.end
            if g >= 0.45:
                pauses.append({"after": w1.word.strip(), "gap": round(g, 2)})
        lead = words[0].start if words else 0
        tail = dur - words[-1].end if words else 0
        rec = {"key": k, "acc": round(acc, 3), "errors": errs, "wps": round(len(ref) / max(0.01, speech), 2),
               "lps": round(letters / max(0.01, speech), 1), "pauses": pauses, "lead": round(lead, 2), "tail": round(tail, 2), "heard": heard}
        report.append(rec)
        flag = "OK " if acc >= a.min_acc else "BAD"
        bad += acc < a.min_acc
        print(f"{flag} [{k}] acc {acc:.0%} | {rec['wps']} words/s, {rec['lps']} letters/s | lead {rec['lead']}s tail {rec['tail']}s")
        for e in errs:
            print(f"     {e['type']:7s} script «{e['script']}» -> heard «{e['heard']}»")
        for p in pauses:
            print(f"     pause {p['gap']}s after «{p['after']}»")
    if a.json:
        json.dump(report, open(a.json, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
