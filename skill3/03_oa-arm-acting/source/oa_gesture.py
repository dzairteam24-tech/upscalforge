"""Arm acting for the pill men: the gesture engine of the skill oa-arm-acting (Engine/channel/skills/oa-arm-acting/SKILL.md).

A Track is one arm's acting: key poses that are REACHED on their words, each with a kind (snap / hit / soft / reach / drop) that
sets its anticipation, move, spacing and settle in frames. The hand moves in polar coordinates around ITS shoulder (so every path
is an arc), the arm folds mid-swing (the elbow leads), the hand angle hangs on a spring (drag + follow-through), the hand shape
changes late in the swing, holds keep moving a little, and a free arm breathes and swings with the walk. Nothing is random.

  far = Track('far', [(t_word, 'fist_up', 'snap'), (t2, 'hang', 'drop')])
  out = far(t, breath=a['breath'], walk=walk_cycles)   ->  {'rel': (angle_deg, reach), 'wrist': deg, 'hand': 'fist'}

draw_pill2 turns 'rel' into a target from the REAL shoulder (so the hand rides with lean and pop).
"""
import math

import numpy as np

FPS = 30.0
ARM = 48.5                                                   # shoulder to wrist, cm (oa_pill_limbs: (108 + 98) * 0.86 figure px)
SH = {'far': (18.7, 108.3), 'near': (-23.6, 102.8)}          # shoulders in body cm (forward of the body centre, height), FAR_SH / NEAR_SH
HANG = {'far': (4.0, 0.97), 'near': (-5.0, 0.97)}            # the hanging arm (angle from straight down, + = forward; reach)

# pose: (forward cm, height cm, hand shape, wrist deg, why). wrist: + bends the hand further the way the arm RAISES (from a raised arm
# that is BACKWARD, toward the head): keep |wrist| <= 15; 0 = the hand straight on the forearm (owner 2026-12-06: 'the hands look reversed')
POSES = {
    # the free (far) hand, seen past the body's front edge (32 cm)
    'palm_up':      (38, 88, 'palm', 10, 'an open empty hand: "what?" / "nothing"'),
    'receive':      (44, 92, 'palm', 10, 'reaching out palm up to be given something'),
    'offer':        (46, 96, 'palm', 5, 'holding out the hand to the other man: "take them"'),
    'offer_beat':   (47, 89, 'palm', 0, 'the offer pressed down on a stressed word'),
    'point':        (58, 112, 'point', 0, 'pointing away: "go away!"'),
    'fist_up':      (50, 128, 'fist', 0, 'anger: the fist raised beside the face, OUTSIDE the head (head 68 cm wide)'),
    'fist_beat':    (52, 115, 'fist', 0, 'the raised fist pounded down on a word'),
    'calm':         (44, 96, 'palm', -10, '"do not fear": the palm held out, facing down'),
    'calm_beat':    (45, 88, 'palm', -15, 'the calming palm pats down on a word'),
    'rule_finger':  (48, 124, 'point', 0, 'one finger raised: "a new rule"'),
    'recoil':       (48, 116, 'palm', 0, 'recoiling: the hand up, palm out, to keep the thing away'),
    'present':      (40, 94, 'palm', 5, 'the free hand opens beside the other palm, toward what it holds: "look at this" (oa3d t003, 2026-12-11)'),
    # the near hand (its shoulder is behind the body centre: it crosses the chest when it goes forward)
    'fist_chest':   (8, 96, 'fist', 0, 'the near fist clenched in front of the chest, under the beard'),
    'fist_chest_beat': (9, 87, 'fist', 0, 'the chest fist pounded down with the other one'),
    'palm_up_near': (16, 88, 'palm', 10, 'the second empty hand, lower, also open toward the other man (never behind the body: owner 2026-12-06)'),
    'recoil_near':  (2, 102, 'palm', 0, 'the second recoiling hand, lower and behind the first'),
    'read':         (10, 84, 'relaxed', 0, 'the tablet held in front of the chest, read'),
    'read_up':      (12, 100, 'relaxed', 0, 'the tablet lifted toward the eyes'),
    'show_tablet':  (20, 96, 'relaxed', 0, 'the tablet held out toward the other man'),
    'show_tablet_beat': (19, 91, 'relaxed', 0, 'the tablet shaken at him on a stressed word'),
    'hold_ingot':   (8, 80, 'palm', 0, 'the ingot carried on the palm'),
    'show_ingot':   (16, 92, 'palm', 0, 'the ingot held out on the palm to be seen'),
    'reach_down':   (31, 80, 'palm', 0, 'the FAR hand reaching down to the ingots on the bench (seen past the body)'),
    'lift_eye':     (46, 122, 'palm', 0, 'the FAR hand lifts the ingot up beside the face to look at it'),
    'lift_eye_beat': (46, 116, 'palm', 0, 'weighing the ingot: a small drop of the hand'),
}

