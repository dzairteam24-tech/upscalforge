"""OA_HAND_SDF — Permanent Unified Analytical 3D-SDF Hand & Prop-Grip Engine for Ordinary Ages V3.5.

Powered by the analytical super-ellipsoid 3D SDF raycaster (`db/hands.py` + `db/handsdf.py`),
calibrated specifically to Ordinary Ages V3.5 proportions, warm editorial ink (`#2A1A12`),
and cool directional shading (`cool_shade`):

  - ZERO voxel lumpiness (exact analytical super-ellipsoid ray-casting per pixel).
  - ZERO 2D capsule-sausage hacks or flipped wrists (true 3D L/R kinematics & `euler(yaw, pitch, roll)`).
  - ZERO ugly rectangular wrist blotches (exact wrist-cap clipping + seamless forearm alignment).
  - Works seamlessly for BOTH:
      1. Live 2D `oa_body4` / `v35_rig` character cards (`res=160..200`, ~40ms/hand, `OA_CARTOON` build).
      2. High-res 400% Macro Close-Up hands (`res=480..560`, e.g. E004 S08 carving `ARISTIDES` with
         3D bronze stylus + tailored `hands_sleeve` cuff, `OA_MACRO` build).
"""
from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Callable, Optional

import cairo
import numpy as np

# Ensure kids3D/kintsugi_horizon/engines (`db/hands.py` + `db/handsdf.py`) is importable without PYTHONPATH
_DB_ENGINES = Path(__file__).resolve().parents[4] / "kids3D" / "kintsugi_horizon" / "engines"
if _DB_ENGINES.is_dir() and str(_DB_ENGINES) not in sys.path:
    sys.path.insert(0, str(_DB_ENGINES))

from db import hands as HD
from db import ink
from oa_style import cool_shade

INKC = "#2A1A12"
LIGHT_SHADOW_DEFAULT = "#4A4A6A"

# Ordinary Ages anatomical builds (warmer, sturdier proportions matching oa_body4 characters!)
OA_CARTOON = HD.build(
    len=0.90, wid=1.18, boxy=0.34, tip=0.28,
    knuckle=0.96, palm=1.08, wrist=1.28, meat=1.10,
)
OA_MACRO = HD.build(
    len=0.96, wid=1.08, boxy=0.42, tip=0.38,
    knuckle=1.02, palm=1.04, wrist=1.08, meat=1.06,
)

# Custom Ordinary Ages 3D poses added cleanly alongside HD.POSES
OA_POSES = dict(
    HD.POSES,
    # True 3-point writing tripod: index arching cleanly over stylus, middle supporting underneath,
    # ring & little tucked softly below, opposing thumb pinching front side of shaft!
    stylus_tripod=HD.pose(
        index=(38, 48, 28, -2),
        middle=(52, 62, 34, 2),
        ring=(76, 94, 52, 2),
        little=(84, 96, 54, 4),
        thumb=(26, 48, -40, 20, 14),
        wrist=(-8, -6),
        cup=0.22,
    ),
    # Cupped shard/tablet cradle: fingers softly curled underneath, thumb opposing along upper-inner rim
    card_cradle=HD.pose(
        index=(26, 38, 22, -3),
        middle=(30, 42, 24, 0),
        ring=(34, 46, 26, 3),
        little=(38, 50, 28, 6),
        thumb=(30, 44, -28, 16, 12),
        wrist=(-6, 0),
        cup=0.36,
    ),
    # Earnest chest hand: softly together, gently curved toward chest
    chest=HD.pose(
        index=(12, 18, 10, -2),
        middle=(14, 20, 12, 0),
        ring=(18, 24, 14, 2),
        little=(22, 28, 16, 4),
        thumb=(28, 18, 22, 10, 8),
        wrist=(0, 0),
        cup=0.14,
    ),
    # Precision coin/key pinch: index + thumb tips kissing cleanly, other 3 fingers gracefully cascaded
    pinch_coin=HD.pose(
        index=(52, 58, 36, -1),
        middle=(30, 38, 20, 2),
        ring=(24, 30, 16, 5),
        little=(18, 26, 14, 8),
        thumb=(24, 44, -36, 26, 8),
        wrist=(-4, 0),
        cup=0.12,
    ),
)

