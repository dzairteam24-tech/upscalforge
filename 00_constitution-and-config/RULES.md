# «شغّل مخك» — Master Channel Constitution (v6.1 — Visual-First Calibrated 2D Worlds & Pure v7 Audio)

Updated: 2026-12-14 (v6.1 Calibration). Every script, Remotion composition, voice synthesis, and packaging tool MUST obey this file.
Automated gate: run `python -I -X utf8 scripts/validate-rules.py`, `npx tsc --noEmit`, and `npm test` from `4-المحرك/` before every render or upload.

---

## 0. Mandatory 5-Stage Production Protocol (EVERY VIDEO — `docs/MASTER-ROADMAP-v6.md`)

NEVER skip a stage on any Short (`9:16`) or Long Episode (`16:9`). **Script-First Gate (v6.1):** Write, lint, and get owner approval on scripts BEFORE spending Fish Audio credits or rendering.
1. **Stage 1 — Brand DNA**: Crisp 2D illustrated physical worlds (`remotion/saudi/v6/`), bright/warm directional light, crisp فصحى, `0:00` hook, zero AI raster scenes, zero 3D bloat, zero dark voids or darkness/dimming puzzles.
2. **Stage 2 — Visual-First & Logic Stress-Test (Gates 0–7)**: Pass **Gate 0** (understood visually in `≤ 3 s` on mute, ZERO school physics/math formulas), verify freshness in `ideas-log.md`, intuitive red herring, airtight proof in `tests/v6-scenes.test.ts` covering **ALL symmetric branches**, zero options on riddles, zero letter-play/wrong-letter-in-word puzzles.
3. **Stage 3 — Visual Art Direction**: Dedicated physical world per puzzle (prefer bright sunlit/realistic worlds), smooth silky backdrops (ZERO noisy tile squares or boxy cabinet grids), objects resting naturally on real surfaces with `ContactShadow` (ZERO floating boxes), Western numerals `0-9` ONLY, borderless `BrandTag` (`16:9` top-right; `9:16` centered top, ZERO bottom Mascot), strict YouTube/TikTok safe zones (`16:9`: captions `bottom ≥ 112px`; `9:16`: header `top ≥ 136px`, captions `bottom ≥ 382px`, right-rail `128px`).
4. **Stage 4 — Tight Retention Script & Pure v7 Broadcast Sound**: Natural `1.0×` Fish `s3-pro` (`1c3294e9c96b47dc8621dc8b2283bc97`) with full tashkeel/shadda & Arabic pause-before-punctuation (`الوقف قبل الترقيم`), **Pre-Timer Cap (`hook + setup ≤ 9.0 s` on Shorts, `≤ 10.0 s` on Long puzzles)**, punchy `8–10 s` opening hook/intro on Long Episodes (explaining the 10-challenge format & rules, zero subscribe begging), **`6–8 s` ring timer on Shorts (`10 s` on Long & Spot-Diff)** with zero mid-timer hints, **ZERO post-timer filler** (deliver the real answer immediately when the timer hits `0`), **Comment-Trigger CTA** on Shorts (`≤ 3.5 s`, never generic subscribe-only begging), beat-synced real CC0 `v7/` Foley (ZERO music, ZERO `amb_*` backgrounds, ZERO whooshes), two-pass linear `-14.0 LUFS` / `48 kHz` + mandatory ear-audit.
5. **Stage 5 — Brutal Frame-by-Frame Visual QA**: Extract stills across Hook, Timer, Mid-Reveal, and Finale; inspect visually and fix ANY void, overlap, orphan line wrap, or Z-order defect BEFORE presenting to the user.

---

## 1. Content & Puzzle Quality Rules (NON-NEGOTIABLE)

