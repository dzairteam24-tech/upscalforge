# Weapons & machinery — built like the real thing

**Source defects D-028, D-029 (P001, owner 2026-12-15):** "his hand is behind the gun" and "design the weapons as in reality".
The Lewis was held backwards (near hand on the grip, far hand hidden under the shroud), its drawing lacked the shroud cone, the
rifle butt and the trigger guard, and the gun "rested" on an ammo box half its length.

## Rules
1. **Reference first.** Before drawing any weapon, vehicle or tool, write its real spec as a comment over the drawing:
   model + year, overall length, the 5-8 parts that make its silhouette, colours/materials. Draw in real cm (`lewis.py` frame).
   Lewis Mk I (.303, 1932): 128 cm; wooden rifle butt with slim wrist + steel butt plate; receiver with leaf rear sight;
   47-round pan on top; FAT finned radiator shroud (~11 cm, wider than the receiver) with clamp rings, ending in a forward CONE;
   bare barrel tip + front sight; bipod folded under the cone; pistol grip + trigger guard + cocking handle under the receiver.
2. **The hold, per weapon** (declared in `check.hold`, gated by `check_cards.py WEAPON_HOLD`):
   - Lewis from the hip, man facing right (owner-approved in v2): LEFT (near) hand on the pistol grip (`GUN['hold']`);
     RIGHT (far) hand cradles the shroud from below (`GUN['support']`), `hand='2d:fist'`, partly behind the gun: the owner
     approved this v2 look over every 'visible over the gun' variant (D-036 supersedes the D-028 fix).
   - Never leave a grip, trigger or handle empty on screen, and never let the weapon rest on an invisible hand.
3. **Fix only what the owner named (D-033).** "The right hand is wrong" means change the right hand only. Never swap the hold,
   move the weapon or redraw the other hand on your own theory of realism; a change the owner did not ask for needs his words first.
4. **Reach before pose.** Put the hands on the anchor points FIRST and move the weapon to where the arms reach
   (`hand_miss_cm <= 1.0` every frame). Do not stretch an arm to a weapon placed for the camera.
5. **Aim is acting.** A barrel points at the target or swings past it; never at the sky for long, never across the shooter's own face.
   Jolts (truck bumps) move the aim +-10 deg, not 45 deg.
6. **Resting weapons rest the real way.** A gun on its open bipod on the ground (butt on the ground or a box only if the box is
   longer than the gun); feet on the surface; no part floats. Check the prop's length against its support's length.
7. **Firing FX from the right places:** muzzle flash + smoke at the muzzle only; brass out of the ejection side, falling;
   no smoke from the ejection port drifting into the shooter's face.
8. **One drawing, every shot.** Every card that shows the weapon calls the same `draw_gun` (props.md rule 2); a changed design
   means rebaking every card that shows it (gun_hook, gun_truck, gun_snap, gun_prop).

## Gate
- `check_cards.py` on every card dir: hold declared and equal to `WEAPON_HOLD`, `hand_miss_cm <= 1.0`.
- 400 % zoom sheet of the weapon + both hands at 3 frames (start, mid-burst, end) before the full bake (`faces-hands.md` Gate).