POSE_ALIASES = {
    "palm": "open",
    "offer": "palm_up",
    "upturn": "palm_up",
    "cup": "palm_up",
    "fist_b": "fist",
    "point_b": "point",
    "hang": "relaxed",
    "receive": "palm_up",
}


def make_palette(skin: str = "#DCA880", light: Optional[dict] = None,
                 cuff: str = "#314B6E", prop: str = "#8F653A", steel: str = "#D4A65A") -> dict:
    sh_hex = light["shadow"] if (light and "shadow" in light) else LIGHT_SHADOW_DEFAULT
    skin_sh = cool_shade(skin, sh_hex, 0.28)
    cuff_sh = cool_shade(cuff, sh_hex, 0.36)
    cuff_lt = cool_shade(cuff, "#FFF4E0", 0.20)
    return dict(
        HD.PAL["day"],
        skin=skin,
        shade=skin_sh,
        line=INKC,
        nail=cool_shade(skin, "#FFF2DF", 0.34),
        nail_shade=cool_shade(skin, sh_hex, 0.14),
        cuff=cuff,
        cuff_shade=cuff_sh,
        cuff_light=cuff_lt,
        prop=prop,
        steel=steel,
    )


def _resolve_pose(pose):
    if isinstance(pose, dict):
        return pose
    if isinstance(pose, tuple) and len(pose) == 3:
        a = OA_POSES.get(POSE_ALIASES.get(str(pose[0]), str(pose[0])), OA_POSES["relaxed"])
        b = OA_POSES.get(POSE_ALIASES.get(str(pose[1]), str(pose[1])), OA_POSES["relaxed"])
        return HD.blend(a, b, float(np.clip(pose[2], 0.0, 1.0)))
    name = POSE_ALIASES.get(str(pose), str(pose))
    return OA_POSES.get(name, OA_POSES["relaxed"])


def _screen_roll_deg(hand_dir) -> float:
    """Convert screen-space direction `(dx, dy)` (with +Y down) into HD.euler roll degrees
    where roll=0 points fingers straight UP `(0, -1)` and roll>0 rotates CCW on screen."""
    dx, dy = float(hand_dir[0]), float(hand_dir[1])
    # World +Y is screen -Y (up), World +X is screen +X (right)
    wx, wy = dx, -dy
    return math.degrees(math.atan2(-wx, wy))


def _default_euler(side: str, facing: int, pose_name: str, hand_dir) -> np.ndarray:
    """Anatomically exact 3D orientation `(yaw, pitch, roll)` for a 2D character's near/far hand!

    Rules (canonical HD.euler(0,0,0) = BACK of hand to camera, fingers UP, R-hand thumb on LEFT):
      - Facing right (`d=+1`):
          * `near` hand = RIGHT (`'R'`), thumb points FORWARD (+X when hanging, -Y when reaching right).
            With R-hand back-to-camera (yaw=0), thumb is on -X (left). To put thumb on +X when hanging
            down (roll=180°), back-to-camera ALREADY puts thumb on +X! Check: rotate (thumb=-X, fingers=+Y)
            by 180° -> (thumb=+X, fingers=-Y)! YES!
          * `far` hand = LEFT (`'L'`), palm-to-camera (yaw=180°). With L-hand back-to-camera, thumb is on +X.
            Flip yaw=180° (palm-to-camera) -> thumb is on -X; rotate 180° (hanging down) -> thumb is on +X! YES!
      - Facing left (`d=-1`):
          * `near` hand = LEFT (`'L'`), back-to-camera (yaw=0).
          * `far` hand = RIGHT (`'R'`), palm-to-camera (yaw=180°).
    """
    roll = _screen_roll_deg(hand_dir)
    d = 1 if facing >= 0 else -1
    if side == "near":
        if pose_name in ("palm_up", "offer", "cup", "upturn", "receive"):
            # Natural 3/4 upturned offering palm (NO 180° snap!)
            yaw, pitch = (-58.0 * d, 16.0)
        elif pose_name in ("chest",):
            yaw, pitch = (-18.0 * d, -10.0)
        elif pose_name in ("fist", "fist_b"):
            yaw, pitch = (-20.0 * d, 10.0)
        else:
            yaw, pitch = (-16.0 * d, 6.0)
    else:
        if pose_name in ("palm_up", "offer", "cup", "upturn", "receive"):
            yaw, pitch = (180.0 - 42.0 * d, 18.0)
        elif pose_name in ("fist", "fist_b"):
            yaw, pitch = (180.0 - 22.0 * d, 12.0)
        else:
            yaw, pitch = (180.0 - 16.0 * d, 6.0)
    return HD.euler(yaw, pitch, roll)