### 1.1 The Visual-First & 5-Gate Quality Filter (Every Puzzle Must Pass Before Art/Voice)
0. **Gate 0 — 3-Second Mute & Zero-School-Formula Filter (Locked 2026-12-14 · v6.1):**
   - A casual mobile viewer (ages 12–60, no science background) MUST understand the visual premise and core question in **`≤ 3 seconds` even on MUTE**.
   - **Pre-Timer Cap:** `hook + setup ≤ 9.0 s` on single-puzzle Shorts (target total runtime **`32–46 s`**, hard max `50 s`; multi-phase Shorts `≤ 58 s`); `hook + setup ≤ 10.0 s` per puzzle inside Long Episodes.
   - **Comment-Trigger CTA (Shorts):** End every Short with a punchy `≤ 3.5 s` comment-provoking question inviting a 1-word/1-number answer or trap confession (e.g. *«أيُّ رقمٍ اخترتَ؟»* / *«هل حرّكتَ عود الجمع أولًا؟»*) — NEVER end with a generic subscribe-only line (*«اضغط إعجابًا واشترك…»*).
1. **Observable & genuinely challenging on mobile** — never spot-in-0.5-seconds obvious, yet 100% visible when pausing or on reveal zoom.
2. **Fair red herring / false assumption** — makes smart viewers pause, think, and debate in comments.
3. **100% universal, self-contained single answer** — proven true before writing; zero regional or cultural driving-side assumptions.
4. **Genuine «Of course!» Aha! payoff** — the viewer immediately agrees with the proof on reveal.
5. **100% fresh** — NEVER repeat the exact puzzle, equation, or scenario already logged in `4-المحرك/ideas-log.md`. (Proven viral **categories** like pipes, matchsticks, safe codes, survival doors, and mirror clocks are NEVER retired — only exact repeats are banned.)

### 1.2 Hard Structural Rules
- **Riddles NEVER have answer options (HARD RULE).**
  - Any riddle («لغز»), visual deduction, survival door, focus challenge, or logic puzzle MUST set `riddle: true`, `options: []`, and `answerText` (never display `أ / ب / ج` pills or option-pop SFX on a riddle).
  - Exactly **3 options (`أ / ب / ج`)** are ONLY for knowledge, Islamic, history, geography, science, and Arabic language questions (`BrainBlitzShort` / `QuizShowV2`).
  - Wrong options must be genuinely plausible and tempting; the correct answer index (`0 / 1 / 2`) MUST rotate across questions.
- **ZERO clue-spoiling hints or eye-guidance (2026-12-10).**
  - NEVER tell viewers where to look before the reveal — neither in narration (NO «دقّق في يديه», NO «انظر إلى مكتبه جيدًا», NO pointing out specific props during interrogation) nor via mid-timer hint banners. Present only fair case facts and neutral alibis so viewers discover the clue themselves.
- **ZERO «فخاخ» / «خدع» warning labels (2026-12-09).**
  - Never label quizzes as «أسئلة فخاخ» or «خدع» on screen or in titles — it tips viewers off to pick the counterintuitive answer. Use neutral titles («تحدي العباقرة», «تحدي الـ 3 أسئلة»).
- **ZERO answer spoilers** in titles, thumbnails, covers, tags, or the opening lines of descriptions. No fake percentages («99% يفشلون») without data.
- **ZERO post-timer filler / direct answer immediately (Gate 7 — 2026-12-10).**
  - The instant the countdown hits `0`, jump **STRAIGHT into the real solution & proof**. NEVER add filler lines explaining wrong attempts (*«أغلب الناس يجرّبون كذا لكن لا ينفع»*) after the timer — it kills Shorts retention and frustrates viewers waiting for the payoff.
- **Pause invitation on hard visual puzzles (2026-12-10).**
  - On Spot-the-Difference and dense visual puzzles, invite viewers via a crisp golden pill (`⏸️ أوقف الفيديو إن احتجت وقتًا إضافيًا!`) and give generous thinking time.

