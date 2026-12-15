# Ending Craft & Seamless Loop Engineering

The final 3 seconds decide whether a viewer **swipes early** (creating a retention cliff that tanks APV) or **accidentally re-watches** (pushing APV past `100%–130%` and unlocking viral distribution).

---

## 1. Abolish the Retention Cliff (5 Instant Bans on Shorts/Reels)

1. **BAN Full-Screen Dark End Cards (`drawEndTag` / Logo Outros):** An opaque dark screen tells the brain *"video over — swipe now"* in `0.2 seconds` and destroys replay continuity. Keep the final frame brightly lit and alive until the very last frame.
2. **BAN Closing Signal Phrases:** Never say `"So that's why..."`, `"In conclusion..."`, `"Thanks for watching"`, `"Like and subscribe"`, `"Follow for more"`, `"وفي الختام"`, `"شكراً للمشاهدة"`, `"لا تنس الاشتراك"`. Put any CTA subtly in the description/pinned comment — never in the final spoken line.
3. **BAN Trailing Dead Air (`> 0.45s` silence at the end):** Land the final spoken syllable `0.15s – 0.45s` before the video wraps to `0.00s`.
4. **BAN Unfinished TTS Fragments (`"which is why..."`):** AI voice engines (Fish Audio, ElevenLabs, etc.) drop pitch awkwardly or add strange breaths on dangling incomplete clauses, AND single-watch viewers feel like the audio glitched.
5. **BAN Dark-to-Bright Exposure Flashes Across `End -> Start`:** If the ending fades to dim night while Frame 0 is bright daylight, the eye immediately registers a jarring restart.

---

## 2. Five Proven Seamless Loop Patterns

### Pattern L1 — Circular Reaction Callback *(Best for Dialogue / Character Cold Opens & TTS-Safe)*
The closing narrator/authority line is a **complete, grammatical sentence** whose final noun/action immediately triggers Character A's Frame-0 shocked line (`0.08s`):
- **Closing Line (`27.4–29.6s`):** `"While collectors cornered the next stranger."`
- **0.25s Loop Wrap -> Opening Line (`0.08s`):** `"You taxed the hair on my face?!"`
- **Why it works:** Sounds 100% finished on a single watch, has crisp TTS intonation, AND snaps into an instant comedic loop on replay!

### Pattern L2 — The Irony Re-Trigger *(Best for History / Explainers / Twists)*
End on a short, complete ironic verdict (`<= 8 words`) that makes the Frame-0 question or scene hilariously re-contextualized on the second watch:
- **Closing Line:** `"Every penny built the Colosseum — proving one absurd question."`
- **Loop Wrap -> Opening Line (`0.08s`):** `"Father, you taxed public toilets?!"`

### Pattern L3 — Visual & Prop Match-Cut Loop *(Works With Any Audio)*
Engineer the final shot (`S_last`) to mirror Frame 0 (`S01`) in four optical parameters:
1. **Same Camera Height & Lens:** e.g., both at `EYE_NATURAL` (`1.48m`) with `28°` portrait lens.
2. **Same Hero Prop Screen Zone:** Place the `through_line` prop in `S_last` at the exact same `50%–66%` vertical band as `S01` (e.g., Collector raises the Copper Beard Token at `29.4s` -> hard cut at `0.00s` to Mikhail holding that exact Copper Beard Token!).
3. **Matching Luminance & Color Temp:** Keep `S_last` bright and warm so `t = 29.97s -> 0.00s` reads like an intentional cinematic match-cut, never a restart glitch.
4. **Final-Beat Motion Baton:** End `S_last` on an active foreground gesture landing right before `29.5s` (never walking off tiny into the distance).

### Pattern L4 — Syntactic Sentence Bridge *(Human Voiceover Only — Careful With TTS!)*
When recording with a **live human voice** (where you control exact upward inflection), bridge one sentence cleanly across the cut:
- **Opening (`0.00s`):** `"...you're losing half your viewers in two seconds."`
- **Closing (`28.5–30.0s`):** `"And if you keep adding dark outro cards..."`
- **Warning:** Only use Pattern L4 when you can verify natural rising prosody on the final word AND zero click/pop at the `30.00 -> 0.00s` splice. For AI TTS pipelines, prefer **L1, L2, or L3**.

### Pattern L5 — Audio / SFX Baton Bridge
Place a crisp diegetic SFX right before the loop boundary (`29.75s`: door knock, gavel tap, coin clink, match strike) that psychologically motivates Character A's immediate reaction on Frame 0 (`0.00–0.10s`).

---

## 3. Pre-Render Loop Verification Checklist

Before exporting the final Short/Reel:
- [ ] **Duration Exact:** `DUR` equals exact story runtime (e.g., `30.00s`, NOT `31.60s` with a `1.6s` end card).
- [ ] **Final Caption Exit:** Last on-screen caption fades cleanly by `DUR - 0.25s` so it never collides visually with Caption 1 (`0.06s`).
- [ ] **Final Word Landing:** Last spoken word finishes at `DUR - 0.80s` to `DUR - 0.18s` (and WAV tail ends `<= DUR`).
- [ ] **Loop Watch Test:** Play `27.0s -> 30.0s -> 0.0s -> 3.0s` back-to-back with sound ON and OFF. Does the transition feel seamless, intentional, and rewarding?
