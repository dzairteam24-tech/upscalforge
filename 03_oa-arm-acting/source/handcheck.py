"""Hand-motion check (skill oa-arm-acting, Engine/channel/skills/oa-arm-acting/SKILL.md). Samples every wrist of every pill man at
30 fps (in BODY cm, so camera moves and walking do not count) and fails on the motions the owner rejected on 2026-12-06:

  STRAIGHT  a move longer than 12 cm whose path bulges less than 4 % of its length off the straight line (hands swing on arcs)
  TELEPORT  a wrist that jumps more than 9 cm in one frame inside one shot
  DEADSTOP  over 60 cm/s to under 3 cm/s in one frame (no slow-in, no settle)
  FROZEN    a wrist that moves less than 0.3 cm in 2 s (rule 14: alive)
  TWINS     the two hands of one man starting a move on the same frame (start them 2-3 frames apart)
  UNSEEN    a far-arm gesture (a shaped hand) held behind the body or the big head (oa_gesture.outside)
  BEHIND    a shaped hand (open, fist, point) behind the body centre (owner: "why is his hand backward?")
  BENT      a hand bent more than 15 deg off its forearm (owner: "the hands look reversed")
  HELDJUMP  a held thing that jumps against the hand holding it (more than 0.35 hand lengths in one frame): it must travel WITH the
            hand and never pop in or out (owner 2026-12-09; a film lists what its hands draw in mod.HELD = [(wrist, point, u)])

A full run (the whole film) that passes writes out/handcheck/<film>.stamp with a fingerprint of the film and the arm code;
require(film) refuses a render when the stamp is missing, failed, or the code changed since (the film's --render calls it).

  Works for 16:9 films too (oa_studio/oa_long.py): the wrist motion is measured in body cm, so the frame size does not matter; only the strips are cropped for a landscape frame.

  (render venv) python tools/handcheck.py oa_studio/oa_e005_v4.py [--from 0 --to 50] [--strip 29.6 31.2 [--strip ...]]
  -> report on screen + oa_studio/out/handcheck/<film>.txt, strips oa_studio/out/handcheck/<film>_<from>-<to>.jpg
"""
import argparse
import hashlib
import importlib.util
import json
import math
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw

FPS = 30


sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'oa_studio'))
import oa_gesture as G  # noqa: E402


