"""Code-drawn pill characters (oa_pill_code.py) with OUR OLD LIMBS (x005 v9, the owner's request 2026-12-06): the old rig's IK arms
and five-finger hands (oa_rig.draw_ik_limb, oa_hands.draw_oa_hand, the same as style 2 / oa_bean2.arm) and short legs with bare feet
(oa_rig.draw_historical_shoe kind='bare'), instead of the thin ink arms. Everything is drawn by code.

  draw_pill2(cel, 'ea', foot_x, foot_y, H_px, facing=-1, expr='smug', mouth=m, blink=b, breath=br, nod=n, tilt=tl, lean=l, pop=p,
             arm_f=(x, y)|None, arm_b=(x, y)|None, hand_f='open', hand_b='relaxed', prop_f=None, prop_b=None)

As in oa_bean2: arm_f is the FAR arm (its shoulder tucked behind the body, drawn before it), arm_b the NEAR arm (drawn last);
targets are frame pixels, None = hanging. The legs take the bottom LEG of the height; the pill body and head are drawn above them.
"""
import math

import cairo
import numpy as np

import oa_pill_code as P
from oa_bean2 import LIGHT, LEG
from oa_rig import draw_ik_limb, solve_ik2, draw_historical_shoe
from oa_hands import draw_oa_hand, compute_thumb_side, draw_sandwich_grip, _draw_overlay_digit
from oa_style import cool_shade, rot2
import oa_pill_face2  # owner 2026-12-06: the new mouth, beards and hair are the default
oa_pill_face2.install()

T3 = 0.63                                   # three-quarter turn (yaw 0.35, as in the scenes)
# shoulders in figure units (figure faces left): the far one tucked behind the body edge, the near one on the edge, lower
# the shoulders of the OLD bean (oa_bean2.arm), mapped onto this body: the near one at 80 % of the body's half-width, 77 % up the body;
# the far one at 70 %, 88 % up, tucked behind the body (owner 2026-12-06: 'the hand as it was here', the v6 picture)
FAR_SH, NEAR_SH = (-11.7, -58.3), (14.8, -54.8)                # owner 2026-12-06: only the side (near) arm raised 4, then 1 closer to the body
SH_CAP = True                               # the arm's round top is outlined in ink, not blended (owner 2026-12-06)
SH_DROP, SH_RIGHT = 0.0, 0.0                # owner's tuning (figure units): shoulders lowered by SH_DROP, moved SH_RIGHT toward the front in figure units (the same on every man, whichever way he faces)


def elbow_pick(sh, tgt, L_ua, L_fa, d):
    """The IK solution a real elbow allows: the elbow points BACK and DOWN, the forearm folds forward / up. In screen
    coordinates (y down) that is cross(wrist - shoulder, elbow - shoulder) * facing > 0, the same sign for a hanging arm
    (elbow behind), a forward reach (elbow under) and a raised fist (elbow down-forward).
    Owner 2026-12-06: "why is the hand reversed here?" - the old rule (the LOWER elbow) bent a hanging arm the wrong
    way, so the forearm and hand pointed backward."""
    e1, w1 = solve_ik2(sh, tgt, L_ua, L_fa, bend_sign=1)
    e2, w2 = solve_ik2(sh, tgt, L_ua, L_fa, bend_sign=-1)
    def ok(e, w):
        return ((w[0] - sh[0]) * (e[1] - sh[1]) - (w[1] - sh[1]) * (e[0] - sh[0])) * d
    return (e1, w1) if ok(e1, w1) >= ok(e2, w2) else (e2, w2)


