# v6 Engine — Data-Driven Illustrated Puzzle Scenes (2026-12-13)

Source: `remotion/saudi/v6/`. Plan: `docs/QUALITY-PLAN-v6.md`. Colour & type: `docs/ART-DIRECTION-v6.md`. Style frames: `videos/style-frames-v6/index.html`.

## 1. Architecture
| File | Role |
|---|---|
| `kit.tsx` | Art primitives: `Glow`, `ContactShadow`, `LightShaft`, `Motes`, `LitBox`, `Haze`, `PaperGrain`. Shared canvas `1920×2200`, hero box `610..1310 × 700..1300`, surface front edge `y=1300`. |
| `worldsA.tsx`, `worldsB.tsx`, `worldsC.tsx` | Painted physical worlds (5 depth layers, motivated light, contact shadows, live micro-motion; prefer bright sunlit/realistic worlds). `children` = the hero slot, drawn between the surface and the foreground framing. |
| `matchsticks.tsx` | v6 matchstick hero: `Match` (real proportions, joint gaps, head left/up, soft shadow, `lift`/`dim` for animation), `equationSticks`, `MatchEquationMat` (equation on a dark felt mat). Use this, not `world2d/Matchstick2D`. |
| `propsA.tsx`, `propsB.tsx` | Hero props: matchstick flat-lay, pipe rig, vault door, telescope, manuscript tiles, balance scale, rope bridge, twin doors. |
| `stage.tsx` | One canvas → two crops (`16:9` / `9:16`). Camera = `zoom` + shot centre `(fx, fy)`; zoom is floored so no canvas edge ever shows. |
| `ui.tsx` | Broadcast layer: `Headline` (kicker + Gate 6B rule badges), `Caption` (keyword colours), `RingTimer`, `BrandTag`. Safe zones in `SAFE`. |
| `engine/types.ts` | `SceneSpec` — the whole puzzle as data. |
| `engine/timeline.ts` | Lays beats from measured voice lengths; resolves refs like `"step1+0.6"`, `"timer.end-2"`; camera director with organic drift (never a frozen frame). |
| `engine/PuzzleScene.tsx` | The single player: world + hero + UI (`BrandTag` top-right in 16:9 / centered top in 9:16, zero bottom Mascot) + pure v7 voice + wooden ticks + CC0 Foley (zero music/ambience/whoosh). |
| `engine/Mascot.tsx` | «المصباح» host: 7 moods, squash & stretch, blinks, follow-through arms. |
| `scenes/*.tsx` + `scenes/index.ts` | One file per puzzle (spec + its hero animation). |
| `PuzzleV6.tsx` | Composition `PuzzleV6` (`{ scene, aspect }`), size/duration from the spec. |

## 2. Make a new puzzle
1. Pass the 5 Gates + Gate 6/6B/7 and check `ideas-log.md` (no repeats).
2. Write narration with full tashkeel: `scripts/voice-lines/<id>.json` (keys = beat keys: `hook`, `setup`, `step1..n`, `cta`).
3. `python -I -X utf8 scripts/make-voice.py <id>` → `public/voice/<id>/*.wav` + `remotion/saudi/voice/<id>.ts`.
4. Copy `scenes/pipesCascade.tsx`: pick a `world`, draw the hero (use `p(ref, dur)` for every animation track), list beats + captions, shots per aspect, mascot cues, Foley.
5. Register it in `scenes/index.ts`.
6. Gates: `npx tsc --noEmit` · `npm test` (`tests/v6-scenes.test.ts`) · `python -I -X utf8 scripts/validate-rules.py`.
7. Stills first (cheap): `npx remotion still … PuzzleV6 --frame=N --props='{"scene":"<id>","aspect":"9:16"}'`.
8. Render + master: `bash scripts/render-v6.sh <id> <out_dir> 9:16 16:9`.
9. QA: `tools-venv/Scripts/python -I scripts/visual-qa.py <out>.mp4` → must print `PASS`; inspect the `.qa.jpg` sheet yourself before showing the owner.