### 1.3 Permanent Blacklist (NEVER Reintroduce)
- **NO** letter-play, wrong-letter-in-word, anagram, or letter-deletion riddles («كلمة وفيها حرف خاطئ», «رتّب الحروف», «فاكهة إذا حذفت أولها…», `ManuscriptTiles`).
- **NO** dimming / darkness / flashlight / pitch-black puzzles (every puzzle world must be clearly lit and physically legible).
- **NO** bland, obvious, or dumb trivia («ما لون السماء؟», giant airplane in an antique painting, upside-down X-ray, fresh snow on boots in a train).
- **NO** school/university physics, geometry, or multi-variable textbook math problems in Shorts or Stations 1–9 of Long Episodes (Locked 2026-12-14 · v6.1: NO pulley tension division `W/n`, NO communicating vessels with unequal widths `2×`, NO harmonic average speed, NO compound gear tooth-ratio arithmetic `N1/N3`, NO clock-hand degree calculations `7.5°`, NO train+tunnel speed/distance equations, NO `720°` coin-rotation paradox, NO Archimedes boat-anchor). Use visual tracing, matchsticks, locks/codes, Spot-Diff, and everyday common-sense traps instead!
- **NO** confusing counterintuitive algebra, uneven-rate tricks, or silly lateral-thinking gimmicks («لغز الساعة والقلم بـ 110 ممنوع», «لغز الحبلين غير المنتظمين 45 دقيقة مرفوض», «تقطيع الكعكة أفقياً بالمنتصف مرفوض» — **Gate 6 Common-Sense Reality Filter**: every solution MUST make 100% real-world sense with ZERO cheap "gotcha" loopholes; self-reject before writing a single line of code!).
- **Gate 6B — Explicit Physical Constraint Clarity (2026-12-10)**: Every physical limit that prevents an obvious shortcut (e.g., max 2 people on a bridge + 1 lantern required in pitch darkness, 1 weighing only, 1 question only, 1 room entry only) MUST be stated explicitly in voiceover AND shown visually as a clear rule badge BEFORE the timer starts so viewers NEVER ask *"why didn't they just cross together?"*.
- **NO** assumption-dependent visual riddles (e.g., bus-direction riddles depending on left/right driving side).
- **NO** color-shade tile grids (`colorGrid` PERMANENTLY BANNED 2026-12-10 — too obvious and visually repetitive).
- **NO** repetitive Spot-the-Difference clichés (BANNED 2026-12-10: do NOT keep reusing hidden strawberries, missing shelf cups, or rotated wall-clock hands!). Always use creative perceptual/cognitive differences (shadow/reflection mismatches, flipped numbers/typos like `1984→1894`, Z-index layer-order flips, scale/symmetry breaks, living story details).
- **NO** AI-generated raster scenes with pasted PIL overlays/stickers, **NO** `Three.js` / `3D` bloat, **NO** bright/washed-out white studio backgrounds, **NO** generic "AI dashboard" UI styling, **NO** floating rectangular boxes behind flat-lay matchsticks, and **NO** 20-second intro speeches.
  - **LOCKED FLAGSHIP ENGINE (v6.1 — `remotion/saudi/v6/`)**:
    - 100% crisp layered 2D SVG physical worlds (`worldsA.tsx`, `worldsB.tsx`, `worldsC.tsx` — 12 worlds) driven by `SceneSpec` + `PuzzleScene` — ZERO AI raster images, ZERO 3D bloat, ZERO legacy `world2d/` copy-paste files.
    - **0-Second Hook**: Start straight on the visual challenge at `≤ 0.5 s` (never bore viewers with intro speeches).
    - **Live 2D Virtual Camera**: continuous breathing zoom/pan choreography riding with moving objects (never frozen `> 2.5 s`).
    - **Single Borderless `BrandTag`**: top-right on `16:9` (`top: 38px, right: 56px`), true-centered top on `9:16` (`top: 138px`), ZERO bottom Mascot.
    - **YouTube-Safe Raised Captions & Ring Timers**: keyword-only RTL captions (`16:9` `bottom ≥ 112px`; `9:16` `bottom ≥ 382px`, header `top ≥ 136px`, right-rail `128px`).
