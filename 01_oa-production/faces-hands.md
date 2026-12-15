# Faces & hands

## Faces
- Cast contrasting `FACE_ARCHETYPES` (`v35_rig.py`): no two characters share a face
  (`young_earnest`, `shrewd_elder`, `pompous_noble`, `gruff_peasant`, `clever_scholar`, `youth_clean`) (#023).
- Bearded mouths: lip-well halo + chin crease; no closed outline on full-beard mustaches (#023).
- Lip-sync through `DialogueLipSync.from_episode(ep_dir)`; `check_character()` must PASS:
  `MBP <= 0.05`, `FV bite >= 0.80`, `rule2_other_speaker_frames == 0` (#010).
- A card reused after its line ends must not keep moving its mouth (Rule 2, #010).
- OTS foreground = dedicated back-of-head card (`*_ots_back`), never a front-facing card (#017).
- Headwear drawn in the `oa_head5` hook with yaw/pitch; crown ≤ 13 head units above brow (#011).

## Hands (2D)
- Live hands come from `oa_hand_sdf.py` (`OA_CARTOON`, wrist-clipped, no seam); macro hero hands `OA_MACRO` (#019).
  Full engine + install + poses: skill `oa-hands-sdf`. Never draw a hand with 2D shapes (D-035).
- Never reuse `oa_grip.draw_grasp()` for tools/staffs/pens/shards. Use purpose-built grips in
  painter's order: `STAFF_GRIP`, `OSTRAKON_GRIP`, `STYLUS_GRIP` (#018).
- Small objects sit in the cupped palm (`k_turn=1.0`), not at the fingertips (#016).
- Grip wrist aligned with forearm within ±15° (#003). Held lanterns forward `nx >= 42` (#003); far-hand props during dialogue `nx >= 43` (#010).
- No tangents between near fingertips and far forearm/elbow (#018).
- Two-handed weapons: the hold in `weapons.md` rule 2; every hand that holds the weapon is visible, the far one drawn over it (D-028).
- A hand complaint names ONE hand: fix that hand only, leave the other exactly as it was (D-033).
- Expression names must READ: check the face at 400 %; S04 'worried' read as a smirk -> use 'sad' for dismay (D-030).

## Hands (3D macro)
- Enter laterally (`rotation.y = ±1.25..1.35 rad`), never straight at the lens (#008).
- Five articulated fingers, palm behind knuckle line, thumb pad, single tapered tube cuff→palm (#017, #018).
- Tool held by a hand: group origin at the tool tip (#016).

## Gate
400% hand-zoom sheet (`hands_zoom.jpg`, plus `sXX_hand_zoom.jpg` for 3D macro) before every bake (#018).
