#!/usr/bin/env python3
"""check_props.py — prop colour/size consistency gate for Ordinary Ages (rule set: props.md, defect D-001).

Inputs
  --registry props.json   {"props": {id: {color, size_rel_head, ref_char?, tol_size?, tol_hue_deg?}}}
  --log props_log.json    {"records": [{frame, shot, prop, fill, bbox:[x0,y0,x1,y1], head_h}]}  (or a bare list)
  --frames DIR            optional; frame images named frame_%05d.png (or --frame-pattern)
Checks (any failure -> exit 1)
  1. declared fill vs registry colour: CIE76 dE > --max-de (6)                      -> FAIL
  2. bbox height / head_h vs size_rel_head: relative error > tol_size (0.15)          -> FAIL
  3. (--frames) measured median hue near bbox vs registry hue > tol_hue_deg (10)      -> FAIL
  4. (--frames) rendered size: height of prop-coloured pixels / head_h vs registry    -> FAIL
  5. (--frames) per-shot hue spread > tol_hue_deg, or Lab spread > tol_de_shots (15)  -> FAIL
  6. empty log, registered prop never logged, record without bbox/head_h,
     prop in log but not in registry                                                  -> FAIL
  Without --frames a WARN says the pixel check was skipped (declared values only).
  head_h comes from the log (renderer knows the head size); prop size is measured from pixels.
--selftest builds a synthetic E007 pineapple case (consistent shots + one drifted shot) and
asserts the gate passes the good set and fails the bad one.
Output: one summary line per prop + PASS/FAIL; --json prints the full report.
"""
from __future__ import annotations

import argparse
import colorsys
import json
import math
import sys
import tempfile
from collections import defaultdict
from pathlib import Path

import numpy as np

DEF_TOL_SIZE = 0.15
DEF_TOL_HUE = 10.0
DEF_TOL_DE_SHOTS = 15.0
DEF_MAX_DE = 6.0


# ---------- colour helpers ----------
def hex_rgb(h: str) -> tuple[float, float, float]:
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))  # type: ignore[return-value]


def _lin(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def rgb_lab(rgb) -> tuple[float, float, float]:
    r, g, b = (_lin(c) for c in rgb)
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883

    def f(t: float) -> float:
        return t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116

    fx, fy, fz = f(x), f(y), f(z)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)


def delta_e(a: str, b: str) -> float:
    la, lb = rgb_lab(hex_rgb(a)), rgb_lab(hex_rgb(b))
    return math.sqrt(sum((p - q) ** 2 for p, q in zip(la, lb)))


def hue_deg(rgb) -> float:
    return colorsys.rgb_to_hsv(*rgb)[0] * 360.0


def hue_dist(a: float, b: float) -> float:
    d = abs(a - b) % 360.0
    return min(d, 360.0 - d)


def circ_spread(hues: list[float]) -> float:
    """Max pairwise circular distance (small n: per-shot medians)."""
    return max((hue_dist(a, b) for i, a in enumerate(hues) for b in hues[i + 1:]), default=0.0)


def lab_dist(a, b) -> float:
    return math.sqrt(sum((p - q) ** 2 for p, q in zip(a, b)))


def measure(img: np.ndarray, bbox, reg_rgb, tol_hue: float) -> dict | None:
    """Measure the rendered prop around the logged bbox (expanded 50%).

    Saturated registry colour: mask = pixels within 2*tol_hue of registry hue (ink, near-white excluded).
    Low-saturation registry colour (grey/white/black props): mask = pixels within dE 20 of registry.
    Returns median hue, median Lab and mask height in px (rows with >= 2 mask pixels).
    """
    h, w = img.shape[:2]
    x0, y0, x1, y1 = (float(v) for v in bbox)
    ex, ey = (x1 - x0) * 0.5, (y1 - y0) * 0.5
    X0, Y0, X1, Y1 = int(max(0, x0 - ex)), int(max(0, y0 - ey)), int(min(w, x1 + ex)), int(min(h, y1 + ey))
    if X1 - X0 < 3 or Y1 - Y0 < 3:
        return None
    crop = img[Y0:Y1, X0:X1, :3].astype(np.float64) / 255.0
    mx, mn = crop.max(2), crop.min(2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-9), 0)
    reg_sat = colorsys.rgb_to_hsv(*reg_rgb)[1]
    if reg_sat >= 0.2:
        hsv_h = np.vectorize(lambda r, g, b: colorsys.rgb_to_hsv(r, g, b)[0] * 360.0)(crop[..., 0], crop[..., 1], crop[..., 2])
        reg_h = hue_deg(reg_rgb)
        d = np.abs(((hsv_h - reg_h + 180) % 360) - 180)
        mask = (mx > 0.18) & (sat > 0.18) & ~((sat < 0.12) & (mx > 0.92)) & (d <= 2 * tol_hue + 6)
    else:
        rl = np.array(rgb_lab(reg_rgb))
        labs = np.apply_along_axis(lambda c: np.array(rgb_lab(c)), 2, crop)
        mask = np.linalg.norm(labs - rl, axis=2) <= 20
    if mask.sum() < 12:
        return None
    rows = np.where(mask.sum(1) >= 2)[0]
    px = crop[mask]
    med = np.median(px, axis=0)
    return {"hue": hue_deg(med), "lab": rgb_lab(med), "height": float(rows[-1] - rows[0] + 1) if len(rows) else 0.0}


