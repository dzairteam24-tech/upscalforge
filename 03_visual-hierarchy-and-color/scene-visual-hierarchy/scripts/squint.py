"""Squint check: where does the eye land first?

Usage: python -I squint.py frame.png [frame2.png ...] [--no-detail]
Needs Pillow + numpy (uses them if present). For each frame writes <name>.squint.png:
left = blurred greyscale ("squint view"), right = heat map of local contrast (bright = grabs the eye),
and prints the location of the strongest blob as a fraction of width/height plus a 3x3 grid cell name.
"""
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

try:
    import numpy as np
    from PIL import Image, ImageFilter
except ImportError:
    print("needs Pillow and numpy (pip install pillow numpy)")
    sys.exit(1)

GRID = [["top-left", "top-centre", "top-right"], ["mid-left", "centre", "mid-right"], ["bottom-left", "bottom-centre", "bottom-right"]]


def squint(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    small = im.resize((max(64, w // 4), max(64, h // 4)))
    grey = small.convert("L")
    blur = grey.filter(ImageFilter.GaussianBlur(radius=max(2, small.width // 60)))
    a = np.asarray(blur, dtype=np.float32)
    # local contrast = |pixel - wide neighbourhood mean| + saturation bonus
    wide = np.asarray(blur.filter(ImageFilter.GaussianBlur(radius=max(6, small.width // 12))), dtype=np.float32)
    contrast = np.abs(a - wide)
    hsv = np.asarray(small.filter(ImageFilter.GaussianBlur(radius=2)).convert("HSV"), dtype=np.float32)
    sat = hsv[..., 1] * (hsv[..., 2] / 255.0)
    heat = contrast / (contrast.max() + 1e-6) + 0.5 * sat / (sat.max() + 1e-6)
    if DETAIL:
        # detail density: fine edges (thin line-art heroes such as matchsticks, wires, text) vanish in the
        # quarter-res blur above, but the eye still goes to the busiest crisp area. Measured at half res.
        half = im.resize((max(64, w // 2), max(64, h // 2))).convert("L")
        g = np.asarray(half, dtype=np.float32)
        edges = np.zeros_like(g)
        edges[1:-1, 1:-1] = np.abs(g[1:-1, 2:] - g[1:-1, :-2]) + np.abs(g[2:, 1:-1] - g[:-2, 1:-1])
        edges = np.where(edges > 24, edges, 0)  # ignore soft gradients / grain
        e = Image.fromarray(np.clip(edges, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=max(6, half.width // 30)))
        e = np.asarray(e.resize(small.size), dtype=np.float32)
        heat = heat + 0.6 * e / (e.max() + 1e-6)
    heat = np.asarray(Image.fromarray((heat / heat.max() * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=max(4, small.width // 25))), dtype=np.float32)
    y, x = np.unravel_index(int(np.argmax(heat)), heat.shape)
    fx, fy = x / heat.shape[1], y / heat.shape[0]
    cell = GRID[min(2, int(fy * 3))][min(2, int(fx * 3))]
    hm = Image.fromarray(heat.astype(np.uint8)).convert("L").resize(small.size)
    out = Image.new("RGB", (small.width * 2, small.height))
    out.paste(blur.convert("RGB"), (0, 0))
    out.paste(Image.merge("RGB", (hm, hm.point(lambda v: v // 2), Image.new("L", small.size, 0))), (small.width, 0))
    dst = path.rsplit(".", 1)[0] + ".squint.png"
    out.save(dst)
    print(f"{path}: eye lands at x={fx:.2f} y={fy:.2f} ({cell}) -> {dst}")


DETAIL = "--no-detail" not in sys.argv
for p in [a for a in sys.argv[1:] if not a.startswith("--")]:
    squint(p)