def _clip_wrist_to_forearm(cel, W: np.ndarray, f: np.ndarray, z: float, hw_px: float):
    """Clip drawing cleanly to the forward half-plane starting just behind the wrist joint so the
    SDF forearm stub ends inside the real oa_body4 forearm with ZERO bottom-cap line!"""
    o = np.array([-f[1], f[0]])
    # Half-plane polygon starting 1.2*z behind wrist W and extending 35*z forward
    p0 = W - f * (1.0 * z) + o * (28.0 * z)
    p1 = W + f * (36.0 * z) + o * (28.0 * z)
    p2 = W + f * (36.0 * z) - o * (28.0 * z)
    p3 = W - f * (1.0 * z) - o * (28.0 * z)
    cel.clip(np.array([p0, p1, p2, p3]))


def draw_sdf_hand(
    cel,
    side: str,
    wrist_xy,
    hand_dir,
    pose="relaxed",
    z: float = 5.5,
    skin: str = "#DCA880",
    lw: float = 2.2,
    facing: int = 1,
    light: Optional[dict] = None,
    arm_end=None,
    res: int = 170,
    build: Optional[dict] = None,
    props_builder: Optional[Callable] = None,
    euler_override: Optional[np.ndarray] = None,
    cuff: Optional[dict] = None,
    nails: Optional[str] = None,
    marks: bool = False,
):
    """Render an analytical 3D SDF hand seamlessly attached to a 2D forearm (or standalone macro)."""
    if z < 0.8:
        return None
    W = np.asarray(wrist_xy, dtype=np.float64)
    f = np.asarray(hand_dir, dtype=np.float64)
    fn = float(np.hypot(f[0], f[1]))
    f = f / fn if fn > 1e-9 else np.array([1.0 if facing >= 0 else -1.0, 0.0])

    # Determine real anatomical L/R hand from (side, facing)
    d = 1 if facing >= 0 else -1
    lr = ("R" if d > 0 else "L") if side == "near" else ("L" if d > 0 else "R")

    pose_name = str(pose[0] if isinstance(pose, tuple) else pose)
    p_dict = _resolve_pose(pose)
    Rmat = euler_override if euler_override is not None else _default_euler(side, facing, pose_name, f)

    # 1 hand unit in db/hands.py = wrist -> middle knuckle (~9.2 cm; total hand ~19.3 cm)
    s_px = 9.2 * z
    # Short forearm stub when attached to oa_body4, full forearm when standalone macro with cuff
    arm_u = 2.0 if cuff is not None else 0.52
    bld = build or (OA_MACRO if cuff is not None else OA_CARTOON)

    # Pivot at exact wrist `(0, 0.04, 0)` so the SDF wrist lands directly on `W`!
    h = HD.Hand(
        p_dict, lr, R=Rmat, pos=(0.0, 0.0, 0.0), bld=bld, pivot=(0.0, 0.04, 0.0),
        arm=arm_u, cuff=cuff, nails=nails, marks=marks,
    )
    props = props_builder(h) if props_builder is not None else []

    # Tight screen-space bounding box around the hand for ultra-fast ray casting
    rad_px = 2.8 * s_px if cuff is None else 4.2 * s_px
    W_surf, H_surf = cel.surf.get_width(), cel.surf.get_height()
    clip_box = (
        max(0, int(W[0] - rad_px)),
        max(0, int(W[1] - rad_px)),
        min(W_surf, int(W[0] + rad_px)),
        min(H_surf, int(W[1] + rad_px)),
    )
    if clip_box[2] - clip_box[0] < 8 or clip_box[3] - clip_box[1] < 8:
        return None

    cam = HD.Cam(float(W[0]), float(W[1]), float(s_px), dist=7.5 if cuff is None else 6.0)
    light_vec = (-0.45 * d, 0.72, 0.65)
    g = HD.render([h], cam, light=light_vec, res=res, props=props, clip=clip_box)
    pal = make_palette(skin=skin, light=light)

    ink_w = float(np.clip(lw * (0.95 if cuff is not None else 0.86), 1.1, 3.6))
    if cuff is None:
        # Clip cleanly at the wrist plane so the SDF forearm stub vanishes seamlessly into oa_body4's arm!
        hw_px = float(arm_end[4]) if (arm_end is not None and arm_end[4] is not None) else (3.3 * z)
        _clip_wrist_to_forearm(cel, W, f, z, hw_px)
        HD.ink(cel, g, pal, w=ink_w, seed=7)
        cel.unclip()
    else:
        HD.ink(cel, g, pal, w=ink_w, seed=7)
    return g


