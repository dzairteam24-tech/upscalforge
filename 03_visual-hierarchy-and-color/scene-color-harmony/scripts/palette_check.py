"""Palette checker for the scene-color-harmony skill (stdlib only).

Usage:
  python -I palette_check.py "#28373B,#1C272A,#E5484D,#46C48A" --hero "#E9ECF1" --bg "#1C272A" [--text "#F5F1EA"]

Reports OKLCH of each swatch and checks the eye-comfort rules:
  - saturation budget (how many high-chroma swatches)
  - hero vs background hue family + lightness separation
  - pure black / white
  - text contrast (WCAG) against the background
  - palette size
"""
import argparse
import math
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def hex_rgb(h):
    h = h.strip().lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def oklch(h):
    r, g, b = (lin(c) for c in hex_rgb(h))
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (math.copysign(abs(v) ** (1 / 3), v) for v in (l, m, s))
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    C = math.hypot(a, bb)
    H = math.degrees(math.atan2(bb, a)) % 360
    return L, C, H


def luminance(h):
    r, g, b = (lin(c) for c in hex_rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def hue_dist(a, b):
    d = abs(a - b) % 360
    return min(d, 360 - d)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("palette", help="comma-separated hex colours")
    ap.add_argument("--hero")
    ap.add_argument("--bg")
    ap.add_argument("--text")
    ap.add_argument("--vivid", type=float, default=0.12, help="chroma counted as 'saturated'")
    a = ap.parse_args()
    pal = [p.strip() for p in a.palette.split(",") if p.strip()]
    fails, warns = [], []
    print(f"{'hex':9} {'L':>5} {'C':>6} {'H':>5}")
    vivid = []
    for p in pal:
        L, C, H = oklch(p)
        tag = " vivid" if C >= a.vivid else ""
        print(f"{p:9} {L:5.2f} {C:6.3f} {H:5.0f}{tag}")
        if C >= a.vivid:
            vivid.append(p)
        if L < 0.08 or (L > 0.985 and C < 0.01):
            warns.append(f"{p}: pure black/white — tint it toward the world hue")
    if len(pal) > 10:
        warns.append(f"{len(pal)} swatches — keep the palette ≤ 10")
    if len(vivid) > 3:
        fails.append(f"saturation budget: {len(vivid)} vivid swatches ({', '.join(vivid)}) — keep 1 hero + meaning colours")
    if a.hero and a.bg:
        Lh, Ch, Hh = oklch(a.hero)
        Lb, Cb, Hb = oklch(a.bg)
        hd = hue_dist(Hh, Hb)
        same_family = hd < 35 and Ch > 0.03 and Cb > 0.03
        if same_family:
            fails.append(f"hero and background share a hue family (Δhue {hd:.0f}°) — rotate the world or make the hero complementary")
        if abs(Lh - Lb) < 0.25:
            fails.append(f"hero/background lightness gap {abs(Lh - Lb):.2f} < 0.25 — hero will not separate in greyscale")
        if Ch < Cb + 0.03 and not abs(Lh - Lb) >= 0.35:
            warns.append("hero is not more saturated than the background — it may not lead the eye")
        print(f"hero vs bg: Δhue {hd:.0f}°, ΔL {abs(Lh - Lb):.2f}, contrast {contrast(a.hero, a.bg):.1f}:1")
    if a.hero:
        # hero twin: a background prop in (nearly) the hero's own colour splits the eye and the meaning
        Lh, Ch, Hh = oklch(a.hero)
        for p in pal:
            if p.lower() == a.hero.lower():
                continue
            L, C, H = oklch(p)
            if abs(L - Lh) < 0.08 and abs(C - Ch) < 0.03 and (Ch < 0.02 or hue_dist(H, Hh) < 20):
                fails.append(f"{p} is a twin of the hero {a.hero} — mute/darken that prop (one colour = one meaning)")
    if a.text and a.bg:
        c = contrast(a.text, a.bg)
        print(f"text contrast {c:.1f}:1")
        if c < 4.5:
            fails.append(f"text contrast {c:.1f}:1 < 4.5:1")
    for w in warns:
        print("WARN", w)
    for f in fails:
        print("FAIL", f)
    print("PASS" if not fails else f"{len(fails)} FAIL")


if __name__ == "__main__":
    main()