# which arm may take which pose (the near shoulder is 24 cm BEHIND the body centre: it reaches 22 cm forward at most, over the chest)
NEAR_ONLY = {'fist_chest', 'fist_chest_beat', 'palm_up_near', 'recoil_near', 'read', 'read_up', 'show_tablet', 'show_tablet_beat',
             'hold_ingot', 'show_ingot'}
CONTACT = {'reach_down'}          # a far hand touching a thing may stop at the body's edge (it is on the thing, not a gesture)
WRIST_MAX = 15.0                  # owner 2026-12-06: bigger bends folded the hands back ('the hands look reversed')

#              antic, move (frames), spacing, overshoot (fraction of the swing; drop: degrees), settle frames, shape change at
KINDS = {
    'snap':  dict(antic=5, move=4, ease='out', over=0.10, settle=8, shape_at=0.6),
    'hit':   dict(antic=2, move=3, ease='in', over=-0.07, settle=6, shape_at=0.6),
    'soft':  dict(antic=0, move=10, ease='io', over=0.03, settle=6, shape_at=0.5),
    'reach': dict(antic=3, move=12, ease='io', over=0.0, settle=0, shape_at=0.8),
    'drop':  dict(antic=0, move=14, ease='in', over=6.0, settle=12, shape_at=0.2),
}
ANTIC = 0.12           # the anticipation goes 12 % of the swing the other way
FOLD = 0.18            # the arm folds up to 18 % mid-swing for a 90 degree swing
FOLD_MIN = 0.10        # and at least 10 %, so a short move still runs on a visible curve
DRIFT = 0.03           # a moving hold keeps going 3 % further over 1.5 s
SPRING_HZ, SPRING_Z = 3.0, 0.45
SPEED = 6.0            # cm a frame at most at 30 fps (180 cm/s), leaving 3 cm for the body's lean and pop (run4: 7 + lean = 9.7): faster reads as a jump
PEAK = {'out': math.pi / 2, 'in': 2.0, 'io': 1.5}             # peak speed / mean speed of each spacing


def _cm(arm, pose):
    a, r, _, _ = polar(arm, pose)
    sx, sy = SH[arm]
    return sx + ARM * r * math.sin(math.radians(a)), sy - ARM * r * math.cos(math.radians(a))


def polar(arm, pose):
    """A pose name -> (angle deg, reach fraction, hand, wrist) for this arm."""
    if pose == 'hang':
        a, r = HANG[arm]
        return a, r, 'relaxed', 0.0
    f, h, hand, wr, _ = POSES[pose]
    sx, sy = SH[arm]
    dx, dy = f - sx, sy - h
    return math.degrees(math.atan2(dx, dy)), float(np.clip(math.hypot(dx, dy) / ARM, 0.3, 0.95)), hand, float(wr)


def _ease(kind, e):
    if kind == 'out':                                            # fast out, slow in (a sine: peak speed 1.57x its mean)
        return math.sin(math.pi * e / 2.0)
    if kind == 'in':
        return e * e
    return e * e * (3.0 - 2.0 * e)


def _settle(k):
    return math.sin(math.pi * min(1.0, k)) * (1.0 - k) ** 1.5


_SPRING = {}


class PoseError(ValueError):
    pass


