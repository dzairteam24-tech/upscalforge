---
name: oa-production
description: >-
  The single self-correcting production skill for Ordinary Ages V3.6 (code-only animated
  comedic history Shorts, 9:16, 30s: Python+Cairo 2D character cards inside the oa3d Three.js
  renderer, Fish Audio multi-voice, faster-whisper lip-sync). Use for ANY Ordinary Ages work:
  drills, scripts, shots, props, faces/hands, camera, lighting, audio, QA, scoring, or when a
  new defect is found and must become a rule + automated check.
---

# Ordinary Ages — Production Skill (V3.6)

One place for every confirmed rule. Each rule is short, carries its source (`#NNN` =
`V3/LEARNING-LOG.md` entry, `D-NNN` = `V3/docs/DEFECTS.md` id) and, when possible, the
automated check that enforces it. Long background lives in the linked docs; do not copy it here.

## Paths
- Project: `C:\Users\bensa\Downloads\youtube auto\V3` (engine/, pipeline/, sets/, episodes/, out/, drills/)
- 3D renderer: `C:\Users\bensa\Downloads\youtube auto\Ordinary Ages v2\Engine\oa3d\render.cjs`
- Cairo Python (2D cards): `C:\Users\bensa\Downloads\youtube auto\kids3D\kintsugi_horizon\.venv\Scripts\python.exe`
- System Python (`ormsgpack`, `faster_whisper`; audio pipeline + its tests): `python` (`%LOCALAPPDATA%\Python\bin\python.exe`)

## Which file to read (read only what the task needs)
| Task | File |
|---|---|
| Script, hook, voice lines, loop | `hooks-script.md` (+ global skill `killer-hook-retention`) |
| Character acting, walk/run cycles, crowds, timing | `animation.md` |
| Any held/placed object | `props.md` + `scripts/check_props.py` |
| Weapons, vehicles, tools: real design, real hold, aim, resting | `weapons.md` + `scripts/check_cards.py` |
| Faces, mouths, beards, hands, grips | `faces-hands.md` |
| ANY hand on screen (the 3D-SDF hands from kids3D) | skill `oa-hands-sdf` (+ `oa-arm-acting` for gestures) |
| Camera, framing, safe zones, lighting, materials | `camera-light.md` |
| Before any bake/render, after every render | `qa-checklist.md` |
| Scoring a render (independent reviewer) | `rubric.md` |

## Channel identity (D-014, owner 2026-12-14) — read first
- Every PERSON is drawn by the channel rig: `engine/oa_char/v35_rig.py` (`register_character` + `FACE_ARCHETYPES`) and its
  wardrobe `oa_studio/oa_costume.py`. Never draw a person as a new figure; a new era or job = new look keys on the same rig.
- Wardrobe keys: `legwear`, `breeches`, `puttee`, `shoe='boot'`+`boot`, `sleeves='long'`, `jacket`, `belt_kind='webbing'`+`buckle`,
  `hat='slouch'|'cap'`+`hat_col`/`hat_band`/`badge`. Missing garment → add it to `oa_costume.py` (and a still in the look check).
- Example: `engine/library/soldier_rig.py` (1932 soldier). Props/animals may have their own Cairo drawing (`lewis.py`, `emu.py`).
- Gate: `scripts/check_cards.py <every card dir of the film>` before review (persons must declare `character` + `check.rig = v35…`).

## The loop (every drill / shot / episode)
1. **Build** — Opus writes code and creative script. Read only the relevant rule files.
2. **Automated checks** (`qa-checklist.md` §Gates) — any FAIL blocks the next step.
3. **Independent review** — spawn a `model: sonnet` subagent with a fresh context that is NOT told
   the intent. Give it only: the contact sheets / zoom crops, `rubric.md`, and the output format.
   It returns a /100 score + numbered defect list.
4. **Fix and repeat** — max **4 fix cycles** per drill/shot. If the score does not rise for
   **2 consecutive cycles**, log the blocker in `DEFECTS.md` and move on.
5. **Record** — one row per cycle in `V3/docs/SCOREBOARD.md`.
6. **Learn** — every new defect: (a) row in `V3/docs/DEFECTS.md` (category, episode, recurred?),
   (b) one-line rule in the matching file here with its `D-NNN`, (c) an automated check in
   `scripts/` or an existing gate when it is measurable. A defect that recurs means the rule or
   check was too weak: strengthen the check, not just the text.

## Token & session discipline (see `../POLICY.md`)
- `grep` large files; never read a whole file over ~200 lines unless editing it. Do **not** preload `05_graphify/SKILL.md` or `LEARNING-LOG.md` at session start.
- Shell commands print summaries (`| tail`). Images: small contact sheet first, zoom only on suspects.
- **One session per episode** (never start a new session per stage; open a fresh session only for a brand-new episode or after a full engine refactor). Progress goes in `V3/NEXT-STEPS.md`.

## Model routing
Creative script/hook → Opus. Code, animation, engine → Opus. Checklist review, scoring → Sonnet subagent.
(Set by the 2026-12-14 plan in `V3/NEXT-STEPS.md`; see `V3/docs/QUESTIONS.md` Q-003.)

## User is away
Never block on a question: write it to `V3/docs/QUESTIONS.md` with the assumption taken, continue.
Mandatory user stop only at the end of each episode.
The user frame-approval gate (#017.5, #018.4) still applies, but only at that episode stop: while the user
is away, the 60-frame audit + 400% hand zoom are still produced and judged by the independent reviewer,
and the final MP4 is not published/approved until the user has seen those sheets.