# ---------------------------------------------------------------------------
# Universal 3D-SDF Prop Builders (Exact 3D Occlusion with Fingers!)
# ---------------------------------------------------------------------------
def prop_3d_staff(length_u: float = 3.8, radius_u: float = 0.165, g_name: str = "prop"):
    """Real 3D wooden staff passing cleanly through the clenched `hammer`/`grip` hand."""
    def _build(h: HD.Hand):
        # Center of grip across index..little metacarpals inside curled fingers
        p0 = h.world((-length_u * 0.5, 0.78, -0.32))
        p1 = h.world(( length_u * 0.5, 0.78, -0.32))
        return [HD.rod(p0, p1, radius_u, radius_u, g=g_name)]
    return _build


def prop_3d_stylus(g_name: str = "steel"):
    """Real 3D tapered bronze writing stylus seated cleanly ON TOP of the thumb-index V-web & tripod fingertips!"""
    def _build(h: HD.Hand):
        sk = h.sk
        idx_tip = sk.fr["index"][2].pt((0, sk.fr["index_L"][2] * 0.88, -0.08))
        mid_tip = sk.fr["middle"][2].pt((0, sk.fr["middle_L"][2] * 0.80, 0.08))
        th_tip  = sk.fr["thumb"][2].pt((0, sk.fr["thumb_L"][2] * 0.88, -0.06))
        pinch = idx_tip * 0.36 + th_tip * 0.38 + mid_tip * 0.26
        # Dorsal thumb-index V-web (purlicue saddle) so shaft rests ON TOP of web, never piercing palm!
        vweb = np.array([0.28, 0.72, 0.16])
        axis = HD.unit(vweb - pinch)  # pinch -> vweb (tip -> butt)
        p_tip  = h.world(pinch - axis * 0.72)
        p_neck = h.world(pinch - axis * 0.18)
        p_butt = h.world(vweb + axis * 1.35)
        return [
            HD.rod(p_tip,  p_neck, 0.016, 0.062, g=g_name),
            HD.rod(p_neck, p_butt, 0.062, 0.082, g=g_name),
        ]
    return _build


def prop_3d_coin(g_name: str = "steel"):
    """Real 3D silver coin pinched cleanly between thumb & index fingertips with face clearly visible."""
    def _build(h: HD.Hand):
        sk = h.sk
        idx_tip = sk.fr["index"][2].pt((0, sk.fr["index_L"][2] * 0.92, -0.05))
        th_tip  = sk.fr["thumb"][2].pt((0, sk.fr["thumb_L"][2] * 0.92, -0.03))
        mid = 0.5 * (idx_tip + th_tip) + np.array([0.04, 0.12, -0.06])
        # Orient coin flat face perpendicular to thumb-index pinch plane (facing camera cleanly!)
        ax = HD.unit(np.array([0.85, 0.10, 0.52]))
        p0 = h.world(mid - ax * 0.032)
        p1 = h.world(mid + ax * 0.032)
        return [HD.rod(p0, p1, 0.22, 0.22, g=g_name)]
    return _build


