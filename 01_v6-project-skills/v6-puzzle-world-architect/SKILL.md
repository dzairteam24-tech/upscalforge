---
name: v6-puzzle-world-architect
description: Designs, verifies, and scripts «شغّل مخك» v6.1 visual-first puzzles, physical worlds, SceneSpec files, and 8–9 minute 10-challenge Long Episodes. Enforces Gate 0 (3-second mute comprehension, zero school physics/math formulas, Pre-Timer Cap ≤ 9s Shorts / ≤ 10s Long), Gates 1–7, ideas-log.md anti-repeat, permanent bans (zero letter/wordplay, zero darkness/dimming, zero school physics), mathematical proof tests in tests/v6-scenes.test.ts, and clean فصحى scripts paired with arabic-voice-diction. Use when proposing puzzles, writing Month-1 scripts, designing v6 worlds, writing SceneSpec or voice-lines JSON, or structuring a Long Episode.
---

# «شغّل مخك» — v6.1 Puzzle & World Architect (Visual-First)

Single source of truth for **what the puzzle is, how its physical world proves the answer on screen in ≤ 3 seconds of comprehension, and how Shorts & Long Episodes are structured** in `4-المحرك/remotion/saudi/v6/`.

## 1. Mandatory Pre-Flight (Script-First Workflow)
1. Read `4-المحرك/RULES.md`, `4-المحرك/NEXT-STEPS.md`, `4-المحرك/docs/MASTER-ROADMAP-v6.md`, and `4-المحرك/ideas-log.md`.
2. Check `4-المحرك/docs/V6-ENGINE.md` §4 (12 visual-first world identities) before proposing any puzzle.
3. Write and get owner approval on scripts (`scripts-month-1/`) BEFORE generating Fish Audio or coding Remotion scenes.
4. Log every approved puzzle in `4-المحرك/ideas-log.md` (`type | core | answer | date | status`) before coding.

## 2. The 8 Non-Negotiable Logic & Virality Gates (Gate 0 + Gates 1–7)
0. **Gate 0 — 3-Second Mute & Zero-School-Formula Filter (v6.1):**
   - A casual mobile viewer (ages 12–60) MUST grasp the visual challenge in **`≤ 3 s` even on MUTE**.
   - **Pre-Timer Cap:** `hook + setup ≤ 9.0 s` on Shorts (target total **`32–46 s`**, hard max `50 s`; multi-phase `≤ 58 s`); `hook + setup ≤ 10.0 s` per puzzle on Long Episodes.
   - **Comment-Trigger CTA (Shorts):** End with a `≤ 3.5 s` question prompting a 1-word/1-number answer or trap confession — NEVER generic *"اضغط إعجابًا واشترك"* alone.
1. **Observable & fair on mobile:** Not 0.5-second obvious, yet 100% clear on pause and undeniable on reveal.
2. **Intuitive red herring:** Smart viewers feel tempted by a plausible trap, then immediately agree on reveal.
3. **Unique, universal, self-contained answer:** Prove EVERY case mathematically/programmatically in `4-المحرك/tests/v6-scenes.test.ts` (brute-force matchstick/code solver, path/graph verification, truth table). Zero regional assumptions.
4. **Physical «Aha!» solve on screen:** The world itself demonstrates the proof (water flows, beam reflects, stick moves, rope lifts crate, train switches track, lock opens) — never a text-only lecture.
5. **100% fresh:** Never repeat an exact puzzle in `ideas-log.md`. Proven viral **categories** (pipes, matchsticks, safe codes, mirror clocks, survival doors, Spot-Diff) are NEVER retired — refresh the layout and twist.
6. **Gate 6 & 6B — Common-Sense Reality + Explicit Constraint Badges:**
   - Zero cheap wordplay loopholes or unrealistic tricks.
   - Every physical constraint preventing an obvious shortcut MUST be shown as a short `rules` badge (`2–3` words, Western digits `0-9`) before and during the timer — let the badge carry the rule instead of long spoken setup!
