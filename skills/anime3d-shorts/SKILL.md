---
name: anime3d-shorts
description: Makes vertical anime-style 3D Shorts entirely in code on a CPU-only machine - toon-shaded characters built from a JSON spec (anime face, hair, outfit, accessories), procedural fight and acting motion, a fast multi-angle edit, impact effects, Arabic or Latin word-by-word captions, and generated hit sounds. Use when asked to draw or make an anime character (original or a named one, such as "make me Naruto"), an action or explainer Short, a character turntable, or to re-make a video in this look.
---

# Anime 3D Shorts in code

Output: 1080x1920 MP4 (30 or 60 fps). three.js draws toon characters with one smooth skinned body each (sculpted from soft shapes, meshed with marching cubes). Clothes are drawn on the body with crisp hems and ink seams. A 2D canvas layer adds the sky, effects and captions. Headless Chromium renders the frames and ffmpeg encodes them.
- No downloaded models, no GPU, no Blender. The bodies, faces, hair and motion are all built in code.
- About 70 s of render time for a 13 s Short.

## Layout

| Path | What it holds |
|---|---|
| `characters/*.json` | One file per character: the spec. **Most requests only need a new file here.** |
| `episodes/*.json` | One file per video: the cast, their actions, the shot list, captions and banner |
| `src/` | The engine; change it only to add a feature. See "Engine map" below |
| `render.mjs` | The renderer: video, stills, contact sheets, sound |
| `studio/index.html` | Live preview in a browser |
| `legacy/` | The first version, which used Quaternius models. Kept for reference only |

## 0. Setup and commands

```
npm install --ignore-scripts                    # three + Cairo font; Playwright with Chromium must be installed
node render.mjs --char ren --look day --sheet 6         # turntable of a character, 6 stills on one sheet
node render.mjs episodes/demo.json --sheet 18   # contact sheet of a whole episode (always check this first)
node render.mjs episodes/demo.json --stills 2.5,8.4
node render.mjs episodes/demo.json --sfx        # full video with generated hit/land sounds -> out/demo.mp4
node render.mjs episodes/demo.json --audio voice.m4a --sfx --fps 60
```

- Options: `--out`, `--fps` (30 by default), `--workers N` (parallel browsers), `--from`/`--to` (a time range), `--look day|dusk|night|storm` (turntables only).
- Live preview: serve the folder (`npx http-server -p 8080 .`) and open `/studio/index.html?ep=episodes/demo.json` or `?char=ren`. Keys: space pauses; the arrow keys step 1/12 s.

**Work loop:** write the JSON, render a `--sheet`, look at it, fix, then render the video. Check close-ups (`cam: "face"`) after any change to a design.

## 1. Characters are original

The engine makes original characters only. When the user names an existing, copyrighted character
("draw me <famous hero>"), do not rebuild that character's recognisable design (signature hair + marks + costume +
symbols). Instead, in one short line, say you will make an original character, then build one that keeps the
*energy* the user wants (the archetype: loud ninja rival, cool silver-haired swordsman, cheerful fighter) with its own
name, its own colour scheme and its own silhouette. Change at least the name, the hair, the outfit colours and any
emblem; never copy face marks, logos or symbols that identify the original.

Best quality: put the character on a professional base model (`"model"` + `"vrm"`, section 2b). The procedural body
(section 2) stays as a fallback when no model is available.

## 2. Character spec (`characters/<name>.json`)

Every field is optional. Colours are `"#rrggbb"`.

