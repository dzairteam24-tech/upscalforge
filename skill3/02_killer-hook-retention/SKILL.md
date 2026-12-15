---
name: killer-hook-retention
description: >-
  Data-backed hook, pacing, curiosity-loop, and seamless-loop engineering for short-form
  (YouTube Shorts, Reels, TikTok: 15-60s) and long-form YouTube videos across any niche
  (animation, history, explainers, puzzles, comedy, documentary, talking-head, English or Arabic).
  Use this skill whenever writing, rewriting, directing, or auditing a video script, hook,
  opening 3 seconds, caption hook, mid-video re-hook, ending, or replay loop, or when fixing
  swipe-away drop-offs, mid-video retention bleed, or end-card cliffs.
---

# Killer Hook & Retention Engineering

Treat viewer attention as **mechanics, not guesswork**. Every video passes or dies on three sequential gates: **Stop the Scroll (`0–3s`)**, **Hold Through the Slump (`Middle Re-Hooks`)**, and **Earn the Payoff + Replay (`Ending & Loop`)**.

---

## 1. Algorithmic Benchmarks (Know Your Targets)

| Format | Gate 1: Entrance (`0–3s`) | Gate 2: Retention (`APV`) | Primary Failure Modes |
|---|---|---|---|
| **Shorts / Reels (`15–30s`)** | `70%–80%+` Viewed (`<30%` Swiped) | `90%–105%+` (needs near-completion or loop) | Slow setup, mute-unreadable Frame 0, premature answer at 6s, dark outro card |
| **Shorts / Reels (`31–60s`)** | `70%+` Viewed | `75%–90%+` | Mid-video slump at `12–18s`, flat *"and then..."* chronology |
| **Long-Form (`5–20 min`)** | `70%+` still watching at `0:30` | `50%–65%+` | Throat-clearing intro, unfulfilled thumbnail promise, `>3 min` without a re-hook |

---

## 2. The 6-Step Retention Workflow (Run Before Production)

Follow this order on **every** script — never write chronologically from line 1 to the end.

### Step 1 — Lock the Payoff & Loop First (*Last-Line-First Rule*)
Before drafting the hook, define:
1. **The Delayed Payoff (`70%–90%` mark):** The exact surprise, answer, reversal, or visual reveal that resolves the viewer's curiosity.
2. **The Ending Type:** For Shorts/Reels, choose one of the **5 Seamless Loop Patterns** in [references/loop-and-ending-craft.md](./references/loop-and-ending-craft.md) and **ban full-screen dark outro cards, fade-to-blacks, and `"Subscribe / Thanks for watching"` cliffs**.

### Step 2 — Engineer the Triple-Hook (`0.00s – 3.00s`)
A feed viewer processes a video in strict neurological order:
`1. READ (On-Screen Text Hook)` -> `2. SEE (Frame 0 Visual)` -> `3. HEAR (First Spoken Line)`

All three MUST fire inside **`0.00s – 0.15s`** and communicate **ONE unified curiosity gap**:
- **Visual Hook (`t = 0.00s`):** Start mid-crisis, mid-action, or on a visually arresting contrast/object. Never open on an empty establishing shot, logo card, or neutral talking face.
- **Text Hook (`t = 0.05–0.10s`):** `3–6 words MAX`, **5th-grade readability**, zero niche jargon, placed inside the top safe zone (`0%–24%` on 9:16).
- **Verbal Hook (`t = 0.08–0.15s`):** Zero dead air, zero throat-clearing (`"In this video..."`, `"Did you know..."`, `"In the year..."`). Hard target: **`<= 8–10 words`** in the opening sentence, with the **shock/curiosity word back-loaded** to the end of the sentence.
- **Choose a Hook Archetype** from the 12 templates in [references/hook-library.md](./references/hook-library.md) (In Medias Res, Kallaway 3-Step Assumption Break, Impossible Constraint, Object-First Mystery, Backfired Genius, Contrarian, Investigator, etc.).

### Step 3 — Pass the Mandatory 3-Second Mute Test
Review `0.00s – 3.00s` with **audio completely OFF**. If a cold viewer cannot instantly identify:
1. **What** absurd/high-stakes object or situation is happening,
2. **Who** is in trouble or what emotion is colliding, and
3. **What** unanswered question demands resolution,
-> **Rewrite Frame 0 + Text Hook before recording voice or animating.**

