"""Phase I — automatic visual/audio QA for a rendered video (runs before anything is shown to the owner).

Fails (exit 1) when:
  static   : no visible motion for longer than 2.5 s (mean abs frame diff on a 192px greyscale proxy)
  void     : more than 30 % of a frame is flat near-black (luma < 22) on average, or > 45 % on any frame
  cover    : frame 0 is dark (mean luma < 35) — frame 0 is the Short cover
  audio    : integrated loudness outside −14 ± 0.5 LUFS, true peak above −1.0 dBTP, or sample rate ≠ 48 kHz
Writes <video>.qa.md and a contact sheet <video>.qa.jpg (hook / timer / mid-reveal / finale + evenly spaced frames).

Run: tools-venv/Scripts/python -I scripts/visual-qa.py videos/v6-pilot/v6_pipes_v.mp4 [more.mp4 ...]
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

STATIC_MAX_S = 2.5
MOTION_EPS = 0.35
VOID_LUMA = 22
VOID_AVG = 0.30
VOID_ANY = 0.45
SAMPLE_FPS = 5
PROXY_W = 192


def run(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(args, capture_output=True, check=False)


def probe(path: Path) -> dict:
    r = run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,sample_rate:format=duration", "-of", "json", str(path)])
    return json.loads(r.stdout.decode("utf-8"))


def frames(path: Path, w: int, h: int) -> np.ndarray:
    ph = int(round(h * PROXY_W / w / 2) * 2)
    r = run(["ffmpeg", "-v", "error", "-i", str(path), "-vf", f"fps={SAMPLE_FPS},scale={PROXY_W}:{ph},format=gray", "-f", "rawvideo", "-"])
    buf = np.frombuffer(r.stdout, dtype=np.uint8)
    return buf.reshape(-1, ph, PROXY_W).astype(np.float32)


def loudness(path: Path) -> tuple[float, float]:
    r = run(["ffmpeg", "-hide_banner", "-i", str(path), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
    err = r.stderr.decode("utf-8", "replace")
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", err, re.S)
    if not m:
        return float("nan"), float("nan")
    j = json.loads(m.group(0))
    return float(j["input_i"]), float(j["input_tp"])


def contact_sheet(path: Path, dur: float, out: Path, vertical: bool) -> None:
    ts = [0.0] + [dur * k / 9 for k in range(1, 9)] + [max(0.0, dur - 0.4)]
    tiles = []
    for i, t in enumerate(ts):
        tile = out.with_name(f"_qa_{i}.png")
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.2f}", "-i", str(path), "-frames:v", "1", "-vf", f"scale={270 if vertical else 480}:-2", str(tile)])
        tiles.append(tile)
    cols = 5
    args = ["ffmpeg", "-y", "-v", "error"]
    for t in tiles:
        args += ["-i", str(t)]
    layout = "|".join(f"{'+'.join(['w0'] * (i % cols)) or '0'}_{'+'.join(['h0'] * (i // cols)) or '0'}" for i in range(len(tiles)))
    args += ["-filter_complex", f"xstack=inputs={len(tiles)}:layout={layout}", str(out)]
    run(args)
    for t in tiles:
        t.unlink(missing_ok=True)


def check(path: Path) -> bool:
    info = probe(path)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    w, h, dur = int(v["width"]), int(v["height"]), float(info["format"]["duration"])
    f = frames(path, w, h)
    issues: list[str] = []
    notes: list[str] = [f"{w}×{h}, {dur:.2f} s"]

    diffs = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
    still = diffs < MOTION_EPS
    longest, run_len, at, best_at = 0, 0, 0, 0
    for i, s in enumerate(still):
        run_len = run_len + 1 if s else 0
        if run_len > longest:
            longest, best_at = run_len, i - run_len + 1
    longest_s = longest / SAMPLE_FPS
    notes.append(f"longest still: {longest_s:.1f} s (at {best_at / SAMPLE_FPS:.1f} s)")
    if longest_s > STATIC_MAX_S:
        issues.append(f"static frame {longest_s:.1f} s > {STATIC_MAX_S} s at {best_at / SAMPLE_FPS:.1f} s")

    dark = (f < VOID_LUMA).mean(axis=(1, 2))
    notes.append(f"near-black area: avg {dark.mean() * 100:.0f} %, max {dark.max() * 100:.0f} %")
    if dark.mean() > VOID_AVG or dark.max() > VOID_ANY:
        issues.append(f"dark void (avg {dark.mean() * 100:.0f} %, max {dark.max() * 100:.0f} % at {dark.argmax() / SAMPLE_FPS:.1f} s)")

    cover = f[0].mean()
    notes.append(f"frame-0 luma: {cover:.0f}")
    if cover < 35:
        issues.append(f"frame 0 too dark for a cover ({cover:.0f})")

    if a is None:
        issues.append("no audio stream")
    else:
        i_lufs, tp = loudness(path)
        sr = int(a.get("sample_rate", 0))
        notes.append(f"audio: {i_lufs:.1f} LUFS, TP {tp:.1f} dBTP, {sr} Hz")
        if not (-14.5 <= i_lufs <= -13.5):
            issues.append(f"loudness {i_lufs:.1f} LUFS (target −14 ± 0.5)")
        if tp > -1.0:
            issues.append(f"true peak {tp:.1f} dBTP > −1.0")
        if sr != 48000:
            issues.append(f"sample rate {sr} ≠ 48000")

    sheet = path.with_suffix(".qa.jpg")
    contact_sheet(path, dur, sheet, h > w)
    status = "PASS" if not issues else "FAIL"
    md = [f"# QA — {path.name}: {status}", "", *[f"- {n}" for n in notes], ""]
    md += ["## Issues", *[f"- ❌ {x}" for x in issues]] if issues else ["No issues."]
    md += ["", f"Contact sheet: {sheet.name}"]
    path.with_suffix(".qa.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print(f"{status}  {path.name}  " + " | ".join(notes) + ("" if not issues else "\n   " + "\n   ".join(issues)))
    return not issues


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ok = all([check(Path(p)) for p in sys.argv[1:]])
    sys.exit(0 if ok else 1)
