# Project: «شغّل مخك» (SHAGHEL MOKHAK) — Arabic Visual Puzzle Studio (`v6.1`)

**Single Source of Truth:**
- Channel Constitution: [`RULES.md`](./RULES.md) (`v6.1`)
- End-to-End Roadmap: [`docs/MASTER-ROADMAP-v6.md`](./docs/MASTER-ROADMAP-v6.md)
- Live Next Steps: [`NEXT-STEPS.md`](./NEXT-STEPS.md)
- Engine Spec & 12 Worlds: [`docs/V6-ENGINE.md`](./docs/V6-ENGINE.md) · [`docs/ART-DIRECTION-v6.md`](./docs/ART-DIRECTION-v6.md) · [`docs/SOUND-DIRECTION-v6.md`](./docs/SOUND-DIRECTION-v6.md)

| Field | Locked `v6.1` Standard |
|---|---|
| **Formats** | Shorts `9:16` (`1080×1920`, 30 fps, `32–46 s` target) · Long Episodes `16:9` (`1920×1080`, 30 fps, `8:15–9:30 min`, `10` stations) |
| **Content Calibration** | Visual-first `≤ 3 s` mute comprehension (`Gate 0`), **ZERO school physics/textbook math**, `80/20` Shorts mix, `40/30/20/10` Long mix |
| **Riddles vs Quiz** | **Riddles NEVER have options (`options: []`).** Options (`أ / ب / ج`) ONLY for explicit knowledge questions (`Brain Blitz` / Quiz Show) |
| **Language** | Crisp Modern Standard Arabic (فصحى) with full tashkeel/shadda & pause-before-punctuation; **Western numerals `0-9` ONLY** |
| **Engine** | 100% vector 2D SVG physical worlds in `remotion/saudi/v6/` (`12` worlds in `worldsA/B/C.tsx`, `SceneSpec` in `scenes/`, player `PuzzleScene`) |
| **Voiceover** | Fish Audio `s3-pro` (`language: "ar"`), voice «صوت رجل عربي فصيح» `1c3294e9c96b47dc8621dc8b2283bc97` at natural `1.0×` ONLY |
| **Sound (`v7`)** | Pure narration + real CC0 `public/sfx/v7/` tactile Foley + wooden timer ticks + `reveal_warm.wav` — **ZERO music, ZERO `amb_*`, ZERO whooshes** |
| **Mastering** | Two-pass linear FFmpeg `loudnorm` (`−14.0 ± 0.5 LUFS`, `TP ≤ −1.0 dBTP`, `48 kHz`) + mandatory direct ear-audit |

## Active Architecture (`4-المحرك/`)
- **Scripts (Script-First Phase):** `scripts-month-1/` (human-readable Month-1 scripts approved BEFORE voice/render) → `scripts/voice-lines/<id>.json`
- **v6 Engine:** `remotion/saudi/v6/` (`worldsA/B/C.tsx`, `propsA/B/C.tsx`, `matchsticks.tsx`, `engine/PuzzleScene.tsx`, `scenes/*.tsx`, `Cover.tsx`, `BrandMark.tsx`)
- **Automated Gates:** `scripts/validate-rules.py`, `tests/v6-scenes.test.ts`, `scripts/visual-qa.py`, `scripts/asr_check.py`, `scripts/voice_metrics.py`
- **Packaging & Upload (Final Phase Only):** `scripts/build-publish-packs.py`, `videos/publish-queue.json`, `scripts/upload-episodes.py`, `scripts/upload-shorts.py`

## Standard Production Commands (always run from `4-المحرك/`)
```bash
# 1. Automated Rule, TypeScript & Logic Proof Gates
python -I -X utf8 scripts/validate-rules.py
npx tsc --noEmit
npm test

# 2. Voice Synthesis (ONLY after script approval & diction_lint)
python -I -X utf8 scripts/make-voice.py <scene_id>

# 3. Render + Two-Pass Linear Mastering (-14 LUFS) + Visual QA
bash scripts/render-v6.sh <scene_id> <out_dir> 9:16 16:9
tools-venv/Scripts/python -I scripts/visual-qa.py <out>.mp4
```

## Unified `v6` Project Skills (`.claude/skills/`)
| Stage | Skill | Scope |
|---|---|---|
| 1–2 Puzzles & Scripts | `v6-puzzle-world-architect` | Gate 0–7 calibration, 12 visual worlds, Month-1 scripts, `SceneSpec`, mathematical proofs |
| 3 Visual & Brand | `v6-visual-brand-director` | Palette, typography, borderless `BrandTag`, `Cover.tsx`, motion & visual QA |
| 4 Sound & Mix | `v7-sound-engineer` | Pure `v7` CC0 Foley, ducking, `loudnorm`, ear-audit |
| 5 Packaging | `v6-youtube-packaging` | `V6Cover`, `A/B/C` thumbnails, titles/chapters, `publish-queue.json` |

## Channel & Publishing Rules
- Active YouTube channel: «شغّل مخك» (`UCvwDQmwXkIOMuCspxLthF0A`), OAuth credentials in `../3- إعدادات القناة/ربط YouTube/` (never share).
- **Publishing is strictly the FINAL phase** after Month-1 scripts, renders, QA, and packaging are complete — always with explicit owner approval and `made_for_kids: false`.