7. **Gate 7 — Instant Payoff (ZERO Post-Timer Filler):**
   - `hook` starts at `≤ 0.5 s` (`≤ 8–10` spoken words).
   - Countdown `timer` lasts **`6–8 s` on Shorts (`10 s` on Long Episodes & Spot-Diff)** with ZERO mid-timer hints or eye-guidance.
   - `step1` starts `≤ 0.3 s` after `timer.end` and delivers the REAL answer immediately. Only refute the red herring in `step2` AFTER proving the true answer.

## 3. Permanent Blacklist (NEVER Propose or Build)
- **NO school/university physics or textbook math** in Shorts or Stations 1–9 of Long Episodes: NO pulley `W/n`, NO unequal-width communicating vessels `2×`, NO harmonic average speed, NO `N1/N3` gear-tooth ratios, NO clock-hand degree math `7.5°`, NO train+tunnel speed formulas, NO `720°` coin-rotation paradox.
- **NO letter-play / wrong-letter-in-word / anagram / letter-deletion puzzles** («كلمة وفيها حرف خاطئ», «رتّب الحروف», «إذا حذفت أولها…», `ManuscriptTiles`).
- **NO dimming / darkness / flashlight / pitch-black puzzles.** Every world must be clearly lit and legible.
- **NO answer options (`أ / ب / ج`) on riddles.** Options are reserved exclusively for explicit knowledge quizzes.
- **NO «فخاخ» / «خدع» labels** in titles, headlines, captions, or thumbnails.
- **NO Eastern Arabic-Indic numerals (`٠-٩`)** — ALWAYS use Western digits (`0-9`).

## 4. Writing the v6 Scene & Voice Script
1. **Voice script (`scripts/voice-lines/<id>.json`):**
   - Modern Standard Arabic (فصحى) only; numbers written in words with correct Arabic gender agreement (العدد والمعدود).
   - Follow **`arabic-voice-diction`** strictly: full tashkeel & shadda (`≥ 90%`), explicit stem vowels on homographs (`عُود`), **الوقف قبل الترقيم** (no stray short vowel on the final consonant right before `، . ؟ ! :`), and natural breath commas.
   - Run `diction_lint.py` → `make-voice.py` → `asr_check.py` + `voice_metrics.py` → **ear-audit every line**.
2. **Scene file (`remotion/saudi/v6/scenes/<id>.tsx`):**
   - One `SceneSpec` data object + `Hero` component registered in `scenes/index.ts`.
   - `audioProfile: "v7"`, Foley from `v7/*` only (see `v7-sound-engineer`).
   - Captions are **short keyword lines only** (never repeat the headline; never full prose paragraphs; no caption during hook/setup if the headline already states it).
   - Both `base` (`16:9`) and `"9:16"` camera shot lists with continuous motion (camera rides with moving objects; never frozen `> 2.5 s`).

## 5. Long Episode Architecture (8:15–9:15 Minutes, `16:9` — v6.1 Visual-First)
- **Fast-Paced 10-Challenge Format (`~42–48 s` per challenge — ZERO bloated lectures or scenery descriptions):**
  - **Opening Hook (`8–10 s`):** Brisk preview of the 10 stations & rules (`10` challenges, `10 s` timer, score out of `10`) — zero subscribe begging.
  - **Portfolio Balance (`40 / 30 / 20 / 10`):**
    - `4` Instant Visual (`#1` and `#2` MUST be instant visual confidence builders),
    - `3` Everyday Gut-Trap Logic,
    - `2` Illustrated Knowledge Breathers (`أ / ب / ج` at `#4` and `#8`),
    - `1` Genius Finale (`#10` ONLY).
  - **Pose + Rules (`≤ 10 s`):** Straight to the visual premise & rule badges.
  - **Thinking Timer (`10 s`):** Calm wooden countdown.
  - **Answer + Crisp Proof (`14–16 s`):** Immediate answer + concise 1–2 sentence proof synced to live motion + 1-line red-herring refutation.
  - **Brisk Bridges (`2.5–3 s`):** Quick studio transitions → `ChannelOutro2D` (`episodeMode`).
- **Permanent Matchstick Staple:** EVERY Long Episode MUST include **at least 1 fresh Matchstick puzzle** (`v6/matchsticks.tsx` on `WorkshopWorld`).
- **World Variety:** Use **≥ 8 distinct worlds** from our 12 `v6` worlds (majority bright sunlit worlds, never the same world twice in a row, max 1 nocturnal world).