- **NO** empty minimalist detective rooms with giant glowing clues; every detective scene MUST have rich plausible red herrings and a realistic subtle clue (`~5–7%` of image width at 1×, undeniable at `2.5–3.0×` reveal zoom).
- **NO** «Who is lying?» repetition in every consecutive Short — always rotate across all 5 Short formats.
- **NO** reuse or re-upload of retired legacy content (`qs02–qs78`, old `lv02–lv15`, old `lm01–lm04` demos, old `Qwen-2512` `scene-test` images).

---

## 2. Language, Voiceover & Broadcast Sound Rules

1. **Modern Standard Arabic (فصحى) ONLY** — warm, lively, clear فصحى for all narration and on-screen text (no dialects; channel name «شغّل مخك» and classic proverbs keep original wording).
2. **TTS Engine — Fish Audio `s3-pro` (`scripts/fish.py` / `scripts/make-voice.py`)**:
   - Model: `s3-pro`, `"language": "ar"`, voice: «صوت رجل عربي فصيح» (`1c3294e9c96b47dc8621dc8b2283bc97`, locked 2026-12-13; replaced «فخم عربي فصحه»).
   - **Natural `1.0×` delivery ONLY (NEVER speed up!).**
   - Precision Arabic **tashkeel & shadda (`التشديد والتشكيل الدقيق`)** on every verb, noun, and geminated consonant (`scripts/voice-lexicon.json`), including interrogative «مَنِ / مَنْ» before `؟`.
   - Audio prep: trim edge silence + normalize to `−16 LUFS` only (no speed-up, no pause cutting, no heavy compression).
   - Never cut off a voice line; durations are locked from measured WAV lengths in `remotion/saudi/voice/<id>.ts`.
3. **ZERO Whoosh SFX Anywhere** (permanent rule 2026-12-02).
4. **Pure v7 Broadcast Sound Architecture (Locked 2026-12-14 — ZERO Music, ZERO Ambient Beds, ZERO Whooshes)**:
   - **BANNED**: ALL background music (even in intro/outro) and ALL continuous ambient background beds (`amb_*`, `breather_bright_bed.wav`, `detective_soft_bed.wav`, `boss_tension_bed.wav`, `brand_intro.wav`, `brand_outro.wav`) and ALL raw `np.sin()` synthetic Foley.
   - **LOCKED STANDARD (`audioProfile: "v7"`)**: Pure crystal-clear `Fish s3-pro` narration + real CC0 acoustic tactile Foley (`public/sfx/v7/`, ducked `0.55×` under speech, `vol 0.22–0.36`) synced to physical motion + warm wooden escapement ticks (`v7/tick_mech.wav`, `v7/tock_mech.wav` at `0.26 / 0.36`) ONLY during countdown timers + velvety VCSL wooden reveal chime (`v7/reveal_warm.wav` at `0.54`). Every new sound and final render MUST pass direct ear-audit.
5. **Final Broadcast Loudness**:
   - Every exported MP4 normalized via FFmpeg `loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k` (target `−14.0 ± 0.5 LUFS`, true peak `≤ −1.0 dBTP`).

---

## 3. Visual Craft & 2D Illustrated-World Rules (YouTube-Safe)

1. **Primary Engine — 100% Vector Physical 2D Worlds (`remotion/saudi/v6/`)**:
   - All new flagship Long Episodes (`16:9`) and Vertical Shorts/TikToks (`9:16`) MUST be built in `remotion/saudi/v6/` using handcrafted 5-layer SVG physical worlds (`worldsA.tsx`, `worldsB.tsx`, `worldsC.tsx`) + precision animated vector props (`matchsticks.tsx`, gears, chains, scales, waterwheels, pulleys, railway switches).
   - **ZERO photorealistic human faces, ZERO AI raster scenes with pasted PIL stickers, ZERO Three.js/3D overhead.**
   - Every flat-lay puzzle sits directly on its physical desk/surface with `ContactShadow` (never inside an awkward floating rectangular box).
