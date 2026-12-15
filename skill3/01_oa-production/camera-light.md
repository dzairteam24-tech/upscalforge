# Camera, framing, lighting, materials

Background: `V3/docs/COMEDIC-SHORTS-DIRECTING.md` (grep §1 Iron Laws, §2 safe zones). Engine: `engine/comedy_camera.js`.

## Camera (3 Iron Laws, #021)
1. Every angle passes the **"Why?" test** — no height/move quotas (quota-driven variety = noise).
2. **2D-in-3D optical harmony:** character shots pitch in `[-12°, +10°]`, frontal/gentle 3/4
   `|dx/dz| <= 0.30`, FOV `28–46°`. Banned: side-top drone, `GOD_OVERHEAD` on characters, 58° wide, gratuitous Dutch.
3. **Restraint:** ≥ 75% locked eye-level `deadpanLock` diorama framing; 1–2 motivated flashy moves per 30 s (#021); ≤ 2 slow push-ins (#020).
- A shot that is not locked gets one purposeful 0.8–2.0 m curved move — never random jitter (#007).
- Lock the 180° axis per scene. `auditShotCohesion(shots)` must PASS before render.
- Cut-clamped shutter view in every `film_*.js`: `ts = clamp(tt, shot.a+0.001, shot.b-0.001)` (#016).

- Chases/vehicle shots with cards: camera ≤ 2.05 m when the pan is oblique (else banned side-top, D-006); prefer
  depth-stacked diagonal action with a leading line (`makeTrack`) over a wide lateral chase that 9:16 cannot hold.

## 9:16 frame & safe zones
- Captions `0–24%` H; acting/props `24–66%`; bottom `85–100%` and right `12%` = UI danger (#020).
- ≥ 40 px between caption line 2 (~0.21 H) and hats/heads/signage (#006). Set signage below `y = 2.8 m`
  or on stall skirts `y ≈ 0.48 m`; horizon architecture `y <= 3.55 m @ z = -16` (#004, #008, #016).
- Two-shots: separation ≤ 0.38 × camera distance; d ≥ 4.6–5.9 m (#004). OTS shoulder within outer 22–26% (#004).
- CU/MCU from mid-thigh up (`d = 2.85..3.16`, `fov 36..38`, `tgt.y 1.50..1.52`), or full body with ≥ 12% ground margin (#016).
  CU with broad hats/props: `d >= 3.10–3.68`, `fov 39..44` (#012).

## Depth & cards
- 2D card never directly behind a waist-high 3D counter: `z_card > z_counter + 0.35 m` (#004).
  Through a window/sill: raise card ≈ +0.34 m and keep lower body out of frustum (#012).
- `stage.js` pass 1b uses `autoClear=false` (fixed) so 3D occludes card ink (#022).
- Aerial/overhead set dressing behind all ground cameras: `z >= max_ground_cam_z + 2 m`; re-run stills on every set edit (#005).

## Lighting (Klaus/Ghibli, #022)
- Shots with 2D cards on open ground: sun high (`sun.y ≥ 0.8`) so card shadows stay under the feet; a low front sun
  throws long shadows that read as detached cut-outs (D-007).
- `sunL = 2.10–2.55`, `hemi = 1.15–1.35`, vignette `0.18–0.24`. Moods from `toon_shader.js`:
  `SUNLIT_MED`, `COURT_WARM`, `GOLDEN_TERRACE` (unknown mood → console.warn, check logs).
- Bright interiors: `sunL <= 1.15`, `hemi <= 1.05`, point ≤ 11, pale albedo ≤ `#e6d8be` (bloom, #008).
- Night/storm aerials: `S.sky.visible = false` for caption contrast (#006); custom cycloramas ≤ 28 m wide (#015).

## FX & ink
- Every haze mesh (dust, smoke, steam: transparent, depthWrite false) sets `userData.inkMask = true`: the lens draws it into a
  coverage mask and fades the ink behind it, else 3D edges show through as a wireframe (D-010). Gate: `auditInkMask(S.scene)` in CHECK;
  a ground decal that is not haze sets `userData.noInkMask`.
- 9:16 has no width for two subjects side by side: stage a chase/pair IN DEPTH (one near-low, one far-high) or cut between them;
  never a long-lens lateral pass (D-011). Gate: `auditInFrame(S, camAt, pts, DUR)` (head + feet of every subject inside the margin, all frames).

## Materials & geometry
- `cartoonMat` with `map:` → bright base colour (`0xe8d4b2`–`0xffffff`), no double-darkening (#022).
- `inked(geo, mat, w)` width in metres: 0.002–0.005 macro, 0.008–0.014 medium, 0.016–0.022 architecture (#015).
- `LatheGeometry` points bottom→top, `DoubleSide` on vessels (#004, #015).

## Shot craft (P001 review 2026-12-15, D-023..D-025)
- CU on a peaked cap/brim: camera at or below eye level so the eyes show under the peak (D-031).
- CU: eyes on the upper third, the whole hat in frame; derive the target from the head (card head y + toward the face), never a fixed 1.55 m.
- Chase in 9:16: never two subjects side by side at a distance. Stage in DEPTH: camera low (0.6-0.8 m) ahead of the lead runner, off-axis 30-40 deg,
  runners big in front, pursuer behind them; the camera travels with the lead.
- A "they got away" wide must show the runners >= 10 % of frame height: bring them within ~18 m, fov <= 45.
- Hook + loop: open low-angle (camera ~0.6 m, subject looms); the last shot matches the first framing exactly.
- A crowd that 'scatters' has fanned headings (+-25 deg) at many depths and the horizon in the upper third, not a side-on parade (D-030).
- Ground scatter is tufts of thin blades, never single cones (they read as yellow spikes).
- Chase rule learned the hard way (4 cycles): put the camera AHEAD of the WHOLE flock (lead runner + ~7 m), low (0.8 m), off-axis to the far side,
  looking back: runners grow toward lens, pursuer in the same frame behind them. A camera placed inside the group sees birds run through the lens.
- Bunch a running group (spread <= 6 m deep, +-2.5 m wide); a strung-out line hides behind itself.
- Never show an animal head-down at the ground in a comedic beat: viewers read "head in the sand" (a myth). Start the look-up before the shot.
- `auditInFrame` subjects must be sampled at the SHOT's clamped time like the camera (`tt => subj(k(tt))`); otherwise moving subjects FAIL falsely and a real FAIL hides in the noise (D-032). `CHECK.inframe._pass` must be true before render.
- A held weapon's muzzle is an inframe audit subject in every shot that shows it (the flash is the hook's action) (D-034).

## Ground contact (D-037)
- Every card, wheel, bush, post and track is placed at y = 0, so the ground under the action must be flat: `groundY(x, z)` in
  oa_lib.js is 0 in front of `FLAT_Z` (-60); hills and swells live only behind it.
- `CHECK.ground` (auditGround over every foot and wheel at 4 samples a second) must pass; a sinking foot is a FAIL even when the
  frame looks fine at phone size. Look at feet at 100 % in every shot with animals or vehicles.

## Behind the head (D-038)
- In a CU/MCU nothing large may slide in behind the head during the shot (a vehicle, a wall): check the LAST frame of every
  close shot, not only the middle one. Drop the object from the shot's `on` list if the story does not need it on screen.
- Haze/dust over a face stays a veil (alpha <= 0.3 per puff); a face that turns see-through reads as a render bug.
- No animal or prop exactly on the line camera -> character: from the lens it merges with his silhouette (sack-on-the-back read).

## Independent review before delivery (D-039)
- Every delivery: frames at 4 fps -> an independent reviewer agent (fresh context, full-res crops) lists defects; fix all
  critical/major ones that are not an owner-approved look, re-render, and only then hand the video over.
- Cards (2D birds/people) never closer than 6 m to a moving lens: closer they smear into ghosted double outlines.
- Any region an animal runs through is cleared of scrub (`makeOutback({keepOut})`).