def _arm(cel, sh, tgt, kind, prop, side, far, H, s, skin, lw, torso_mid, d, tool=None):
    L_ua, L_fa = 108.0 * s * 0.86, 98.0 * s * 0.86
    wrist, acted = 0.0, isinstance(tgt, dict)
    if isinstance(tgt, dict):                                    # oa_gesture: (angle from straight down, + forward; reach) from the REAL shoulder
        a_, r_ = tgt['rel']
        wrist = math.radians(tgt.get('wrist', 0.0))
        tgt = (sh[0] + d * (L_ua + L_fa) * r_ * math.sin(math.radians(a_)), sh[1] + (L_ua + L_fa) * r_ * math.cos(math.radians(a_)))
    if tgt is None:
        tgt = (sh[0] + side * (13.0 if far else 15.0) * s, sh[1] + (178.0 if far else 172.0) * s)
    el, wr = solve_ik2(sh, tgt, L_ua, L_fa, bend_sign=-side)
    if (el[0] - sh[0]) * side < -0.02 * H:                       # a hanging arm's elbow points out, away from the body
        el, wr = solve_ik2(sh, tgt, L_ua, L_fa, bend_sign=side)
    if tgt[1] > sh[1]:                                           # a hand below the shoulder never has its elbow up in the air
        e1, w1 = solve_ik2(sh, tgt, L_ua, L_fa, bend_sign=1)
        e2, w2 = solve_ik2(sh, tgt, L_ua, L_fa, bend_sign=-1)
        if abs(e1[1] - e2[1]) > 0.05 * H:
            el, wr = (e1, w1) if e1[1] > e2[1] else (e2, w2)
    if acted:                                                    # an acted arm bends like a real elbow (skill oa-arm-acting)
        el, wr = elbow_pick(sh, tgt, L_ua, L_fa, d)
    _, Tn = draw_ik_limb(cel, np.asarray(sh), el, wr, 44.0 * s, 37.0 * s, 28.0 * s, skin, LIGHT, lw=lw * 1.05)
    if SH_CAP:                                                   # the owner: the top of the arm keeps its ink line (no blend into the body)
        c = cel.ctx
        u = math.atan2(el[1] - sh[1], el[0] - sh[0])               # the arm's direction; the cap is the half circle opposite it
        c.save()
        c.new_path()
        c.arc(sh[0], sh[1], 22.0 * s, u + math.pi / 2, u + 3 * math.pi / 2)
        c.set_source_rgb(*P.OUTL); c.set_line_width(lw * 1.05); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
        c.restore()
    ang = math.atan2(Tn[-1, 1], Tn[-1, 0])
    ft = compute_thumb_side(wr, ang, torso_mid, facing=d)
    ang -= d * wrist                                             # + wrist = the hand tips forward / up
    if tool is not None:                                         # a held object (owner 2026-12-06: 'in the palm, not on the arm')
        cel.ctx.save()
        _hold(cel, wr, tool, s, skin, lw, ft, d)
        cel.ctx.restore(); cel.ctx.new_path()                    # a held thing's leftover path must not join the body's clip (it hid the body)
        return wr
    if prop is not None:
        prop(cel, wr, ang, 'under')
    draw_oa_hand(cel, wr, ang, HAND_REAL_CM * HAND_K / 1.4 * H_OF(s), skin=skin, light=LIGHT, gesture={'open': 'palm'}.get(kind, kind), flip_thumb=ft, lw=lw)
    if prop is not None:
        prop(cel, wr, ang, 'over')
    cel.ctx.new_path()
    return wr


def H_OF(s):
    return s * 640.0 / 175.0                                     # px per cm of this figure