def check_pose(name, arm=None):
    """The rules the owner set, enforced (skill oa-arm-acting). Raises PoseError with the reason."""
    if name == 'hang':
        return
    if name not in POSES:
        raise PoseError('%s: no such pose (add it to POSES with its reason)' % name)
    f, h, hand, wr, why = POSES[name]
    arms = [arm] if arm else (['near'] if name in NEAR_ONLY else ['far'])
    if f < 0:
        raise PoseError('%s: the hand is BEHIND the body (%d cm). Owner 2026-12-06: "why backward?" - gestures go toward the other man' % (name, f))
    if abs(wr) > WRIST_MAX:
        raise PoseError('%s: wrist %d deg; at most %d (bigger bends look like reversed hands)' % (name, wr, WRIST_MAX))
    for a in arms:
        if a == 'near' and name not in NEAR_ONLY:
            raise PoseError('%s: a far-arm pose on the NEAR arm (the near arm cannot reach it; it would lie across the chest)' % name)
        if a == 'far' and name in NEAR_ONLY:
            raise PoseError('%s: a near-arm pose on the FAR arm (it would be hidden behind the body)' % name)
        sx, sy = SH[a]
        if math.hypot(f - sx, h - sy) / ARM > 0.95:
            raise PoseError('%s: out of reach of the %s arm (%.2f of the arm; at most 0.95)' % (name, a, math.hypot(f - sx, h - sy) / ARM))
        if a == 'far' and hand != 'relaxed' and name not in CONTACT and not outside(f, h):
            raise PoseError('%s: the far hand at (%d, %d) cm is hidden behind the body or the big head (oa_gesture.outside)' % (name, f, h))


class Track:
    """keys: [(time the pose is reached, pose, kind), ...]; start: the pose before the first key."""

    def __init__(self, arm, keys=(), start='hang'):
        self.arm = arm
        self.keys = sorted(keys, key=lambda k: k[0])
        self.start = start
        for p in [start] + [k[1] for k in self.keys]:
            check_pose(p, arm)
        for k in self.keys:
            if k[2] not in KINDS:
                raise PoseError('%s: no such kind (snap / hit / soft / reach / drop)' % k[2])
        self.sig = (arm, start, tuple((round(k[0], 4), k[1], k[2]) for k in self.keys))
        self.mv = []                                                 # move frames: the kind's, longer for a long way (SPEED cm a frame at most)
        prev = start
        for _, pose, kind in self.keys:
            (f0, h0), (f1, h1) = _cm(arm, prev), _cm(arm, pose)
            far = math.hypot(f1 - f0, h1 - h0) * (1.0 + ANTIC if KINDS[kind]['antic'] else 1.0)
            self.mv.append(max(KINDS[kind]['move'], math.ceil(far * PEAK[KINDS[kind]['ease']] / SPEED)))
            prev = pose

    # ---- the planned pose (no spring)
    def _win(self, i):
        T, _, kind = self.keys[i]
        K = KINDS[kind]
        t1 = T - self.mv[i] / FPS
        return t1 - K['antic'] / FPS, t1, T, T + K['settle'] / FPS

    def _plan(self, t, upto=None):
        """(angle, reach, hand, wrist, hang weight)."""
        n = len(self.keys) if upto is None else upto
        i = next((j for j in range(n - 1, -1, -1) if t >= self._win(j)[0]), None)
        if i is None:
            a, r, h, w = polar(self.arm, self.start)
            return a, r, h, w, 1.0 if self.start == 'hang' else 0.0
        t0, t1, T, t2 = self._win(i)
        _, pose, kind = self.keys[i]
        K = KINDS[kind]
        aA, rA, hA, wA, gA = self._plan(t0, i)                       # where the previous move was when this one began
        aB, rB, hB, wB = polar(self.arm, pose)
        gB = 1.0 if pose == 'hang' else 0.0
        d = aB - aA
        aS = aA - ANTIC * d if K['antic'] else aA
        if t < t1:                                                   # anticipation: a little the other way
            u = (t - t0) / max(1e-6, t1 - t0)
            return aA + (aS - aA) * _ease('io', u), rA * (1.0 - 0.04 * math.sin(math.pi * u * 0.5)), hA, wA, gA
        if t < T:                                                    # the move, on an arc, the arm folding mid-swing
            e = (t - t1) / max(1e-6, T - t1)
            p = _ease(K['ease'], e)
            fold = max(FOLD_MIN, min(FOLD, FOLD * abs(d) / 90.0))     # even a short move bows a little (no straight line)
            pr = _ease(K['ease'], e ** 1.35)                          # the reach lags the angle (the elbow leads): a curve even on a radial move
            r = (rA + (rB - rA) * pr) * (1.0 - fold * math.sin(math.pi * e))
            return aS + (aB - aS) * p, r, (hB if e >= K['shape_at'] else hA), wA + (wB - wA) * p, gA + (gB - gA) * p
        if t < t2:                                                   # overshoot / rebound / pendulum, then settled
            k = (t - T) / max(1e-6, t2 - T)
            over = K['over'] * (math.copysign(1.0, d) if kind == 'drop' else (aB - aS))
            if kind == 'hit':                                        # a hit bounces back visibly, it never dies on the beat (run4 DEADSTOP)
                over = math.copysign(max(abs(over), 2.5), over if over else -d)
            return aB + over * _settle(k), rB, hB, wB, gB
        hold = min(1.0, (t - t2) / 1.5)                              # a moving hold: still going a little the way it came
        return aB + DRIFT * (aB - aS) * hold * hold * (3 - 2 * hold), rB, hB, wB, gB

    # ---- the hand angle on a spring behind the arm
    def _spring(self, t):
        if not self.keys:
            return 0.0
        tb = self._win(0)[0] - 0.3
        te = self.keys[-1][0] + 3.0
        if t <= tb or t >= te + 2.0:
            return 0.0
        tab = _SPRING.get(self.sig)
        if tab is None:
            dt = 1.0 / 240.0
            ts = np.arange(tb, te + 2.0, dt)
            w, z = 2 * math.pi * SPRING_HZ, SPRING_Z
            x = self._plan(tb)[0]; v = 0.0; out = np.empty(len(ts))
            for j, tt in enumerate(ts):
                a = self._plan(tt)[0]
                v += (w * w * (a - x) - 2 * z * w * v) * dt
                x += v * dt
                out[j] = x - a
            tab = (ts, out); _SPRING[self.sig] = tab
        return float(np.clip(np.interp(t, *tab), -15.0, 15.0))   # a wrist drags, it never folds back

    def __call__(self, t, breath=0.0, walk=None, walk_amp=1.0):
        a, r, hand, wr, g = self._plan(t)
        a += 1.0 * breath                                            # the arm breathes with the body
        if walk is not None:                                         # a free arm swings opposite its own side's leg
            a += g * walk_amp * 14.0 * math.sin(2 * math.pi * walk + (math.pi if self.arm == 'far' else 0.0))   # walk_amp eases in / out with the steps
        return {'rel': (a, r), 'wrist': float(np.clip(wr + self._spring(t), -WRIST_MAX, WRIST_MAX)), 'hand': hand}   # pose + drag, 15 deg at most