# ---------- core ----------
def check(registry: dict, records: list[dict], frames_dir: Path | None = None,
          frame_pattern: str = "frame_{:05d}.png", max_de: float = DEF_MAX_DE,
          allow_missing: bool = False) -> dict:
    props = registry.get("props", registry)
    errors: list[str] = []
    warnings: list[str] = []
    # D-016: the film's mood (warm sun + ACES + grade) shifts every rendered hue by the same calibrated amount.
    # registry {"mood_hue_shift": {"SUNLIT_MED": -16}}; records carry "mood". Drift across shots stays strict.
    mood_shift = {k: float(v) for k, v in registry.get("mood_hue_shift", {}).items() if not k.startswith("_")}
    # a prop entry may carry its own "mood_hue_shift" (the shift depends on the albedo hue: measure per prop when possible)
    per_prop: dict[str, dict] = {}
    by_prop: dict[str, list[dict]] = defaultdict(list)
    if not records:
        errors.append("props log is empty (renderer did not log any prop) — nothing was checked")
    for r in records:
        by_prop[r.get("prop", "?")].append(r)
    if not allow_missing:
        for pid in props:
            if pid not in by_prop:
                errors.append(f"{pid}: registered but never logged (log missing or prop not drawn; use --allow-missing if intended)")
    if frames_dir is None:
        warnings.append("PIXEL CHECK SKIPPED (no --frames): only the renderer's declared fill/bbox were checked")

    last: dict = {"i": None, "img": None}  # 1-frame cache (records are usually frame-ordered)

    def frame(i: int):
        if last["i"] != i:
            p = frames_dir / frame_pattern.format(i)
            if p.is_file():
                from PIL import Image
                last["img"] = np.asarray(Image.open(p).convert("RGB"))
            else:
                last["img"] = None
            last["i"] = i
        return last["img"]

    for pid, recs in sorted(by_prop.items()):
        spec = props.get(pid)
        if spec is None:
            errors.append(f"{pid}: drawn but not in registry (register it once in props.json)")
            continue
        tol_s = float(spec.get("tol_size", DEF_TOL_SIZE))
        tol_h = float(spec.get("tol_hue_deg", DEF_TOL_HUE))
        tol_ds = float(spec.get("tol_de_shots", DEF_TOL_DE_SHOTS))
        reg_rgb = hex_rgb(spec["color"])
        reg_hue = hue_deg(reg_rgb)
        reg_sat = colorsys.rgb_to_hsv(*reg_rgb)[1]
        target = float(spec.get("size_rel_head") or 0)
        if target <= 0:
            errors.append(f"{pid}: registry size_rel_head must be > 0")
            continue
        worst_de, worst_size = 0.0, 0.0
        shot_hues: dict[str, list[float]] = defaultdict(list)
        shot_labs: dict[str, list] = defaultdict(list)
        missing_frames = 0
        for r in recs:
            tag = f"{pid} frame {r.get('frame', '?')} shot {r.get('shot', '?')}"
            if "bbox" not in r or not r.get("head_h"):
                errors.append(f"{tag}: log record lacks bbox or head_h — size cannot be checked")
                continue
            if "fill" in r:
                de = delta_e(r["fill"], spec["color"])
                worst_de = max(worst_de, de)
                if de > max_de:
                    errors.append(f"{tag}: fill {r['fill']} != registry {spec['color']} (dE={de:.1f})")
            elif frames_dir is None:
                errors.append(f"{tag}: no declared fill and no --frames — colour unchecked")
            x0, y0, x1, y1 = r["bbox"]
            head_h = float(r["head_h"])
            ratio = (y1 - y0) / head_h
            err = abs(ratio / target - 1.0)
            worst_size = max(worst_size, err)
            if err > tol_s:
                errors.append(f"{tag}: size {ratio:.2f}x head vs registry {target:.2f}x (err {err:.0%} > {tol_s:.0%})")
            if frames_dir is None:
                continue
            img = frame(int(r["frame"]))
            if img is None:
                missing_frames += 1
                continue
            m = measure(img, r["bbox"], reg_rgb, tol_h)
            if m is None:
                errors.append(f"{tag}: no prop-coloured pixels near bbox (wrong colour, occluded, or wrong bbox)")
                continue
            shot = str(r.get("shot", "?"))
            shot_labs[shot].append(m["lab"])
            if reg_sat >= 0.2:
                shot_hues[shot].append(m["hue"])
                mood = r.get("mood")
                pshift = {**mood_shift, **{k: float(v) for k, v in spec.get("mood_hue_shift", {}).items() if not k.startswith("_")}}
                if mood and mood not in pshift:
                    errors.append(f"{tag}: mood {mood} has no mood_hue_shift calibration (measure it once, D-016)")
                exp_hue = (reg_hue + pshift.get(mood, 0.0)) % 360
                d = hue_dist(m["hue"], exp_hue)
                if d > tol_h:
                    errors.append(f"{tag}: measured hue {m['hue']:.0f} vs registry {reg_hue:.0f}"
                                  f"{' (' + r['mood'] + ' expects ' + format(exp_hue, '.0f') + ')' if r.get('mood') else ''} (d={d:.0f} > {tol_h:.0f})")
            mratio = m["height"] / head_h
            merr = abs(mratio / target - 1.0)
            worst_size = max(worst_size, merr)
            if merr > tol_s:
                errors.append(f"{tag}: rendered size {mratio:.2f}x head vs registry {target:.2f}x (err {merr:.0%}; log said {ratio:.2f}x)")
        if missing_frames:
            errors.append(f"{pid}: {missing_frames} frame image(s) missing under {frames_dir}")
        shot_med = {s: float(np.median(v)) for s, v in shot_hues.items()}
        spread = circ_spread(list(shot_med.values()))
        if spread > tol_h:
            errors.append(f"{pid}: hue drifts across shots by {spread:.0f} deg > {tol_h:.0f} ({shot_med})")
        lab_med = {s: tuple(np.median(np.array(v), axis=0)) for s, v in shot_labs.items()}
        lv = list(lab_med.values())
        de_spread = max((lab_dist(a, b) for i, a in enumerate(lv) for b in lv[i + 1:]), default=0.0)
        if de_spread > tol_ds:
            errors.append(f"{pid}: colour (Lab) drifts across shots by dE {de_spread:.1f} > {tol_ds:.0f}")
        # D-018: a prop whose world anchor jumps between consecutive shots must have that move declared with its beat
        moves = {(m.get("from"), m.get("to")): m.get("beat", "") for m in spec.get("moves", [])}
        seq = []
        for r in sorted(recs, key=lambda r: r.get("frame", 0)):
            if r.get("wpos") and (not seq or seq[-1][0] != r.get("shot")):
                seq.append((r.get("shot"), r["wpos"]))
        for (s0, p0), (s1, p1) in zip(seq, seq[1:]):
            dist = float(np.linalg.norm(np.array(p1, float) - np.array(p0, float)))
            if dist > 0.5:
                beat = moves.get((s0, s1))
                if beat is None:
                    errors.append(f"{pid}: moves {dist:.1f} m between shots {s0}->{s1} with no declared move (reads as a teleport; show the transfer beat, D-018)")
                elif beat in ("", "offscreen"):
                    warnings.append(f"{pid}: {s0}->{s1} move of {dist:.1f} m happens off-screen (D-018: weak continuity; prefer an on-screen carry/place beat)")
        per_prop[pid] = {"records": len(recs), "worst_dE": round(worst_de, 2),
                         "worst_size_err": round(worst_size, 3), "shot_hues": shot_med,
                         "hue_spread": round(spread, 1), "lab_spread": round(de_spread, 1)}
    return {"pass": not errors, "props": per_prop, "errors": errors, "warnings": warnings}


