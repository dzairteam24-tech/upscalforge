# QA checklist & gates

## Gates (automated — all must PASS; FAIL blocks the next step)
| When | Command | Catches |
|---|---|---|
| Script locked | `python pipeline/01_validate_script.py --script S --duration-seconds 30` (+ `directing_audit`) | structure, voices, tags, flashy-shot budget |
| Script retention | `python <killer-hook-retention>/scripts/audit_retention.py --min-score 90 ...` | hook, re-hook, loop (channel bar = 90) |
| Voice recorded | `python pipeline/02_measure_voice.py --script S --voice-dir A` | block length, WPM, clipping |
| Words aligned | `python pipeline/02b_align_words.py ... --verify` | sync, stale wav_t0 |
| Before render | `auditShotCohesion(shots)` in film file | pitch, FOV, side-top, ping-pong, budget |
| Before bake | `acts_*.py --qa` → `hands_zoom.jpg` + lip-sync `check_character()` | hands, mouths |
| After stills/render | `python <oa-production>/scripts/check_props.py --registry props.json --log props_log.json --frames F` | prop colour/size drift (D-001) |
| Final MP4 | `python pipeline/03_qa_gate.py out.mp4 --json` | specs, 0 blanks, frozen `< 45` f, bloom, A/V sync `<= 0.25 s`, caption band contrast, lock, lip-sync |
| Pipeline code changed | `python pipeline/test_v35_audio_pipeline.py` | audio pipeline regressions |

## Visual review (agent, then independent Sonnet reviewer)
1. 16-frame QA sheet + 6-frame squint sheet (from `03_qa_gate.py`): caption contrast, clearance ≥ 40 px.
2. Cut-boundary stills: no double exposure across cuts (#016).
3. 400% hand zoom (#018). Face lineup: no same-face (#023).
4. Prop sheet: every registered prop, one crop per shot side by side (D-001).
5. 9:16 edges: no clipped hats, hands, prop tips, feet (#004, #012, #016).
6. Mute scrub 0–3 s: hook readable without audio (#024).
7. Loop check: last 1 s → first 1 s plays as one motion (#024).
8. 60-frame audit (4 frames × 15 shots) — reviewer now, user at the episode stop (#017, #018).

## Independent reviewer protocol
- Subagent `model: sonnet`, fresh context, not told the intent or what was fixed.
- Input: sheet paths + `rubric.md` only. Output: score per criterion (0–10) with one-line evidence,
  total /100, numbered defects (where: shot/time, what, severity 1–3).
- Record in `V3/docs/SCOREBOARD.md`; new defects → `V3/docs/DEFECTS.md` + rule + check.
- Review sheets: evenly spaced sheet + a consecutive-frame strip; no idle loop whose length is within ±1 f of the sheet step (D-012).
