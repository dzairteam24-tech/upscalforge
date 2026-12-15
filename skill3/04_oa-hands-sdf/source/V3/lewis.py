"""Lewis gun prop (drill D4, pilot P001) — drawn in the channel ink, held by the rig soldier (`soldier_rig.py`) through draw_man's `load` hook.

Local frame: cm, x along the barrel, y up, origin = top of the pistol grip. `draw_gun(pen, O, a)` / `draw_flash(pen, M, a, k, scale)`;
pen maps cm -> card px (`GPen` wraps the rig's ground mapping G). GUN['muzzle'|'eject'|'support'|'hold'] are the anchor points.
"""
from __future__ import annotations

import math

import numpy as np

PAL = dict(gun="#34362F", gun_dk="#22231F", gun_lt="#5B5E55", wood="#7A5232", wood_dk="#55371F", ink="#2B1D1C")


def rot(pts, ang, c=(0.0, 0.0)):
    ca, sa = math.cos(ang), math.sin(ang)
    a = np.atleast_2d(np.asarray(pts, float)) - c
    return np.c_[a[:, 0] * ca - a[:, 1] * sa, a[:, 0] * sa + a[:, 1] * ca] + c


def ell(cx, cy, rx, ry, n=48, a0=0.0, a1=2 * math.pi):
    t = np.linspace(a0, a1, n, endpoint=(a1 - a0) < 2 * math.pi - 1e-6)
    return np.c_[cx + rx * np.cos(t), cy + ry * np.sin(t)]


def _thick(center, w0, w1):
    c = np.asarray(center, float)
    d = np.gradient(c, axis=0)
    d /= np.maximum(np.hypot(d[:, 0], d[:, 1])[:, None], 1e-6)
    nrm = np.c_[-d[:, 1], d[:, 0]]
    w = np.linspace(w0, w1, len(c))[:, None] / 2
    return np.r_[c + nrm * w, (c - nrm * w)[::-1]]


# ---------------------------------------------------------------- the gun (local: x along the barrel, origin = top of the pistol grip)
# Lewis Mk I (.303), as issued to the RAA in 1932: 128 cm long. Wooden rifle butt with a slim wrist; receiver with the leaf rear sight;
# the 47-round pan on top; a FAT finned cooling shroud (~11 cm across, far wider than the receiver) that ends in a forward CONE
# around the muzzle; the bare barrel tip with front sight; bipod folded under the cone; pistol grip + trigger guard under the receiver.
# Held from the hip (owner-approved look, P001 v2; D-033): LEFT (near) hand on the pistol grip; RIGHT (far) hand cradles the shroud
# from below, drawn behind the gun exactly as in v2 (owner: 'beautiful and clean', D-036).
def gun_parts():
    return dict(
        stock=np.array([[-11, 9.6], [-30, 8.4], [-47, 7.6], [-51, 8.2], [-53, -7.5], [-48, -8.8], [-30, -3.0], [-15, -0.6], [-11, 0.2]], float),
        receiver=np.array([[-12, 0], [-12, 10], [21, 10], [23, 8.6], [23, 0]], float),
        grip=np.array([[-1.5, 0.2], [4.0, 0.2], [1.6, -11.5], [-4.6, -11.0]], float),
        guard=np.array([[5.0, 0.0], [9.5, -4.2], [6.5, -6.6], [1.4, -6.2]], float),
        trigger=np.array([[4.6, 0], [6.4, -3.8], [5.2, -4.2], [3.6, -0.6]], float),
        shroud=np.array([[22, -2.2], [22, 12.6], [69, 12.6], [84, 7.9], [84, 3.1], [69, -2.2]], float),
        barrel=np.array([[84, 4.0], [84, 7.0], [94, 6.9], [94, 4.1]], float),
        muzzle=np.array([95.0, 5.5]),
        eject=np.array([12.0, 2.0]),
        support=np.array([38.0, -2.0]),     # FAR hand under the shroud: the owner-approved v2 point (D-036)
        hold=np.array([-0.8, -5.0]),        # NEAR (left) hand: on the pistol grip
    )


GUN = gun_parts()
HOLD = "near:grip far:under_shroud v2"   # what a baker declares in check.hold: near->hold (SDF hammer), far->support (2d:fist, v2)