def _hold(cel, wr, tool, s, skin, lw, ft, d):
    """How a hand holds a thing depends on the thing (owner 2026-12-06). tool = (draw, px_per_cm, mode); the thing is drawn at its REAL
    cm size (px_per_cm) by draw(cel, centre, angle, px_per_cm, lw).
    'flat': a flat thing the size of a phone (the clay tablet): held like a phone, upright with its top leaning toward where he faces
            (the wrist bends to it), the fingers BEHIND it, its face to us, the thumb IN FRONT over its edge.
    'rest': a small heavy thing being shown (a copper ingot): it lies on the open palm, palm up, fingers forward.
    'fist': a handle (the rig's 3-layer grip: palm behind, the thing, curled fingers over it)."""
    fn, pc, mode = tool
    pc = pc * HAND_K                                             # the held thing and the hand share the cartoon factor
    u = HAND_REAL_CM * HAND_K / 1.4 * (H_OF(s))                  # hand length 1.4 u = 19 cm x K
    if mode == 'fist':
        draw_sandwich_grip(cel, wr, math.atan2(0.0, d), u, lambda c2, g, a, uu, ft_: fn(c2, g, a, pc, lw * 0.8), skin=skin, light=LIGHT,
                           grip_mode='fist_grip', flip_thumb=ft, lw=lw)
        return
    sk_sh = cool_shade(skin, LIGHT['shadow'] if LIGHT else '#4A4A6A', 0.24)
    hw = float(np.clip(min(lw * 0.78, u * 0.095), 1.1, 3.0))
    w = np.asarray(wr, float)
    if mode == 'flat':
        ang = -math.pi / 2 + d * 0.22
        draw_oa_hand(cel, w, ang, u, skin=skin, light=LIGHT, gesture='fist', flip_thumb=ft, lw=lw)        # the fingers, behind it
        fn(cel, w + 0.80 * u * np.array([math.cos(ang), math.sin(ang)]), ang, pc, lw * 0.8)

        def to_world(P):
            P = np.asarray(P, float).copy(); P[:, 0] *= u; P[:, 1] *= u * ft
            return rot2(P, ang, (0.0, 0.0)) + w
        _draw_overlay_digit(cel, to_world, (0.34, 0.30), -16.0, 0.50, 0.23, -14.0, skin, sk_sh, hw)       # the thumb, in front
        return
    ang = math.atan2(0.12, d)                                    # 'rest': fingers forward, a little down; the palm faces up
    draw_oa_hand(cel, w, ang, u, skin=skin, light=LIGHT, gesture='palm', flip_thumb=ft, lw=lw)
    fn(cel, w + 0.62 * u * np.array([math.cos(ang), math.sin(ang)]) + np.array([0.0, -0.20 * u]), 0.0, pc, lw * 0.8)   # in the middle of the palm


EA_SHAWL = 'A'
HAND_REAL_CM = 19.0     # an adult man's hand, wrist to fingertip
HAND_K = 1.0            # owner 2026-12-06: cartoon size for hands AND what they hold, ONE factor, so a held thing is clear; their real ratio stays


def _poly(c, pts):
    c.new_path(); c.move_to(*pts[0])
    for q in pts[1:]:
        c.line_to(*q)
    c.close_path()


def _panel(c, x0, x1, y0, y1, side):
    """A hanging cloth end: top edge follows the shoulder (higher toward the neck), the sides bow a little, the bottom is straight."""
    inner, outer = (x0, x1) if side > 0 else (x1, x0)
    c.new_path()
    c.move_to(inner, y0)
    c.curve_to(inner + (outer - inner) * 0.35, y0 + 0.6, outer - (outer - inner) * 0.15, y0 + 3.0, outer, y0 + 6.5)
    c.curve_to(outer + 0.3 * side, y0 + 20, outer - 0.2 * side, y1 + 14, outer - 0.6 * side, y1)
    c.line_to(inner + 0.5 * side, y1)
    c.curve_to(inner + 0.4 * side, y1 + 16, inner - 0.3 * side, y0 + 18, inner, y0)
    c.close_path()