```jsonc
{
  "name": "Kaito", "note": "original hero",
  "body":  { "height": 1.66, "build": "slim|athletic|muscular|heavy|child", "headScale": 1.12,
             "female": false, "skin": "#f6d2b0", "skinShade": null, "shoulders": 1, "hips": 1, "muscles": 0.85,
             "bust": true, "fist": 0.45, "resolution": 150 },
  "face":  { "eyes": "round|sharp|cute|narrow", "eyeColor": "#2f8cff", "eyeSize": 1.18, "eyeSpacing": 1,
             "eyeHeight": 0, "irisSize": 1, "pupil": 1, "glow": false, "lashColor": "#2a1a12", "lashFlick": 26,
             "browColor": "#c98a1c", "browThick": 1, "mouthWidth": 1, "fangs": false, "blush": false, "chin": 1,
             "marks": ["whiskers", "scar-mouth", {"type": "scar-eye", "side": 1}, "cheek-stripes", "forehead-mark", {"type": "mole", "x": 0.25, "th": 1.9}],
             "expression": "neutral" },
  "hair":  { "style": "spiky|swept|messy|short|long|bob|ponytail|bald", "color": "#ffcf3a", "highlight": "#fff4b8",
             "volume": 1, "length": 1, "hairline": 0.34, "seed": 11, "groups": [ /* custom strands, see below */ ] },
  "outfit": {
    "top":    { "color": "#ff7a1a", "accent": "#20232c", "accentFrom": 0.62, "accentSleeves": true,
                "sleeves": "long|three-quarter|short|none", "sleeveLength": 0.5, "collar": "high|popped|turtle|none", "collarColor": null,
                "zip": "#e9e4dc", "cuffs": "#20232c", "tucked": true, "hem": 0 },
    "bottom": { "color": "#ff7a1a", "type": "pants|baggy|wide|shorts|capri", "length": 0.82, "wrap": "#f2efe8", "belt": "#1c2448" },
    "shoes": "#2b4fa3", "sole": "#20232c", "socks": null, "boots": false, "gloves": null, "gloveLength": 0.07
  },
  "accessories": [
    { "type": "headband", "color": "#1f3f8a", "plate": true, "symbol": "swirl|wave|cross|none|<text>", "tails": true },
    { "type": "blindfold", "color": "#111" },
    { "type": "glasses", "color": "#111", "dark": true, "y": 0.04 },
    { "type": "scarf", "color": "#c8161f", "length": 1 },
    { "type": "weapon", "kind": "sword|staff", "color": "#2a1a14", "accent": "#b08a2e", "blade": "#d9e1ea" },
    { "type": "belt", "color": "#1c2448" }, { "type": "pouch", "color": "#e9e2d2" },   // a belt is drawn on the body
    { "type": "ears", "color": "#f0a040" }, { "type": "horns", "color": "#eee" }
  ],
  "aura": "#ff8a1a"
}
```

