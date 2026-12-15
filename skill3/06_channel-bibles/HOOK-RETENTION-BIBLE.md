# Ordinary Ages V3.6 — Killer Hook & Retention Engineering Bible
**Data-Backed 0–3s Hooks, 3–20s Curiosity Loops & Re-Hooks, and 20–30s Payoff + Seamless Loop Architecture for 9:16 Historical Comedy Shorts**

> **Companion to:** [COMEDIC-SHORTS-DIRECTING.md](./COMEDIC-SHORTS-DIRECTING.md) (Cinematography, 2.5D Optical Cohesion & Acting)  
> **Core Principle (Lesson #024 — Attention Engineering Meets Visual Cohesion):**  
> In V3.6, Lessons #021–#023 solved *how an episode looks* (cohesive 2.5D camera, Klaus/Ghibli lighting, distinct facial archetypes, 3D-SDF hands).  
> Lesson #024 solves *whether viewers stay to watch it* — turning **0–3s**, **3–20s**, and **20–30s** into a precision retention machine without adding a single unmotivated camera gimmicks or breaking V3.6's automated QA gates.

---

## 0. Shorts Retention Physics & The Two Algorithmic Gates

Every YouTube Short passes or dies on two sequential metrics:

1. **Gate 1 — Entrance Gate (`Viewed vs. Swiped Away`, governed at `0.00s – 1.70s`):**
   - **Below `60%` Viewed:** Dead in seed testing.
   - **`70% – 79%` Viewed:** Growth tier (algorithm widens distribution).
   - **`80%+` Viewed:** Viral territory.
   - **Why it happens:** Viewers decide to swipe in **1.0–1.7 seconds** on instinct — *before* a slow setup sentence even finishes.
2. **Gate 2 — Distribution Gate (`Average Percentage Viewed / APV`, governed at `3.00s – 30.00s`):**
   - On a **30-second Short**, the algorithm expects **90%–105%+ APV** for mass reach.
   - **Mid-Video Bleed (`6–16s`):** Happens when the premise is already answered too early ("Too Much Too Soon") or the story uses *"and then... and then..."* instead of escalating complications.
   - **End-of-Video Retention Cliff (`29.0–31.6s`):** Happens when a fade-out or dark outro card (`drawEndTag`) tells the brain *"it's over"*, causing a 20–25% swipe drop right before second 30 and killing any chance of a **Seamless Loop**.

### Honest V3.5 / E003–E005 Retention Audit (What We Fixed)
| Episode | What Worked | Retention Leak Diagnosed | Permanent V3.6 / Lesson #024 Upgrade |
|---|---|---|---|
| **E003** (Window Tax) | Immediate tax confrontation (`0.0s`) | Line 3 (`6.5s`) explained the historical premise; closed ending + `1.6s` dark `drawEndTag` | Delay mechanism reveal to Block 2/3; remove `drawEndTag` blackout |
| **E004** (Ostracism) | Strong *In Medias Res* hook (*"Scratch Aristides..."*) + twist at `10.35s` | Closed etymology tag + `1.6s` `drawEndTag` fade-to-black cliff | Keep *In Medias Res* puzzle open through Block 1; loop back to Frame 0 |
| **E005** (Urine Tax) | Instant comedic shock (*"Father, you taxed public toilets?!"*) + cohesive V3.6 camera | Line 3 (`6.45s`: *"Roman tanners bought public urine..."*) gave away the *why* before Block 2; `30.00..31.60s` dark `drawEndTag` killed replay loops | Hold the true absurd twist/payoff until `20–28s`; inject a `10–16s` Re-Hook escalation; cut cleanly at `30.00s` into a Seamless Loop |

---

## 1. PART I — THE KILLER START (`0.00s – 3.00s`): Stop the Swipe in 1 Second

Synthesizing Kallaway's **Triple-Hook & Interrupt Theory**, Jenny Hoyos's **1-Second Curiosity Rule**, Film Booth's **Open-Loop Psychology**, and George Blackman's **Clarity > Cleverness**:

### 1.1 The Triple-Hook Synchronization Law
A viewer on a vertical feed processes a Short in strict neurological order:
$$\text{1. READ (Top Caption)} \longrightarrow \text{2. SEE (Frame 0 Visual)} \longrightarrow \text{3. COMPREHEND (First Spoken Line)}$$

All three channels MUST fire simultaneously inside **`0.00s – 0.15s`** and communicate **ONE unified curiosity gap**:

1. **Visual Hook (`S01` at `t = 0.00s`):**
   - **NEVER** start on an empty street, slow pan, or calm neutral face.
   - Start **mid-crisis, mid-confrontation, or mid-absurdity** using cohesive V3.6 framing: `PORTRAIT_DEADPAN` (`28°` `CU`) or tight `STORY_STANDARD` (`38°` `MEDIUM` / `TABLE_PROP`) at `EYE_NATURAL` (`1.48m`).
   - Peak facial archetype expression on Frame 0 (wide shocked eyes, frantic brow, smug squint, or hand clutching the `through_line` prop inside the `24%–66%` Acting Band).
2. **Text Hook (`drawStaggeredCaption` at `t0 = 0.06s`):**
   - Acts as the Short's thumbnail + title in the **`0%–24%` Caption Safe Zone** (`cy = 0.175` in `V3/engine/motion_craft.js`).
   - **3–6 words MAX across 2 lines**, **5th-grade reading level**, **zero archaic jargon** on frame 1 (e.g., write `TAXED PUBLIC TOILETS?!` or `BANNED FOR BEING HONEST?`, NEVER `VESPASIAN'S URINE EDICT` or `482 BC OSTRACISM`).
   - Set `gold1: true` when line 1 is the shock keyword, or `gold1: false` when line 2 delivers the twist punch.
3. **Spoken Hook (`Block 1, lines[0]` at `voice_start = 0.08–0.12s`):**
   - **Zero dead air**, zero greetings, zero `"In the year..."` textbook preamble, zero `"Did you know..."`.
   - **Hard Word Limit:** `<= 8 words` for Narrator cold opens (`01_validate_script.py` `HOOK_SENTENCE_WORDS = 8`); target **`5–10 words`** even for Character cold opens (gate ceiling `DIALOGUE_HOOK_SENTENCE_WORDS = 15`).
   - **Back-Load the Shock Word** to the final word of Line 1 so the audio peak and visual expression snap together around `1.4–2.6s`.

> ### Mandatory Pre-Render Gate: The 3-Second Mute Test
> Play `t = 0.00s – 3.00s` with **audio completely muted**. If a first-time viewer cannot instantly tell **(a) who is in trouble/what absurd object matters**, **(b) what emotional tension is happening**, and **(c) what unanswered question needs resolving** → **REWRITE `S01` + `Caption 1` before touching Fish Audio.**

---

### 1.2 The "Too Much Too Soon" Ban (Don't Close Loop #1 in Block 1!)
- **Fatal Mistake:** Explaining *why* the historical absurdity happened by `6.5s`. Once the viewer understands the logic, curiosity collapses to zero before Block 2 starts.
- **Golden Rule:** Block 1's job is to prove **the absurdity is real** and raise **an urgent question (`Why?!` / `How could that possibly work?` / `Wait—what happened next?`)**, NOT to deliver the textbook explanation.

---

### 1.3 Five Ready-to-Use Killer Hook Templates (`0.00s – 3.00s`)

#### Template H1 — *In Medias Res* Absurd Accusation (Character Cold Open)
*Best for bizarre taxes, ridiculous laws, petty trials, or royal decrees.*
- **`S01` Visual (`0.00–2.60s`):** `CU` (`PORTRAIT_DEADPAN`, `28°`, `EYE_NATURAL`) on victim/challenger Screen-Left (`facing = +1`), holding or reacting to the `through_line` prop in the `50%–66%` band.
- **`drawStaggeredCaption` (`0.06–2.80s`):** `[ABSURD ACTION]?` / `[STAKES IN 2–3 WORDS]` (e.g., `YOU TAXED` / `OUR CHIMNEYS?!`).
- **Spoken `lines[0]` (`5–9 words`, `shocked_realization` / `desperate_plea`, `speed: 1.08–1.12`):**  
  `"[Authority], you literally made [normal human thing] illegal?!"`
- **2D Acting (`comedy_acting.py`):** Start mid-recoil at `t = 0.00s` -> `hold_snap_hold` into wide-eyed freeze on the final shock word (`beat_after: 0.20`).
- **Diegetic SFX (`build_audio_mix.py`):** Sharp tactile prop impact at `t = 0.10s` (wooden gavel tap, parchment slap, coin clink, `-20 dB` below voice).

#### Template H2 — Kallaway 3-Step Assumption Break (Narrator or Authority Cold Open)
*Best for surprising historical reversals and "everyone thinks X, but..." myths.*
- **Formula:** `[1. Context Lean: universal familiar truth] + [2. Disrupter: "But" / "Except"] + [3. Contrarian Snapback: outrageous twist]`
- **`S01` Visual (`0.00–2.80s`):** `MEDIUM` (`STORY_STANDARD`, `38°`) showing an iconic, noble-looking historical setup (`0.0–1.2s`) interrupted by `punchCut` (`zoom: 0.78`) or sharp reaction snap on the `"Except..."` word (`1.4s`).
- **`drawStaggeredCaption` (`0.06–2.90s`):** `[FAMILIAR PREMISE]` / `EXCEPT [TWIST]` (e.g., `ROME'S RICHEST TAX` / `WAS LITERALLY PEE`).
- **Spoken `lines[0]` (`<= 8 words` before period!):**  
  `"Rome's greatest stadium was paid for with garbage."` *(or two tight clauses split across `1.1` & `1.2`)*.

#### Template H3 — The Impossible Constraint / Ticking Penalty (Jenny Hoyos Formula)
*Best for bizarre punishments, impossible quotas, or survival gambles.*
- **`S01` Visual (`0.00–2.40s`):** `CU` or `TABLE_PROP` (`MACRO_PROP`, `34°`) on the ticking object (scale pan, empty purse, hourglass, bread loaf) with shaking or sweating character hands gripping it (`oa_hand_sdf.py`).
- **`drawStaggeredCaption` (`0.06–2.60s`):** `[PENALTY] IF` / `[IMPOSSIBLE RULE]` (e.g., `JAILED IF` / `BREAD WAS LIGHT`).
- **Spoken `lines[0]` (`<= 10 words`):**  
  `"Sell one underweight loaf, and we drag you through London!"` (`pompous_decree` / `smug_bureaucrat`).

#### Template H4 — The Object-First Mystery (`through_line` Macro Hook)
*Best when the historical prop itself looks bizarre, gross, or baffling without context.*
- **`S01` Visual (`0.00–1.90s`, Pure-3D or `OA_MACRO` `3D-SDF` Hand):** `DETAIL` (`MACRO_PROP`, `34°`) filling the center frame (`24%–66%`) with the hero prop performing a strange action (a coin being sniffed, a clay shard scratched, a lead pipe plugged, a window bricked from the inside). Cut to `S02` `CU` reaction face at `1.90s`!
- **`drawStaggeredCaption` (`0.06–2.40s`):** `WHY DID THEY` / `[STRANGE ACTION]?` (e.g., `WHY BRICK UP` / `YOUR OWN HOUSE?`).
- **Spoken `lines[0]` (`<= 8 words`):**  
  `"Why did thousands brick up their own windows?"` (`dry_narrator_punch`, `curious`).

#### Template H5 — Backfired Genius Paradox (Grand Setup → Petty Reality)
*Best for rulers, generals, or bureaucrats whose "brilliant plan" causes instant chaos.*
- **`S01` Visual (`0.00–2.50s`):** `SUBTLE_LOW` (`camY = 1.08m`, `-7°` pitch) on pompous authority chest-puffed Screen-Right (`facing = -1`), proud smile; `S02` immediately reveals the catastrophic flaw at `2.50s`.
- **`drawStaggeredCaption` (`0.06–2.60s`):** `HIS "GENIUS" PLAN` / `DESTROYED [THING]` (e.g., `THIS "GENIUS" LAW` / `CAUSED A PLAGUE`).
- **Spoken `lines[0]` (`<= 8 words`):**  
  `"One king taxed beards to modernize his army."` → `1.2` instantly undercuts: `"Wait—you cut off my beard?!"`

---

## 2. PART II — MIDDLE RETENTION & RE-HOOKS (`3.00s – 20.00s`): Kill the Mid-Video Bleed

Once the hook wins `t = 3.00s`, retention graphs show two predictable leak points: **Second 6–9** (novelty wears off) and **Second 12–16** (story fatigue).

### 2.1 The "But / Therefore" + Nested Loop Rule
- **BAN `"And Then..."` Writing:** Never connect Block 1 → Block 2 → Block 3 with flat chronology (*"First they passed the law. Then people were mad. Then later..."*).
- **Enforce Causal Friction:**
  - Block 1 (`0–10s`): **Hook Crisis** $\rightarrow$ **BUT** (an unexpected obstacle or loophole makes it worse!)
  - Block 2 (`10–20s`): **Complication / Escalation** $\rightarrow$ **THEREFORE** (an absurd gamble backfires catastrophically!)
  - Block 3 (`20–30s`): **Climax / Consequence** $\rightarrow$ **IRONIC LOOP BACK**.

### 2.2 Exact Second-by-Second Middle Retention Map (`3.00s – 20.00s`)

| Time Window | Story & Psychological Job | V3.6 Technical Execution (Pipeline + Camera + Acting) |
|---|---|---|
| **`3.00 – 6.20s`** *(Block 1 Line 2)* | **Mini-Payoff + Immediate Escalation:** Give 1 tiny concrete detail so the viewer trusts the story isn't clickbait (Hayden Hillier-Smith rule), then **deny** the easy answer. | `S02` (`MEDIUM` two-shot, `EYE_NATURAL`). Voice contrast flips (`Δspeed >= 0.08`, e.g., `1.10` frantic -> `0.94` smug). |
| **`6.20 – 9.95s`** *(Block 1 Line 3)* | **Open Loop #2 (The Escalation Hook):** Drop the crazy twist/stake that makes the viewer NEED Block 2. *Do NOT explain the punchline yet!* | `S03` (`DETAIL` `TABLE_PROP` or `OA_MACRO`) → `S04` (`WIDE_STAGE`) → `S05` (`trackingGlide` or `CU` transition). Caption hits at `~6.4s`. |
| **`10.00 – 10.35s`** *(Turn Silence)* | **Acoustic Pattern Interrupt:** Mandatory V3.6 clean silence (`03_qa_gate.py` `10.03..10.32s`). Resets the viewer's ear and creates anticipation before the Turn! | Hard/dissolve cut (`4` frames) to Set 2 (`ox = 32`), new `toon_shader.js` lighting mood (`COURT_WARM` / `STORM` / `INTERIOR`). |
| **`10.35 – 15.80s`** *(Block 2 Lines 1–2 — **THE RE-HOOK ZONE**)* | **Mid-Video Re-Hook (Kills the 12s Slump!):** Deploy a sharp verbal pivot (*"Except citizens found an insane loophole."*, *"Wait—it got ten times worse."*, *"So he tested it himself."*) + escalate stakes. | `S06` (`WIDE` or `MEDIUM` + optional **Accent #1**: `punchCut` or `rackFocus` on the pivot word) → `S07` (`OTS` over darkened `*_ots_back`) → `S08` (`OA_MACRO` 3D-SDF hand/prop close-up, `MACRO_PROP` `34°`). |
| **`15.80 – 20.00s`** *(Block 2 Line 3 + Beat Hold)* | **Pre-Payoff Tension Squeeze:** Character realizes the trap/absurdity OR attempts the risky move — stop right before the full fallout! | `S09` (`PORTRAIT_DEADPAN` `28°` `CU` with `double_take()` `0.22s` freeze + double blink + `+7°` tilt) → `S10` (`MEDIUM` or `SUBTLE_LOW`, `beat_after: 0.18–0.24s` hold into `20.00s`). |

### 2.3 Visual Rhythm Rules Within V3.6 Optical Harmony (Zero Random Angles)
1. **Rhythmic Shot Contrast (Never 5 × 2.0s Metronome):**
   - Mix fast exchanges (`1.15s – 1.65s` on `S03`, `S04`, `S08`, `S10`) with **ONE** earned `2.50s – 3.30s` hold (`S06` or `S09`) where `comedy_acting.py` (`double_take`, `hold_snap_hold`) plays out cleanly on a rock-steady `deadpanLock` frame.
2. **Every 1.3–2.5s Must Deliver New Visual Information:**
   - Remember `01_validate_script.py`: 5 alternating shot sizes per 10s block (`WIDE ↔ MEDIUM ↔ CU ↔ OTS ↔ DETAIL`) — NEVER two identical sizes consecutively.
   - Remember `03_qa_gate.py` (`FROZEN_FRAMES_HARD_MAX = 45` frames = `1.5s`): during any `deadpanLock` hold, schedule subtle eye blinks (`comedic_blink_schedule`), blinking double-takes, or prop/hand micro-motion so pixels never freeze dead for `>= 1.5s`.
3. **Cohesive Accent Budget:**
   - Keep `75%+` of the 15 shots on clean `deadpanLock` at `EYE_NATURAL`. Save your **1–2 flashy camera accents** (`crashZoom`, `punchCut`, `whipPan`) for the **Block 2 Re-Hook word** and/or **Block 3 Climax word**!

### 2.4 Three Ready-to-Use Middle Retention & Re-Hook Templates (`3.00s – 20.00s`)

#### Template M1 — Loophole Escalation (*Law → Clever/Petty Loophole → Worse Disaster*)
- **B1 End (`6.3–9.9s`):** Narrator teases the absurd loophole without showing the full disaster yet: *"The tax counted every pane — so homeowners grabbed bricks."*
- **`10.00–10.35s` Turn Reset:** Silence + shift inside dim candlelit parlor (`ox = 32`).
- **B2 Re-Hook (`10.35–15.5s`):** Citizen (`frantic_rant`, `1.10`) slams mortar onto brick (`S07 OTS` -> `S08 OA_MACRO` 3D-SDF hand): *"Not one silver penny for sunlight!"*
- **B2 Squeeze (`15.5–20.0s`):** Official (`smug_bureaucrat`, `0.93`) peers through the shrinking last gap (`S09 CU` `double_take` -> `S10` smirk): *"Enjoy living without fresh air."*

#### Template M2 — Rule-of-Three Escalating Proof (*Claim → Refusal/Test → Busted*)
- **B1 End (`6.3–9.9s`):** *"Refusing to pay meant losing the only thing worth more than gold."*
- **`10.00–10.35s` Turn Reset:** Silence + shift to courtroom/market (`ox = 32`).
- **B2 Re-Hook (`10.35–15.5s`):** Authority executes absurd test (`S08` `OA_MACRO` prop insert right in victim's face): *"Sniff it. Tell me if gold stinks."*
- **B2 Squeeze (`15.5–20.0s`):** Victim freezes (`punchline_freeze` + `double_take`, `beat_after: 0.22s`), whispers defeat (`0.93`): *"Fine... it smells expensive."*

#### Template M3 — The Backfire Countdown (*"Genius" Policy → Immediate Citizen Exploitation → Panic*)
- **B1 End (`6.3–9.9s`):** *"Wait until he heard what the locals bred to collect the bounty."*
- **`10.00–10.35s` Turn Reset:** Silence + shift to warehouse/alley (`ox = 32`).
- **B2 Re-Hook (`10.35–15.5s`):** Peasants smugly farm the very pest the king paid to exterminate (`S06 punchCut` + `S08` macro prop exchange).
- **B2 Squeeze (`15.5–20.0s`):** Accountant drops the ledger (`impactJolt` + `double_take`): *"My lord... the rat population just tripled."*

---

## 3. PART III — KILLER ENDING, PAYOFF & SEAMLESS LOOP (`20.00s – 30.00s`)

### 3.1 Jenny Hoyos's Golden Rule: "Write the Last Line First"
Before writing Block 1, write **Block 3 (`20–30s`)** first:
1. **What is the delayed twist/payoff** that pays off the `0–3s` curiosity gap? (Must land at **`20.5s – 27.5s`**, NEVER at `6.5s`!)
2. **What is the final ironic kicker (`27.0s – 29.85s`)** that leaves the viewer smiling or shocked?
3. **How does `29.85s – 30.00s` loop seamlessly back into `0.00s – 0.12s`?**

### 3.2 Abolish the `1.6s` `drawEndTag` Retention Cliff!
In `V3/engine/motion_craft.js`, `drawEndTag(g, W, H, t, 30.00, subtitle)` paints an opaque dark box (`rgba(20, 24, 34, 0.94)`) over the entire frame from `30.00s` to `31.60s` over silence.
- **Why this hurts Shorts performance:** That dark curtain screams *"VIDEO OVER — SWIPE NOW"*, causing a massive final-second drop-off and **100% blocking replay loops**.
- **Permanent V3.6 Loop Standard (E006+):**
  1. Set **`DUR = 30.00`** in `film_e006.js` and **`TOTAL_DUR = 30.00`** in `build_audio_mix.py` (matches `--duration-seconds 30` in `01_validate_script.py`!).
  2. **ZERO full-screen `drawEndTag` fade-to-black!** Keep the animated world crisp, brightly lit, and active all the way to frame `899` (`t = 29.967s`). (If a channel stamp is desired, use a tiny subtle top-corner text/crest badge during `28.5–29.9s`, NEVER an opaque full-screen dark card.)
  3. **Exact Audio Landing:** Block 3 starts at `20.02s`; target Block 3 `voice_dur = 9.50–9.75s` (within `02_measure_voice.py` limits: `speech <= 9.5s`, `duration <= 9.95s`), so the final word finishes right around **`29.60s – 29.82s`**, leaving only **`0.18s – 0.40s`** before the video wraps cleanly to `0.00s` -> `0.08s` (`lines[0]`)!

### 3.3 Three Fish-Audio-Safe Seamless Loop Engineering Patterns
> **Important Technical Rule (`record_voice_fish.py` + `01_validate_script.py`):**  
> Never chop a Fish Audio WAV mid-word or leave an ungrammatical fragment (`"which is why..."`) that sounds broken on single watch or triggers awkward prosody! Use one of these **3 natural, grammatical, zero-cut-artifact V3.6 Loop Patterns**:

#### Loop Pattern L1 — The Circular Reaction Callback (Strongest for Dialogue Cold Opens)
The narrator/authority closes Block 3 (`27.2–29.8s`) with a crisp complete clause whose **final noun/verb directly triggers Character A's Frame-0 shocked line** (`0.08s`):
- **Block 3 Final Line (`27.0–29.8s`):** `"...and the royal collector still knocked on every door — demanding cash for..."` *(NO! Avoid incomplete ellipsis if TTS drops intonation; instead end on a complete dramatic trigger!)*
  - **Clean TTS Version:** `"...until the king's taxman knocked on the very next door."` → **Audio wraps (`0.20s` later) into `0.08s`:** `"Wait — you taxed our DOORWAYS?!"`
  - **Caption Loop:** Last caption fades out at `29.75s`; Frame 0 (`0.06s`) pops `YOU TAXED` / `OUR DOORWAYS?!` while the viewer's ear just heard *"knocked on the very next door"*!

#### Loop Pattern L2 — The Irony Re-Trigger (Complete Punchline That Re-Frames Frame 0)
Block 3 reveals the absurd modern legacy or colossal backfire (`24–29.8s`) ending on a short, punchy ironic verdict (`<= 7 words`) that immediately raises the Frame-0 scene in a hilarious new light:
- **Block 3 Final Line (`27.2–29.8s`):** `"Every penny funded the Colosseum — proving one absurd question."` → wraps straight into `0.08s`: `"Father, you taxed public toilets?!"`
- Or: `"They abolished the law centuries later — leaving one mystery behind."` → wraps into `0.08s`: `"Why did thousands brick up their own windows?"`

#### Loop Pattern L3 — The Visual & Prop Match-Cut Loop (`S15 → S01` Spatial Match)
Even when dialogue doesn't syntactically bridge, **visually engineer `S15` (`28.4–30.00s`) to match `S01` (`0.00–2.50s`)**:
1. **Same Screen Side & Prop Zone:** Place the `through_line` hero prop in `S15` at the **same `24%–66%` vertical band** and **same `EYE_NATURAL` height (`1.48m`)** as `S01` (or have `S15` end on a tight `CU` / `TABLE_PROP` of the object while `S01` opens on that exact object in the new scene!).
2. **Matching Lighting Temperature (No Jarred Dark-to-Bright Flash):** Keep `S15` bright, warm, and crisp (`sunL >= 2.15`) rather than fading into dim twilight, so `t = 29.99s → t = 0.00s` looks like a clean intentional cinematic cut!
3. **Final-Beat Motion Momentum:** In `S15`, avoid walking off into tiny distance (`0.4m` tall); instead end `S15` on a crisp foreground gesture/prop reveal (`hold_snap_hold` landing at `29.4s`) that visually hands the baton back to `S01`!

### 3.4 Three Ready-to-Use Ending + Loop Templates (`20.00s – 30.00s`)

#### Template E1 — Delayed Twist + Scale Pull-Back + Callback Loop
- **`20.00 – 23.40s` (`S11` `PORTRAIT_DEADPAN` `CU` + Accent #2 `crashZoom`):** Authority delivers the delayed payoff twist (`pompous_decree` / `dry_narrator_punch`, `speed: 0.93–0.96`).
- **`23.40 – 26.80s` (`S12` `TABLE_PROP` `impactJolt` → `S13` `dramaticRevealPull` Pure-3D):** Tight macro of `through_line` prop pulls smoothly back to reveal the jaw-dropping historical consequence (e.g., Colosseum, flooded square, whole street of blind windows).
- **`26.80 – 30.00s` (`S14` `MEDIUM` reaction → `S15` `CU` or `TABLE_PROP` Loop Match):** Dry irony button (`<= 8` words, ends `29.70–29.82s`) triggers **Loop Pattern L1 or L3** cleanly back into `S01` (`0.08s`) with **zero `drawEndTag` blackout**.

#### Template E2 — Catastrophic Backfire + Modern Word/Legacy Button
- **`20.00 – 23.60s` (`S11` `WIDE` / `MEDIUM` + `S12` `CU` `double_take`):** The "brilliant" law detonates into the exact opposite result (cobra effect / riots / bankruptcy).
- **`23.60 – 27.20s` (`S13` `DETAIL` `MACRO_PROP` → `S14` `CU` defeated authority):** Show the physical proof of the failure.
- **`27.20 – 30.00s` (`S15` `MEDIUM` / `CU` Loop Match):** Reveal the crazy modern word or real-world survival today (*"...which is literally why we still say [modern phrase] whenever..."* -> clean complete clause landing at `29.75s` that loops visually into `S01`).

#### Template E3 — Petty Bureaucratic Victory + Match-Cut Loop
- **`20.00 – 23.80s` (`S11` `OTS` → `S12` `CU`):** Smug bureaucrat doubles down using the citizen's own logic against them (`crashZoom` on the trap word).
- **`23.80 – 27.40s` (`S13` `DETAIL` stamp/seal `impactJolt` → `S14` `WIDE_STAGE`):** Citizen collapses into deadpan defeat while the `through_line` reaches its final state.
- **`27.40 – 30.00s` (`S15` `CU` / `MEDIUM` Loop Match):** Bureaucrat turns briskly toward the next house/target (`29.75s`), hard-cutting straight into `S01` (`0.00s`) where the next victim screams!

---

## 4. PART IV — Complete E006+ Production Blueprint & Pre-Script Retention Gate

### 4.1 30.00-Second Master Timeline Map (100% V3.6 Pipeline Compatible)

```text
0.00s ──┬─ S01 (CU / TABLE_PROP) ─ Caption 1 at 0.06s (3–5 words, mute-readable)
        │  Line 1.1 at 0.08–0.12s (<= 8 words, In Medias Res crisis, open Loop #1)
2.50s ──┼─ S02 (MEDIUM Two-Shot) ─ Line 1.2 (micro-answer builds trust + Δspeed >= 0.08)
5.80s ──┼─ S03 (DETAIL / MACRO)  ─ Through-line prop enters physical escalation
7.20s ──┼─ S04 (WIDE_STAGE)      ─ Line 1.3 (Open Loop #2 — DO NOT give away ending!)
8.70s ──┼─ S05 (MEDIUM / CU)     ─ Visual escalation into Block 1 cliffhanger (<= 9.95s)
10.00s ─┼─ [CLEAN TURN SILENCE: 10.00s..10.35s — Acoustic Pattern Interrupt]
10.35s ─┼─ S06 (WIDE / MEDIUM)   ─ Scene 2 (ox=32) + Mood Shift + Line 2.1 RE-HOOK!
        │  Optional Accent #1 (punchCut or rackFocus on pivot word)
13.20s ─┼─ S07 (OTS over back)   ─ Confrontation over darkened *_ots_back shoulder
14.90s ─┼─ S08 (OA_MACRO 3D-SDF) ─ Line 2.2 physical turning point / test / loophole
16.30s ─┼─ S09 (PORTRAIT_DEADPAN)─ Line 2.3 + double_take() (0.22s freeze + double blink)
18.60s ─┼─ S10 (SUBTLE_LOW / MED)─ Silent smirk / dread hold + 0.20s beat_after squeeze
20.00s ─┼─ S11 (PORTRAIT_DEADPAN)─ Scene 3 (ox=64) + Line 3.1 DELAYED PAYOFF TWIST!
        │  Optional Accent #2 (crashZoom on the climax word)
23.40s ─┼─ S12 (TABLE_PROP)      ─ Through-line final state + impactJolt
24.70s ─┼─ S13 (PURE3D_SCALE)    ─ Line 3.2 dramaticRevealPull -> massive consequence
26.80s ─┼─ S14 (MEDIUM Two-Shot) ─ Defeated / vindicated reaction + modern legacy setup
28.30s ─┼─ S15 (CU / PROP MATCH) ─ Line 3.3 Ironic Loop Button (ends 29.65–29.82s)
30.00s ─┴─ SEAMLESS LOOP WRAP ───► 0.00s S01 (ZERO drawEndTag blackout!)
```

### 4.2 Copy-Ready `script.json` + `delivery.json` Skeleton for E006

```json
{
  "title": "<Curiosity-Gap Historical Title (Year)>",
  "genre": "history",
  "talking_characters": true,
  "sources": [
    "https://www.britannica.com/...",
    "https://en.wikipedia.org/..."
  ],
  "cast": [
    {
      "name": "<Underdog / Victim>",
      "asset": "char_<id_a>",
      "speaker_id": "<spk_a>",
      "voice_id": "protagonist_urgent"
    },
    {
      "name": "<Authority / Foil>",
      "asset": "char_<id_b>",
      "speaker_id": "<spk_b>",
      "voice_id": "authority_smug"
    }
  ],
  "through_line": {
    "name": "<Hero Prop Name>",
    "asset": "prop_<hero_prop>",
    "progression": "<0-10s Hook State> -> <10-20s Escalated Action State> -> <20-30s Payoff State>",
    "resolution": "<Exact visual payoff + S15-to-S01 loop match state>"
  },
  "arc": { "hook": 1, "build": [], "turn": 2, "payoff": 3 },
  "blocks": [
    {
      "n": 1,
      "arc_role": "hook",
      "location": "<Set 1 ox=0: bright readable 2.5D stage>",
      "through_line_state": "<Prop actively triggering crisis on Frame 0>",
      "assets_used": ["char_<id_a>", "char_<id_b>", "prop_<hero_prop>"],
      "lines": [
        { "speaker": "<spk_a>", "text": "<5-8 word In Medias Res shock hook!>", "preset": "shocked_realization" },
        { "speaker": "<spk_b>", "text": "<4-6 word smug micro-answer, Δspeed >= 0.08.>", "preset": "smug_bureaucrat" },
        { "speaker": "narrator", "text": "<6-9 word escalation hook opening Loop #2, NOT the final answer!>", "preset": "dry_narrator_punch" }
      ],
      "shots": [
        "CU: <Eye-level PORTRAIT_DEADPAN on Frame-0 peak crisis + prop_<hero_prop> in 50-66% band>",
        "MEDIUM: <Two-shot EYE_NATURAL 180-axis confrontation, >=1.30m apart>",
        "DETAIL: <TABLE_PROP macro on prop_<hero_prop> with crisp diegetic action>",
        "WIDE: <WIDE_STAGE eye-level diorama showing full world & stakes>",
        "CU: <Escalation reaction / prop handover driving straight into 10.00s turn silence>"
      ]
    },
    {
      "n": 2,
      "arc_role": "turn",
      "location": "<Set 2 ox=32: distinct palette & lighting mood>",
      "through_line_state": "<Prop transformed / tested / weaponized in loophole>",
      "assets_used": ["char_<id_a>", "char_<id_b>", "prop_<hero_prop>"],
      "lines": [
        { "speaker": "narrator", "text": "<6-8 word RE-HOOK pivot ('Wait—it gets worse' / loophole)!>", "preset": "dry_narrator_punch" },
        { "speaker": "<spk_b>", "text": "<5-7 word escalation / test command.>", "preset": "smug_bureaucrat" },
        { "speaker": "<spk_a>", "text": "<4-6 word stunned realization / trap spring.>", "preset": "deadpan_retort" }
      ],
      "shots": [
        "WIDE: <Set 2 establishing + optional Accent #1 punchCut/rackFocus on re-hook word>",
        "OTS: <Over darkened *_ots_back shoulder toward speaker extending prop_<hero_prop>>",
        "DETAIL: <OA_MACRO 3D-SDF hand interacting with prop_<hero_prop> (lateral entry)>",
        "CU: <PORTRAIT_DEADPAN deadpanLock double_take() freeze + double blink>",
        "MEDIUM: <SUBTLE_LOW silent smirk / dread hold right before 20.00s climax>"
      ]
    },
    {
      "n": 3,
      "arc_role": "payoff",
      "location": "<Set 3 ox=64: luminous golden/contrasting payoff stage>",
      "through_line_state": "<Prop sealed in final historical consequence + S15 loop match>",
      "assets_used": ["char_<id_a>", "char_<id_b>", "prop_<hero_prop>"],
      "lines": [
        { "speaker": "<spk_b>", "text": "<6-8 word DELAYED CLIMAX TWIST paying off Block 1!>", "preset": "pompous_decree" },
        { "speaker": "narrator", "text": "<5-7 word shocking real-world consequence / scale reveal.>", "preset": "dry_narrator_punch" },
        { "speaker": "narrator", "text": "<5-8 word ironic button triggering Loop Pattern L1/L2/L3.>", "preset": "dry_narrator_punch" }
      ],
      "shots": [
        "CU: <PORTRAIT_DEADPAN + Accent #2 crashZoom on the exact climax word>",
        "DETAIL: <TABLE_PROP final placement of prop_<hero_prop> + impactJolt>",
        "WIDE: <Pure-3D dramaticRevealPull showing full historical consequence>",
        "MEDIUM: <EYE_NATURAL reaction beat — smug victor vs defeated foil>",
        "CU: <Loop-matched EYE_NATURAL framing ending crisp at 30.00s (NO blackout end-tag)>"
      ]
    }
  ]
}
```

> **Pipeline Compliance Reminder (Before Locking Script):**
> - Every block total words MUST hit **16–23 words** (`01_validate_script.py`: `DIALOGUE_WORD_BUDGET = (16, 23)`), max **3 sentences** per dialogue block (`2` per narration block), **zero digits** (write `"eighteen ninety-six"`), **zero inline `(emotion)` tags** inside `text`, and **1–3 speakers** resolving to distinct Fish Audio `voice_id`s.
> - Set `delivery.json` `default_gap: 0.10–0.12`, `beat` sums `<= 1.20s` per block, `Δspeed >= 0.08` between clashing characters, and `beat_after: 0.18–0.24s` right before deadpan comebacks.
> - Set `block_starts = {1: 0.08, 2: 10.35, 3: 20.02}` and `TOTAL_DUR = 30.00` in `build_audio_mix.py` (preserving exact `10.00..10.35s` clean turn silence for `03_qa_gate.py`!).

---

### 4.3 Mandatory Lesson #024 Pre-Script Retention Gate (Run Before Voice Recording!)

Check all **10 items** before running `record_voice_fish.py`:

- [ ] **1. 1-Second Mute Test (`0–3s`):** With sound OFF, does `S01` Frame 0 + `Caption 1` (`0.06s`, `3–6` words, 5th-grade English) instantly communicate conflict + emotion + prop?
- [ ] **2. Zero Throat-Clearing (`lines[0]`):** Starts mid-crisis or mid-contrast at `t = 0.08–0.12s` (`<= 8` words narrator / `<= 10` words character); NO `"In [year]..."`, NO `"Did you know..."`.
- [ ] **3. No Premature Answer (`Too Much Too Soon`):** Does Block 1 (`0–10s`) keep the core *why/how* unresolved until Block 2/3?
- [ ] **4. "But / Therefore" Causality:** Does every block transition escalate via conflict/consequence rather than flat *"and then..."* trivia?
- [ ] **5. `10.00–10.35s` Turn Reset:** Is the `0.35s` silence followed immediately by a location change (`ox = 32`), lighting mood change, and sharp voice speed contrast (`Δspeed >= 0.08`)?
- [ ] **6. Mid-Video Re-Hook (`10.35–15.8s`):** Does Block 2 inject a fresh complication/loophole + visual stimulus (`OTS` + `OA_MACRO` 3D-SDF hand or `punchCut`/`rackFocus`) to defeat the 12-second slump?
- [ ] **7. Last-Line-First Payoff (`20–28.5s`):** Does Block 3 cleanly pay off the exact question opened in `S01` (`0–3s`)?
- [ ] **8. Retention Cliff Eliminated (`DUR = 30.00s`):** Confirmed **ZERO** `1.6s` opaque dark `drawEndTag` blackout; final word finishes at `29.60–29.82s`.
- [ ] **9. Seamless Loop Verified (`30.00s → 0.00s`):** Confirmed clean audio-prosody/syntactic loop bridge (L1/L2) AND visual composition/lighting match (`S15 → S01` L3).
- [ ] **10. Zero Compromise on V3.6 Craft Gates:** `01_validate_script.py` = 0 errors, `auditShotCohesion(shots)` = 0 errors (`pitch [-12°, +10°]`, `<= 2` flashy moves, `75%+` `deadpanLock`), `02_measure_voice.py` PASS (`TURN_BLOCK_SLOT_MAX <= 9.65s`), `400%` hand zoom + 60-frame visual approval + `03_qa_gate.py` PASS (`FROZEN_MAX < 45f`).