def _cloth(c, path, x0, x1, y0, y1, col, lx, folds, border):
    """Rich wool: a cast shadow on what is under it, lit base, soft fold bands, wool texture, a woven border, ink outline."""
    c.save(); c.translate(0.9, 1.3); path(); c.set_source_rgba(0.12, 0.04, 0.03, 0.30); c.fill(); c.restore()
    path(); p = c.copy_path()
    P._lit(c, col, lx, (x0 + x1) / 2, y0 + (y1 - y0) * 0.35, max(x1 - x0, y1 - y0) * 0.6, lit=1.16, dark=0.80); c.fill()
    c.save(); c.append_path(p); c.clip()
    if folds:
        g = cairo.LinearGradient(x0, 0, x1, 0)
        n = folds * 2
        for i in range(n + 1):
            k = i / n
            if i % 2:
                g.add_color_stop_rgba(k, *P.sh(col, 0.62), 0.55)
            else:
                g.add_color_stop_rgba(k, *P.sh(col, 1.25), 0.30)
        c.set_source(g); c.paint()
        for i in range(folds):                                  # the crease in each dark band
            x = x0 + (x1 - x0) * (2 * i + 1) / n
            c.new_path(); c.move_to(x - 0.4, y0 + 4); c.curve_to(x + 0.3, y0 + (y1 - y0) * 0.4, x + 0.4, y0 + (y1 - y0) * 0.7, x + 0.2, y1)
            P._stroke(c, 0.35, P.sh(col, 0.45), 0.55)
    v = cairo.LinearGradient(0, y0, 0, y0 + 7)                 # shade under the fold-over at the top
    v.add_color_stop_rgba(0, *P.sh(col, 0.55), 0.55); v.add_color_stop_rgba(1, *P.sh(col, 0.55), 0.0)
    c.set_source(v); c.paint()
    c.rectangle(x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6); P._texture(c, 'wool')
    if border:                                                  # a woven band along every edge, as on Mesopotamian fringed cloth
        bc = '#7A2410'
        c.append_path(p); c.set_line_width(3.6); c.set_source_rgba(*P.OUTL, 0.55); c.stroke()
        c.append_path(p); c.set_line_width(3.0); c.set_source_rgb(*P.sh(bc, 1.0)); c.stroke()
        c.append_path(p); c.set_line_width(1.5); c.set_dash([0.55, 0.85]); c.set_source_rgba(*P.sh(col, 1.2), 0.9); c.stroke(); c.set_dash([])
    c.restore()
    c.append_path(p); P._stroke(c, 0.45)


def _tassels(c, x0, x1, y, h, col):
    """Knotted tassels (bunches of wool strands), every 1.45 units."""
    n = int((x1 - x0) / 1.45)
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / max(1, n)
        hh = h * (0.9 + 0.1 * ((i * 5) % 3) / 2)
        c.new_path(); c.move_to(x - 0.55, y + 0.9); c.curve_to(x - 0.7, y + hh * 0.6, x - 0.35, y + hh, x, y + hh)
        c.curve_to(x + 0.35, y + hh, x + 0.7, y + hh * 0.6, x + 0.55, y + 0.9); c.close_path()
        q = c.copy_path()
        c.set_source_rgb(*P.sh(col, 0.95 if i % 2 else 1.08)); c.fill()
        c.new_path(); c.move_to(x, y + 1.2); c.line_to(x, y + hh * 0.95); P._stroke(c, 0.15, P.sh(col, 0.6), 0.7)
        c.append_path(q); P._stroke(c, 0.18, P.OUTL, 0.75)
        P._ell(c, x, y + 0.9, 0.62, 0.48); c.set_source_rgb(*P.sh('#7A2410', 1.0)); c.fill_preserve(); P._stroke(c, 0.15, P.OUTL, 0.8)


