---
name: oa-arm-acting
description: Arm and hand acting for Ordinary Ages code-drawn pill characters (oa_pill_limbs IK arms + oa_hands). Use whenever a scene moves an arm or a hand - a gesture on a word, a fist, a reach, holding or showing a prop, a free hand at rest, walking arms - and before showing ANY picture with arms to the owner. It holds the owner's rejections, the mandatory steps, the gesture engine (Engine/oa_studio/oa_gesture.py, which refuses bad poses) and the motion check (Engine/tools/handcheck.py, which blocks the render). Not for faces, mouths or walking legs.
---

# Arm and hand acting (Ordinary Ages)

## 0. The owner's rejections (read first; each one is now blocked by code or by a step below)

| date | what the owner saw | why it happened | what stops it now |
|---|---|---|---|
| 2026-12-06 | "the hand motion is stupid" | hands slid in straight lines between fixed points in the WORLD | engine: polar arcs from the REAL shoulder; check STRAIGHT |
| 2026-12-06 | "the fist is logical but weak" | a small slow fist at the chest | `snap` kind (antic, overshoot), fist BESIDE the face (50, 128), body lean + pop on the beat |
| 2026-12-06 | the free hand jumped | switch between "hang" and "reach" | one Track per arm, every move continuous; check TELEPORT / DEADSTOP |
| 2026-12-06 | fist hidden behind the head | far fist at (40, 135), inside the big head | engine refuses a far gesture inside `outside()`; check UNSEEN |
| 2026-12-06 | "the hands look reversed" | wrist bends up to 70 deg + 30 deg spring folded hands back to the face | engine refuses wrist > 15; spring clipped 15; check BENT |
| 2026-12-06 | "why is the dark man's hand backward?" | a "nothing" hand put BEHIND the body | engine refuses any pose with forward < 0; check BEHIND |
| 2026-12-06 | "why is the hand reversed here?" (the free hanging hand, s08) | the IK took the LOWER elbow; on a hanging arm both are about as low, so it bent the elbow FORWARD and the forearm and hand pointed backward | `oa_pill_limbs.elbow_pick`: the elbow always bends like a real one, `cross(wrist - shoulder, elbow - shoulder) * facing > 0` (back for a hanging arm, under for a reach, down-forward for a raised fist). Look at the RESTING hand too, not only the gesture |
| 2026-12-06 | thumb side | - | the owner chose the current `compute_thumb_side(facing=d)` (row A of out/hands/thumbs.jpg). Never flip it per arm. |

When the owner rejects something new: add a row here, then make the engine or the check catch it, THEN fix the scene.

## 1. Mandatory steps (in this order, every scene with arms)

1. **Motive list.** Write `word/time -> who -> arm -> pose -> kind -> why` for every gesture. No reason, no gesture: the arm
   rests (it still breathes and swings with the walk).
2. **Poses only from `POSES`** (oa_gesture.py). A new pose gets a name, a reason, and must pass `check_pose` (it runs on import:
   a bad pose stops everything). Never pass raw x, y targets to an arm.
3. **Tracks.** `Track(arm, [(time, pose, kind), ...], start=pose)`; the second hand of a two-hand gesture is `pair(...)`
   (2-3 frames later, its own lower pose). `Track` refuses a near pose on the far arm and the reverse.
4. **Stills first.** `--preview --at` on every stroke frame; look at each hand at full size and answer the questions in 3.
5. **Motion check.** `python tools/handcheck.py <film>` over the WHOLE film must say PASS. It writes the stamp that the film's
   `--render` requires (`handcheck.require`); any later change to the film or the arm code needs a new PASS.
6. **Review sheets & owner gate.** Build image sheets (strips from `--strip a b`, close crops) for the independent reviewer; do not ask or pause mid-scene — owner frame approval runs at the episode-end gate only (`../POLICY.md`, `00_working-rules/never-ask-always-fix.md`).

## 2. Rules (numbers are this channel's standard, tuned on e005; opinion where not sourced)

**Gesture phases.** Preparation -> stroke -> hold -> retraction (McNeill, *Hand and Mind*, 1992). A key's time is the STROKE,
on the stressed syllable or up to 2 frames before. The engine plans the move backward from it.

**Kinds** (30 fps):