# ---------------------------------------------------------------------------
# Drop-in Adapter for `oa_body4` / `oa_grip` / `v35_rig`
# ---------------------------------------------------------------------------
class SDFGrip:
    """Declarative 3D-SDF prop grip descriptor for `oa_body4` / `v35_rig`."""
    grasp = True

    def __init__(self, pose: str, props_builder: Optional[Callable] = None,
                 euler_fn: Optional[Callable] = None, pre_draw: Optional[Callable] = None,
                 post_draw: Optional[Callable] = None, res: int = 180):
        self.pose = pose
        self.props_builder = props_builder
        self.euler_fn = euler_fn
        self.pre_draw = pre_draw
        self.post_draw = post_draw
        self.res = res


def install_into_oa_grip(res_free: int = 160):
    """Hook `oa_hand_sdf` cleanly into `oa_grip.draw_hand` and `oa_grip.draw_grasp`."""
    import oa_grip as G_
    import oa_handed6 as HD6

    old_hand = G_.draw_hand
    old_grasp = G_.draw_grasp

    def _draw_hand_sdf(cel, wrist, ang, u, pose, skin, light, lw, fy=1.0, arm_end=None):
        if str(pose) == "gone":
            HD6.GONE[0] = arm_end
            return None
        if str(pose).startswith("2d:"):            # an owner-approved 2D hand kept on purpose (P001 Lewis support hand, D-036)
            return old_hand(cel, wrist, ang, u, str(pose)[3:], skin, light, lw, fy, arm_end)
        side = HD6.SIDE[0]
        if side is None or u < 4.0:
            return old_hand(cel, wrist, ang, u, pose, skin, light, lw, fy, arm_end)
        z = float(u) * 1.4 / 19.0
        d = 1 if (HD6.D[0] or 1) >= 0 else -1
        f_dir = (math.cos(ang), math.sin(ang))
        p = (str(pose.a), str(pose.b), float(pose.k)) if hasattr(pose, "k") else str(pose)
        draw_sdf_hand(
            cel, side=side, wrist_xy=wrist, hand_dir=f_dir, pose=p,
            z=z, skin=skin, lw=lw, facing=d, light=light, arm_end=arm_end,
            res=res_free, marks=False, nails=None,
        )
        return None

    def _draw_grasp_sdf(cel, wrist, d, u, skin, light, lw, g, pc, tilt=0.12, arm_end=None):
        if isinstance(g, SDFGrip):
            side = HD6.SIDE[0] or "far"
            f_dir = arm_end[3] if (arm_end is not None and arm_end[3] is not None) else (1.0 if d > 0 else -1.0, 0.0)
            if g.pre_draw is not None:
                g.pre_draw(cel, wrist, f_dir, float(pc), lw, 1 if d >= 0 else -1)
            e_ov = g.euler_fn(side, 1 if d >= 0 else -1, f_dir) if g.euler_fn else None
            res_g = draw_sdf_hand(
                cel, side=side, wrist_xy=wrist, hand_dir=f_dir, pose=g.pose,
                z=float(pc), skin=skin, lw=lw, facing=1 if d >= 0 else -1,
                light=light, arm_end=arm_end, res=g.res,
                props_builder=g.props_builder, euler_override=e_ov, marks=False, nails=None,
            )
            if g.post_draw is not None:
                g.post_draw(cel, wrist, f_dir, float(pc), lw, res_g)
            return wrist
        return old_grasp(cel, wrist, d, u, skin, light, lw, g, pc, tilt, arm_end)

    G_.draw_hand = _draw_hand_sdf
    G_.draw_grasp = _draw_grasp_sdf
    G_._OA_HAND_SDF_INSTALLED = True
