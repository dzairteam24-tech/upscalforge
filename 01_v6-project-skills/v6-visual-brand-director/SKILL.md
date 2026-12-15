---
name: v6-visual-brand-director
description: Visual art direction, bright physical world design, typography, brand identity, and frame-by-frame QA for «شغّل مخك» v6 (9:16 Shorts and 16:9 Long Episodes). Enforces OKLCH colour hierarchy, bright realistic worlds (zero darkness/dimming), Western numerals (0-9), borderless BrandTag placement, V6Cover safe zones, and visual-qa.py + 4fps/last-3s inspection. Use when designing worlds, props, animations, covers, or auditing rendered video frames.
---

# «شغّل مخك» — v6 Visual & Brand Director

Single source of truth for **how every world, prop, typography layer, brand lockup, and cover looks and moves** in `4-المحرك/remotion/saudi/v6/`.

## 1. Core Art Direction (`docs/ART-DIRECTION-v6.md`)
- **100% Crisp 2D Vector Physical Worlds** (`kit.tsx`, `worldsA.tsx`, `worldsB.tsx`, `worldsC.tsx`, `Stage`):
  - Shared `1920×2200` canvas cropping cleanly to `16:9` and `9:16`; hero band `x = 610..1310, y = 700..1300`; physical surface front edge at `y = 1300`.
  - Every puzzle object rests on a real physical surface with `ContactShadow` and motivated directional light — **ZERO floating rectangular cards/boxes**, **ZERO AI raster backgrounds**, **ZERO 3D/Three.js**.
- **Bright & Realistic Lighting Standard (2026-12-14):**
  - Prefer well-lit, crisp daylight or warm studio worlds (`greenhouse`, `harbor`, `watermill`, `railway_yard`, `workshop`, `market`, `lab`).
  - **ZERO dimming/darkness puzzles.** Keep frame-0 luma `≥ 35` and near-black pixels well below `visual-qa.py` thresholds (`avg ≤ 30%`, `max ≤ 45%`; aim for `< 10%` on bright worlds).
- **OKLCH Colour Restraint:**
  - Each world uses **1 muted neutral ramp** (`85%` of frame) + **1 hero accent** separated by `≥ 60°` in hue (or `≥ 0.12` chroma) + soft warm key light (`#FFD7A3` / sunlit beams).
  - Background texture props stay strictly neutral (chroma `≤ 0.05`).
  - **One colour = one meaning channel-wide:** Danger/wrong `#E5484D`, Success/answer `#46C48A`, Constraint/highlight gold `#F2C36B`, Ivory text `#F5F1EA`.

## 2. Locked Brand Identity (`BrandMark.tsx`, `ui.tsx`, `Cover.tsx`)
- **Emblem & Wordmark:** «مصباح الاستفهام والشرارة» (`BrandEmblem`) + `IBM Plex Sans Arabic 700` («شغّل مخك» with sculpted golden shadda). Never use legacy `v4` logos or `SparkBulbIcon`.
- **Borderless `BrandTag` Placement (Locked 2026-12-14):**
  - **`9:16` Shorts:** Free-floating borderless lockup, **true-centered at `top: 138px`** (below TikTok/Shorts top chrome, directly above `Headline`), **ZERO bottom Mascot icon** (`reserveLeft = 0`).
  - **`16:9` Long Episodes:** Free-floating borderless lockup in the **top-right corner** (`top: 38px, right: 56px`), matching Arabic RTL layout and `ChannelOutro2D`.
  - Subtle living motion only: gentle spark `✦` breathing, periodic gold sheen every `6 s`, warm golden celebration pulse at `revealAt`.
- **Shorts Covers (`Cover.tsx` / `V6Cover`):**
  - Must use the EXACT real scene artwork frozen pre-reveal (zero spoilers).
  - All critical elements (borderless `BrandTag`, headline, hero prop, rule pill) sit inside TikTok's **`3:4` Profile Grid Safe Zone (`y = 320..1520`)**.

## 3. Typography & Numerals (HARD RULES)
- **Western Numerals ONLY (`0 1 2 3 4 5 6 7 8 9`)** across ALL text, badges, captions, equations, prop labels, timers, and thumbnails. **NEVER `٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩`.**
- Font: `Alexandria` (`800` headlines/covers, `700` badges/captions, `800–900` `tabular-nums` on timers/props).
- Strictly `letter-spacing: 0`, `lang="ar"`, `direction: "rtl"`, `text-wrap: balance`, Arabic-safe `line-height ≥ 1.3`.
- Soft layered shadows only — no inner strokes, no gold borders on glass panels.
- Safe zones (`SAFE` in `ui.tsx`):
  - `16:9`: `headTop: 44`, `capBottom: 112`, `timerBottom: 214`, `side: 80`.
  - `9:16`: `headTop: 136`, `capBottom: 382`, `timerBottom: 566`, `side: 64`, `rail: 128`.

## 4. Motion Language & Visual QA Gate
- **Premium (calm–soft):** `easeIO` easing, `0.8–1.2 s` camera moves, continuous organic camera drift (no still stretch `> 2.5 s`), camera rides with moving objects, one "wow" beat on solve, text never moves while being read.
- **Mandatory QA Before Showing the Owner:**
  1. `npx tsc --noEmit` + `npm test` + `python -I -X utf8 scripts/validate-rules.py`.
  2. Cheap stills first (`npx remotion still ...`) across Hook, Setup, Timer, Mid-Reveal, Finale.
  3. After render: `tools-venv/Scripts/python -I scripts/visual-qa.py <out>.mp4` → MUST print `PASS`.
  4. Visually inspect the `.qa.jpg` sheet + `4 fps` preview + final `3 s` to catch any overlap, clipping, orphan wrap, or Z-order flaw.
