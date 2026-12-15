#!/usr/bin/env python3
"""Ordinary Ages V3.5 — Unified Analytical 3D-SDF Hands Lab (`oa_hand_sdf.py` / `db/hands.py`).

Renders TWO 400% inspection sheets in `V3/tools/hands_lab/out/`:
  1. `lab_sdf_macro.jpg`        — 6 high-res 400% macro views including live S08 ARISTIDES stylus carving,
                                  near/far 3D staff fists, tripod stylus close-up, 3D coin pinch, and palm.
  2. `lab_sdf_body_context.jpg` — 6 live `oa_body4` / `v35_rig` character panels at 400% torso+hands zoom
                                  using `oa_hand_sdf.install_into_oa_grip()` directly on real characters!
"""
from __future__ import annotations

import math
import sys
import time
from pathlib import Path

import cairo
import numpy as np
from PIL import Image, ImageDraw

LAB_DIR = Path(__file__).resolve().parent
OUT_DIR = LAB_DIR / "out"
OUT_DIR.mkdir(parents=True, exist_ok=True)

V3_ROOT = LAB_DIR.parents[1]
OA_CHAR = V3_ROOT / "engine" / "oa_char"
OA_STUDIO = OA_CHAR / "oa_studio"
for p in (str(OA_CHAR), str(OA_STUDIO)):
    if p not in sys.path:
        sys.path.insert(0, p)

import v35_rig as R  # noqa: E402
from db import hands as HD, ink  # noqa: E402
import oa_hand_sdf as HS  # noqa: E402
import oa_body4 as B4  # noqa: E402


SKIN = "#DCA880"
LIGHT = B4.LIGHT


def _cel_to_pil(cel) -> Image.Image:
    cel.surf.flush()
    W, H = cel.surf.get_width(), cel.surf.get_height()
    buf = np.ndarray((H, W, 4), np.uint8, cel.surf.get_data()).copy()
    return Image.fromarray(buf[..., 2::-1])