def draw_gun(pen, O, a, bipod_folded=True):
    T = lambda p: rot(np.asarray(p, float), a) + O
    pen.shape(T(GUN["stock"]), PAL["wood"])
    pen.line(T([[-44, 4.5], [-16, 3.5]]), 0.2, col=PAL["wood_dk"], alpha=0.6)            # grain
    pen.shape(T(np.array([[-51, 8.2], [-53.6, 8.0], [-55.6, -7.3], [-53, -7.5]])), PAL["gun_dk"], 0.3)   # steel butt plate
    pen.shape(T(GUN["grip"]), PAL["wood"])
    pen.line(T(GUN["guard"]), 0.42, col=PAL["gun_dk"])                                   # trigger guard loop
    pen.shape(T(GUN["trigger"]), PAL["gun_dk"], 0.25)
    pen.shape(T(GUN["receiver"]), PAL["gun"])
    pen.shape(T(np.array([[-7, 10], [-7, 13.6], [-4.6, 13.6], [-4.6, 10]])), PAL["gun_dk"], 0.28)   # leaf rear sight
    pen.shape(T(GUN["shroud"]), PAL["gun"])
    for y in (0.6, 3.4, 6.2, 9.0, 11.4):                              # the radiator fins, seen as long grooves
        pen.line(T([[27, y], [67, y]]), 0.2, col=PAL["gun_lt"], alpha=0.75)
    for x in (24.5, 67.5):                                            # clamp rings at both ends of the radiator
        pen.line(T([[x, -2.0], [x, 12.4]]), 0.5, col=PAL["gun_dk"])
    pen.fill(T([[22, 10.8], [22, 12.6], [69, 12.6], [69, 10.8]]), PAL["gun_lt"], 0.45)   # sky light on the top
    pen.fill(T([[69, 12.6], [84, 7.9], [84, 6.4], [69, 10.8]]), PAL["gun_lt"], 0.3)      # ... and on the cone
    pen.shape(T(GUN["barrel"]), PAL["gun_dk"], 0.32)
    pen.shape(T(np.array([[91.5, 3.4], [91.5, 7.6], [94.5, 7.4], [94.5, 3.6]])), PAL["gun_dk"], 0.3)   # muzzle ring
    pen.line(T([[89.5, 7.0], [89.5, 9.4]]), 0.45, col=PAL["gun_dk"])                    # front sight post
    if bipod_folded:                                                  # the folded bipod legs
        pen.line(T([[71, -0.6], [47, -4.2]]), 0.55, col=PAL["gun_dk"])
        pen.line(T([[70, -1.2], [45, -5.4]]), 0.45, col=PAL["gun_dk"])
    pen.fill(T(ell(71, -0.8, 2.0, 1.6, n=12)), PAL["gun_dk"])          # bipod clamp
    pen.line(T([[16, 0], [16, -2.4]]), 0.5, col=PAL["gun_dk"])                           # cocking handle
    pen.fill(T(ell(16, -3.0, 1.3, 1.1, n=12)), PAL["gun_dk"])
    # the pan magazine on top, edge-on with a little top view, its hub on a post
    c = T([[6, 15.2]])[0]
    pan = rot(ell(0, 0, 14.5, 3.8, n=40), a) + c
    pen.fill(rot(ell(0, -1.5, 14.5, 3.8, n=40), a) + c, PAL["gun_dk"])
    pen.shape(pan, PAL["gun"], 0.38)
    for k in range(-3, 4):
        pen.line(rot(np.array([[k * 3.7, -3.3 + abs(k) * 0.35], [k * 2.6, 0.4]]), a) + c, 0.16, col=PAL["gun_lt"], alpha=0.8)
    pen.fill(rot(ell(0, 0.2, 2.6, 1.0, n=16), a) + c, PAL["gun_lt"])
    pen.line(T([[1, 10], [1, 12.4]]), 0.4)
    pen.line(T([[11, 10], [11, 12.4]]), 0.4)


def draw_flash(pen, M, a, k, scale=1.0):
    """A crisp ink-style star on shot frames (shape varies per shot so the burst never repeats the same frame)."""
    rng = np.random.default_rng(100 + k)
    n = 7
    pts = []
    for j in range(2 * n):
        ang = a + (j / (2 * n)) * 2 * math.pi + rng.uniform(-0.12, 0.12)
        r = (rng.uniform(22, 34) if j % 2 == 0 else rng.uniform(6, 9))
        if j % 2 == 0 and abs(((ang - a + math.pi) % (2 * math.pi)) - math.pi) < 0.5:
            r *= 1.7                                                  # longest spikes forward
        pts.append(M + np.array([math.cos(ang), math.sin(ang)]) * r * scale + np.array([math.cos(a), math.sin(a)]) * 3 * scale)   # c4: rooted on the muzzle (review: detached)
    pts = np.array(pts)
    pen.fill(pts, "#FFD66B")
    pen.fill((pts - pts.mean(0)) * 0.5 + pts.mean(0), "#FFF6D8")
    pen.line(pts, 0.32, col="#B8562A", closed=True)




class GPen:
    """cm in the gun's world (forward, height from his feet) -> card px through the rig's G; same API as the old Pen."""

    def __init__(self, cel, G, z):
        self.c, self.G, self.z = cel, G, z

    def P(self, pts):
        return np.array([self.G(p) for p in np.atleast_2d(np.asarray(pts, float))])

    def fill(self, pts, col, alpha=1.0):
        self.c.fill(self.P(pts), col, alpha)

    def line(self, pts, w, col=PAL["ink"], closed=False, alpha=1.0):
        self.c.line(self.P(pts), w=w * self.z, col=col, closed=closed, alpha=alpha, seed=0, tremor=0.0, taper=(0.25, 0.25))

    def shape(self, pts, col, w=0.42):
        self.fill(pts, col)
        self.line(pts, w, closed=True)