## 3. Automatic gates
**`tests/v6-scenes.test.ts`** (per spec):
- The hook is the first beat and starts at or before `0.5 s`.
- **v6.1 Pre-Timer & Runtime Cap (new scenes):** `hook + setup ≤ 9.5 s` (Shorts) / `≤ 10.5 s` (Long puzzles); total single-puzzle Short runtime `≤ 52 s` (multi-phase `≤ 60 s`).
- The timer lasts `6–10 s`, and the answer starts at most `0.3 s` after it ends (Gate 7).
- Rule badges are on screen before the timer and stay on through it (Gate 6B).
- No caption repeats the headline.
- Captions contain no banned, eye-guiding, or school-physics-only words, and zero Eastern Arabic-Indic digits (`٠-٩`).
- Every beat has its WAV file and duration.
- Every time reference resolves to a real moment.
- Every Foley file exists in `v7/`, and none is a whoosh.
- The mascot shows no hint mood during the reveal.

**`scripts/visual-qa.py`** (per rendered MP4):
- No still stretch longer than `2.5 s`.
- Dark void: at most `30 %` on average, and at most `45 %` in any single frame.
- Frame 0 has luma of at least `35`, so the cover is not dark.
- Audio: `−14 ± 0.5 LUFS`, true peak at or below `−1 dBTP`, `48 kHz`.
- Writes a contact sheet and a report.

## 4. Visual-First 12-World Variety Matrix (v6.1 — Zero School Physics)
| World | Visual-First Viral Formats (≤ 3 s Mute Comprehension) |
|---|---|
| Workshop | matchsticks (numeric & geometric squares/triangles), missing wood/shape fit |
| Lab | hydraulic pipes, valve/stopper mazes, connected flasks ("which fills first?") |
| Vault | 3-digit safe code (`Crack the Code`, 4 visual clues), fast pin-lock & key matching |
| Observatory | 45° telescope mirror-beam tracing, mirror clock, star-map Spot-3-Diff (max 1 night world per episode) |
| Library | manuscript Spot-3-Diff, impossible visual anachronism, fast illustrated `أ/ب/ج` knowledge breathers (ZERO letter/wordplay) |
| Market | zero-number visual balance scale ("which bag is heaviest?"), merchant chest/coin gut-traps |
| Gorge | tangled valley ropes ("which rope holds safely?"), visual bridge path tracing (ZERO darkness/lanterns, ZERO harmonic speed) |
| Courtyard | fast visual survival doors (2–3 word labels / visual hinges & bolts), royal seal/shadow matching (well-lit, ZERO darkness) |
| Greenhouse *(bright)* | 4-pipe irrigation mazes ("which flower drinks first?"), botanical odd-one-out / Spot-Diff (ZERO unequal-width vessel formulas) |
| Harbor *(bright)* | tangled crane/anchor ropes ("which hook lifts the treasure?"), quick mast-climb gut-traps (ZERO pulley `W/n` formulas) |
| Watermill *(bright)* | missing gear-wedge match, zero-number gear direction / jammed-loop / crossed-belt `X` (ZERO `N1/N3` tooth-ratio math) |
| Railway Yard *(bright)* | visual track-switch tracing ("which tunnel does the train reach?"), sunlit station Spot-3-Diff (ZERO train+tunnel speed math) |

Rules:
- A long episode uses **10 challenges across ≥ 8 different worlds** (`40%` instant visual, `30%` everyday gut-trap, `20%` `أ/ب/ج` breathers, `10%` single finale at #10) and **≤ 1 grid** puzzle. Stations 1 & 2 MUST be instant visual confidence builders.
- Never use the same world twice in a row, in Shorts or in episodes.
- Every puzzle needs a **visible physical solve moment** (water flows, beam reflects, train switches track, stick moves, door opens, lock clicks).
- **Anti-Repeat Policy (v6.1):** Proven viral **categories** (pipes, matchsticks, safe codes, mirror clocks, survival doors, Spot-Diff) are **NEVER retired** — only exact repeats logged in `ideas-log.md` are banned. Refresh the layout, trap, and mechanic each time.