def _draw_s08_ostrakon_bg(cel, cw: int, ch: int):
    """Warm wooden carving table + red-figure Attic pottery shard with carved ARISTIDES."""
    c = cel.ctx
    # Wood plank background
    c.set_source_rgb(0.39, 0.25, 0.14)
    c.rectangle(0, 0, cw, ch)
    c.fill()
    c.set_source_rgba(0.16, 0.09, 0.04, 0.45)
    c.set_line_width(3.0)
    for y in range(60, ch, 110):
        c.move_to(0, y)
        c.line_to(cw, y)
        c.stroke()

    # Curved terracotta shard resting on table
    c.save()
    c.new_path()
    c.move_to(cw * 0.08, ch * 0.38)
    c.curve_to(cw * 0.35, ch * 0.28, cw * 0.65, ch * 0.28, cw * 0.88, ch * 0.40)
    c.line_to(cw * 0.84, ch * 0.84)
    c.curve_to(cw * 0.56, ch * 0.90, cw * 0.30, ch * 0.90, cw * 0.10, ch * 0.80)
    c.close_path()
    path = c.copy_path()
    g = cairo.LinearGradient(cw * 0.1, ch * 0.3, cw * 0.85, ch * 0.85)
    g.add_color_stop_rgb(0.0, 0.80, 0.39, 0.22)
    g.add_color_stop_rgb(0.6, 0.70, 0.32, 0.17)
    g.add_color_stop_rgb(1.0, 0.54, 0.23, 0.11)
    c.set_source(g)
    c.fill()

    c.save()
    c.append_path(path)
    c.clip()
    # Attic black-glaze top band
    c.set_source_rgb(0.14, 0.11, 0.10)
    c.rectangle(0, ch * 0.26, cw, ch * 0.16)
    c.fill()
    # Carved ARISTIDES text
    c.select_font_face("Georgia", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_font_size(58)
    c.move_to(cw * 0.14, ch * 0.63)
    c.text_path("ARISTID")
    c.set_source_rgb(0.22, 0.09, 0.05)
    c.set_line_width(7.0)
    c.stroke_preserve()
    c.set_source_rgb(0.93, 0.88, 0.78)
    c.fill()
    c.restore()

    c.new_path()
    c.append_path(path)
    c.set_source_rgb(0.16, 0.10, 0.07)
    c.set_line_width(4.5)
    c.stroke()
    c.restore()


def render_macro_sheet():
    t0 = time.time()
    cw, ch = 600, 520
    pal = HS.make_palette(skin=SKIN, light=LIGHT, cuff="#314B6E", prop="#8F653A", steel="#D4A65A")

    tiles = []

    # 1. S08 MACRO STYLUS CARVING (Right hand entering from right, diagonal 38° writing tilt, tip locked on ARISTID!)
    cel = ink.Cel(cw, ch, 0, 0, ss=1)
    _draw_s08_ostrakon_bg(cel, cw, ch)
    R_carve = HD.euler(118, -14, 86)
    h = HD.Hand(
        HS.OA_POSES["stylus_tripod"], "R", R=R_carve, pos=(0, 0, 0),
        bld=HS.OA_MACRO, pivot=(0.0, 0.85, 0.0),
        arm=2.4, cuff=dict(kind="uniform", y=0.55), nails="short", marks=True,
    )
    props = HS.prop_3d_stylus("steel")(h)
    cam = HD.Cam(cw * 0.72, ch * 0.36, 162, dist=5.5)
    g = HD.render([h], cam, light=(-0.45, 0.72, 0.65), res=420, props=props)
    HD.ink(cel, g, pal, w=3.2, seed=7)
    tiles.append(("1. S08 MACRO STYLUS CARVING (3D SDF + Bronze Stylus)", _cel_to_pil(cel)))

    # 2. STAFF FIST (NEAR Dorsal 3/4)
    cel = ink.Cel(cw, ch, 0, 0, ss=1)
    cel.fill(np.array([[0, 0], [cw, 0], [cw, ch], [0, ch]]), "#CBD2DF")
    h = HD.Hand(
        "hammer", "R", R=HD.euler(-32, 12, -24), pos=(0, 0, 0),
        bld=HS.OA_MACRO, pivot=(0.0, 0.72, 0.0),
        arm=2.2, cuff=dict(kind="uniform", y=0.55), nails="short", marks=True,
    )
    props = HS.prop_3d_staff(4.0, 0.165, "prop")(h)
    cam = HD.Cam(cw * 0.50, ch * 0.52, 165, dist=6.2)
    g = HD.render([h], cam, light=(-0.45, 0.72, 0.65), res=400, props=props)
    HD.ink(cel, g, pal, w=3.2, seed=7)
    tiles.append(("2. STAFF FIST — NEAR Dorsal (3D Wood Occlusion)", _cel_to_pil(cel)))

    # 3. STAFF FIST (FAR Palmar 3/4)
    cel = ink.Cel(cw, ch, 0, 0, ss=1)
    cel.fill(np.array([[0, 0], [cw, 0], [cw, ch], [0, ch]]), "#CBD2DF")
    h = HD.Hand(
        "hammer", "L", R=HD.euler(148, 12, 22), pos=(0, 0, 0),
        bld=HS.OA_MACRO, pivot=(0.0, 0.72, 0.0),
        arm=2.2, cuff=dict(kind="uniform", y=0.55), nails="short", marks=True,
    )
    props = HS.prop_3d_staff(4.0, 0.165, "prop")(h)
    cam = HD.Cam(cw * 0.50, ch * 0.52, 165, dist=6.2)
    g = HD.render([h], cam, light=(-0.45, 0.72, 0.65), res=400, props=props)
    HD.ink(cel, g, pal, w=3.2, seed=7)
    tiles.append(("3. STAFF FIST — FAR Palmar (4 Fingers + Locked Thumb)", _cel_to_pil(cel)))

    # 4. STYLUS TRIPOD (Natural diagonal writing 3/4 Close-up — stylus resting cleanly in V-web!)
    cel = ink.Cel(cw, ch, 0, 0, ss=1)
    cel.fill(np.array([[0, 0], [cw, 0], [cw, ch], [0, ch]]), "#CBD2DF")
    h = HD.Hand(
        HS.OA_POSES["stylus_tripod"], "R", R=HD.euler(114, -10, 84), pos=(0, 0, 0),
        bld=HS.OA_MACRO, pivot=(0.0, 0.78, 0.0),
        arm=2.2, cuff=dict(kind="uniform", y=0.55), nails="short", marks=True,
    )
    props = HS.prop_3d_stylus("steel")(h)
    cam = HD.Cam(cw * 0.58, ch * 0.42, 165, dist=6.0)
    g = HD.render([h], cam, light=(-0.45, 0.72, 0.65), res=400, props=props)
    HD.ink(cel, g, pal, w=3.2, seed=7)
    tiles.append(("4. STYLUS TRIPOD — Natural Writing Angle (Thumb+Index+Middle)", _cel_to_pil(cel)))

    # 5. PINCH COIN (Precision 3D Silver Coin Pinch — coin face clearly visible!)
    cel = ink.Cel(cw, ch, 0, 0, ss=1)
    cel.fill(np.array([[0, 0], [cw, 0], [cw, ch], [0, ch]]), "#CBD2DF")
    h = HD.Hand(
        HS.OA_POSES["pinch_coin"], "R", R=HD.euler(115, -6, -24), pos=(0, 0, 0),
        bld=HS.OA_MACRO, pivot=(0.0, 0.85, 0.0),
        arm=2.2, cuff=dict(kind="uniform", y=0.55), nails="short", marks=True,
    )
    props = HS.prop_3d_coin("steel")(h)
    cam = HD.Cam(cw * 0.48, ch * 0.54, 170, dist=6.0)
    g = HD.render([h], cam, light=(-0.45, 0.72, 0.65), res=400, props=props)
    HD.ink(cel, g, pal, w=3.2, seed=7)
    tiles.append(("5. PINCH COIN — 3D Silver Tetradrachm Between Tips", _cel_to_pil(cel)))

    # 6. CARD CRADLE / OFFERING PALM (OA_CARTOON clean proportions!)
    cel = ink.Cel(cw, ch, 0, 0, ss=1)
    cel.fill(np.array([[0, 0], [cw, 0], [cw, ch], [0, ch]]), "#CBD2DF")
    h = HD.Hand(
        HS.OA_POSES["card_cradle"], "L", R=HD.euler(138, 18, -58), pos=(0, 0, 0),
        bld=HS.OA_CARTOON, pivot=(0.0, 0.72, 0.0),
        arm=2.2, cuff=dict(kind="uniform", y=0.55), nails="short", marks=False,
    )
    cam = HD.Cam(cw * 0.48, ch * 0.56, 168, dist=6.2)
    g = HD.render([h], cam, light=(-0.45, 0.72, 0.65), res=400)
    HD.ink(cel, g, pal, w=3.2, seed=7)
    tiles.append(("6. CUPPED CRADLE — Clean OA_CARTOON Build", _cel_to_pil(cel)))

    hdr = 44
    sheet = Image.new("RGB", (cw * 3, ch * 2 + hdr), (22, 30, 38))
    dr = ImageDraw.Draw(sheet)
    dr.text((16, 12), f"OA_HAND_SDF — ANALYTICAL 3D SDF MACRO LAB (6 x 400% VIEWS | ZERO VOXELS | {time.time()-t0:.1f}s)", fill=(242, 232, 200))
    for i, (lbl, im) in enumerate(tiles):
        r, c = divmod(i, 3)
        x0, y0 = c * cw, hdr + r * ch
        sheet.paste(im, (x0, y0))
        dr.rectangle([x0, y0, x0 + cw - 1, y0 + ch - 1], outline=(80, 92, 110), width=1)
        dr.rectangle([x0 + 4, y0 + 4, x0 + cw - 4, y0 + 28], fill=(22, 30, 38))
        dr.text((x0 + 10, y0 + 9), lbl, fill=(238, 228, 204))
    out_p = OUT_DIR / "lab_sdf_macro.jpg"
    sheet.save(out_p, quality=94)
    print(f"Saved: {out_p} in {time.time()-t0:.2f}s")


def render_live_body_sheet():
    """Verify LIVE integration of `oa_hand_sdf` directly on `oa_body4` character arms at 400% zoom!"""
    t0 = time.time()
    HS.install_into_oa_grip(res_free=170)
    R.register_character(
        "lab_greek_sdf",
        skin=SKIN, garment="#314B6E", belt="#8C6D32", belt_buckle="#D2A748",
        hair="#5E5A54", beard="#5E5A54", hair_style="short", beard_style="full",
        shoe="gallic", hem=-22.5,
    )
    W4 = R.W4

    staff_grip = HS.SDFGrip("hammer", props_builder=HS.prop_3d_staff(5.2, 0.165, "prop"), res=180)
    stylus_grip = HS.SDFGrip(
        "stylus_tripod", props_builder=HS.prop_3d_stylus("steel"),
        euler_fn=lambda side, d, f: HD.euler(-55 * d if side == "near" else 135 * d, 8, HS._screen_roll_deg(f)),
        res=180,
    )
    coin_grip = HS.SDFGrip(
        "pinch_coin", props_builder=HS.prop_3d_coin("steel"),
        euler_fn=lambda side, d, f: HD.euler(-62 * d if side == "near" else 125 * d, -4, HS._screen_roll_deg(f)),
        res=180,
    )

    z_bake = 6.2
    scenarios = [
        ("1. RELAXED HANG + OFFER (3D SDF)",   dict(arms={"near": {"rel": (12, 0.90), "wrist": 0.0, "hand": "relaxed"}, "far": {"rel": (62, 0.72), "wrist": 4.0, "hand": "offer"}})),
        ("2. POINT + OPEN (3D SDF)",           dict(arms={"near": {"rel": (64, 0.68), "wrist": 0.0, "hand": "point"},   "far": {"rel": (85, 0.82), "wrist": 0.0, "hand": "open"}})),
        ("3. CHEST + FIST (3D SDF)",           dict(arms={"near": {"rel": (42, 0.56), "wrist": 0.0, "hand": "chest"},   "far": {"rel": (78, 0.76), "wrist": 0.0, "hand": "fist"}})),
        ("4. STYLUS TRIPOD + CRADLE (3D SDF)", dict(arms={"near": {"rel": (52, 0.62), "wrist": 0.0, "hand": "relaxed"}, "far": {"rel": (76, 0.80), "wrist": 0.0, "hand": "card_cradle"}}, tool_b=(stylus_grip, z_bake, "rest"))),
        ("5. HANG + STAFF FIST (3D SDF)",      dict(arms={"near": {"rel": (10, 0.90), "wrist": 0.0, "hand": "relaxed"}, "far": {"rel": (66, 0.80), "wrist": 0.0, "hand": "relaxed"}}, tool_f=(staff_grip, z_bake, "rest"))),
        ("6. PINCH COIN + CUP (3D SDF)",       dict(arms={"near": {"rel": (62, 0.74), "wrist": 0.0, "hand": "relaxed"}, "far": {"rel": (74, 0.76), "wrist": 0.0, "hand": "cup"}}, tool_b=(coin_grip, z_bake, "rest"))),
    ]

    tiles = []
    for title, kw in scenarios:
        rig = W4.Rig(lambda t: 0.0, lambda t: 0.0, 1.0)
        st = rig.at(0.4)
        rgba = R.draw_frame_rgba(
            "lab_greek_sdf", st, kw["arms"], facing=1, expr="neutral",
            tool_f=kw.get("tool_f"), tool_b=kw.get("tool_b"),
            z=z_bake, ss=2, box=(170.0, 210.0), foot_x_frac=0.44, foot_bottom_cm=10.0,
        )
        bg = Image.new("RGBA", rgba.size, (236, 230, 216, 255))
        full = Image.alpha_composite(bg, rgba).convert("RGB")
        W_c, H_c = full.size
        z_img = z_bake * 2.0
        fx, fy = W_c * 0.44, H_c - 10.0 * z_img
        x0, y0 = int(fx - 36 * z_img), int(fy - 146 * z_img)
        x1, y1 = int(fx + 86 * z_img), int(fy - 48 * z_img)
        crop = full.crop((max(0, x0), max(0, y0), min(W_c, x1), min(H_c, y1))).resize((520, 418), Image.Resampling.LANCZOS)
        tiles.append((title, crop))

    cols, rows = 3, 2
    cw, ch, hdr = 520, 418, 44
    sheet = Image.new("RGB", (cols * cw, rows * ch + hdr), (22, 30, 38))
    dr = ImageDraw.Draw(sheet)
    dr.text((16, 12), f"OA_HAND_SDF — LIVE OA_BODY4 CHARACTER INTEGRATION (400% ZOOM | {time.time()-t0:.1f}s)", fill=(242, 232, 200))
    for i, (title, im) in enumerate(tiles):
        r, c = divmod(i, cols)
        x0, y0 = c * cw, hdr + r * ch
        sheet.paste(im, (x0, y0))
        dr.rectangle([x0, y0, x0 + cw - 1, y0 + ch - 1], outline=(80, 92, 110), width=1)
        dr.rectangle([x0 + 4, y0 + 4, x0 + cw - 4, y0 + 28], fill=(22, 30, 38))
        dr.text((x0 + 10, y0 + 9), title, fill=(238, 228, 204))
    out_p = OUT_DIR / "lab_sdf_body_context.jpg"
    sheet.save(out_p, quality=94)
    print(f"Saved: {out_p} in {time.time()-t0:.2f}s")


if __name__ == "__main__":
    render_macro_sheet()
    render_live_body_sheet()