def pair(track, arm, mapping, lag=3.0):
    """The second hand of a two-hand gesture: the same beats on its own poses, its every move STARTING lag frames after the first
    hand's (its own move may be longer, so the key times alone would not keep them apart: never twins)."""
    keys = [(T, mapping.get(p, p), k) for T, p, k in track.keys]
    start = mapping.get(track.start, track.start)
    f = Track(arm, keys, start=start)
    keys = [(T + (track._win(i)[0] + lag / FPS - f._win(i)[0]), p, k) for i, (T, p, k) in enumerate(keys)]
    return Track(arm, keys, start=start)


HEAD = (0.0, 145.0, 34.0, 32.0)       # the pill head: centre forward / height, half-width, half-height (cm)
BODY_FRONT = 32.0                     # the body's front edge (cm forward)


def outside(fwd, h):
    """Is a hand (wrist + about 8 cm of hand) clear of the head and the body silhouette? A gesture must be, to read."""
    cx, cy, rx, ry = HEAD
    in_head = ((fwd - cx) / (rx + 8.0)) ** 2 + ((h - cy) / (ry + 8.0)) ** 2 < 1.0
    in_body = h < 118.0 and fwd < BODY_FRONT + 4.0
    return not (in_head or in_body)


def wrist_cm(arm, out):
    """Where a track puts the wrist, body cm (forward, height), with no lean: for checks."""
    a, r = out['rel']
    sx, sy = SH[arm]
    return sx + ARM * r * math.sin(math.radians(a)), sy - ARM * r * math.cos(math.radians(a))


for _n in POSES:                  # every pose in the library obeys the rules, or nothing runs
    check_pose(_n)
