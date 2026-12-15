"""Objective delivery metrics for a narration take (numpy + ffmpeg only).

Usage: python -I voice_metrics.py <file_or_dir> [...]     (wav/mp3; a dir = every audio file in it)
Per file:
  f0_med   median pitch (Hz)                         — male narrator ~85–150, female ~165–255
  f0_st    pitch movement, std in semitones          — < 1.8 monotone/robotic · 2–4 lively narration · > 5 theatrical
  rate     syllable nuclei per second (energy peaks) — فصحى narration ~4.0–5.5; > 6 rushed; < 3.5 dragging
  pause%   share of the take below -40 dBFS          — 8–20 % breathes; > 28 % gappy
  sib      5–9 kHz energy vs 0.3–4 kHz (dB)          — > -12 harsh S/ش/ص hiss; < -30 dull/muffled
  floor    noise in the pauses (dBFS)                — > -55 audible room noise / clone hiss
  clip     share of samples at |x| > 0.99
Use with asr_check.py (intelligibility) and your ears (makharij). Thresholds are guides, not laws.
"""
import os, subprocess, sys
import numpy as np

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass
SR = 16000


def load(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def frames(x, n, h):
    k = 1 + max(0, (len(x) - n) // h)
    idx = np.arange(n)[None, :] + h * np.arange(k)[:, None]
    return x[idx]


def f0_track(x):
    n, h = 640, 160  # 40 ms window, 10 ms hop
    F = frames(x, n, h) * np.hanning(n)
    rms = np.sqrt((F ** 2).mean(1) + 1e-12)
    voiced_gate = rms > (np.percentile(rms, 95) * 0.12)
    lo, hi = SR // 400, SR // 60
    out = np.full(len(F), np.nan)
    for i in np.where(voiced_gate)[0]:
        f = F[i] - F[i].mean()
        ac = np.correlate(f, f, "full")[n - 1:]
        if ac[0] <= 0:
            continue
        ac = ac / ac[0]
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] > 0.45:
            out[i] = SR / lag
    return out, rms


def metrics(path):
    x = load(path)
    if len(x) < SR // 2:
        return None
    f0, rms = f0_track(x)
    v = f0[~np.isnan(f0)]
    med = float(np.median(v)) if len(v) else 0.0
    # remove octave jumps before measuring movement
    v = v[(v > med * 0.6) & (v < med * 1.7)] if len(v) else v
    st = float(np.std(12 * np.log2(v / med))) if len(v) > 10 else 0.0
    db = 20 * np.log10(rms + 1e-9)
    pause = float((db < -40).mean())
    # syllable nuclei: peaks of the smoothed 0.3–4 kHz envelope
    env = np.convolve(rms, np.ones(5) / 5, "same")
    thr = np.percentile(env, 60)
    peaks = np.where((env[1:-1] > env[:-2]) & (env[1:-1] >= env[2:]) & (env[1:-1] > thr))[0]
    if len(peaks):
        keep = [peaks[0]]
        for p in peaks[1:]:
            if p - keep[-1] >= 9:  # >= 90 ms apart
                keep.append(p)
        peaks = keep
    speech_s = max(0.1, (db >= -40).sum() * 0.01)
    rate = len(peaks) / speech_s
    spec = np.abs(np.fft.rfft(frames(x, 1024, 512) * np.hanning(1024), axis=1)) ** 2
    fr = np.fft.rfftfreq(1024, 1 / SR)
    band = lambda a, b: spec[:, (fr >= a) & (fr < b)].sum()
    sib = 10 * np.log10(band(5000, 8000) / (band(300, 4000) + 1e-12) + 1e-12)
    floor = float(np.percentile(db[db < -40], 50)) if (db < -40).any() else -90.0
    clip = float((np.abs(x) > 0.99).mean())
    return dict(f0_med=round(med), f0_st=round(st, 2), rate=round(rate, 2), pause=round(pause * 100, 1), sib=round(float(sib), 1), floor=round(floor, 1), clip=round(clip * 100, 3))


def flags(m):
    f = []
    if m["f0_st"] < 1.8: f.append("monotone")
    if m["f0_st"] > 5: f.append("theatrical")
    if m["rate"] > 6: f.append("rushed")
    if m["rate"] < 3.5: f.append("slow")
    if m["pause"] > 28: f.append("gappy")
    if m["sib"] > -12: f.append("hissy-s")
    if m["sib"] < -30: f.append("muffled")
    if m["floor"] > -55: f.append("noisy-floor")
    if m["clip"] > 0.01: f.append("clipping")
    return f


def main():
    files = []
    for a in sys.argv[1:]:
        if os.path.isdir(a):
            files += [os.path.join(a, f) for f in sorted(os.listdir(a)) if f.lower().endswith((".wav", ".mp3"))]
        else:
            files.append(a)
    for p in files:
        m = metrics(p)
        if m:
            print(f"{p}: " + " ".join(f"{k}={v}" for k, v in m.items()) + ("  ⚑ " + ",".join(flags(m)) if flags(m) else ""))


if __name__ == "__main__":
    main()