# ---------- self-test (synthetic E007 pineapple) ----------
def _draw_frames(out: Path, shots: list[tuple[str, str, float]]) -> list[dict]:
    """shots: (shot_id, fill_hex, size_rel_head). 2 frames per shot; head 120px; pineapple ellipse + ink outline."""
    from PIL import Image, ImageDraw
    recs, f = [], 0
    for sid, fill, rel in shots:
        for k in range(2):
            img = Image.new("RGB", (540, 960), (196, 214, 226))
            d = ImageDraw.Draw(img)
            head_h = 120 + 30 * k  # camera distance changes pixels; ratio must hold
            d.ellipse([60, 200, 60 + head_h * 0.8, 200 + head_h], fill=(236, 200, 170), outline=(20, 16, 14), width=3)
            ph = head_h * rel
            pw = ph * 0.62
            x0, y0 = 300, 420
            shade = tuple(int(c * 0.78) for c in bytes.fromhex(fill.lstrip("#")))
            d.ellipse([x0, y0, x0 + pw, y0 + ph], fill=fill, outline=(20, 16, 14), width=4)
            d.ellipse([x0 + pw * 0.5, y0 + ph * 0.1, x0 + pw * 0.95, y0 + ph * 0.9], fill=shade)  # toon shadow band
            img.save(out / f"frame_{f:05d}.png")
            recs.append({"frame": f, "shot": sid, "prop": "pineapple", "fill": fill,
                         "bbox": [x0, y0, x0 + pw, y0 + ph], "head_h": head_h})
            f += 1
    return recs


