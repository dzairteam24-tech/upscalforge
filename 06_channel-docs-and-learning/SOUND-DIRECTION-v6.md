# v6 Sound Direction — Tactile Warmth, Real Foley & Ear-Comfort (2026-12-13)

These rules were written after direct ear-audition of the existing `public/sfx/v6/` + `v2/` sounds and research into *Kurzgesagt* / *TED-Ed* / *Google Design* non-fatiguing tactile motion audio, after the owner reported that the current sounds feel annoying and unappealing.

---

## 1. Root-Cause Diagnosis (Direct Ear-Audit of Current Kit)

Previous passes checked only mathematical metrics (DC offset, edge clicks, LUFS), never listening to the rendered waveforms. Direct ear-audition of 9 core files exposed why the current audio feels harsh and cheap:

| Current file | What it actually sounds like | Root cause in code |
|---|---|---|
| `v6/door_creak.wav` | Creepy moaning synthesizer / robot drone | FM-modulated sine stack (`np.sin(ph)`) |
| `v6/clock_gears.wav` | 8-bit Atari arcade laser blips | 24 raw `np.sin()` impulses at 1.2–2.9 kHz |
| `v6/water_fill.wav` | Sci-fi laser chirps inside radio static | Frequency-swept sine blips + 1st-order RC white noise |
| `v6/grain_pour.wav` | TV static + harsh electronic insect chirps | 420 sine impulses (1.6–3.8 kHz) + 6 dB/oct noise |
| `v6/page_turn.wav` | Harsh burst of white-noise hiss / sneeze | 1st-order bandpass noise (`lowpass - lowpass`) |
| `v6/coin_clink.wav` | Piercing high-frequency alarm ping | Pure sine partials at 3150 / 4980 / 7250 Hz |
| `v2/tick_mech.wav` | Harsh brittle digital snap | Unrounded bright transient + high volume (`0.5–0.75`) |
| `v2/ding_pro.wav` | Bright Casio-keyboard synthetic chord | Metallic FM-like harmonics, too sharp in 2–5 kHz |

**Core lesson:** Raw `np.sin()` stacks and 1st-order RC-filtered white noise (`6 dB/oct`) can NEVER reproduce organic wood, parchment, water, brass, or clockwork. They always produce arcade beeps and static hiss.

---

## 2. The 6 Rules of «شغّل مخك» Luxury Studio Audio (v7 Standard)

### Rule 1 — Real CC0 Acoustic Foley First (Zero Arcade Sine-Beeps)
- All physical-world Foley (`wood_pick`, `wood_place`, `page_turn`, `paper_tear`, `book_settle`, `water_pour`, `water_fill`, `pipe_trickle`, `door_creak`, `grain_pour`, `coin_clink`, `scale_settle`, `clock_gears`, `brass_dial`, `lock_open`, `pin_click`, `rope_creak`, `pulley_roll`, `bridge_dock`, `torch_crackle`, `glass_clink`, `cap_knock`, `valve_clunk`, `brass_stamp`, `loupe_click`) MUST be sourced from **verified CC0 (Public Domain, zero attribution, 100% monetization-safe) acoustic recordings** (e.g., **Kenney.nl CC0 Impact / RPG / Interface Audio**, **Freesound CC0**, **Sonniss GDC Free Audio**), documented in a license manifest `public/sfx/v7/SOURCES-CC0.md`.
- Local DSP synthesis is allowed **only** for warm musical UI tones (e.g. felt-mallet wooden marimba / kalimba reveal chime) when sculpted with proper biquad filtering, soft felt-mallet envelopes, and warm room decay — and ONLY after passing direct ear-audit.

### Rule 2 — Tame the Ear-Fatigue "Icepick" Band (2–5 kHz) & Harsh Highs
Every SFX file in `public/sfx/v7/` MUST pass through a unified FFmpeg studio-warmth mastering chain (`48 kHz`, 16-bit stereo):
- **Clean sub-rumble:** `highpass=f=85`
- **Voice-safe warmth carve:** gentle dip `-3.5 dB` centered around `3000 Hz` (`Q=1.2`) — removes ear-stabbing harshness AND leaves a clean pocket for Arabic narrator consonants
- **Warm analog top-end:** `lowpass=f=9000` (or `8000 Hz` for sustained pours/ticks) — eliminates sterile digital hiss and sibilance
- **Soft cushioned transients:** `2–4 ms` micro-attack fade on sharp impacts (feels like a felt/rubber mallet, never a needle poke) and smooth `15–40 ms` release tails (zero abrupt cuts)

### Rule 3 — Shared Subtle Room Cohesion (Spatial Depth)
- Completely dry, dead-center SFX feel aggressive on headphones.
- Apply a tiny, consistent early-reflection studio ambience (subtle short stereo room reflection ~18–32 ms, wet ≤ 14%) so every prop sounds like it lives inside the same warm, cozy illustrated world.

