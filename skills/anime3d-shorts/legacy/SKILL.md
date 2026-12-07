---
name: anime3d-shorts
description: Builds and renders vertical anime-style 3D Shorts in code (three.js toon characters, CC0 motion clips, a fast multi-angle edit, word-by-word captions) on a CPU-only machine. Use when asked to make an anime explainer Short, a 3D toon character, an action edit with camera cuts, or to re-make a video in this look. Covers character design, animation, camera and editing, captions, rendering, and licence checks.
---

# Anime 3D Shorts in code

A vertical video (1080x1920, 60 fps) made entirely in code:
- three.js draws toon-shaded 3D characters;
- free (CC0) motion clips animate them;
- a shot list cuts between camera angles;
- a 2D canvas layer adds anime effects and captions;
- headless Chromium renders every frame and ffmpeg encodes the frames.

No GPU, no Blender, no paid tools.

A complete working example is in `reference/` (`main.js`, `index.html`, `render.cjs`, `package.json`). Read it beside this file. Every technique below is in it, and the function names are given so you can find them.

## 0. Setup

```
npm install --ignore-scripts three@0.180 @pixiv/three-vrm
node render.cjs out/test.mp4            # full video
node render.cjs x 0.8,3.4               # stills only, to out/s_<time>.jpg (always check stills first)
```

- **Playwright and browser:** `render.cjs` needs Playwright with Chromium. It launches with `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`, so WebGL runs on the CPU.
- **Render time:** a 10 s video takes about 3 minutes; 60 s takes about 20.
- **Models:** see `MODELS.md`. They are not included; download them yourself, and check each licence first.

## 1. Character design (the look)

The goal is a clean anime look on a free base body: flat toon colour, a black ink outline, and bold simple shapes.

1. **Toon shading, three steps.**
   - Use `MeshToonMaterial` with a 3-texel gradient map: values 90, 170, 255, `NearestFilter`. See `grad` and `toon()`.
   - Three hard light bands read as anime.
2. **Ink outline (inverted hull).**
   - For static meshes, draw a slightly larger copy with black `BackSide` material behind it. See `inked()`.
   - For skinned bodies, push the hull along the normal *after* skinning in the vertex shader. See `inkSkinned()`.
   - Thin the outline on the face with a per-vertex weight attribute `ow` (0.15 on head and neck, 1 elsewhere); otherwise the face gets black blotches.
3. **Clothes without new meshes.**
   - For each vertex, find the bone with the biggest skin weight, then colour by bone name:
     - `foot`/`ball` = shoes;
     - `pelvis`/`thigh`/`calf` = trousers;
     - `spine`/`clavicle`/`upperarm` = shirt;
     - add `lowerarm` for long sleeves and `neck` for a high collar.
   - Store the colour in `clothCol` and `cloth` attributes, and mix it into `diffuseColor` after `#include <color_fragment>`. See `dressMale(root, PALETTE)`.
   - One body plus a palette object gives a new character.
   - Do not multiply-tint the skin texture; trousers then look like skin.
4. **Wide trousers.** A `loose` attribute (thigh 0.8, calf fading to the ankle) inflates the vertices along the normal, with a small time-based flutter. See `looseGLSL()`.
5. **Hair from simple shapes.**
   - A sphere cap, plus a tilted second cap at the front so the forehead has no gap.
   - Add 50 to 80 cone spikes on the cap: lying down and messy for dark hair, swept up for spiky hair.
   - Add a row of fringe cones hanging to the brows, parted in the middle.
   - Every piece is `inked()` and attached to the head bone. See `buildHair()` and the rival in `loadRival()`.
6. **Accessories attached to bones.**
   - Pose the body first (idle frame 0), then `scene.add(obj); bone.attach(obj)`, so the item keeps its world placement.
   - Examples: a staff on the back, a belt on the pelvis, round sunglasses, a blindfold.
7. **Face details** (scars, marks):
   - Raycast from in front of the face onto the skinned mesh and place the detail on the hit point.
   - Sink it slightly into the skin so it does not stick out in profile. See the scar in `buildGear()`.
8. **Scale:** scale the body so the head bone sits at about 1.7 m.
9. **Check close-ups.** Most design bugs show only there: gaps in the hair, a detail inside the head, glasses behind the eyes. Render a still at a face close-up and at a 3/4 medium shot after every design change.

Design rule: build an original character, or one that only *resembles* an existing one in general traits (hair colour and style, clothes colours, a scar). Do not copy a copyrighted character's exact design.

## 2. Animation

1. **Motion source:** the Universal Animation Library (Quaternius, CC0).
   - Clips used: idle, sprint, jump start/loop/land, punch, hit, death, talking idle, and others.
   - The Quaternius base bodies share its skeleton, so copy the local bone quaternions directly. See `sample()` and `applyPose()`.
   - For a VRM body, retarget with `q = q_local.premultiply(parentRestWorld).multiply(restWorldInverse)`, with the rest pose taken from the T-pose clip.