def _shawl2(c, L, lx, swing):
    """ONE cloth (owner 2026-12-06: 'it looks like two shawls'). Ea-nasir's is oa_pill_code's (over the near shoulder, hanging down his
    side). Nanni's: one end hangs from the near shoulder down his side (drawn first, under), the rest crosses the chest from the same
    shoulder to the far side, where it goes round behind him (it ends ON the body's edge, never past it)."""
    col = L['shawl']
    if L['shawl_kind'] == 'shoulder':                           # Ea-nasir: a rich wool shawl (EA_SHAWL 'A' one end down the chest, 'B' a stole)
        c.save()
        c.translate(10, -60); c.rotate(swing); c.translate(-10, 60)
        if EA_SHAWL == 'B':                                    # the collar round the back of the neck, under the beard
            _cloth(c, lambda: _poly(c, [(-19, -60), (-12, -67.5), (0, -69), (12, -67.5), (21, -60), (16, -58), (0, -61.5), (-15, -58)]), -19, 21, -69, -58, col, lx, 0, False)
            _cloth(c, lambda: _panel(c, -16.5, -5.5, -60.5, -19.5, -1), -16.5, -5.5, -60, -19.5, col, lx, 3, True)
            _tassels(c, -15.6, -6.4, -19.8, 4.2, col)
        else:                                                  # the part over the shoulder (its lower edge is the fold line)
            _cloth(c, lambda: _poly(c, [(1.5, -66.8), (9, -69.2), (17, -67.5), (23, -58), (18.5, -56), (12, -60.2), (2, -63)]), 1.5, 23, -69, -56, col, lx, 0, False)
        _cloth(c, lambda: _panel(c, 3.6, 18.5, -62.5, -19.5, 1), 3.6, 18.5, -62.5, -19.5, col, lx, 4, True)
        _tassels(c, 4.4, 17.6, -19.8, 4.2, col)
        c.restore()
        return
    if L['shawl_kind'] != 'diagonal':
        return P._shawl(c, L, lx, swing)
    # the hanging end, from the near shoulder down the side
    c.save()
    c.translate(17, -58); c.rotate(swing); c.translate(-17, 58)
    c.new_path()
    c.move_to(12.5, -64); c.curve_to(16, -66, 20.5, -63, 21.8, -58)
    c.curve_to(22.6, -46, 22.6, -34, 22.2, -21.5)
    c.line_to(14.6, -20.8)
    c.curve_to(15.0, -34, 14.4, -48, 13.0, -58); c.close_path()
    p = c.copy_path()
    P._lit(c, col, lx, 18, -40, 20, lit=1.1, dark=0.70); c.fill()
    c.save(); c.append_path(p); c.clip(); c.rectangle(10, -68, 15, 50); P._texture(c, 'wool')
    for x in (16.2, 18.2, 20.2):
        c.new_path(); c.move_to(x - 0.6, -58); c.curve_to(x + 0.3, -46, x - 0.2, -32, x, -22); P._stroke(c, 0.45, P.sh(col, 0.68), 0.45)
    c.restore()
    c.append_path(p); P._stroke(c, 0.42)
    P._fringe(c, 14.8, 22.0, -21.2, 3.6, col, step=0.85)
    c.restore()
    # across the chest, from the near shoulder to the far side; its far end follows the body's round edge
    c.new_path()
    c.move_to(7, -67); c.curve_to(14, -68.5, 21, -64.5, 21.8, -58)
    c.curve_to(10, -50, -5, -45.5, -19.4, -45.2)
    c.curve_to(-20.2, -48.5, -20.2, -51.5, -19.6, -54.6)
    c.curve_to(-8, -55, 1.5, -59.5, 7, -67); c.close_path()
    p = c.copy_path()
    P._lit(c, col, lx, 0, -56, 24, lit=1.15, dark=0.74); c.fill()
    c.save(); c.append_path(p); c.clip(); c.rectangle(-25, -72, 50, 30); P._texture(c, 'wool')
    for k in range(4):
        c.new_path(); c.move_to(18 - k * 2, -63 + k * 1.2); c.curve_to(8 - k * 2, -55 + k * 1.6, -6, -50.5 + k * 1.3, -19, -51.5 + k * 1.9)
        P._stroke(c, 0.55, P.sh(col, 0.65), 0.45)
    c.restore()
    c.append_path(p); P._stroke(c, 0.42)


