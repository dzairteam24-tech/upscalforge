"""Fish Audio helper (key in the Windows user environment variable FISH_API_KEY).
  python -I scripts/fish.py credit
  python -I scripts/fish.py tts <out.mp3> <voice_id> "<text>"
Used by scripts/make-voice.py when the episode's voice engine is "fish".
"""
import json, os, sys, urllib.request

API = "https://api.fish.audio"
MODEL = "s3-pro"    # user 2026-12-02 A/B test (videos/lv01/voice-test): s3-pro + language "ar" «نطق سليم جدًا» (was drama-3; s1 bad)
LANGUAGE = "ar"


def key():
    k = os.environ.get("FISH_API_KEY")
    if not k and os.name == "nt":
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as h:
            k = winreg.QueryValueEx(h, "FISH_API_KEY")[0]
    if not k: sys.exit("FISH_API_KEY is not set")
    return k


def call(path, body=None, model=None):
    req = urllib.request.Request(API + path, data=None if body is None else json.dumps(body, ensure_ascii=False).encode("utf-8"),
                                 headers={"Authorization": f"Bearer {key()}", "Content-Type": "application/json", "model": model or MODEL})
    try:
        with urllib.request.urlopen(req, timeout=180) as r: return r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"Fish HTTP {e.code}: {e.read()[:400].decode('utf-8', 'replace')}")


def credit():
    return float(json.loads(call("/wallet/self/api-credit"))["credit"])


def tts(out, voice, text, speed=1.0, model=None, language=LANGUAGE, lexicon=None):
    """model: drama-3 (default) | s3-pro | s2.1-pro …; language: BCP-47 for normalization (e.g. "ar");
    lexicon: list of {"key", "value", "type": "phoneme"(IPA on drama-3) | "alias"} (docs 2026-12-02)."""
    body = {"text": text, "reference_id": voice, "format": "mp3", "mp3_bitrate": 192, "normalize": True, "latency": "normal"}
    if speed != 1.0: body["prosody"] = {"speed": speed}
    if language: body["language"] = language
    if lexicon: body["pronunciation_dictionary"] = [{"items": lexicon}]
    open(out, "wb").write(call("/v1/tts", body, model))


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    cmd = sys.argv[1]
    if cmd == "credit": print(credit())
    elif cmd == "tts": tts(sys.argv[2], sys.argv[3], sys.argv[4]); print("ok", sys.argv[2])