### Rule 4 — Subdued Mix Hierarchy (Felt, Never Fighting the Narrator)
- Target mix levels relative to the narrator (`−16 LUFS`):
  - **Subtle tactile Foley (pages, wood, pours, gears):** `−14` to `−20 dB` below voice (`vol` around `0.22–0.38`, ducked further to `0.55×` during speech).
  - **Countdown ticks (`tick_mech` / `tock_mech`):** soft, warm **wooden-watch escapement** (woody low-mid body, muted top end, distinct warm tick vs deeper tock, slight organic pitch variation so 7 seconds feels calm and rhythmic, never ticking-bomb harsh). Level: `0.26` normal, `0.36` final 3 seconds (down from harsh `0.50 / 0.75`).
  - **Answer reveal chime (`ding_pro` → `reveal_warm`):** warm, velvety **felt-mallet marimba / wooden chime** two-note upward resolve (soft attack, gentle harmonic bloom, peak around `−14 dBFS`, zero metallic piercing).
  - **Zero whooshes, zero continuous synthetic music loops** (standing rule preserved).

### Rule 5 — Sync to Motion Apex, Never Spam
- Sync each Foley transient to the **moment of physical contact or peak velocity** (`easeIO` midpoint / landing frame), never blindly on keyframe 0.
- Cap tactile hits to at most **2–3 tasteful cues per beat**; let silence and the narrator's voice breathe.

### Rule 6 — Mandatory Ear-Audit Gate (No Blind Math-Only Shipping)
- Before any new or updated SFX pack is accepted:
  1. **Listen directly** to every individual `.wav` (audio inspection via `read_file`) and reject anything beepy, buzzy, static-like, or piercing.
  2. **Master & audition on ONE reference video** (e.g., `short_28` or `short_29`) at final `−14 LUFS` (`linear=true`) and obtain explicit owner ear-approval BEFORE rolling out to all 8 v6 videos.

---

## 3. Sound Kit Inventory for v7 Rebuild (Task 4B)

| Group | Files to replace/upgrade | Target acoustic feel |
|---|---|---|
| **Core UI / Timing** | `tick_mech`, `tock_mech`, `reveal_warm` (replaces `ding_pro`), `soft_click` (replaces `lens_click`) | Warm wooden mechanical watch tick/tock; velvety felt-mallet marimba resolve; gentle tactile wooden detent |
| **Wood / Workshop / Gorge / Courtyard** | `wood_pick`, `wood_place`, `door_creak`, `rope_creak`, `bridge_dock`, `torch_crackle` | Dry pine tap on felt; authentic heavy wood creak; muted hemp tension; warm muffled thud; gentle low fireplace ember |
| **Paper / Library** | `page_turn`, `paper_tear`, `book_settle` | Real crisp parchment leaf turn (warm mid-body, zero hiss); soft paper peel; gentle leather-bound book tap |
| **Brass / Vault / Market / Observatory** | `pin_click`, `lock_open`, `coin_clink`, `scale_settle`, `brass_dial`, `clock_gears`, `loupe_click`, `brass_stamp`, `pulley_roll` | Muted damped brass clicks & watchmaker escapement ticks (warmed <7 kHz, never alarm-bell bright) |
| **Water / Lab / Market Grain** | `water_pour`, `water_fill`, `pipe_trickle`, `glass_clink`, `cap_knock`, `valve_clunk`, `grain_pour` | Real gentle studio water pour & glass resonance; soft dry sand/grain pour (no chirp spikes) |

---

## 4. Pure v7 Final Studio Policy (Owner Lock 2026-12-14 — Task 5هـ)

> **Supersedes the rejected v8 music & ambient-bed experiment:** On 2026-12-14 the owner explicitly rejected background music in Intro/Outro (`brand_intro.wav`, `brand_outro.wav`) and continuous ambient world beds (`amb_<world>.wav`).

- **ZERO music** anywhere (Shorts, Long Episodes, Intro, Outro).
- **ZERO continuous ambient beds (`amb_*`)** anywhere in `PuzzleScene.tsx` or transitions.
- **ZERO whooshes** anywhere.
- **Approved v7 Stack Only:**
  - Crystal-clear Fish `s3-pro` Arabic narration (`1c3294e9c96b47dc8621dc8b2283bc97`, `1.0×`).
  - Real CC0 tactile Foley from `public/sfx/v7/` synced strictly to visible physical events (`vol 0.22–0.36`, ducked `0.55×` under voice).
  - Warm wooden escapement ticks (`v7/tick_mech.wav`, `v7/tock_mech.wav` at `0.26 / 0.36`) ONLY during countdown timers.
  - Velvety VCSL wooden marimba/harp reveal signature (`v7/reveal_warm.wav` at `0.54`) on answer reveal.
  - Two-pass linear EBU R128 mastering (`−14.0 LUFS`, `TP ≤ −1.0 dBTP`, `48 kHz`).