2. **Brand Identity & Typography**:
   - Fonts: `Alexandria` (display/captions, weight 800/700) & `IBM Plex Sans Arabic` (brand wordmark 700 / body).
   - Logo: Approved v6 «مصباح الاستفهام والشرارة» (`BrandEmblem` + `BrandWordmark` in `remotion/saudi/v6/BrandMark.tsx`; `public/brand/v6/`). Legacy `v4` logos and `SparkBulbIcon` are retired.
   - **Borderless `BrandTag` Placement (Locked 2026-12-14)**: On `16:9` episodes (`BrandTag` + `ChannelOutro2D`), the free-floating channel logo sits in the **top-right corner** (`top: 38px, right: 56px`, RTL standard); on `9:16` Shorts it sits **true-centered at `top: 138px`** above the headline, with **ZERO bottom Mascot icon** (`reserveLeft = 0`).
   - **Western Numerals ONLY (`0-9`, Locked 2026-12-14)**: ALL on-screen text, badges, captions, counters, equations, and thumbnails MUST use standard Western numerals (`0 1 2 3 4 5 6 7 8 9`) — **NEVER** Eastern Arabic-Indic digits (`٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩`).
   - Bright, realistic illustrated palettes rotating across distinct worlds per puzzle (never flat empty PowerPoint slides, blinding white rooms, or dark/dimming puzzles).

---

## 4. Long-Form Broadcast Architecture (v6.1 — `remotion/saudi/v6/` · 16:9 `1920×1080`, 30 fps)