def load(path):
    path = os.path.abspath(path)
    sys.path.insert(0, os.path.dirname(path))
    spec = importlib.util.spec_from_file_location(os.path.splitext(os.path.basename(path))[0], path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


def record(mod, t0, t1):
    """{(shot, who, arm): [(frame, fwd_cm, height_cm, hand)]} for every frame in [t0, t1)."""
    rec, cur = {}, []
    pm = getattr(mod, 'PILL_MODULE', mod)                            # a film that reuses another film's scenes spies on THAT module's men
    orig = pm.draw_pill2

    def spy(cel, who, fx, fy, H, facing=-1, **k):
        out = orig(cel, who, fx, fy, H, facing=facing, **k)
        cm = H / 175.0
        d = 1 if facing >= 0 else -1
        for arm, key, hk in (('far', 'f', 'hand_f'), ('near', 'b', 'hand_b')):
            wx, wy = out[key]
            shaped = k.get(hk, 'relaxed') not in ('relaxed',) and not (arm == 'far' and k.get('tool_f')) and not (arm == 'near' and k.get('tool_b'))
            spec = k.get('arm_f' if arm == 'far' else 'arm_b')
            wr = spec.get('wrist', 0.0) if isinstance(spec, dict) else 0.0
            h = (fy - wy) / cm
            lean_off = k.get('lean', 0.0) * 0.06 * (h - 15.2)            # the body's lean (draw_pill2 rotates it about the leg top)
            own = G.wrist_cm(arm, spec) if isinstance(spec, dict) else (d * (wx - fx) / cm - lean_off, h)   # the arm's OWN motion (no body)
            cur.append((who, arm, d * (wx - fx) / cm, h, k.get(hk, 'relaxed') if shaped else 'relaxed', (wx, wy), wr, d * (wx - fx) / cm - lean_off, own))
        return out
    pm.draw_pill2 = spy
    tl = mod.V.timeline()
    for i in range(int(t0 * FPS), int(t1 * FPS)):
        t = i / FPS
        a, b, fn = next((x for x in tl if t < x[1]), tl[-1])
        cur.clear()
        held = getattr(mod, 'HELD', None)
        if held is not None:
            held.clear()
        fn(t, a, b)
        if held is not None:
            for k, (w, p, u) in enumerate(held):
                rec.setdefault((fn.__name__ + '@%.2f' % a, '_held', str(k)), []).append(
                    (i, (p[0] - w[0]) / u, (p[1] - w[1]) / u, 'held', p, 0.0, (w[0] / u, w[1] / u), None))
        for who, arm, f, h, hand, px, wr, fb, own in cur:
            rec.setdefault((fn.__name__ + '@%.2f' % a, who, arm), []).append((i, f, h, hand, px, wr, fb, own))
    pm.draw_pill2 = orig
    return rec


def moves(s):
    """Runs of frames where the wrist moves over 0.5 cm/frame: [(i0, i1)] indices into s."""
    v = [0.0] + [math.hypot(s[j][1] - s[j - 1][1], s[j][2] - s[j - 1][2]) if s[j][0] == s[j - 1][0] + 1 else 0.0 for j in range(1, len(s))]
    out, st = [], None
    for j, x in enumerate(v):
        if st is not None and s[j][0] != s[j - 1][0] + 1:            # a cut away and back (the macro) ends a move
            out.append((st, j - 1)); st = None
        if x > 0.5 and st is None:
            st = max(0, j - 1)
        elif x <= 0.5 and st is not None:
            out.append((st, j)); st = None
    if st is not None:
        out.append((st, len(s) - 1))
    return out, v


def check(rec):
    bad = []
    starts = {}
    for (shot, who, arm), s in rec.items():
        if who == '_held':
            for j in range(1, len(s)):
                dj = math.hypot(s[j][1] - s[j - 1][1], s[j][2] - s[j - 1][2])
                cut = math.hypot(s[j][6][0] - s[j - 1][6][0], s[j][6][1] - s[j - 1][6][1]) > 1.5    # a cut to another holder, not a jump
                if s[j][0] == s[j - 1][0] + 1 and dj > 0.35 and not cut:
                    bad.append(('HELDJUMP', shot, 'held', arm, s[j][0] / FPS, '%.2f hand lengths in one frame' % dj))
            continue
        if len(s) < 3:
            continue
        mv, v = moves(s)
        for j in range(1, len(s)):
            if s[j][0] != s[j - 1][0] + 1:
                continue
            if v[j] > 9.0:
                bad.append(('TELEPORT', shot, who, arm, s[j][0] / FPS, '%.1f cm in one frame' % v[j]))
            if j >= 2 and v[j - 1] * FPS > 60 and v[j] * FPS < 3:
                bad.append(('DEADSTOP', shot, who, arm, s[j][0] / FPS, '%.0f -> %.1f cm/s' % (v[j - 1] * FPS, v[j] * FPS)))
        for i0, i1 in mv:
            P = np.array([[p[1], p[2]] for p in s[i0:i1 + 1]])
            ch = P[-1] - P[0]; L = float(np.hypot(*ch))
            if L > 12.0:
                n = np.array([-ch[1], ch[0]]) / L
                bulge = float(np.max(np.abs((P - P[0]) @ n)))
                if bulge < 0.04 * L:
                    bad.append(('STRAIGHT', shot, who, arm, s[i0][0] / FPS, 'move %.0f cm, bulge %.1f cm (%.0f %%)' % (L, bulge, 100 * bulge / L)))

        sb = [(p[0], p[7][0], p[7][1]) for p in s]               # TWINS judge the ARMS' own tracks: the body's lean, flinch and pop move both hands together
        for i0, i1 in moves(sb)[0]:
            if i0 == 0 or sb[i0][0] != sb[i0 - 1][0] + 1:           # already moving when he comes on screen: not a start we can see
                continue
            ch = np.array([sb[i1][1] - sb[i0][1], sb[i1][2] - sb[i0][2]]); L = float(np.hypot(*ch))
            starts.setdefault((shot, who), []).append((arm, sb[i0][0], L, ch / max(L, 1e-6)))
        w = 2 * FPS
        for j in range(0, len(s) - w, FPS // 2):
            P = np.array([[p[1], p[2]] for p in s[j:j + w]])
            if s[j + w - 1][0] - s[j][0] == w - 1 and float(np.max(np.hypot(*(P - P[0]).T))) < 0.3:
                bad.append(('FROZEN', shot, who, arm, s[j][0] / FPS, 'still for 2 s')); break
        run = 0
        for p in s:
            run = run + 1 if (p[3] != 'relaxed' and p[6] < 0.0) else 0          # behind the BODY (its lean taken out)
            if run == 3:
                bad.append(('BEHIND', shot, who, arm, p[0] / FPS, '%s hand %.0f cm behind the body centre' % (p[3], -p[1])))
        for p in s:
            if abs(p[5]) > G.WRIST_MAX + 0.5:
                bad.append(('BENT', shot, who, arm, p[0] / FPS, 'hand bent %.0f deg off the forearm' % p[5])); break
        if arm == 'far':                                         # the far arm is drawn BEHIND the body and head
            run = 0
            for p in s:
                run = run + 1 if (p[3] != 'relaxed' and not G.outside(p[1], p[2])) else 0
                if run == 7:
                    bad.append(('UNSEEN', shot, who, arm, p[0] / FPS, '%s hand at (%.0f, %.0f) cm, behind the body or head' % (p[3], p[1], p[2])))
    for (shot, who), st in starts.items():
        F = [x for x in st if x[0] == 'far' and x[2] > 8]; N = [x for x in st if x[0] == 'near' and x[2] > 8]
        for f in F:
            for n in N:
                if abs(f[1] - n[1]) <= 1 and float(f[3] @ n[3]) > 0.5:      # same frame AND same way (walk swings go opposite ways)
                    bad.append(('TWINS', shot, who, 'both', f[1] / FPS, 'both hands start on frame %d' % f[1]))
    return sorted(bad, key=lambda x: x[4])


ARM_CODE = ['oa_gesture.py', 'oa_pill_limbs.py', 'oa_hands.py']


def fingerprint(film):
    h = hashlib.sha1()
    deps = re.findall(r"^HANDCHECK_DEPS = \[(.*)\]", open(film, encoding='utf-8').read(), re.M)      # the film files it reuses
    deps = re.findall(r"'([^']+)'", deps[0]) if deps else []
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'oa_studio')
    for f in [os.path.abspath(film)] + [os.path.join(os.path.dirname(os.path.abspath(film)), x) for x in deps] + [os.path.join(here, x) for x in ARM_CODE]:
        h.update(open(f, 'rb').read())
    return h.hexdigest()[:12]


def stamp_path(film):
    return os.path.join(os.path.dirname(os.path.abspath(film)), 'out', 'handcheck', os.path.splitext(os.path.basename(film))[0] + '.stamp')


def require(film):
    """Called by a film's --render: no render unless a full handcheck PASSED on this exact film and arm code."""
    p = stamp_path(film)
    if not os.path.isfile(p):
        raise SystemExit('HANDCHECK: no full run for %s. Run: python tools/handcheck.py %s' % (os.path.basename(film), film))
    st = json.load(open(p, encoding='utf-8'))
    if st.get('verdict') != 'PASS':
        raise SystemExit('HANDCHECK: the last full run FAILED (%d problems). Fix them first.' % st.get('problems', -1))
    if st.get('fingerprint') != fingerprint(film):
        raise SystemExit('HANDCHECK: the film or the arm code changed since the last PASS. Run the check again.')
    print('handcheck PASS', st['fingerprint'])


def strip(mod, rec, t0, t1, path):
    """Every 2nd frame of [t0, t1], cropped around every wrist in it, with the time on each."""
    i0, i1 = int(t0 * FPS), int(t1 * FPS)
    pts = [p[4] for s in rec.values() for p in s if i0 <= p[0] <= i1]
    if not pts:
        return None
    P = np.array(pts)
    x0, y0 = max(0, int(P[:, 0].min()) - 300), max(0, int(P[:, 1].min()) - 420)
    land = mod.SW > mod.SH                                          # 16:9 (oa_long) films: the whole frame height, wider tiles
    x1, y1 = min(mod.SW, int(P[:, 0].max()) + 300), min(mod.SH if land else 1400, int(P[:, 1].max()) + 260)
    tiles = []
    for i in range(i0, i1 + 1, 2):
        im = Image.fromarray(mod.frame(i / FPS)).crop((x0, y0, x1, y1))
        im.thumbnail((480, 300) if land else (320, 420))
        ImageDraw.Draw(im).text((6, 4), '%.2f' % (i / FPS), fill=(200, 30, 20))
        tiles.append(im)
    cols = min(8, len(tiles)); rows = math.ceil(len(tiles) / cols)
    W, H = tiles[0].size
    sheet = Image.new('RGB', (cols * W, rows * H), 'white')
    for k, im in enumerate(tiles):
        sheet.paste(im, ((k % cols) * W, (k // cols) * H))
    sheet.save(path, quality=90)
    return path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('film'); ap.add_argument('--from', dest='t0', type=float, default=0.0); ap.add_argument('--to', dest='t1', type=float, default=None)
    ap.add_argument('--strip', type=float, nargs=2, action='append', default=[])
    a = ap.parse_args()
    mod = load(a.film)
    name = os.path.splitext(os.path.basename(a.film))[0]
    out = os.path.join(os.path.dirname(os.path.abspath(a.film)), 'out', 'handcheck'); os.makedirs(out, exist_ok=True)
    t1 = a.t1 if a.t1 is not None else mod.V.end()
    rec = record(mod, a.t0, t1)
    bad = check(rec)
    lines = ['%-9s %6.2fs  %-14s %-6s %-5s %s' % (k, t, shot, who, arm, why) for k, shot, who, arm, t, why in bad]
    lines.append('handcheck %s %.1f-%.1f s: %s (%d problems)' % (name, a.t0, t1, 'PASS' if not bad else 'FAIL', len(bad)))
    open(os.path.join(out, name + '.txt'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('\n'.join(lines))
    if a.t0 <= 0.0 and a.t1 is None:                                  # only a run over the whole film may open the render
        json.dump({'verdict': 'PASS' if not bad else 'FAIL', 'problems': len(bad), 'fingerprint': fingerprint(a.film)},
                  open(stamp_path(a.film), 'w', encoding='utf-8'))
    for s0, s1 in a.strip:
        if s0 < a.t0 or s1 > t1:
            rec2 = record(mod, s0, s1)
        else:
            rec2 = rec
        print(strip(mod, rec2, s0, s1, os.path.join(out, '%s_%.2f-%.2f.jpg' % (name, s0, s1))))


if __name__ == '__main__':
    main()
