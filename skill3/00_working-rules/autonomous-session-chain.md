---
name: autonomous-session-chain
description: "Ordinary Ages work runs in ONE session per episode — never open new sessions per stage; start a fresh session only for a new episode or after a full code/skill sprint; opus=code/script, sonnet=review."
metadata:
  node_type: memory
  type: feedback
  originSessionId: c0ffc886-b10c-4441-8e34-7d67b4a2f51d
  modified: 2026-12-14T17:13:47.710Z
---

Work in ONE session per episode (or major code/skill sprint). When a task in `V3/NEXT-STEPS.md` is done: mark it `[x]`, write the next task's status, and continue straight into it in the same session. Never call `start_session` / open a new session between stages of the same episode, and never stop to ask the user (except the mandatory stop at the end of each episode, `NEXT-STEPS` tasks 4 and 6). Open a fresh session only when starting a **brand-new episode** (after finishing the current one) or after completing a full engine/skill overhaul so old episode context does not bloat new work. Questions go to `V3/docs/QUESTIONS.md` with a sensible default.
Always review rendered frames yourself (small sheets + zoom), independent sonnet reviewer with rubric, every defect → rule + automated check [[oa-production-skill]], max 4 fix cycles. Opus for code/animation/creative script, Sonnet subagents for review.
**Why:** 2026-12-14 the user measured that starting a fresh session cost ~100K tokens (of a 300K window) just to boot (skills, tool lists, re-reading). They raised auto-compact to 300K and said "back to a single session; stop asking me; learn on your own so you don't eat tokens — this is catastrophic". This replaces the earlier rule "one fresh session per stage".
Also (same day): "don't keep asking me what to do or what I see — you decide, you look, you follow everything." Given a task, judge the frames, pick the fix and continue on your own; report only at the end.
**How to apply:** Keep reads minimal (`grep`, `tail`, small sheets); do not preload `05_graphify/SKILL.md` or `LEARNING-LOG.md` at session start; let `/compact` / auto-compact handle a long episode context instead of handing off mid-episode; record progress in `NEXT-STEPS.md` so a compaction or new-episode handoff loses nothing. See `../POLICY.md`.