1. **Weekly Flagship Release** (every Friday at **16:00 Algeria `UTC+1` = 18:00 Saudi `UTC+3`**, named `long_01.mp4`, `long_02.mp4`, ...):
   - **100% Built in `remotion/saudi/v6/`** (ZERO AI raster images, ZERO `colorGrid`, ZERO 3D bloat).
   - **Fast-Paced 10-Challenge Visual-First Format (8:15–9:15 min — Locked 2026-12-14 · v6.1)**:
     - **Short Opening Hook (`8–10 s`):** Crisp visual preview of the 10 stations + rules (`10` challenges, `10 s` timer, track your score out of `10`) — zero subscribe begging.
     - **Difficulty & Portfolio Balance (`40 / 30 / 20 / 10` — Confidence-First Sawtooth Curve):**
       - **`40%` (4 stations) Instant Visual Puzzles:** matchsticks (numeric/geometric), pipes/irrigation/flow mazes, tangled ropes/rails/mirrors, Spot-3-Diff / missing piece. **Stations 1 & 2 MUST be Instant Visual Confidence Builders** (never open with school math/physics!).
       - **`30%` (3 stations) Everyday Gut-Trap Logic:** visual balance comparison (no algebra), doors, pin locks, safe codes, intuitive cuts/chains/doubling.
       - **`20%` (2 stations — #4 and #8) Knowledge Breathers (`أ / ب / ج`):** fast, illustrated cultural/science/Islamic questions.
       - **`10%` (1 station — #10 Finale ONLY) Genius Finale:** one deeper logical challenge at the end to reward 10/10 completion.
     - **Tight Pacing per Challenge (`~42–48 s` total — ZERO scenery narration):**
       - **Pose + Constraints (`≤ 10 s`):** Jump straight into the visual premise & rule badges.
       - **Thinking Timer (`10 s`):** Calm wooden countdown.
       - **Instant Answer + Punchy Proof (`14–16 s`):** Immediate real answer + 1–2 crisp sentences synced to live visual motion + 1-line trap refutation.
       - **Quick Bridge (`2.5–3 s`):** Brisk transition straight into the next world.
     - **Permanent Matchstick Staple:** EVERY Long Episode MUST include **at least 1 fresh Matchstick puzzle** (`v6/matchsticks.tsx` on `WorkshopWorld`), ideally at Station 1 or 3.
     - **World Variety:** Use **≥ 8 different worlds** from our 12 `v6` worlds per 10-challenge episode (majority bright sunlit worlds, max 1 nocturnal world, never the same world twice in a row).
   - **Monthly Classic Quiz Show Episode (1/month — Locked 2026-12-11):** Every month MUST include **1 dedicated Classic Quiz Show Long Episode** (`long_02_v6` in Month 1: `16–18` fresh `أ / ب / ج` general knowledge / Islamic / history / science / geography / Quran questions + `3` instant visual breathers, `~8:30–9:30 min`), **100% built in `remotion/saudi/v6/`**, plus **1 Visual Observation / Eye-Test Long Episode** (`long_03_v6` in Month 1).
2. **Retention & Monetization Standards**:
   - **Runtime**: **8:05–10:30 minutes** (cleanly past YouTube's 8:00 mid-roll threshold with zero boring padding).
   - **Opening Hook & Format Intro (`8–10 s`)**: Open immediately at `:00` with a brisk visual preview of the 10 stations + clear rules (10 challenges, 10 seconds per challenge, live visual proof, track your score out of 10) — zero subscribe begging, zero dead filler.
   - **Sawtooth Pacing**: Alternate instant visual hits, everyday traps, and fast `أ / ب / ج` breathers every 2–3 minutes.
   - **End Bridge**: Clean 10–12s `ChannelOutro2D` (`episodeMode`) with score prompt + YouTube End-Screen safe layout.
   - **Thumbnail**: High-CTR 16:9 `V6LongThumb` cover saved to `2- الصور/الصور المصغرة/long_<NN>_{A,B,C}.jpg` (ZERO spoilers, ZERO «فخاخ» labels).
   - **Chapters**: Exact timestamps computed directly from the episode plan.

---

## 5. Shorts, Covers & 2026 Dual-Platform Packaging Rules

1. **Clean Sequential Naming Convention (Locked 2026-12-10)**:
   - **Shorts (`9:16`)**: `short_01.mp4`, `short_02.mp4`, ... in `1- الفيديوهات النهائية/الشورتات/` with matching covers `short_01.jpg` in `2- الصور/أغلفة تيك توك/` and `2- الصور/الصور المصغرة/`.
   - **Long Episodes (`16:9`)**: `long_01.mp4`, `long_02.mp4`, ... in `1- الفيديوهات النهائية/` with matching thumbnails `long_01.jpg` in `2- الصور/الصور المصغرة/`.
   - **Weekly Shorts Portfolio (`80 / 20` Visual-First Mix — Locked 2026-12-14 · v6.1, `32–46 s` target, `hook + setup ≤ 9.0 s`):**
     - **`70%–80%` Instant Visual Formats (5–6 Shorts/week):**
       1. Matchsticks (`MatchEquationMat` numeric & geometric — `workshop`)
       2. Hydraulic Pipes / Irrigation / Flow Mazes (`lab`, `greenhouse`)
       3. Tangled Ropes, Track Switches & Mirror Beams (`harbor`, `gorge`, `railway_yard`, `observatory`)
       4. Pure Vector Eye-Tests (`Spot 3 Differences`, shadow/seal match, missing gear wedge — ZERO `colorGrid`)
       5. Fast Pin Locks & Visual Doors (`vault`, `courtyard`)
       6. Rapid 3-Level Escalating Challenge (`سهل ← متوسط ← عبقري`, `≤ 58 s`)
     - **`20%–30%` Everyday Logic & Cultural Mix (1–2 Shorts/week):**
       7. Fast 3-Digit Safe Code (`Crack the Code`, 4 visual clues on screen at `0:01` — `vault`)
       8. Visual Balance Scale (zero-number heaviest bag — `market`) & Rapid Illustrated `Brain Blitz` (`3` questions, `≤ 58 s`)
2. **Dedicated Centered TikTok & Shorts Covers (`2- الصور/أغلفة تيك توك/<id>.jpg`) — Authenticity Rule (2026-12-11)**:
   - Every Short cover MUST showcase the **EXACT real illustrated artwork/props rendered inside the video itself** — NEVER substitute simplified icons or unrelated clipart.
   - All critical title, real video hero artwork, and constraint pill MUST be centered cleanly inside TikTok's **`3:4` Profile Grid Safe Zone (`y = 320..1520`)** with ZERO empty bottom void and ZERO spoilers, loaded automatically by Chrome Extension `v4.2.2+`.
3. **Hybrid Movie-Poster Long Thumbnails (`LongThumbPro.tsx` — Locked 2026-12-11)**:
   - Every Long Episode `16:9` thumbnail (`2- الصور/الصور المصغرة/long_<NN>.jpg`) uses the **Hybrid Movie-Poster Standard**:
     - **Background Art (`public/thumbs_pro/<id>_bg.jpg`)**: Chiaroscuro stylized 2D/editorial illustration (NOT flat SVG icons, NOT photorealistic AI clichés), 3-layer Z-axis depth (foreground depth element → lit hero subject → deep atmospheric navy/indigo background), warm amber/gold vs cool sapphire/cyan rim lighting, **ZERO human faces**, **ZERO text** inside generated art.
     - **Typography & Cue Layer (`LongThumbPro.tsx`)**: Crisp code-rendered Arabic display typography (`Cairo 900`, `paintOrder: "stroke fill"` 3D dark extrusion + metallic gold/white gradient, **1–3 words MAX**, NO flat rounded pills) + subtle crimson tension cues (arrow/circle/glowing `؟`) with **ZERO spoilers** and clean bottom-right clearance (`x > 1060, y > 610`) for YouTube's timestamp badge.
     - **A/B Testing (`Test & Compare`)**: Save at least 2 winning variants (e.g., `long_03_pro.jpg` + `long_03_pro_B.jpg` teaser-question variant) for YouTube Studio native A/B testing.
4. **Separate YouTube vs TikTok Packaging (`scripts/build-publish-packs.py`)**:
   - **YouTube Shorts**: Searchable/curiosity Arabic title **≤ 60 chars** (core hook + constraint in first 45 chars for mobile safety) + `#Shorts`, concise 2–3 line description + 3–4 niche hashtags, 6–8 spoiler-free tags.
   - **Long Episode A/B Thumbnails**: Generate **3 distinct `16:9` variants (`<id>_A.jpg`, `<id>_B.jpg`, `<id>_C.jpg`)** for YouTube Studio native **Test & Compare** (0–3 words max, single focal point, 0.3s comprehension).
   - **TikTok**: Hook Line 1 (55–70 chars) → CTA Line 2 → **exact 4 targeted Arabic hashtags** (ZERO `#Shorts`, ZERO `#fyp`).

---

## 6. Workspace, Schedule & Safety Rules

1. **Root folders ONLY**: `1- الفيديوهات النهائية`, `2- الصور`, `3- إعدادات القناة`, `4-المحرك`, `5- إضافة تيك توك`, `.claude`. Run engine commands from `4-المحرك/`.
2. **Publishing Cadence (Algeria `UTC+1` primary display; Saudi = `+2h`)**:
   - **YouTube Channel**: «شغّل مخك» (`UCvwDQmwXkIOMuCspxLthF0A`). **ALWAYS get explicit user approval before uploading or deleting.**
   - **Daily Shorts (First 60 Days — `docs/MONTH-1-PLAN.md`)**: **1/day** (`30/month`) at peak evening **`18:30` Algeria** (`17:30Z` = `20:30` Saudi) on BOTH YouTube Shorts and TikTok to avoid impression cannibalization; link weekly Shorts to Friday's Long Episode via **Related Video**. Scale to `2/day` only after 7-day average retention stabilizes `≥ 70%`.
   - **Weekly Long Episode**: **4/month** — every **Friday** at **`16:00` Algeria** (`15:00Z` = `18:00` Saudi) with 3 A/B/C thumbnails for YouTube `Test & Compare` — including **1 Classic Quiz Show Episode per month** upgraded to our new `world2d/` illustrated design (`long_03` in Month 1).
3. **TikTok Extension (`5- إضافة تيك توك/`)**: NEVER alter or remove `manifest.json` `"key"`.
4. **Never delete published videos**; archive retired local source files into `4-المحرك/_trash/<YYYY-MM-DD>/` with a `MANIFEST.md`.
5. **One-Video-First Production Gate (Locked 2026-12-11 — User Directive)**:
   - **NEVER batch-produce multiple videos** when introducing a new format, audio change, thumbnail change, or new week/cycle.
   - Always produce **1 single video first**, verify it cleanly, and let the user watch and approve it. Only proceed to the next video(s) after explicit approval.
6. **Communication**: Speak concisely in Arabic; code/docs in English; clickable `file:///` links for referenced files; API port `4110`.

---

## 7. v6 Engine Quality Standard (Locked 2026-12-13 — `docs/QUALITY-PLAN-v6.md`, `docs/V6-ENGINE.md`)
1. **New videos are built in `remotion/saudi/v6/`** — one `SceneSpec` data file per puzzle (`scenes/`), one player (`PuzzleScene`) for 16:9 and 9:16. No more hand-copied per-Short components.
2. **The puzzle lives inside the world**: a physical object resting on a real surface with a contact shadow and motivated light — never a floating card/box on a flat background.
3. **Hero framing**: hero sits in the content band between headline and caption; the caption strip never repeats the headline; min font 44px (9:16) / 36px (16:9).
4. **Never frozen**: the camera director moves continuously; no still stretch > 2.5 s (`scripts/visual-qa.py`).
5. **The answer happens on screen** (water flows, gear turns, chain welds, door opens), with frame-synced CC0 Foley from `public/sfx/v7/` (`audioProfile: "v7"`, `scripts/make-sfx-v7.py`) — ZERO whooshes, ZERO music, ZERO `amb_*` backgrounds.
6. **Single Borderless `BrandTag` (no bottom `Mascot` — Locked 2026-12-14)**: `Mascot` is removed from `PuzzleScene.tsx` so the brand appears cleanly once at top (`9:16` centered `top: 138px`; `16:9` top-right `top: 38px, right: 56px`) with a warm golden pulse at `revealAt`.
7. **Gates before showing the owner**: `npm test` (`tests/v6-scenes.test.ts`) + `visual-qa.py` PASS + own inspection of the `.qa.jpg` sheet.
8. **Variety**: `10` challenges across `≥ 8` different worlds per long episode (`40%` instant visual, `30%` gut-trap, `20%` knowledge breathers, `10%` single finale), `≤ 1` grid puzzle, no same world twice in a row, max 1 nocturnal world; visual-first world matrix in `docs/V6-ENGINE.md` §4 (viral categories are NEVER retired — only exact repeats in `ideas-log.md` are banned).
9. **Colour & type direction (`docs/ART-DIRECTION-v6.md`, owner-approved 2026-12-13)**:
   - Each world uses one muted neutral ramp, ONE hero accent that pops, and a soft warm key light.
   - Background props stay neutral.
   - One colour = one meaning across scene and text: danger red `#E5484D`, success green `#46C48A`.
   - The hero hue must never share a family with the background.
   - Headline weight 800 with a soft shadow. No gold borders.
10. **Minimal on-screen text (owner 2026-12-13)**:
   - No kicker pill.
   - Short rule badges (2–3 words, with a meaning-coloured dot).
   - Captions are one keyword line, never full narration sentences; the voice carries the explanation.
   - No caption during the hook/setup when the headline already says it.
11. **Matchsticks**: use `v6/matchsticks.tsx` (`MatchEquationMat`, real proportions, joint gaps, dark felt mat). Never squash sticks for perspective.
12. **Every video beats the last (owner method 2026-12-13, `docs/LESSONS-FROM-METHODE-SHORTS.md`)**: name 2–3 upgrades in `docs/V6-UPGRADES.md` before building; every visible prop gets a soft sound; the camera rides with moving objects; an upgrade that degrades any part is dropped; QA also covers a 4 fps full preview and the last 3 s on their own.
