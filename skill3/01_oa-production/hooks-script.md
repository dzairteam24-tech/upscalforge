# Script, hook, voice, loop

Full playbook: global skill `killer-hook-retention` (SKILL.md + `scripts/audit_retention.py`) and
`V3/docs/HOOK-RETENTION-BIBLE.md` §4.3 (10-point gate). Do not duplicate them; apply them.

## Structure (30.00 s = 3 × 10 s blocks, #024)
- Write Block 3's payoff + final line FIRST; then the hook; then the middle.
- **0–3 s triple hook:** staggered caption (3–6 plain words) + frame-0 peak crisis shot (no scenic
  wind-up) + `lines[0]` ≤ 8–10 words opening an unanswered gap. Must pass the 3-second **mute test**.
- **Block 1 never explains the answer** ("too much too soon").
- **10.00–10.35 s** clean turn silence → new set/mood, voice Δspeed ≥ 0.08; **10.35–15.8 s re-hook**
  escalation + insert; **16–20 s** pre-payoff squeeze.
- **No end card.** Final syllable lands 29.60–29.82 s; loop `30 → 0` invisibly (callback / irony / match-cut).
- `audit_retention.py --min-score 90` must PASS before recording voice (Ordinary Ages enforces `90` over the linter's generic `80` default).

## Comedy
- Straight-man vs clown contrast in voice and acting; use `comedic_delivery_presets` (#020).

## Voice & audio pipeline (system Python)
- Each speaking cast member has its own Fish `voice_id`; never fall back to narrator (#013).
- No emotion tags inside `lines[].text` — tags go in `delivery.json` (#013).
- Block WAV ≤ 9.95 s; Block 2 slot ≤ 9.65 s after 0.35 s turn silence; ≤ 235 WPM per line; `beat_after` ≤ 1.2 s per block (#013).
- Fish stream WAV header patched (`fix_stream_wav_header`), PCM untouched (#001).
- `02b_align_words.py --retime` after any timeline change; `--verify` must report `timeline_synced` (#009).
- Master bus −1.5 dB before AAC encode (#014, #015).
- Order: `01_validate_script.py` (writes `script.lock`) → record → `02_measure_voice.py` → `02b_align_words.py` → mix → `03_qa_gate.py`.
- Pipeline regression test: `python pipeline/test_v35_audio_pipeline.py` (self-contained, needs no episode).