def selftest() -> int:
    reg = {"props": {"pineapple": {"color": "#E3B23C", "size_rel_head": 0.95, "ref_char": "merchant"}}}
    with tempfile.TemporaryDirectory(prefix="oa_props_") as td:
        good_dir, bad_dir = Path(td, "good"), Path(td, "bad")
        good_dir.mkdir(), bad_dir.mkdir()
        good = _draw_frames(good_dir, [("S01", "#E3B23C", 0.95), ("S04", "#E3B23C", 0.97), ("S09", "#E3B23C", 0.93)])
        bad = _draw_frames(bad_dir, [("S01", "#E3B23C", 0.95), ("S04", "#E07A2E", 1.55), ("S09", "#E3B23C", 0.60)])
        rg = check(reg, good, good_dir)
        rb = check(reg, bad, bad_dir)
        # declared fill lies (says registry colour) but pixels are wrong -> pixel check must still catch it
        lying = [dict(r, fill="#E3B23C") for r in bad]
        rl = check(reg, lying, bad_dir)
        # subtle drift: ~13 deg hue (#E3B23C -> #E3C63C) must still FAIL at default tolerance
        sub_dir = Path(td, "subtle"); sub_dir.mkdir()
        sub = _draw_frames(sub_dir, [("S01", "#E3B23C", 0.95), ("S04", "#E3CC3C", 0.95)])
        rs = check(reg, [dict(r, fill="#E3B23C") for r in sub], sub_dir)
        # log lies about size (bbox claims correct size, pixels are 1.55x) -> rendered-size check must FAIL
        big_dir = Path(td, "big"); big_dir.mkdir()
        big = _draw_frames(big_dir, [("S01", "#E3B23C", 1.55)])
        rz = check(reg, [dict(r, bbox=[r["bbox"][0], r["bbox"][1], r["bbox"][2], r["bbox"][1] + r["head_h"] * 0.95]) for r in big], big_dir)
        re_ = check(reg, [], None)
    ok = rg["pass"] and not rb["pass"] and not rl["pass"] and not rs["pass"] and not rz["pass"] and not re_["pass"]
    ok = ok and any("rendered size" in e for e in rz["errors"])
    print(f"selftest subtle-drift={'FAIL' if not rs['pass'] else 'PASS'} lying-size={'FAIL' if not rz['pass'] else 'PASS'} empty-log={'FAIL' if not re_['pass'] else 'PASS'}")
    ok = ok and any("hue" in e for e in rl["errors"]) and any("size" in e for e in rb["errors"])
    print(f"selftest good={'PASS' if rg['pass'] else 'FAIL'} bad={'FAIL' if not rb['pass'] else 'PASS'} "
          f"({len(rb['errors'])} errors) pixel-only={'FAIL' if not rl['pass'] else 'PASS'} -> {'OK' if ok else 'BROKEN'}")
    if not rg["pass"]:
        print("  good-set errors:", rg["errors"][:4])
    return 0 if ok else 1


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--registry", type=Path)
    ap.add_argument("--log", type=Path)
    ap.add_argument("--frames", type=Path, default=None)
    ap.add_argument("--frame-pattern", default="frame_{:05d}.png")
    ap.add_argument("--max-de", type=float, default=DEF_MAX_DE)
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--allow-missing", action="store_true", help="registered props may be absent from the log")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    if not (a.registry and a.log):
        ap.error("--registry and --log are required (or --selftest)")
    reg = json.loads(a.registry.read_text(encoding="utf-8"))
    log = json.loads(a.log.read_text(encoding="utf-8"))
    recs = log["records"] if isinstance(log, dict) else log
    rep = check(reg, recs, a.frames, a.frame_pattern, a.max_de, a.allow_missing)
    if a.json:
        print(json.dumps(rep, indent=2))
    else:
        for pid, s in rep["props"].items():
            print(f"{pid}: n={s['records']} worst_dE={s['worst_dE']} worst_size_err={s['worst_size_err']:.0%} hue_spread={s['hue_spread']}")
        for wmsg in rep["warnings"]:
            print("  WARN", wmsg)
        for e in rep["errors"][:30]:
            print("  FAIL", e)
        if len(rep["errors"]) > 30:
            print(f"  ... {len(rep['errors']) - 30} more")
        print("PROPS PASS" if rep["pass"] else "PROPS FAIL")
    return 0 if rep["pass"] else 1


if __name__ == "__main__":
    sys.exit(main())
