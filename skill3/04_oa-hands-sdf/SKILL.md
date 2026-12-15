---
name: oa-hands-sdf
description: The Ordinary Ages hands — every live hand of a person on the channel rig is the 3D-SDF hand brought from kids3D (kintsugi_horizon/engines/db/hands.py) through V3/engine/oa_char/oa_studio/oa_hand_sdf.py. Use whenever a character's hand is on screen - free gestures, fists, grips on props and weapons, macro close-ups - and before any bake with hands. Covers the engine, the install hook that MUST run, poses, angles, grips with 3D prop occlusion, the far-hand-over-prop recipe, and the 400 % gate.
---

# OA hands — 3D-SDF hands on the 2D rig

**Source:** LEARNING-LOG #019 (2026-12-14, owner-approved lab sheets `V3/tools/hands_lab/out/lab_sdf_*.jpg`).
**Defect D-035 (P001, owner 2026-12-15):** "Where are the hands we brought from kids3D? Why do you forget yourself?"
The engine was installed only in the lab script, so P001 baked flat 2D fists for three versions. This skill exists so that
never happens again: the install line lives in the character library, and `check_cards.py` refuses a person card without it.

## 1. Where it lives
| Layer | File | Role |
|---|---|---|
| 3D core | `kids3D/kintsugi_horizon/engines/db/handsdf.py` | distance field of posed hands + numba ray caster -> G-buffer |
| Hand model | `kids3D/kintsugi_horizon/engines/db/hands.py` | `Hand`, `POSES` (fist hammer grip carry hook palm_up point relaxed ...), `euler`, `render`, `ink`, builds, props (`rod`) |
| Sleeves | `kids3D/.../db/hands_sleeve.py` | drawn cuff tubes for macro hands |
| OA bridge | `V3/engine/oa_char/oa_studio/oa_hand_sdf.py` | `OA_CARTOON` / `OA_MACRO` builds, `OA_POSES` (stylus_tripod, card_cradle, chest, pinch_coin), `draw_sdf_hand`, `SDFGrip`, `install_into_oa_grip` |
| Lab | `V3/tools/hands_lab/run_sdf_lab.py` | 400 % sheets: macro + live body |
Python: the Cairo venv (`kids3D/kintsugi_horizon/.venv`), which has numba. The bridge puts `kids3D/.../engines` on `sys.path` itself.

## 2. Mandatory install (one line, already in `engine/library/soldier_rig.py`)
```python
import oa_hand_sdf as HS
HS.install_into_oa_grip(res_free=170)   # oa_grip.draw_hand / draw_grasp -> 3D-SDF hands for every rig person
```
Any new character library or episode that draws people WITHOUT importing `soldier_rig` must run these two lines first.
After it, an arm's `hand=` name is an SDF pose: `'fist'`, `'hammer'` (wrapped round a handle), `'grip'`, `'carry'`, `'point'`,
`'relaxed'`, `'open'`, `'palm_up'` (aliases: palm offer cup hang receive). `hand='gone'` draws no hand and hands the forearm end to the
`load` hook (`gone` = edge, edge, middle, direction, half width).

## 3. Which hand gets which pose
- Free gestures: the pose names above, from `oa-arm-acting` motives (no gesture without a reason).
- Handle / pistol grip / staff, hand drawn AFTER the prop (near arm over the prop): `hand='hammer'` at the grip point.
- Small held prop with real finger occlusion: `SDFGrip(pose, props_builder=prop_3d_staff|prop_3d_stylus|prop_3d_coin)`.
- **Far hand that must show OVER a prop** (not used in P001: the owner prefers the v2 hand behind the shroud, D-036) (rig draws the far arm behind the body): `hand='gone'` on the arm, then in the `load` hook
  after the prop: `HS.draw_sdf_hand(cel, side='far', wrist_xy=gone[2], hand_dir=gone[3], pose=..., z=zz, lw=lw, facing=1, arm_end=gone,
  euler_override=...)`.
- Macro close-up hero hand: `draw_sdf_hand(..., cuff=dict(kind='uniform'), build=OA_MACRO, res=420..560, nails='short')`.

## 4. Angles
`HD.euler(yaw, pitch, roll)`: (0,0,0) = BACK of the hand to camera, fingers up; yaw 180 = palm to camera; roll follows the forearm
(`HS._screen_roll_deg(dir)`). `_default_euler` picks anatomically right L/R per side and facing. Override only after a sheet:
bake 4-6 variants of the same frame side by side (an env var read by the baker, removed once picked) and pick at 400 %.

## 5. Rules
1. Never draw a hand with 2D shapes (ellipse fists, thumb strips): that is D-035. Live hands must use `draw_sdf_hand` **unless** explicitly frozen as `hand='2d:<pose>'` by owner approval (Rule 6 / D-036, e.g. P001 Lewis support hand `'2d:fist'`).
2. Wrist: the SDF stub is clipped to the forearm (`_clip_wrist_to_forearm`) — no seam, no wrist patch. A visible seam = wrong `arm_end`.
3. A hand that holds something wraps it: fingers round the far side, thumb on the near side or over the top; never a fist floating
   beside the object ("punching" read).
4. Keep `seed` fixed while a pose holds (no line boil). `marks=False` on live cards.
5. Fix only the hand the owner names (D-033); keep the other one exactly as it was.
6. An owner-approved hand is frozen (D-036). Before replacing it, put the approved version and the new one side by side at 400 %
   at the same moment; the new one must be connected to the forearm and at least as clean, or it does not ship.
   A deliberately kept 2D hand is written `hand='2d:<pose>'` (P001 Lewis support hand = `'2d:fist'`, the v2 look).

## 6. Gate
- `check_cards.py`: every person card declares `check.hands = 'sdf'` (set by the bakers after the install) else FAIL.
- 400 % hand sheet at 3 frames (start, mid-action, end) of every card with hands, looked at before the full bake.
