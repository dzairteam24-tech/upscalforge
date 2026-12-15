---
version: 2
status: approved
based-on: QuizShow & ShortShow (user approval 2026-12-02)
---

# Channel visual bible — «شغّل مخك»

Source of truth in code: `remotion/saudi/QuizShow.tsx` (16:9 long), `remotion/saudi/ShortShow.tsx` (9:16 Shorts), `remotion/saudi/plan.ts` (timeline & layout rotation), `remotion/saudi/ChannelOutro.tsx` (end screen).

## Visual rules (checkable on a frame)
1. **Per-question background**: 9 vibrant gradient palettes (`BGS` in `QuizShow.tsx`), each paired with an animated background pattern (`dots`, `qmarks`, `rays`, `stars`, `diag`, `bubbles`) + subtle vignette. Neighbouring questions never share a palette.
2. **Rotating question layouts** (never the same layout twice in a row):
   - **Riddles (`riddle: true` or `options.length === 0`)**: ALWAYS `riddle` layout — large typed question, pulsing `؟` circle during countdown, big white answer card on reveal. **Zero options, zero trap pills.**
   - **Long knowledge questions (`QuizShow`)**: `photoBars`, `tiles`, `cards`, `photoCenter`, `bigText`, `split` (photo layouts only when `public/photos/<ep>/q<n>.jpg` exists).
   - **Short knowledge questions (`ShortShow`)**: `photoBars` (when photo exists), `tiles`, `cards`, `bigText`.
3. **Typography**: `Alexandria` (weight 900) for display/questions/options; `IBM Plex Sans Arabic` for body. Question text appears word-by-word (`typed`) so Arabic letters always stay properly joined.
4. **Reveal grammar**:
   - Knowledge questions: wrong options shrink, turn greyscale, and dim; correct option zooms forward in green (`#22A45D`) with `✓`, white flash, confetti burst, «الجواب: …» pill, and optional red «فخ: … ✗» pill when a tempting trap exists.
   - Open Q3 / bonus questions: no reveal; yellow CTA pill «اكتب جوابك في التعليقات 💬».
5. **Timer**: horizontal bar (`TimerBar`) shifting green `#3DDC84` → yellow `#FFD23F` → red `#E5484D`, plus pulsing red countdown circle in the last 3 seconds.
6. **Signature transition**: diagonal 4-colour stripe wipe with logo v4 (`Wipe` in `QuizShow.tsx`, 0.9 s).
7. **Brand assets**:
   - Current logo: `public/brand/v4/logo-transparent-1024.png` (and 2048/4096 variants).
   - Channel art: `remotion/saudi/ChannelArt.tsx` → `../3- إعدادات القناة/`.
   - Long outro: `ChannelOutro.tsx` (20 s, 600 frames) with like/comment/subscribe CTA cards and 2 end-screen slots.

## Core Palette
| Role | Hex |
|---|---|
| Ink | `#1B1340` / `#19232B` |
| White | `#FFFFFF` |
| Correct green | `#22A45D` |
| Urgent / trap red | `#E5484D` |
| Accent yellow | `#FFD23F` |
| Brand teal (outro / art) | `#12A99A` |
| Option badges أ / ب / ج | `#E0432F` / `#2F6BFF` / `#F2A516` |

## Retired elements (DO NOT USE)
- Static single-board templates (`QuizBoard`, `ShortBoard`), old sticker-only templates (`SaudiEpisode`, `QuizEpisode`, `QuizShort`), mascot «لمبة» / «مخّوه», Logo v2 (`BulbMark`). Archived in `_trash/`.