### Step 4 — Ban "Too Much Too Soon" & Enforce "But / Therefore"
- **Delay the Core Answer:** In a 30s Short, the first 33% (`0–10s`) proves the premise is real and raises urgency — it MUST NOT explain *why* or give away the twist.
- **Causal Friction Over Trivia:** Connect every beat with **BUT** (complication/loophole) or **THEREFORE** (consequence/backfire). Kill every flat *"and then..."* / *"after that..."* transition.
- **Mini-Payoff Rule:** Deliver one tiny concrete detail early (`3–6s` on Shorts; `0:20–0:40` on Long-Form) so viewers trust the video isn't clickbait, while keeping the macro-loop wide open.

### Step 5 — Plant Mid-Video Re-Hooks & Pattern Interrupts
Schedule an intentional attention reset right **before** predictable drop-off zones (`10–15s` on 30s Shorts; every `12–15s` on 60s Shorts; every `2–3 min` on Long-Form). See full timeline maps in [references/retention-architecture.md](./references/retention-architecture.md):
- **Verbal Pivot:** Escalate stakes (`"Except citizens found a loophole..."`, `"Wait — it got ten times worse..."`).
- **Acoustic Reset:** `0.25–0.35s` clean silence beat or tactile diegetic SFX right before the turn.
- **Visual Reset:** New location/lighting mood, macro prop insert, or **1** motivated camera accent (reserve flashy moves strictly for the Re-Hook and Climax).
- **Rhythmic Contrast:** Mix fast exchanges (`1.2–1.8s`) with earned deadpan/tension holds (`2.4–3.2s`) that keep micro-motion alive (never static dead pixels).

### Step 6 — Run the Automated Retention Audit Gate
Before voice recording or final edit, run the bundled linter on the script:

```bash
python scripts/audit_retention.py --script <path/to/script.json|txt> --format short-30
```

Supported formats: `short-15`, `short-30`, `short-60`, `long-form`.
- **PASS requirement:** Score `>= 80/100` (default baseline; stricter channels such as Ordinary Ages pass `--min-score 90`) AND **0 blocking errors** (zero throat-clearing, zero outro cliff phrases, valid hook word budget, valid caption length, causal flow check).
- If any check fails, fix the flagged line and re-run until `PASS`.

---

## 3. Non-Negotiable Red Lines (Instant Rejections)

1. **No Throat-Clearing:** Never open with greetings, dates/textbook preambles, or meta-talk (`"Today we'll explore..."`, `"هل تعلم..."`).
2. **No Bait-and-Switch:** The payoff MUST directly answer the exact curiosity gap opened in `0–3s`.
3. **No Broken TTS Fragments on Loops:** Never end a synthetic voiceover mid-clause (`"which is why..."`) where TTS drops intonation unnaturally. Use grammatically complete circular triggers (see [references/loop-and-ending-craft.md](./references/loop-and-ending-craft.md)).
4. **No Dark End-Card Cliffs on Shorts:** Keep the final frame brightly lit, compositionally matched to Frame 0, and end the final spoken word within `0.15–0.45s` of the loop wrap.
5. **No Unmotivated Camera Spam:** Pattern interrupts must serve a story beat — random zooms/tilts read as noise and lower trust.

---

## Reference Library

- [references/hook-library.md](./references/hook-library.md) — 12 proven hook archetypes (English + Arabic examples) with Good vs. Bad rewrites and Mute-Test criteria.
- [references/retention-architecture.md](./references/retention-architecture.md) — Exact second-by-second maps for `15s`, `30s`, `60s`, and Long-Form, open-loop nesting, re-hook triggers, and analytics drop-off diagnostics.
- [references/loop-and-ending-craft.md](./references/loop-and-ending-craft.md) — 5 seamless loop engineering patterns (audio + visual + TTS-safe) and end-card cliff elimination.
- [scripts/audit_retention.py](./scripts/audit_retention.py) — Automated Python retention linter for JSON or plain-text scripts.