| kind  | use                              | antic | move (at least) | spacing              | after the key                        |
|-------|----------------------------------|-------|-----------------|----------------------|--------------------------------------|
| snap  | anger, a fist up, a sudden point | 5 f   | 4 f             | sine ease-out        | overshoot 10 %, settle 8 f           |
| hit   | a fist or palm pounding a word   | 2 f   | 3 f             | accelerate INTO it   | rebound 7 %, settle 6 f              |
| soft  | showing, offering, calm talk     | 0     | 10 f            | slow in / slow out   | overshoot 3 %, settle 6 f            |
| reach | taking or putting a thing        | 3 f   | 12 f            | slow in / slow out   | contact hold                         |
| drop  | the arm relaxing back to rest    | 0     | 14 f            | gravity (ease in)    | pendulum 6 deg past rest, 12 f       |

**Speed cap:** a wrist moves at most 6 cm a frame (no motion blur; leaves 3 cm for the body's lean and pop: at 7 the lean pushed it to 9.7). The engine
lengthens a long move: `move = max(kind, ceil(distance x peak / 6))`.

**Arcs and overlap** (Thomas & Johnston, *The Illusion of Life*; Williams, *The Animator's Survival Kit*): the hand moves in
polar coordinates around its shoulder; the arm folds 6-18 % mid-swing (elbow leads); the hand angle drags on a 3 Hz spring
(at most 15 deg); the hand shape changes late (a fist closes at 60 % of a snap, opens at 20 % of a drop); holds keep drifting
3 % and breathe; a free arm swings 14 deg with the walk and the swing eases out as the man stops (`walk_amp`).

**The pill body (3/4 view):**
- FAR arm: shoulder (18.7, 108) cm, drawn BEHIND the body and head. The head is 68 cm wide, centre 145 cm high. A far gesture
  must end outside the head and body (`outside()`); "beside the face" = (50, 128).
- NEAR arm: shoulder (-23.6, 103), drawn over everything; reaches 22 cm forward at most, always over the chest. Near poses
  stay under the beard (height <= 100) and are in `NEAR_ONLY`.
- Arm 48.5 cm; reach at most 0.95 of it. An acted arm takes the IK solution a real elbow allows (`elbow_pick`): the elbow
  points back / down, the forearm folds forward / up. A hanging hand points DOWN or a little FORWARD, never backward.
- The thumb side is one rule for the whole arm (`compute_thumb_side(facing)`, row A): with the right elbow it is forward on a
  hanging hand, up on a reach, inward on a raised hand. If a thumb looks wrong, check the ELBOW first.
- No gesture hand behind the body centre. Two empty hands both open toward the other man.
- A thing that must be seen going to the face or out to someone goes in the FAR hand (`tool_arm='far'`). Lean moves the
  shoulders (about 10 cm for 6 deg): place the man so the hand lands on the right object WITH the lean.
- Keep the camera wide enough that a raised hand stays in the frame.

## 3. Look at every stroke frame and answer (all must be "yes")

1. Does each hand point TOWARD what the gesture is about (the listener, the thing, up for "rule")?
2. Is every gesture hand clear of the head and body silhouette, and inside the frame?
3. Is every hand straight on its forearm (no fold back toward the face or the body), and does every RESTING hand point down or
   forward (elbow bent the real way)?
4. Is no hand behind the body?
5. Do the two hands differ (height, timing), and does the second one also face the listener?
6. Does a held thing sit in the palm at its real size (PROPSIZE x HAND_K), with nothing passing through it or the body?

## 4. Files (V2 paths below; in V3.6 see `V3/engine/oa_char/oa_studio/` and `01_oa-production/scripts/check_cards.py`)

- `Engine/oa_studio/oa_gesture.py`: POSES, NEAR_ONLY, CONTACT, KINDS, Track, pair, check_pose, outside.
- `Engine/oa_studio/oa_pill_limbs.py`: draws `{'rel': (angle, reach), 'wrist': deg}` from the real shoulder; `elbow_pick` (a real elbow); clears the
  cairo path after a held thing (a leftover path once hid the whole body).
- `Engine/tools/handcheck.py`: STRAIGHT, TELEPORT, DEADSTOP, FROZEN, TWINS, UNSEEN, BEHIND, BENT; strips; the render stamp.
