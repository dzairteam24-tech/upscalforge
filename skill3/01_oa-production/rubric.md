# Ordinary Ages rubric (/100)

10 criteria × 10 points. Score each from evidence on the sheets/clip, one line of evidence each.
Anchors: **0–2** broken / absent · **3–4** clearly amateur, distracting · **5–6** acceptable, a viewer
notices flaws · **7–8** good, flaws only on close inspection · **9–10** professional studio level, nothing to fix.
For drills (single 3 s shot), score only the criteria that apply and normalise to /100.

| # | Criterion | 2 | 5 | 8 | 10 |
|---|---|---|---|---|---|
| 1 | **Hook (0–3 s)** | scenic wind-up, no question, unreadable muted | a question exists but frame 0 is calm or caption is long | frame-0 crisis + short caption + gap line; passes mute test | impossible to swipe: image, caption and line each hook alone |
| 2 | **Story clarity** | can't tell who/what/why | story followable with effort, one confusing jump | clear cause → effect, every shot earns its place | a stranger retells it after one view |
| 3 | **Comedic timing** | no jokes land, even pacing | jokes present but beats rushed or held too long | holds/snaps/reactions timed to land | laugh-out-loud beats, perfect hold before the punch |
| 4 | **Motion quality** | stiff, sliding feet, pops | readable but floaty or mechanical | weight, anticipation, overlap; no sliding | fluid, characterful, cycles indistinguishable from hand animation |
| 5 | **Prop consistency** | props change colour/size between shots (E007 pineapple) | consistent colour, size jumps noticeably | consistent colour and size, minor grip issues | identical across shots, perfectly held and occluded |
| 6 | **Faces & expressions** | same-face cast, mouth off-sync | distinct faces, expressions generic | archetypes clear, expressions sell each beat | every reaction reads instantly, lip-sync invisible |
| 7 | **Camera** | random angles, drone/side-top, clipping at edges | coherent but flat or one unmotivated move | motivated, cohesive, safe zones respected | every framing tells the joke; restraint + 1–2 perfect accents |
| 8 | **Lighting & colour** | muddy, crushed blacks, bloom wash | readable but flat or mismatched between sets | Klaus/Ghibli warmth, harmonious palette, clean contrast | painterly, mood shifts support the story |
| 9 | **Sound & voice** | clipping, desync, wrong voice | clean but monotone, voices too similar | distinct characters, good mix, SFX support beats | performance-level voices, sound design adds jokes |
| 10 | **Loop & ending** | end card / blackout / abrupt stop | ends cleanly but no loop | final line lands 29.6–29.8 s and loops | seamless loop that makes the first line hit harder |

## Gate → criterion map (a failed gate caps that criterion at 4)
`audit_retention.py` → 1, 10 · `auditShotCohesion` → 7 · `check_props.py` (D-001) → 5 · hand zoom / lip-sync `check_character` → 6
· `03_qa_gate.py` caption contrast/bloom → 8, audio/sync → 9 · `02_measure_voice.py` → 9.

## Output format (reviewer)
```
1 Hook: N — evidence
...
10 Loop: N — evidence
TOTAL: NN/100
DEFECTS:
1. [shot/time] what is wrong — severity 1-3 — criterion #
```
