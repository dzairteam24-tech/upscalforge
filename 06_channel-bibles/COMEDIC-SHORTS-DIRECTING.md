# Ordinary Ages V3.6 — Motivated 2.5D Cinematography & Comedic Directing Bible
**Cohesive Camera Staging, 2D-in-3D Optical Harmony, Motivated Framing, Pacing & Comedic Voice Acting for 9:16 Historical Shorts**

> **Companion Retention Playbook:** See [HOOK-RETENTION-BIBLE.md](./HOOK-RETENTION-BIBLE.md) (Lesson #024) for the complete 0–3s Triple-Hook templates, 3–20s Re-Hook / Curiosity Loop architecture, and 20–30s Payoff + Seamless Loop rules.
>
> **Core Philosophy (Lesson #021 — Cohesion Over Variety):**
> A great director NEVER changes camera angles randomly just to feel "dynamic" or to "show off the 3D world."
> In **Ordinary Ages**, our 2D characters (`oa_char`) live inside stylized 3D sets — a **theatrical 2.5D diorama** (Chuck Jones × Wes Anderson × *Klaus* × *Over the Garden Wall*).
> **Consistency reads as confidence; random angle-switching reads as amateur noise.**
> Every single camera position, focal length, and movement MUST have a clear **narrative or comedic reason** AND respect the **optical physics of 2D cards in 3D space**.

---

## 1. The 3 Iron Laws of Ordinary Ages Camera Work

### Law 1 — The "Why?" Test (Zero Unmotivated Angles)
Before placing any camera, answer one question: **What story beat or emotion does THIS exact angle communicate that a clean eye-level frame cannot?**
- If the answer is *"to add variety"*, *"to hit a height quota"*, or *"to show the 3D floor/walls"* → **DELETE IT and return to the scene's Home Camera.**
- A scene where all 5 shots stay on a clean, cohesive eye-level stage (`WIDE → MEDIUM → CU → OTS → CU`) with crisp acting and a locked 180° axis is **infinitely more cinematic** than 5 shots jumping randomly between low, tilted, high, and overhead!

### Law 2 — 2D-in-3D Optical Harmony (Ban "Side-Top" & Steep High-Angle Shots!)
Our characters (`card.js`) are **vertical 2D planes** drawn from an eye-level perspective. They rotate around Y to face the camera and NEVER tilt in X.
- When camera downward pitch $\theta = \arctan2(\text{camY} - \text{tgtY},\ \text{horizDist})$ exceeds **`+12°`**, the 3D floor tilts steeply upward while the 2D character stays flat and vertically foreshortened ($\cos 50^\circ = 0.64$) — instantly breaking the illusion into a **tiny cardboard cutout sliding on a 3D tile floor**!
- **HARD RULES for ALL Character Shots (enforced by `auditShotCohesion()` in `comedy_camera.js`):**
  1. **Downward Pitch Limit:** `pitchDeg <= +10°` (hard ceiling `+12°`). **BANNED:** `GOD_OVERHEAD` (`camY = 4–6m`), steep `PATHETIC_HIGH` (`camY = 2.35m`), and **oblique side-top drone shots** (`camY > 2.0m` + side offset).
  2. **Upward Pitch Limit:** `pitchDeg >= -12°` (subtle low-angle for pompous authority, never extreme worm-eye distortion under a 2D card).
  3. **Frontal / Gentle-3/4 Axis:** Keep horizontal side offset `|sideX / dist| <= 0.30` (`<= 17°`) so 3D walls and floor vanishing points align with the 2D character's perspective.
  4. **Natural Lens Window:** Keep character shots in **`28° – 46°` vertical FOV**. Ban hyper-wide `58°` lenses that warp 3D walls behind flat 2D characters.
- **Exception (Pure-3D Architecture / Crowd / Object Shots with ZERO 2D characters):** Even without 2D characters, elevated shots (`+12°` to `+22°`) are ONLY allowed when **scale itself is the joke** (e.g., an entire street of bricked-up windows, or 6,000 pottery shards piled in a square) — NEVER to show an empty floor!

### Law 3 — Restraint Budget (Discipline Creates Comedy)
Following Chuck Jones, Wes Anderson, and Edgar Wright: **establish a calm, steady visual grammar so that ONE deliberate break hits like a hammer.**
- **75%–85% of shots** in an episode use clean, static **`deadpanLock`** (or gentle `trackingGlide` ONLY when a character physically walks).
- **Maximum 1–2 signature comedic camera accents** per 30-second episode (e.g., ONE `crashZoom` on the core punchline word, OR ONE `dramaticRevealPull` for the payoff).
- **Dutch Tilt (`roll`):** Default **`0°` on 100% of shots.** Only use a subtle `<= 3°` roll if a character is literally dizzy/falling — NEVER tilt a room during normal talking!
- **Slow Push-Ins:** Maximum **2** per episode, reserved for quiet dramatic tension only.

---

## 2. The 9:16 Vertical Diorama Frame (Safe Zones & 180° Axis)

| Band (from top) | % of Height | Role in Ordinary Ages V3.6 | Hard Rule |
|---|---|---|---|
| **Top Band** | `0% – 24%` | **Caption Safe Zone** (`drawStaggeredCaption`, `cy = 0.175`) | Keep sky, ceiling, or clean upper wall here. **NEVER** place a character's forehead/hat above `22%`. |
| **Acting Band** | `24% – 66%` | **Face, Eyes & Gesture Stage** | Place primary eye-line at `36% – 46%`. Place hero props (shard, coin, decree) at `50% – 66%`. |
| **Grounding Band** | `66% – 85%` | **Feet, Tables, Furniture & Shadows** | Full-body shots must show planted feet above `85%`. Never cut ankles at the bottom edge! |
| **UI Danger Zone** | `85% – 100%` + right `12%` | **YouTube Shorts / Reels UI Chrome** | **NEVER** place a punchline prop, text, or reaction face in the bottom `15%` or far-right `12%`. |

### The 180° Spatial Axis (Locked Per Scene)
- **Screen-Left (`facing = +1`, looking right):** Underdog, Challenger, Citizen, Victim of History.
- **Screen-Right (`facing = -1`, looking left):** Authority, Smug Official, Tax Collector, Emperor.
- Keep this left/right axis **100% locked** across every `WIDE → MEDIUM → OTS → CU` cut in a scene so the audience's eye tracks effortlessly without disorientation.

---

## 3. Cohesive Camera Heights (All Within the 2D-in-3D Harmony Envelope)

Choose height by **story purpose**, NEVER by quota (`CAM_HEIGHT` in `V3/engine/comedy_camera.js`):

| Preset | Camera `y` | Target `y` | Pitch (at 3.5–4.5m) | Purpose & When to Use |
|---|---|---|---|---|
| `EYE_NATURAL` | `1.48m` | `1.46m` | `~0°` | **Home Height (75%+ of episode).** Clean, cohesive 2.5D diorama stage; honest dialogue, deadpan reactions, establishing two-shots. |
| `SUBTLE_LOW` | `1.08m` | `1.48m` | `-6° to -9°` | **Quiet Status / Authority.** Gives an emperor, king, or smug taxman subtle stature WITHOUT warping the 2D card or floor. |
| `SUBTLE_HIGH` | `1.82m` | `1.36m` | `+5° to +8°` | **Subtle Vulnerability (dist `>= 3.8m`).** Gentle sense of being overwhelmed while keeping 2D feet and 3D floor 100% cohesive. |
| `TABLE_PROP` | `1.12m` | `1.04m` | `+2° to +4°` | **Hero Prop / Macro Insert.** Eye-level with coins, bread, pottery shards, or decrees on a table/plinth. |

> **Cohesion Rule:** Consecutive shots in the same scene should NOT ping-pong height (`|ΔcamY| <= 0.60m` between cuts). Vary **shot size** (`WIDE` ↔ `MEDIUM` ↔ `CU` ↔ `OTS` ↔ `DETAIL`) rather than throwing the camera up and down!

---

## 4. Cohesive Lenses (Natural 2.5D Integration)

Three.js `cam.fov` is **vertical FOV** (`COMEDY_LENS` in `V3/engine/comedy_camera.js`):

| Preset | `fov` | `aperture` | Purpose & Visual Cohesion |
|---|---|---|---|
| `STORY_STANDARD` | `38°` | `0.04` | **Home Lens (~60% of shots).** Clean 35–40mm natural proportions; two-shots, mediums, OTS dialogue. |
| `PORTRAIT_DEADPAN` | `28°` | `0.10` | **Close-Ups & Reactions (~25% of shots).** Gentle telephoto compression flattens background into soft bokeh so the 2D face pops like a painted portrait. |
| `WIDE_STAGE` | `46°` | `0.01` | **Establishing & Full-Body Wide.** Shows characters + 3D architecture cleanly with ZERO hyper-wide wall distortion. |
| `MACRO_PROP` | `34°` | `0.14` | **Hero Detail / Hand Macro (`OA_MACRO`).** Razor-sharp prop isolation with creamy background depth. |

---

## 5. Motivated Camera Moves (Use With Surgical Restraint)

All primitives live in `V3/engine/comedy_camera.js`. Default to **`deadpanLock`** unless a specific beat earns a move:

1. **`deadpanLock(pos, tgt, opts)` — The Foundation (75%+ of shots)**
   - Zero drift (`0.000m`). Stability makes every 2D expression, hand gesture, and prop gag read instantaneously.
2. **`trackingGlide(keys)` / `keyPathRoll(keys)` — Earned Physical Follow**
   - Smooth eye-level lateral track ONLY when a character physically walks across the stage. Keep `camY` constant (`~1.45m`) and frontal — NEVER spiral up into a side-top crane!
3. **`crashZoom(baseCam, tHit, { zoomFactor: 0.72, dur: 0.18 })` — Max 1 per Episode**
   - Synced to the exact punchline word in `words.json` (e.g., the absurd historical twist).
4. **`dramaticRevealPull(from, to, t0, t1)` — Max 1 per Episode (Payoff Scale)**
   - Starts tight on a single prop (one brick, one coin) and pulls back smoothly along eye-level to reveal the historical consequence (the Colosseum, the bricked street).
5. **`punchCut(baseCam, beats)` — Rare Escalation Gag**
   - Clean 1-frame jump closer on the same eye-level axis (no roll, no side-jump) for a sharp 2-beat realization.
6. **`rackFocus(baseCam, { focus0, focus1, t0, dur })` — Subtle Depth Storytelling**
   - Shifts focus smoothly from a foreground prop to the character's reaction behind it without moving the camera at all.
7. **`impactJolt(baseCam, tHit, { amp: 0.018, decay: 10 })` — Physical Contact Only**
   - Subtle `0.12s` thud ONLY when a physical object slams, drops, or stamps on screen. (Keep `hand: 0.0` on all calm shots.)
8. **`whipPan(camA, camB, tWhip)` — Same-Height Horizontal Snap Only**
   - Only on the exact same eye-level plane between two characters in the same room during a rapid retort.

---

## 6. Comedic Pacing, Editing & The 30-Second Rhythm

### Rule A — Rhythmic Contrast (Not Mechanical 2.0s Slideshow)
- **Setup / Reaction Exchanges (`1.2s – 1.8s`):** Crisp dialogue cuts (`MEDIUM → CU → OTS → CU`).
- **The Earned Hold (`2.4s – 3.4s`):** Hold a locked deadpan face or wide visual gag half a second longer than expected so the joke lands.

### Rule B — 3-Act Structure (`3 × 10s = 30.00s` Seamless Loop Architecture)
| Block | Time | Story & Retention Job (Lesson #024) | Cohesive Camera Plan |
|---|---|---|---|
| **Block 1: HOOK** | `0–10s` | **Triple Hook (`0–3s`: Frame-0 crisis + `0.06s` caption + `<= 8–10` word open loop)** → micro-answer + **Loop #2 escalation** (NEVER reveal the full answer yet!). | Start mid-crisis (`PORTRAIT_DEADPAN` `CU` or tight `MEDIUM` at `EYE_NATURAL`), cut to `TABLE_PROP` / `WIDE_STAGE`, keeping Frame 0 mute-readable. |
| **Block 2: TURN** | `10–20s` | **`10.00–10.35s` clean turn silence reset** → **Mid-Video Re-Hook (`10.35–15.8s`)** defeating the 12s slump + `0.18–0.26s` silence squeeze. | Locked 180° dialogue coverage (`WIDE`/`MEDIUM` → `OTS` → `OA_MACRO` `3D-SDF` insert → `PORTRAIT_DEADPAN` `CU` `double_take`); optional **1** `punchCut` or `rackFocus`. |
| **Block 3: PAYOFF + LOOP** | `20–30s` | **Delayed Climax + Historical Consequence + Dry Irony Button (`29.60–29.82s`)** → **Seamless Loop (`30.00s → 0.00s`, ZERO `1.6s` dark `drawEndTag` blackout!)**. | Clean visual payoff (`PORTRAIT_DEADPAN` + optional **1** `crashZoom` → `TABLE_PROP` → `dramaticRevealPull` `PURE3D_SCALE`), closing on an eye-level `CU`/`MEDIUM` loop-match to `S01`. |

### Rule C — Cut-To-Reaction Timing & Alive Frames
- **Reaction Pre-Cut (`-0.18s`):** Cut to the listener's deadpan face slightly before an absurd line finishes.
- **Silence-Before-Retort (`0.18–0.26s`):** Use `beat_after` pause right before a 2–4 word comeback.
- **No Frozen Hold Cliffs:** During `2.4–3.4s` earned holds, schedule deliberate eye blinks (`comedic_blink_schedule`), `double_take`, or subtle prop motion so `03_qa_gate.py` `FROZEN_MAX` stays well below `45` frames (`1.5s`).

### Rule D — Retention & Loop Synchronization ([HOOK-RETENTION-BIBLE.md](./HOOK-RETENTION-BIBLE.md))
- **3-Second Mute Test:** `S01` (`t = 0.00s`) + `drawStaggeredCaption` (`t = 0.06s`, `3–6` words, 5th-grade readability) must communicate conflict, emotion, and open question with audio OFF.
- **Abolish the End-Card Cliff:** Keep `DUR = 30.00` (not `31.60` with `1.6s` opaque `drawEndTag` silence). Land final syllable at `29.60–29.82s` with circular audio/visual continuity straight back into `S01`.

---

## 7. Comedic Voice Acting (`voices.json`) & 2D Acting (`comedy_acting.py`)

### Straight-Man vs. Clown Voice Contrast
- **High-Energy / Frantic:** `speed: 1.06 – 1.12`, tags `(angry)` / `(desperate)` / `(shocked)` / `(proud)`.
- **Low-Energy / Straight-Man / Dry Foil:** `speed: 0.91 – 0.96`, tags `(calm)` / `(dismissive)` / `(sarcastic)` / `(amused)`.
- Keep **`Δspeed ≥ 0.08`** between clashing speakers in the same block.
- **4 Writing Rules:** Back-load the punchline word; use hyper-specific details; undercut grand setups with petty motives; keep the narrator dry and concise (`6–11` words).

### 2D Character Acting (`V3/engine/comedy_acting.py`)
1. **Hold → Snap → Hold (`hold_snap_hold`):** Clean pose holds, snappy `0.14–0.18s` transitions, dead-still `punchline_freeze()`.
2. **Double-Take (`double_take`):** Freeze `0.22s` → crisp double-blink → subtle `+6°` head tilt.
3. **Reaction Blink (`comedic_blink_schedule`):** Single clean blink inside a `0.22s` deadpan silence beat.
4. **Anatomical Hands (`oa_hand_sdf.py`):** Clear props in the `50%–66%` band with zero floating/clipping.

---

## 8. Mandatory Pre-Render Cinematography Gate (`auditShotCohesion`)

Before baking or rendering ANY episode:
- [ ] **Run `auditShotCohesion(shots)`** — **0 errors** (no character shot pitch `> +12°` or `< -14°`, no side-top drone angles, no `fov > 48°` on characters, no random height ping-pong, `<= 2` flashy moves).
- [ ] **Every Shot Passes the "Why?" Test:** Each shot's camera choice is explicitly justified by the story beat (zero variety-for-variety's-sake).
- [ ] **Cohesive Visual Style:** 75%+ eye-level (`EYE_NATURAL`) locked frames; 180° spatial axis locked per scene.
- [ ] **9:16 Safe Zones:** Top `24%` clear for captions; bottom `15%` & right `12%` clear of UI danger.
- [ ] **All Existing V3.5 Gates:** `01_validate_script.py` (0 errors) + `400%` hand zoom + 60-frame block audits + explicit user approval before final MP4 render.
- [ ] **Retention & Loop Gate (Lesson #024 — [HOOK-RETENTION-BIBLE.md](./HOOK-RETENTION-BIBLE.md)):** Passes 10-point Pre-Script Retention Audit (`0–3s` Mute Test, no premature Block-1 answer, `10.35–15.8s` Re-Hook, `DUR = 30.00s` with zero opaque `drawEndTag` blackout, verified audio/visual loop `30.00s → 0.00s`).