2. **Story time and film time.**
   - The action is one timeline in *story time* `s`: run, jump, land, punch. See `poseAt(s)`, `rootX(s)`, `airY(s)`.
   - Each shot maps film time to story time with `s0` and `rate`, which gives:
     - slow motion (rate 0.5);
     - freeze frames (rate 0);
     - replays (the same `s0` in two shots).
3. **Poses on twos.** Step the pose at 12 fps and keep the camera at 60 fps. This is the anime feel. See `fq`/`sq` in `frame()`.
4. **Blends:** `mixPose(a, b, t)` slerps every bone over 0.1 to 0.3 s between clips.
5. **Hold the key pose.** Clamp the punch at full extension instead of letting the clip return.
6. **A second character** is the same body loaded again with its own bone map and palette.
   - Its pose follows the hero's story time. Example: idle, then hit-react from the moment the punch lands, then a fall. See `rivalPose()` and `placeRival()`.

## 3. Camera and editing (the part that sells it)

Each shot is one object: `{ a, b, s0, rate, cam: (u, x) => [position, target, fov, roll], fx, txt }`.
- `u` runs from 0 to 1 over the shot.
- `x` is the hero's position.

Rules that made the edit work:
1. **Cut every 0.6 to 2 s,** and change the angle every cut. Rotate through these angles:
   - an extreme close-up on the eyes, with a glint;
   - a low wide shot;
   - a ground-level side tracking shot;
   - an over-the-shoulder chase;
   - a top-down shot over the jump;
   - a low 3/4 shot on the landing;
   - a 3/4 profile for the hit, so the punch reads in silhouette.
2. **Punch-in on every cut:** the fov starts 9% tighter and eases out over 0.13 s.
3. **Dutch roll:** a small roll (±0.03 to 0.16 rad) gives energy. Flip its sign between neighbouring shots.
4. **Move inside the shot.** Dolly or orbit a little with `ease(u)`; never hold a dead-still camera.
5. **Impacts:**
   - camera shake that decays (`exp(-t*7)`);
   - an impact frame: invert the whole image with `difference` for 1 to 3 frames, then a warm flash;
   - focus lines toward the hit point;
   - a shock ring.
6. **Speed:** speed lines and a little constant shake.
7. **Explain mode:** a freeze shot (rate 0) with an orbiting camera, a blue-grey "blueprint" filter, a grid, and labelled arrows pointing at screen positions of joints. See `freezeOverlay()`.
8. **Frame a fight from the side:** put the camera on the line between the fighters, offset sideways. Place the target where the fist lands, so contact is visible.
9. **Mind the frame shape.** The fov is vertical and the frame is portrait, so two people side by side need distance (3 to 3.5 m at 40 to 44 degrees). Otherwise use a close-up on one of them.

## 4. 2D layer: effects, boards, and captions

The WebGL canvas is drawn into a 2D canvas, then drawn on top of with:
- grain and a vignette;
- a paper title strip at the top (`paperText`);
- an end banner (`banner`).

**Explainer boards:** for science and ideas, draw flat "ink on paper" boards on the 2D canvas. See `BOARDS`. Examples:
- a balance scale;
- a gauge with a limiter;
- a DNA helix;
- waving flags;
- simple figures and a stylised cow.

Animate the boards:
- elements pop in with an overshoot ease (`back()`);
- the board camera zooms slowly;
- `ts` stretches a board's timing to fit a voice line.

**Word-by-word captions:**
- 2 to 3 words per line, lower third, bold, with a thick black stroke.
- The current word is yellow and pops in scale.
- For Arabic, set `direction = 'rtl'` and place the words from right to left yourself. See `captions()`.
- Timing comes from a list of `[start, "word word"]` pairs, read from the voice. Split each pair by word length.

## 5. Sound

- **Render the video silent,** then mux the voice:
  `ffmpeg -i out/video.mp4 -i voice.m4a -map 0:v -map 1:a -c:v copy -c:a aac -shortest out/final.mp4`
- **Use only a voice you own or are licensed to use.**
- **Match the shot cuts to the narration:** one idea per shot, and cut on the stressed word.

## 6. Rendering

- `render.cjs` serves the folder over local http and opens `index.html?render`.
- It waits for `window.READY`, then for every frame calls `window.seek(t)` and reads the canvas as JPEG. ffmpeg (`image2pipe`, libx264, crf 19, yuv420p, faststart) encodes the frames.
- The video length comes from `window.DUR`.
- **Render frames in order,** so physics and effects flow.
- **Check stills first** (`node render.cjs x t1,t2,...`), then render the whole video.
- **Phone copy:** `ffmpeg -i in.mp4 -vf scale=720:1280 -crf 24 out-phone.mp4`.

## 7. Licences and safety

- Before using any model, read its licence. For VRM files, read the meta JSON inside the GLB. Reject files that forbid commercial use, modification, or violence.
- Do not run scripts from downloaded repositories. Install with `--ignore-scripts`.
- Keep models out of git and list their sources in a note.
