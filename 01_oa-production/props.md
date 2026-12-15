# Props — one registry, zero drift

**Source defect D-001 (E007):** the pineapple changed colour and size between shots. Root cause:
each shot/act drew the prop with its own literal colour and pixel size. Fix = single source of truth.

## Rules
1. **Register once.** Every prop that appears in more than one shot gets one entry in the episode's
   `props.json` (or the drill's): `id`, `color` (hex fill, the base albedo — never per-shot),
   `size_rel_head` (prop height ÷ head height of the reference character), `ref_char`, `tol_size`
   (default 0.15), `tol_hue_deg` (default 14). See schema below.
2. **Draw from the registry only.** 2D draw functions and 3D builders take `color`/size from the
   registry. A literal colour or size for a registered prop in a shot file is a bug.
3. **Size is relative to the head, not to pixels.** Card scale and camera distance change pixels;
   the ratio prop-height / head-height of the holder must stay inside `±tol_size`.
4. **Log what was drawn.** Each render writes `props_log.json`: one record per (frame, prop) with
   `frame`, `shot`, `prop`, `fill` (hex actually used), `bbox` `[x0,y0,x1,y1]` px and `head_h`
   px of `ref_char` in that frame. `check_props.py` reads it.
5. **Lighting may tint, not recolour.** Mood lighting (`camera-light.md`) changes value/temperature;
   the measured hue of the prop must stay within `tol_hue_deg` of the registry across all shots.
6. **Handed-off props exist once** — never on two characters in the same shot (#016).
7. **Ground-locked props** (staffs, canes): length computed to the actual foot line (#016, #017).
8. **Mood calibration (D-016).** The mood shifts every rendered hue by a fixed amount (teal under SUNLIT_MED: −16°).
   Measure it once per prop+mood on the first render (cross-shot spread must already be small) and store it as
   `mood_hue_shift: {"SUNLIT_MED": -16}` in the prop entry; each log record carries `mood`. Never widen `tol_hue_deg` instead.
9. **Choose the colour against the set (D5).** A prop's hue must sit far from the background hues inside its bbox
   (outback soil 20–30°, sky ~200–215°): the pixel check masks by hue — but the colour must ALSO be true to the period
   (D-025: teal was anachronistic; 1932 ammo box = olive drab `#6F6B45`). Period beats contrast: separate by value and ink instead.
10. **Cameras near prop level** (elevation ≤ ~8°): a visible top face adds height and breaks the size ratio.
    `head_h` = the reference head (`ref_head_m`, 0.42 m on the channel rig) projected at the prop's depth (`oa_lib.js logProp`).
11. **Wiring (D5):** builder `makeAmmoBox(id)` (colour/size from `prop(id)` only) → film `window.CHECK().props_log`
    → `drills/run_drill.py` writes `props_log.json` and runs `check_props.py --frames` (exit 1 on FAIL).
12. **Whole prop in frame (D-017):** every logged bbox inside 4 % margins (`CHECK.propframe`); test corners, never just the centre.
    Keep screen sides across cuts (prop left / person right in every shot) — a side swap reads as a teleport (D5 c2).
13. **Show every transfer (D-018):** if a prop changes place between shots, film the carry/place beat on screen
    (or cut on the action). Declare it in the registry `moves: [{from, to, beat}]`; an undeclared jump > 0.5 m FAILs `check_props`,
    `beat: offscreen` only WARNs. Perspective also lies across cuts: keep the person at the prop's depth so the size reads the same.
14. **Grips** for props follow `faces-hands.md` (purpose-built grips, #018/#019); weapons follow `weapons.md`.

## `props.json` schema
```json
{"props": {
  "pineapple": {"color": "#E3B23C", "size_rel_head": 0.95, "ref_char": "merchant",
                 "tol_size": 0.15, "tol_hue_deg": 14},
  "ammo_box":  {"color": "#6F6B45", "dims_m": [0.70, 0.36, 0.40], "ref_char": "soldier", "ref_head_m": 0.42,
                 "size_rel_head": 0.857, "mood_hue_shift": {"SUNLIT_MED": -16}}
}}
```

## Check
`python scripts/check_props.py --registry props.json --log props_log.json [--frames DIR]`
- declared fill ≠ registry colour (ΔE > 6) → FAIL
- size ratio outside `±tol_size` → FAIL
- with `--frames` (frame_%05d.png): measured median hue inside bbox (ink and highlights excluded)
  differs from the registry by > `tol_hue_deg`, or hue spread across shots > `tol_hue_deg` → FAIL
- `--selftest` reproduces the E007 pineapple defect synthetically and must FAIL it.
