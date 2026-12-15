# Ordinary Ages — Unified Policy (`skill3/`)

Single source of truth that overrides older conflicting lines across individual skills.

## 1. Session Lifecycle (Token Economy vs. Context Hygiene)
- **One session = one episode (or one focused engine/skill sprint).**
- **Never** open a new session between stages of the same episode (Script → Voice → Bake → Render → Review → Fix). Starting a fresh session wastes ~100K tokens on boot.
- **Do** open a fresh session when starting a **brand-new episode** (e.g. after finishing `P001` → starting `P002`) or after completing a full engine/skill refactor, so stale episode logs and defect history do not bloat every turn.
- If a single episode grows long after multiple fix cycles, use `/compact` (or auto-compact) and keep progress synced in `V3/NEXT-STEPS.md`.

## 2. Boot Token Discipline
- At session start, read **only**: `POLICY.md` + `01_oa-production/SKILL.md` + `V3/NEXT-STEPS.md` + the single rule file needed for the current task.
- **Do NOT preload** `05_graphify/SKILL.md` (897 lines) or `06_channel-bibles/LEARNING-LOG.md` at startup — query them only when specifically needed.

## 3. Model Routing
- **Planning / Architecture / Complex Code / Creative Script & Hook:** `Opus` (or `Gemini 4 Neon High` / `Carbon`).
- **Routine Edits / Script Checks / File Ops:** fast executor (`Gemini 4 Hydrogen` or `Orchestrator` executor).
- **Independent Visual QA Review:** fresh `Sonnet` (or `Hydrogen`) subagent given only the contact sheets / zoom crops and `01_oa-production/rubric.md` (never told the intent).

## 4. Retention Script Gate
- The generic `02_killer-hook-retention/scripts/audit_retention.py` tool defaults to `80`.
- **Ordinary Ages channel standard is `90`:** always run `audit_retention.py --min-score 90` before voice recording (`hooks-script.md`, `qa-checklist.md`).

## 5. Hands Policy (`oa-hands-sdf` + `weapons.md`)
- Every person on `v35_rig` uses `draw_sdf_hand` (`HS.install_into_oa_grip`, `check.hands = 'sdf'`).
- **Only exception:** an owner-approved, frozen 2D hand explicitly marked `hand='2d:<pose>'` (currently `D-036`: P001 Lewis support hand = `'2d:fist'`). Fix only the hand the owner names (`D-033`).

## 6. Autonomy & Owner Approval Gate
- **Never ask "should I fix?"** (`00_working-rules/never-ask-always-fix.md`): review frames yourself, fix defects directly (max 4 cycles per shot), log new defects in `DEFECTS.md`, and strengthen automated checks.
- **Owner approval gate:** produce the review sheets (`--strip`, 400% hand zoom, 60-frame audit) for the independent reviewer during the episode, and pause for owner approval **only at the mandatory episode-end stop** (superseding `03_oa-arm-acting/SKILL.md` step 6 mid-scene stop).
