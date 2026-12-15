# «شغّل مخك» — Arabic Puzzle & Brain-Teaser Studio (`v6.1`)

@../4-المحرك/RULES.md
@../4-المحرك/NEXT-STEPS.md
@../4-المحرك/project.md

## Standing Rules (Summary — Full Constitution in `4-المحرك/RULES.md` v6.1)
- Speak to the user in Arabic; write code/docs in English; **on-screen text & narration in crisp Modern Standard Arabic (فصحى)** — never dialect.
- **Script-First Gate (v6.1):** Write, verify, lint (`diction_lint.py`), and get owner approval on scripts (`4-المحرك/scripts-month-1/`) BEFORE spending Fish Audio credits or rendering videos.
- **Gate 0 — 3-Second Mute & Zero-School-Formula Filter (v6.1):** Every Short and Stations 1–9 of every Long Episode MUST be visually understandable in `≤ 3 s` even on mute. **NO school/university physics or textbook math** (`W/n` pulleys, `2×` communicating vessels, harmonic average speed, `N1/N3` gear ratios, clock-hand degree math, train+tunnel speed math, `720°` coin paradox).
- **Pre-Timer & Runtime Cap (v6.1):** `hook + setup ≤ 9.0 s` on Shorts (target total `32–46 s`, max `50 s`; multi-phase `≤ 58 s`); `hook + setup ≤ 10.0 s` per Long puzzle. End every Short with a `≤ 3.5 s` **Comment-Trigger question** (never generic *"اضغط إعجابًا واشترك"* alone).
- **HARD RULE — Riddles NEVER have options:** Every riddle / visual puzzle MUST have `riddle: true`, `options: []`. Options (`أ / ب / ج`) are ONLY for explicit knowledge questions (`Brain Blitz` / Quiz Show).
- **Zero Spoilers, Zero Hints, Zero Post-Timer Filler (Gates 6, 6B, 7):** State physical constraints visually in short `2–3` word badges before the timer; never tell viewers where to look before the reveal; deliver the real answer immediately when the timer hits `0`; never use «فخاخ/خدع»; use Western digits `0-9` ONLY.
- **Locked Engine (`remotion/saudi/v6/`):** 12 illustrated 2D physical worlds (`worldsA/B/C.tsx`), `SceneSpec` data files (`scenes/`), single player `PuzzleScene` (16:9 + 9:16), single borderless `BrandTag` (16:9 top-right; 9:16 top-center; ZERO bottom Mascot), ZERO AI raster scenes, ZERO 3D, ZERO `colorGrid`, ZERO letter-play, ZERO darkness/dimming puzzles.
- **Locked Sound (`audioProfile: "v7"`):** Fish Audio `s3-pro` voice «صوت رجل عربي فصيح» (`1c3294e9c96b47dc8621dc8b2283bc97`) at natural `1.0×` ONLY with full tashkeel/shadda & pause-before-punctuation (`الوقف قبل الترقيم`), real CC0 `v7/` tactile Foley ONLY, **ZERO music, ZERO `amb_*` beds, ZERO whooshes**, two-pass linear `−14.0 LUFS` / `48 kHz` + mandatory ear-audit.
- **One-Video-First Gate:** Never batch-render a new format before the owner approves 1 finished sample.
- **Publishing Safety (Last Phase):** Always get explicit owner approval and confirm `made_for_kids: false` before any upload or schedule; NEVER delete published videos; NEVER modify `5- إضافة تيك توك/manifest.json` `"key"`.
- **Automated Gates (run from `4-المحرك/`):** `python -I -X utf8 scripts/validate-rules.py`, `npx tsc --noEmit`, `npm test`, and `tools-venv/Scripts/python -I scripts/visual-qa.py <out>.mp4`.
- **API server port:** `4110`.

## Folder Layout (5 Root Folders + `.claude`)
- `1- الفيديوهات النهائية/` — Final rendered MP4s (`الشورتات/short_NN.mp4` and `long_NN.mp4`).
- `2- الصور/` — Final covers (`أغلفة تيك توك/`, `الصور المصغرة/`).
- `3- إعدادات القناة/` — Approved v6 brand assets & `ربط YouTube` OAuth files.
- `4-المحرك/` — Engine, scripts, Month-1 script plans (`scripts-month-1/`), tests, docs (`docs/MASTER-ROADMAP-v6.md`).
- `5- إضافة تيك توك/` — TikTok Chrome extension.
- **Run every engine command from `4-المحرك/`.**

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

# graphify
- **graphify** (`.claude/skills/graphify/SKILL.md`) - any input to knowledge graph. Trigger: `/graphify`
When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.