- **Expressions:** `neutral calm determined angry shout smile grin smirk blink hurt surprised sad`. The face is redrawn per expression, and blinks are added automatically.
- **Custom hair `groups`:** a list of strand groups.
  - Fields: `{ n, az: [from, to], el: [from, to], len: [min, max], rad, out, up, down, back, front, droop, flat, curl, mirror, fringe, tail }`.
  - `az`/`el` are in degrees on the head (az 0 is the front; + is the character's left). `len` and `rad` are in head radii.
  - `fringe: true` lays strands over the forehead. `mirror: true` copies them to the other side.
  - Start from a preset in `src/character.js` (`HAIR`).

### House style (`"style": "chibi"`): our own look for shorts and stories

Not anime: about 2.8 heads tall, a big round head, short chunky limbs, simple glossy oval eyes, no nose, a small
mouth and an evenly lit face. All in code (no outside tools or models).
```jsonc
"body": { "style": "chibi", "height": 1.15, "headScale": 1, "chunk": 1, "female": false, "hips": 1, "skin": "#e9b98f" },
"face": { "eyes": "dot", "eyeSize": 1.2, "eyeColor": "#5a3a22", "chin": 0.5, "hairShadow": false, "blush": true }
```
`characters/zaki.json` and `characters/lina.json` are the reference pair; `episodes/house_dialogue.json` shows them
talking. Every motion clip works (pose offsets scale with leg length); close-ups back off for the big head.

Kid wardrobe and props (all procedural):
```jsonc
"face": { "eyes": "round", "nose": "ball", "ears": true, "marks": ["freckles"] },
"bottom": { "type": "overalls", "color": "#3a66b0", "patch": "#ffd23a", "rollup": true, "wrap": "#5f86c8" },
"accessories": [
  { "type": "cap", "color": "#e02a2a", "backwards": true, "star": "#ffd23a", "size": 1.2, "y": 0.3, "pitch": -0.35 },
  { "type": "hood", "color": "#ffc928" },
  { "type": "band", "color": "#4a2c1c", "side": "R" },
  { "type": "watch", "color": "#2a2a30", "face": "#ffd23a", "side": "L" }
]
```
`characters/zaki.json` follows the user's own model sheet; `episodes/zaki_hello.json` is his kids intro.

### Soft 3D style (`"style": "soft"`): polished kids-CG look

`body.style: "soft"` builds the character in `src/soft.js` instead of the toon body:
- smooth sculpted parts on the same rig, with physical materials (skin sheen, cloth sheen, denim twill, rubber shoes, glossy eyes);
- real 3D eyes with lids, lashes and catchlights;
- 3D brows, and a mouth/blush/freckles decal per expression (lip sync opens it);
- chunky hair tufts.

The whole episode then switches to soft lighting: image-based fill, a key light with soft shadows, ACES tone mapping and no ink lines. Add `body.render: "toon"` for the original anime3d-shorts look on the same body:
- three-band `MeshToonMaterial` (90/170/255);
- an ink hull on every part;
- a two-band clean face;
- cone-spike hair with a parted fringe.

Zaki (`characters/zaki.json`) is the reference and uses it. It uses the same spec keys as the chibi style: `outfit.top/bottom/shoes`, `accessories` (cap, band, watch) and `face` (eyeSize, irisSize, eyeColor, browThick, marks).

### What makes a design read well (check every new character)
- **Silhouette first:** at the `full` shot the outline alone should say who it is (hair shape, collar, scarf, weapon). Exaggerate one or two signature shapes.
- **Shonen male:** a V torso (`build: athletic` or `muscular`, `shoulders` 1 to 1.1), long legs; the defaults do this. **Female:** `female: true` (narrower shoulders and waist, wider hips); `eyes: cute`, `blush: true`.
- **Two or three main colours,** plus one accent (`accent`, `cuffs`, `wrap`, `belt`). Dark shoes and a light sole read best.
- **Face close-up:** the eyes sit just below the fringe, and the fringe casts the hair shadow on the forehead (on by default; `face.hairShadow: false` turns it off).
- If a limb looks lumpy, lower `muscles`. If the body looks too thin, raise `shoulders` or pick a heavier `build`.

## 2b. Professional base models (VRM)

A spec with `"model": "<file>"` loads `models/<file>.vrm` (a VRoid / VRM 1.0 or 0.x export) instead of building the
procedural body. Run `node tools/fetch-models.mjs` once to download the sample models (VRoid Project's
AvatarSample_B and pixiv's VRM1 sample: both allow modification and redistribution under the VRM 1.0 licence; the
files stay out of git). Any VRM the user owns or has a licence for can go in `models/`; read its licence (the
`meta` block) before publishing videos made with it.

```jsonc
{
  "name": "Ren", "model": "AvatarSample_B",
  "body": { "height": 1.62 },                 // optional: scale the model to this height
  "vrm": {
    "colors": { "hair": "#2b3550", "top": "#c8342f", "bottom": "#23262e", "shoes": "#1b1d22", "eyes": "#e0a030", "skin": null },
    "outline": 0.0021,                          // ink width (fraction of screen height); 0 = none
    "ink": "#1a1220", "rim": "#000000", "toony": true
  },
  "face": { "expression": "determined" }, "accessories": [], "aura": "#ff6a3a"
}
```
- Colours: each part's texture is turned grey and tinted, so the model's drawn detail (strands, folds, seams) stays.
  Part keys match material names (`hair`, `top`, `bottom`, `shoes`, `eyes`, `skin`, or any regex on a material name).
- Every motion clip works: poses are retargeted onto the VRM rig; fists curl the finger bones; expressions map to the
  VRM presets (happy, angry, sad, relaxed, surprised, aa, blink...); hair and skirts swing with the model's spring bones.
- Accessories from section 2 attach to the head and chest bones; check them on a turntable (a procedural scarf
  rarely fits a modelled collar).

## 3. Episode (`episodes/<name>.json`)

```jsonc
{
  "world": { "look": "day|dusk|night|storm", "seed": 5, "density": 70, "props": "field|forest", "colors": { "sky": ["#..", "#..", "#.."] } },
  "grade": "warm",  "glow": 0.22,  "twos": true,
  "cast": {
    "hero":  { "character": "ren", "at": [-16, 0], "face": 90, "actions": [ ... ] },
    "rival": { "character": "kaito",  "at": [5.75, 0], "face": -90, "actions": [ ... ] }
  },
  "shots": [ ... ],
  "captions": [[0.1, 2.0, "text read in this time"], ...],
  "banner": { "at": 11.6, "text": "..." }
}
```

`character` can also be an inline spec object instead of a file name.

**Actions** run in *story time*, one after another. Each is `{ "do", "for": seconds, ...options }`.
- Clips:
  - `idle`, `stance`, `run`, `ninjaRun`;
  - `jump`, `air` (with `height` and `dist`), `land`;
  - `punch`, `kick`, `hit`, `fall`, `lie`;
  - `hero`, `point`, `crossArms`, `handSign`, `charge`, `talk`, `wave`, `crouch`.
- Movement: `speed` (m/s) or `dist` (metres; negative moves backward, for knockback); `turn` (a new facing, in degrees).
- `expr`: the expression during the action.
- `impact: true`: an impact event at the contact frame (punch 0.24 s, kick 0.22 s, land 0 s), or a number of seconds. Each event gives a camera shake, an impact frame (an inverted flash), focus lines, a shock ring and, with `--sfx`, a sound.
- Effects: `aura: true`; `orb: "#7fd0ff"` (an energy ball in the hand), with `orbHand: "L"` and `orbSize`.
- Facing: 0 = +z, 90 = +x. For a side-on fight, set the hero to `face: 90` and the rival to `-90`, and put both near `z = 0` (the lane).
- Spacing for contact: the fist reaches about 0.75 m in front of the hips. Place the target so the gap at the moment of the punch is about 1 m.

**Shots** cut the film. Each is `{ "len", "s", "rate", "cam", "on", ...options }`.
- `len` is the shot's length in film seconds.
- `s` is the story time at the shot's start. Leave it out to continue from the shot before.
- `rate` maps film time to story time: 1 is normal, 0.5 is slow motion, 0 is a freeze, and repeating an `s` gives a replay.
- `on` is the subject (the first cast member by default).
- Camera presets for `cam`:
  - `eyes`, `face`, `medium`, `full`;
  - `lowWide`, `wide`, `side`, `sideLow`, `front`;
  - `behind`, `top`;
  - `orbit` (with `orbit: [fromDeg, toDeg]`);
  - `hero` (a low push-in);
  - `two` and `ots` (both need `with: "<other actor>"`);
  - `fixed` (with `pos` and `target`).
- Camera adjustments: `angle` (0 is in front of the subject, 90 is beside it), `side` (-1 or 1), `dist`, `height`, `camY`, `fov`, `roll`, `push` (dolly-in), `lead` (side shots).
- `fx`: a list of `speed`, `focus`, `glint`, `freeze`. Use `freeze` with `arrows: [{ "to": "fist.R|foot.L|chest|head|hips", "text": "..." }]`.
- Text and look: `title: [big, small]` (a paper strip at the top); `tags: [{ "on", "text", "at" }]` (a name tag over a head); `grade` (`warm cool vivid blueprint mono manga flashback night`); `expr: { "hero": "shout" }` (overrides the action's expression); `hide: ["rival"]`; `aura: ["hero"]`.
- `card: { "big": "x2", "lines": ["...", "..."], "dark": false }` makes a full-screen explainer card with no 3D.

### Dialogue (two characters talking)

```jsonc
"dialogue": [
  { "who": "rival", "at": 0.7, "for": 2.4, "text": "...", "expr": "smile" },   // film time, like captions
  { "who": "hero",  "at": 3.3, "for": 2.6, "text": "...", "expr": "calm", "name": "رين", "color": "#ffffff" }
]
```
- Each line draws a speech bubble over the speaker's head (with the cast `name` as a label), flaps the mouth
  (VRM: the `aa`/`oh` visemes; procedural: the `talk` face) and sets the line's expression. `for` defaults to the
  word count times 0.38 s. `bubbles: false` on a shot hides them; captions still work alongside.
- Give the speaker a `talk` action for the same time, and the listener `idle`.
- Stand the two 1.7 m apart facing each other (`at: [-0.85, 0]`, `face: 90` and `at: [0.85, 0]`, `face: -90`).
- Camera grammar: open on `two` (`dist` about 6 in portrait), then `ots` from the listener onto the speaker
  (`on`: listener, `with`: speaker; flip `side` with the speaker), `face` for punchlines and reactions, and cut on each new
  line. `episodes/dialogue.json` is a worked example.

## 4. The edit: rules that make it feel like anime

1. **Cut every 0.6 to 2 s,** and change the angle at every cut. Rotate through these angles:
   - `eyes` (with a `glint`);
   - `lowWide`;
   - `sideLow` (with `speed`);
   - `behind`;
   - `top` over a jump;
   - `full` or `lowWide` on a landing;
   - `two` for contact.
2. **Slow down the key beat** (rate 0.25 to 0.6): the take-off, the landing, the punch. Give an explanation a freeze (rate 0, or 0.25 with `orbit`) and the `blueprint` grade.
3. **Leave the automatic touches on:**
   - poses step at 12 fps (`twos`) while the camera stays smooth;
   - every cut punches in;
   - the roll alternates sign between shots;
   - the camera dollies in a little.
4. **One idea per shot.** Cut on the stressed word of the narration.
5. **Keep the camera on the line between fighters,** offset sideways (`two`). Two people side by side in a portrait frame need distance.

## 5. Sound and captions

- **Captions** come from `[start, end, text]` lines in film time. Each line is split into words timed by length, 2 to 3 words per caption line.
  - Arabic is detected and laid out right to left in the Cairo font.
  - For exact timing, get word times from the voice (for example with Whisper `word_timestamps`) and write one line per short phrase.
- **`--audio voice.m4a`** muxes a voice track you own. **`--sfx`** adds generated hit, land and whoosh sounds at the impact events (no sound files needed).

## 6. Engine map (`src/`)

| File | What it holds |
|---|---|
| `toon.js` | Cel shader (hue-shifted shadow bands, light-side rim, hair angel ring, fog) and the constant-width ink outline |
| `body.js` | Bone tree; the body as one skinned mesh from a soft-shape field (pelvis, ribcage, pecs, lats, deltoids, biceps, calves); skin weights; garment fields and the garment shader; hands with fingers; shoes |
| `character.js` | Spec to character: face canvas per expression, hair strands, outfit, accessories |
| `motion.js` | Key poses (joint angles), clips, the action timeline |
| `world.js` | Looks (light, sky and fog colours), ground, props, dust, aura |
| `overlay.js` | Sky painting, effects, captions, titles, cards, glow, grain |
| `director.js` | Shots, camera presets, impact events, compositing of one frame |

- **New pose:** add a key to `K` in `motion.js` and a clip to `CLIPS`.
  - Axes for a character facing +z: an arm forward is x < 0; the left arm out to the side is z > 0 (the right arm z < 0); a thigh forward is x < 0; the knee bends with shin x > 0; a lean forward is x > 0.
  - Values are given for the L side and mirrored to R unless an R value is given.
- **New camera:** add a preset in `camera()` in `director.js`.

## 7. Rules

- Every frame is a pure function of time (`window.seek(t)`), so stills and parallel workers render exactly what the video does.
- Install with `--ignore-scripts`. Do not run scripts from downloaded repositories.
- Use only a voice the user owns or is licensed to use.
