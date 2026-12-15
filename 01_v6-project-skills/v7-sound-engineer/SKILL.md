---
name: v7-sound-engineer
description: Pure v7 broadcast sound engineering for «شغّل مخك» (Shorts, Long Episodes, Intro, Outro). Enforces ZERO music, ZERO continuous ambient beds (amb_*), ZERO whooshes, real CC0 acoustic Foley (public/sfx/v7/), speech ducking (0.55x), two-pass linear loudnorm (-14.0 LUFS / <= -1.0 dBTP / 48 kHz), and mandatory direct ear-audit. Use when designing SFX cues, adding new Foley to public/sfx/v7/, mixing, or troubleshooting audio quality.
---

# «شغّل مخك» — v7 Pure Studio Sound Engineer

Locked channel audio constitution (Owner decision 2026-12-14, Task 5هـ).

## 1. Hard Bans (ZERO Exceptions)
- **ZERO music** — not in Shorts, not in Long Episodes, not in `ChannelIntro2D`, not in `ChannelOutro2D`.
- **ZERO continuous ambient backgrounds** — NO `amb_*` beds (water, rain, hearth, air, etc.) anywhere in `PuzzleScene.tsx` or transitions.
- **ZERO whoosh SFX** anywhere (`whoosh` is permanently banned).
- **ZERO raw `np.sin()` / 1st-order RC white-noise Foley** — never ship synthetic arcade beeps or static hiss.

## 2. The Pure v7 Sound Stack
Only three clean layers exist in any rendered video:
1. **Narration (`public/voice/<id>/<beat>.wav`):**
   - Fish Audio `s3-pro` (`language: "ar"`), locked voice «صوت رجل عربي فصيح» (`1c3294e9c96b47dc8621dc8b2283bc97`), natural **`1.0×` speed ONLY**.
   - Edge-silence trim + normalize to `−16 LUFS` mono `48 kHz` (`scripts/make-voice.py`), zero compression/pause-cutting.
   - Always audited via **`arabic-voice-diction`** (`diction_lint` → `asr_check` → `voice_metrics` → ear-audit).
2. **Real CC0 Tactile Foley (`public/sfx/v7/*.wav`, `scripts/make-sfx-v7.py`):**
   - Sourced from verified CC0 / Public Domain acoustic recordings documented in `public/sfx/v7/SOURCES-CC0.md`.
   - Every new `.wav` passes through the studio-warmth chain (`48 kHz` stereo, `highpass=85–140 Hz`, `−3.5` to `−4.5 dB` voice-pocket dip around `3 kHz`, `lowpass=3.8–9 kHz`, `2–4 ms` soft transient cushion, `≤ 12%` early studio room reflection).
   - Every `SceneSpec` MUST set `audioProfile: "v7"` and reference `v7/*` files only.
3. **Timing & Reveal Cues (`v7/`):**
   - Countdown ticks: `v7/tick_mech.wav` / `v7/tock_mech.wav` ONLY during the countdown timer (`vol: 0.26` normal, `0.36` final `3 s`).
   - Answer reveal: `v7/reveal_warm.wav` (velvety VCSL real wooden marimba/harp resolve, `vol: 0.54`).

## 3. Mix Hierarchy & Motion Sync
- Tactile Foley sits `12–18 dB` below narration (`vol: 0.22–0.36`), smoothly ducked to **`0.55×`** during active voice beats (`PuzzleScene.tsx`).
- Sync every Foley hit to the **physical apex/contact frame** (`easeIO` landing or midpoint), max `2–3` tasteful cues per beat. Let the voice and silence breathe.
- On `StudioBridge` transitions: 1–2 subtle tactile cues (`soft_click` at `0.24`, `brass_dial` at `0.22`) + dry bridge narration only.

## 4. Final Mastering & Mandatory Ear-Audit Gate
- Render & master via `bash scripts/render-v6.sh <scene> <out_dir> 9:16 16:9` (or equivalent two-pass linear FFmpeg chain for Long Episodes):
  - `highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11:...:linear=true -ar 48000 -c:a aac -b:a 192k`
  - Target: **`−14.0 ± 0.5 LUFS`**, **true peak `≤ −1.0 dBTP`**, **`48000 Hz`**.
- **Ear-Audit Gate (NON-NEGOTIABLE):** Never ship on math alone. Listen directly to every new `.wav` and to the mastered final `.mp4` mix before presenting to the owner. Any harsh transient, hiss, buzz, or clipping → fix and re-audit.