def draw_pill2(cel, who, fx, fy, H, facing=-1, expr='neutral', mouth=None, blink=0.0, breath=0.0, nod=0.0, tilt=0.0, lean=0.0, pop=0.0,
               arm_f=None, arm_b=None, hand_f='relaxed', hand_b='relaxed', prop_f=None, prop_b=None, walk=None, tool_f=None, tool_b=None, **_):
    L = P.LOOK[who]
    d = 1 if facing >= 0 else -1
    mir = -float(d)                                            # the figure is drawn facing left
    lx = -1.0 * mir
    skin = L['skin']
    s = H / 640.0
    lw = max(1.8, H * 0.0055)
    bot = fy - LEG * H
    c = cel.ctx
    # ---- legs and bare feet (old rig), under the body
    for i, side in enumerate((d, -d)):
        hip = np.array([fx + side * 0.085 * H * (1 - 0.25 * T3), bot - 0.03 * H])
        ank = np.array([fx + side * 0.075 * H + d * 0.01 * H, fy - 20.0 * s])
        span = float(np.hypot(*(ank - hip)))
        if walk is not None:                                   # a walk: walk = cycles travelled; each foot swings forward lifted, back flat
            a = 2 * math.pi * walk + i * math.pi
            ank = ank + np.array([d * 0.06 * H * math.sin(a), -0.035 * H * max(0.0, math.cos(a))])
        kn, ank = solve_ik2(hip, ank, span * 0.53, span * 0.53, bend_sign=-d)
        draw_ik_limb(cel, hip, kn, ank, 54.0 * s, 42.0 * s, 30.0 * s, skin, LIGHT, lw=lw * 1.1)
        draw_historical_shoe(cel, ank, s, facing=d, kind='bare', skin=skin, light=LIGHT, lw=lw)
    # ---- the body's transform (figure units: height 100 above the legs)
    su = H * (1.0 - LEG) / 100.0
    base = cairo.Matrix(*c.get_matrix())
    c.save()
    c.translate(fx, bot)
    c.rotate(facing * lean * 0.06 + 0.09 * tilt)
    c.scale(su * mir, su)
    c.scale(1.0 - 0.035 * pop, 1.0 + 0.010 * breath + 0.05 * pop)
    m = cairo.Matrix(*c.get_matrix())
    c.restore()
    inv = cairo.Matrix(*base); inv.invert()

    def scr(x, y):
        return np.array(inv.transform_point(*m.transform_point(x, y)))
    torso_mid = scr(0, -35)
    # ---- the FAR arm, behind the body
    def shp(p):
        return scr(float(np.clip(p[0] - SH_RIGHT, -16.0, 16.0)), p[1] + SH_DROP)     # never off the body's edge
    wf = _arm(cel, shp(FAR_SH), arm_f, hand_f, prop_f, d, True, H, s, skin, lw, torso_mid, d, tool_f)
    # ---- body, shawl, head (oa_pill_code)
    c.save()
    c.set_matrix(m)
    P._body(c, L, lx, breath)
    c.save()                                                    # the shawl stays INSIDE the body's outline: no hump on the shoulder or the back
    P._pill(c, P.BODY['x'], P.BODY['top'], P.BODY['rtop'], P.BODY['rbot']); c.clip()
    _shawl2(c, L, lx, -0.05 * lean * facing * mir + 0.06 * pop)
    c.restore()
    P._pill(c, P.BODY['x'], P.BODY['top'], P.BODY['rtop'], P.BODY['rbot'])
    P._stroke(c, 0.45)
    c.save()
    c.translate(*P.NECK); c.rotate(0.05 * nod + tilt); c.translate(-P.NECK[0], -P.NECK[1] + 0.8 * nod)
    P._head(c, L, lx, expr, mouth, blink)
    c.restore()
    c.restore()
    # ---- the NEAR arm, in front of everything
    wb = _arm(cel, shp(NEAR_SH), arm_b, hand_b, prop_b, -d, False, H, s, skin, lw, torso_mid, d, tool_b)
    return {'f': tuple(wf), 'b': tuple(wb)}
