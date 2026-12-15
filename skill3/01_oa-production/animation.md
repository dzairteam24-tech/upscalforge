# Animation & acting rules

## Timing & life
- 2D act ≈ 2.0 s per shot, lively second-order dynamics `f = 3.5..5.5` (#007). Rhythm must vary
  (hold → snap → hold), never a mechanical even slideshow (Directing bible Rule A).
- No frozen frames: stuck run `< 45` identical frames; use `comedic_blink_schedule()` (#024, #014).
- Comedic beats: `hold_snap_hold()`, `punchline_freeze()`, `double_take()` from `engine/comedy_acting.py` (#020).
- Speaking cards play at exact **1.0×** (`t - shot_start`); only silent action cards may time-scale (#010).

## Walks, runs, travel
- `A9.Walk`: `py <= 78.0`, `step <= 44.0` so `miss_leg == 0` (#003).
- Changing walk speed changes end position: compute `end_x = start_x + dir*walk_dist_m` and keep
  `|end_x - other_x| >= 0.95 m` (#007).
- Free walking arms on `start="hang"` so `oa_walk4.Arm` swings opposite to stride (#016).
- Walking staff: tip planted during stance, lifts in swing, length to real foot line (#016, #017).

## Arms & poses
- Near arm `nx >= +10` (never folded behind ribcage) (#003). Idle arms default `"hang"`; raise via
  `"reach"` only for an acting beat, then return (#017).
- Never blend `upturn` into `hang` (124° wrist flip) (#018).
- During dialogue use low `NEAR_ONLY` poses (`y = 79..88`) so hands never cross the talking mouth (#010).
- Two characters with arms extended toward each other: ≥ 1.30 m apart (#016).

## Costume continuity
- Post-antiquity eras: period hose, closed shoes, per-character beard choice, identical across all acts (#011).
- Far sleeve colour = own garment shaded, never a hardcoded cream (fixed in `oa_body4`, #017).

## Wardrobe: place + period (owner 2026-12-15, D-020..D-022)
- Research the uniform of the exact year, country, rank and climate before baking; write it as a comment over the look dict (cards.py).
  1932 Australia: officer = open-collar SD tunic, khaki shirt + tie, Sam Browne (RIGHT shoulder -> LEFT hip), breeches, brown riding boots,
  peaked cap (red band only colonel+). Other ranks in outback heat = flannel shirt, sleeves rolled, 1908 webbing, breeches, puttees, slouch hat
  (LEFT brim up, rising sun). Ammo boxes: olive/wood, never a modern saturated colour.
- A hat is ONE solid object ON the skull: oa_costume `HATS3` builds it on oa_head5's ball (turns with the head, crown hull contains the hair
  dome `_SKULL`, band one finger over the brows hides the fringe, brim/peak shadow on the face). Never a flat lid drawn above the hair.
- The big head hides the chest down to y ~ -62 (figure units): collars, lapels, ties are drawn BELOW the chin or they vanish.
- Long/rolled sleeves = one tube with the arm (no ancient short-sleeve cap over them: it reads as a T-shirt).
- Gate: `headtest.py` sheet (3 yaws x cast, heads + full bodies) before any bake; zoom the collar, hat and belt.

## Cycles that travel (run loops, D1) — library `V3/engine/library/` (`emu.py`, `oa_lib.js makeRunner`)
- A looping cycle card does NOT carry x_m: the drawing slides the planted foot back at exactly `v_mps`, the film moves
  the card at `v_mps`. Frame index = `floor(phase*n + t*fps + 1e-6)`: without the epsilon float time repeats a frame
  while the card moves on → 20 cm foot slide (D-003). Gate: `runner.footlock()` in the film's `CHECK` (≤ 0.5 cm).
- Bake gate: `emu.check_cycle()` → foot slide ≤ 0.05 cm/frame, leg stretch ≤ 0.3 cm, loop gap 0, swing foot never
  under ground; it is written into `meta.check` and the bake exits 1 on FAIL (D-005).
- Birds: the ankle always bends BACKWARD (cross-product side, never "smaller x"); thigh + true knee hidden in the
  feathers; swing = forward kinematics with the tarsus folded up under the belly, unfolding only in the last quarter —
  no human kick-back (D-005).
- Secondary motion must read at phone size: squash ≥ 7 % on landing, neck pump ≥ 9 cm, feather hem sway ≥ 5 cm.
  Three reviewers still called the torso rigid at these values → treat as minimum, not target (D-004, open).
- Never play a cycle card at speed ≠ 1: frames repeat while it travels → slide (D-008, `makeRunner` throws). Bake a card at the new `v_mps`.
- Dust pools fill newest-first; check `dust.stats.overflow` (D-009). Vehicle dust: `drag ≈ 0.8–1`, lift ≥ 2 m/s, and a crosswind
  so the plume drifts into the lens view (a trail straight behind a vehicle is off-screen in a 3/4 front shot).
- Dust at footfalls: a low wide contact burst (life ≈ 0.35 s) + a kicked trail (up ≥ 1 m/s), from
  `runner.footfalls()`; never a single soft blob (D1 c4).

## Crowds & reactions (D2) — `emu.py --alert` card + `oa_lib.js makeFlockEmu`, `auditHeading`
- A startle is acted, not swapped: anticipation dip (2 f) → eased rise over ≥ 5 f with overshoot → settle; eyes widen during the
  rise. Gate: head travel ≤ 50 cm/frame in acted frames (D-013, bake exits 1).
- Idle (graze/breathe) loops move the body too (sway, weight shift), not only the head; loop length never ≈ the review-sheet step (D-012).
- Crowd reaction = a wave by distance from the cause (0.05–0.35 s) + jitter; one deliberately late straggler is the comic button.
- The cause must read on its own: a dark narrow strike spurt near the ground, not a soft pale blob.
- Profile cards flee laterally on SCREEN: `auditHeading` ≤ 55° from horizontal (depth component allowed).

## Open
- Recoil + muzzle (D4) → `V3/drills/`.
- **No frozen holds (D-019):** a person on screen ≥ 1 s needs an idle loop (breath, weight shift, blink or glance). A single held card frame reads as frozen.
