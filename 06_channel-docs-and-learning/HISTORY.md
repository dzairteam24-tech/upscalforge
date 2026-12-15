# Next steps (updated 2026-12-13)

## 2026-12-13 (late) — SAVE POINT (owner: «احفظ كل شيء» before the usage limit)
- **short_22 = `v6_lock`** — READY TO PUBLISH, NOT uploaded:
  - `../1- الفيديوهات النهائية/الشورتات/short_22.mp4`, covers `../2- الصور/{أغلفة تيك توك,الصور المصغرة}/short_22.jpg`.
  - Queue item in `videos/publish-queue.json`; packaging `videos/v6-lock/05-packaging.md`.
  - Reviewed with the `scene-color-harmony`, `youtube-packaging` and `scene-visual-hierarchy` skills.
  - Proposed slot Fri Jan 1, 18:30 Algeria. ASK the owner before uploading; the owner must also confirm "not made for kids".
- **`v6_match_swap`** (9 + 6 = 3 → 3 + 6 = 9, unique by brute force, trap 9 − 6 = 3 needs a removal): APPROVED by the owner 2026-12-13.
  - Renders: `videos/v6-match-swap/`, QA PASS, 51/51 tests.
  - Packaging as **short_23** was IN PROGRESS. Done so far: `V6Cover` now takes `title` and `titleSize`.
  - Cover props to use: `{"scene":"v6_match_swap","rule":"لا يُحذف أيُّ عود","zoom":1.0,"fy":1225,"title":"حرّك عودًا واحدًا فقط","titleSize":84}`. Check that the frame sits in y 320..1520.
  - Still TODO:
    - copy `v6_match_swap_v.mp4` to `short_23.mp4`;
    - render the cover JPG into both image folders;
    - write `videos/v6-match-swap/05-packaging.md` (youtube-packaging skill, no spoiler: never "3 + 6 = 9");
    - add the `short_23` queue item;
    - run the gates;
    - ask before uploading.
- **Engine changes today:**
  - Mascot smaller and muted while thinking (`engine/Mascot.tsx`).
  - Vault floor bars muted; pin values separated.
  - The nightly session added matchstick fixes and `stickMovePose`/`move` to `v6/matchsticks.tsx`.
- **Skills:**
  - New `~/.claude/skills/scene-visual-hierarchy` (+ `scripts/squint.py`).
  - `scene-color-harmony` and `illustration-style` updated by the nightly session.
- **Nightly study:** scheduled task `nightly-design-study` (01:00, ~3 h). It reads `docs/learning/next-topic.md` first. Reports go to `docs/learning/latest-report.md` — summarise it to the owner on return. The matchstick topic is DONE; the next topic is Arabic display typography.
- **2026-12-13 (night) — DONE:** short_23 packaged (`short_23.mp4`, covers, `videos/v6-match-swap/05-packaging.md`, queue item; NOT uploaded). Voice skill built: `~/.claude/skills/arabic-voice-diction` (SKILL.md + `diction_lint.py`, `asr_check.py` [venv `tools-asr`, faster-whisper large-v3 on GPU], `voice_metrics.py`). Voice casting: 11 Fish voices → `videos/voice-casting/` (`index.html` A/B on short_23 lines, `report.txt`). Recommended new narrator «صوت رجل عربي فصيح» `1c3294e9c96b47dc8621dc8b2283bc97` (clean floor, clear sibilants, 100 % ASR). Current voice has clone hiss −45…−50 dB and is muffled. «راوٍ حكيم» rejected (ذ→د). AWAITING OWNER EAR: if approved → set FISH_VOICE in make-voice.py, re-voice short_23 only (One-Video-First), re-render, gates. Nightly topic set to voice (`docs/learning/next-topic.md`).
- **(was) NEW OWNER REQUEST:**
  - Build a very strong skill for VOICE, like the colour one: pronunciation, makharij (articulation points), letters, tashkeel/shadda, prosody, pauses, emphasis, TTS settings, plus a checker script.
  - The owner allows changing the voice if a better one exists (test Fish voices / settings; keep فصحى, 1.0× natural).
  - Then apply it to the next videos, and consider adding "voice" as a nightly study topic.

## 2026-12-13 — v6 Quality Engine (`remotion/saudi/v6/`, plan `docs/QUALITY-PLAN-v6.md`, guide `docs/V6-ENGINE.md`)
- Built: 8 painted worlds + 8 hero props (style frames `videos/style-frames-v6/index.html`), data-driven `PuzzleScene` player (one `SceneSpec` → 16:9 + 9:16), camera director, «المصباح» mascot, frame-synced Foley (`public/sfx/v6/`), gates `tests/v6-scenes.test.ts` + `scripts/visual-qa.py`, render `scripts/render-v6.sh`.
- Pilot `v6_pipes` (remake of the short_02 pipes concept as an engine demo) → `videos/v6-pilot/` — AWAITING USER VERDICT (One-Video-First). Nothing uploaded.
- Owner feedback applied the same day:
  - Less on-screen text: no kicker, short badges, keyword captions.
  - New colour/type direction `docs/ART-DIRECTION-v6.md`, written with the installed skills `motion-art-direction`, `better-colors`, `better-typography`, `illustration-style` and `kinetic-typography`. Applied to all 8 worlds and their props; files before the pass are in `_trash/2026-12-13/v6-before-palette/`.
  - New matchstick hero `v6/matchsticks.tsx` (approved).
  - The pilot was re-rendered: `videos/v6-pilot/`, QA PASS. Style frames are synced with the real UI.
- Approved by the owner: the v6 look (colours, text amount, matchsticks).
- First NEW v6 puzzle `v6_lock` («أيُّ مفتاحٍ يفتح القفل؟», pin-tumbler cutaway, vault world) → `videos/v6-lock/`, QA PASS, APPROVED by the owner 2026-12-13. Not uploaded yet.
- New reusable skill `~/.claude/skills/scene-color-harmony` (colour harmony + eye-comfort rules + `palette_check.py`), from Pat Kay's colour-theory video.
- NEXT: package `v6_lock` as the next Short (cover + titles; ask before uploading), then more v6 puzzles in other worlds (`palette_check.py` on each world), then a v6 long episode (6 worlds).

## 2026-12-11 — `world2d` Engine v5.3 Retention Upgrade + 8th Format (`HigherOrLower2D`) + Studio Review Dashboard
- **Engine Upgrade (`remotion/saudi/world2d/`, `30/30` Vitest + `tsc` + `validate-rules.py` OK)**:
  - Added `SegmentedProgressTrack` (gamified RTL multi-slot progress bar for Long Episodes & Quizzes), `QuizOptionStrikeCard` (animated coral strikethrough on wrong choices + emerald pop on right answer), `FactRevealStrip` («💡 السرّ» post-reveal insight card), and `PauseInvitePill` in `components.tsx`.
  - Built 8th viral format module `HigherOrLower2D.tsx` («أيهما أكبر / أقدم / أسرع؟» — pure-vector `16:9` & `9:16` comparison duel with live count-up bars, coral strikethrough, and insight strip).
- **Studio Review Dashboard (`videos/studio-review.html` via `scripts/build-studio-dashboard.py`)**:
  - One-page dark-studio review center displaying all **7 pending Week 3 Shorts (`short_15..short_21`, Dec 25–31)** with playable videos, TikTok covers, and captions alongside scheduled `long_01..03` and `short_01..14`.

## 2026-12-11 — Full Project Cleanup (`135.66 MB` freed) + Isolated `rikymodel` Separation + Live Channel Status
- **Clean Separation & Cleanup**:
  - Moved the 3D Story Engine + pilot renders completely out to `../rikymodel/`.
  - Freed `135.66 MB` inside `شغّل مخك`: removed `نماذج التصميم/`, rejected 4K AI intro/outro (`channel_intro_v11_ai_4k.mp4`, `channel_outro_v1_4k.mp4`), 13 duplicate A/B/C/pro thumbnail drafts, `output/launch_raw/`, empty `_trash/`, legacy `m06.uploaded.json`, and `__pycache__`.
  - Kept ONLY active finals (`long_01..03.mp4`, `short_01..21.mp4`, `intro_stinger_2d.mp4`, `outro_endscreen_2d.mp4`), final covers (`long_01..03.jpg`, `old_30q_pro.jpg`, `short_01..21.jpg` + TikTok covers), and clean `world2d` engine (`29/29` Vitest + `validate-rules.py` OK).
- **YouTube Live Status (`UCvwDQmwXkIOMuCspxLthF0A`, `36 videos, 36 OK, 0 issues`)**:
  - **19 Public** (old 30Q cover upgraded live to `old_30q_pro.jpg`).
  - **17 Scheduled**:
    - **3 Friday Long Episodes (`16:00` DZ / `18:00` SA)**: `long_01` (Dec 11 · `E8M5eddG8EU`), `long_02` (Dec 18 · `ObXum8hjE4U`), `long_03` Monthly 18Q Trivia (Dec 25 · `4sNuXzb48BI`) — all with Movie-Poster Pro thumbnails.
    - **14 Daily Shorts (`18:30` DZ / `20:30` SA)**: `short_01` → `short_14` (Dec 11 → Dec 24).
- **Ready Locally (NOT Uploaded Yet — Awaiting User Review / One-Video-First Rule)**:
  - **Week 3 Shorts (`short_15` → `short_21`)**: rendered, covers ready, in `videos/publish-queue.json` (covers Dec 25 → Dec 31).
- **Next Options**: (1) Review & schedule `short_15..short_21` (Dec 25–31), (2) Build **Friday Episode #4 (`long_04`)** for **Fri Jan 1 · `16:00` DZ** (one-video-first with Pro cover), or (3) Sync & schedule on TikTok via `5- إضافة تيك توك/`.

## 2026-12-10 — Clean Slate Reset + Hardened Rules v5.1 (`short_01` / `long_01`)
- **Clean Reset Complete (`502.55 MB` freed)**:
  - Deleted all **14 unpublished scheduled YouTube videos** (13 legacy Shorts + `epv01`); all **19 published/live YouTube videos** untouched (`0` unpublished scheduled).
  - Emptied `1- الفيديوهات النهائية/الشورتات/`, `2- الصور/الصور المصغرة/`, `2- الصور/أغلفة تيك توك/`, removed `epv01.mp4`, and reset `videos/publish-queue.json` (`v5`, `items: []`).
- **Hardened Guardrails (`RULES.md` v5.1, `.claude/CLAUDE.md`, `docs/PRODUCTION-PROMPTS.md`, `scripts/validate-rules.py`)**:
  - Locked clean sequential naming: `short_01.mp4, short_02.mp4, ...` and `long_01.mp4, long_02.mp4, ...` (with matching `.jpg` covers).
  - Locked **Gate 6 (Common-Sense Reality Filter)** + **Gate 6B (Explicit Physical Constraint Clarity before countdown)** + **7 Rotating `world2d` Formats** (removed stale v3.5/colorGrid references from `RULES.md` §4).
  - Upgraded `scripts/validate-rules.py` to automatically block `colorGrid`, whooshes in `world2d/`, «فخاخ/خدع», banned gimmicks, and internal ID leaks or `#Shorts`/`#fyp` in `publish-queue.json`.
  - Upgraded TikTok Chrome Extension (`5- إضافة تيك توك/`) to **`v4.2.0`** (neutral `video.mp4` filename, caption written after upload completes, true Draft.js clear, pre-post validation).
- **Ready to build next**: `short_01..short_06` (6 diverse `world2d` formats) and/or `long_01.mp4` (~8–9 min, 6 diverse `world2d` worlds).

## 2026-12-10 — Official 2D Illustrated-World Engine (`world2d/`) Locked + Complete Project Cleanup (`646 MB` freed)
- **Flagship Engine Locked (`remotion/saudi/world2d/`, `RULES.md` v5.0)**:
  - Promoted approved `demo_2d_world.mp4` identity (Kurzgesagt / TED-Ed illustrated 2D vector worlds, 0-second hook, live 2D virtual camera, `SparkBulbIcon`, raised `bottom: 112px` captions, ZERO AI raster scenes, ZERO 3D bloat, ZERO floating matchstick boxes) into reusable modular engine:
    - `remotion/saudi/world2d/theme.ts` (palette, safe zones, typography, easing)
    - `remotion/saudi/world2d/components.tsx` (`WorldCamera2D`, `SparkBulbIcon`, `StudioRingTimer`, `BroadcastHeader`, `HeroQuestionBanner`, `RaisedCaptionStrip`, `StepTrackerPills`, `VerdictBadge`, `FloatingMotes`, `SubtleGrain`)
    - `remotion/saudi/world2d/worlds.tsx` (`WorkshopDeskWorld2D`, `ScienceLabWorld2D`, `ClockworkAtelierWorld2D`, `ObservatoryHallWorld2D`)
    - `remotion/saudi/world2d/props.tsx` (`Matchstick2D`, `MatchstickDefs`, `buildDigit2D`, `wavePath`)
    - `remotion/saudi/world2d/World2DShowcase.tsx` (registered as `World2DShowcase` in `Root.tsx`; reference video kept at `../1- الفيديوهات النهائية/نماذج التصميم/demo_2d_world.mp4`).
- **Complete Cleanup (`47` obsolete items removed, `646.52 MB` freed)**:
  - Removed all rejected/superseded design demos (`demo_1_editorial.mp4`, `demo_2_neonoir.mp4`, `demo_3_motionlab.mp4`, `demo_3d_gold_scale.mp4`, `preview_A_dark_gallery.mp4`, `preview_B_light_museum.mp4`, `demo_2d_clean.mp4`), superseded 3D episode (`ep3d_01.mp4` + thumbnail + metadata), unpublished old-style episodes (`epv02–epv04.mp4` + thumbnails), `remotion/saudi/studio3d/`, `remotion/saudi/demos/`, `videos/demos/`, unused demo scenes/voiceovers, `__pycache__`, and uninstalled `three` & `@types/three` (8 packages).
  - Kept 100% intact: published/scheduled `epv01.mp4`, all 18 Shorts (`vr01–vr10`, `m02–m09`), TikTok covers (`2- الصور/أغلفة تيك توك/`), `5- إضافة تيك توك/` (v4.1.5), and `demo_2d_world.mp4`.
- **Next**: Build **Long Episode 1 (`ep2d_01.mp4`, ~8–9 min, 6 distinct illustrated 2D puzzle worlds with 0-second hook)** + matching `16:9` thumbnail + vertical `9:16` Shorts/TikToks powered by `world2d/`.

## 2026-12-10 — Week 1 Scheduled on YouTube (15/15 OK + Covers!) & TikTok Extension v4.1.1
- **YouTube (`UCvwDQmwXkIOMuCspxLthF0A`, `check-uploads.py`: 33/33 OK, 0 issues)**:
  - **15 videos uploaded & scheduled with 15/15 custom covers (`thumb=True`)** via `scripts/upload-v2-week.py` (markers saved in `videos/uploaded-v2/`):
    - **Thu Dec 10 · 18:30 DZ (`20:30` SA)**: `m06` (`https://youtu.be/cfnHmzLD3q4`)
    - **Fri Dec 11 · 12:00 DZ (`14:00` SA)**: `vr10` (`https://youtu.be/_snP7mYdiNo`) — *link Related Video → `epv01` in YouTube Studio!*
    - **Fri Dec 11 · 16:00 DZ (`18:00` SA)**: **`epv01` Long Episode** (`https://youtu.be/g0qsBEYhC50`)
    - **Sat Dec 12 → Thu Dec 17 (`12:00` & `18:30` DZ)**: `vr01` (`NvY81yC5hvU`), `m07` (`SM_mErLMfBU`), `vr08` (`8UJvYjVGFvg`), `m09` (`VgSkTS3GoLY`), `vr04` (`N9pB3S__DWg`), `m08` (`xMGP7ttGRo4`), `vr02` (`kPsW40A3XZw`), `m02` (`AxAsLiHAJN0`), `vr05` (`ngKcua2-EtI`), `m03` (`xHGnYF5-h4M`), `vr06` (`PncS5VR7HTM`), `m05` (`CaNZSDOA-dI`).
  - **Remaining 4 ready Shorts on disk** for next week (from Fri Dec 18): `vr09`, `vr03`, `m04`, `vr07` (+ build **`epv02`** «اختبار عمرك البصري» for Fri Dec 18!).
- **TikTok Chrome Extension (`../5- إضافة تيك توك/`, `v4.1.1`)**:
  - Redesigned dark-studio UI (`panel.html`, `panel.js`), Algeria `UTC+1` slots (`12:00 & 18:30` DZ), direct `نشر الآن / جدولة الأسبوع` mode cards, live 7-day preview + cover thumbnail, reads `videos/publish-queue.json`, and fixed `setCover()` in `content.js` (no longer clicks static `"Cover"` heading; targets real `"Edit cover"` button/thumbnail trigger).

## 2026-12-10 — 5 New Diverse Flagship Shorts (`vr10`, `m06`, `m07`, `m08`, `m09`) + Local Long-Demo Cleanup
- **Delivered & Verified (awaiting user approval before any YouTube/TikTok upload!)**:
  - **5 Brand-New Diverse Shorts** in `../1- الفيديوهات النهائية/الشورتات/` + 5 matching vertical covers in `../2- الصور/الصور المصغرة/` (100% zero overlap in `ideas-log.md`, 100% YouTube-safe stylized cartoon/vector art with ZERO realistic faces, local RTX 3090 VRAM freed to `22 GB`, natural Fish `s3-pro` `1.0x` ear-audited, `-14.1` to `-14.5 LUFS`, ZERO «فخاخ» spoilers, ZERO hints, ZERO whooshes):
    1. `vr10.mp4` (`VisualRiddleShort`, **30.3s**, `-14.2 LUFS`) — Library Door Unbroken Spiderweb Detective Riddle (100% local RTX 3090 stylized cartoon door; unbroken spiderweb across door seam & brass handle proves nobody opened it — replaced rejected school-bus riddle!).
    2. `m06.mp4` (`TripleVisualShort`, **64.3s**, `-14.1 LUFS`) — 3 Escalating Levels: `حَدِيقَة/حَقِيقَة` grid → unique 1-move matchsticks `8 - 3 = 9` → `6 + 3 = 9` → upside-down parking lot **`87`** with new live **`rotate180OnReveal`** (`0° → 180°`) engine feature!
    3. `m07.mp4` (`SpotDiffShort`, **46.0s**, `-14.1 LUFS`) — Cozy Cartoon Bakery (100% local RTX 3090 `Qwen-Image-2.1 Turbo --cartoon`) with **3 smart graduated hard differences** (ZERO giant neon color swaps: Medium missing strawberry → Hard missing top-left shelf cup → Genius rotated wall-clock hands) + explicit voice & on-screen **`⏸️ أوقف الفيديو إن احتجت وقتًا إضافيًا!`** pause invitation!
    4. `m08.mp4` (`BrainBlitzShort`, **55.8s**, `-14.1 LUFS`) — 3 rapid shocking knowledge questions (ZERO «فخاخ»): Hummingbird (`الطَّنّان`) → Silver conductivity (`الفِضَّة`) → longest word in the Quran (`فَأَسْقَيْنَاكُمُوهُ`, 11 letters, Surah Al-Hijr: 22).
    5. `m09.mp4` (`SurvivalDoorShort`, **41.5s**, `-14.5 LUFS`) — Abandoned Power-Out Mansion (100% local RTX 3090 3-arched-doors corridor) with live crimson laser shutdown reveal on Door #2 (`✓ الباب 2 — الليزر مطفأ!`).
  - **Review Showcase**: `videos/short-models/review.html` (highlights all 5 new Shorts at top) & `videos/visual-riddles/review.html`.
  - **Local Long-Demo Cleanup (User 2026-12-10)**: Deleted old local demo MP4s (`lm01–lm04_v3.mp4`) and their test covers (`lm01–lm04.jpg`), leaving ONLY `epv01.mp4` + `epv01.jpg` locally (and leaving published YouTube videos untouched per user instruction).

## 2026-12-10 — Friday Episode #1 (`epv01.mp4`, `DetectiveMarathonV3` v3.5 Broadcast Retention Upgrade — 8:07)
- **Delivered & Verified (awaiting user approval before any YouTube upload!)**:
  - **Final Video**: `../1- الفيديوهات النهائية/epv01.mp4` (1920×1080, 30 fps, **8:07 / 487.5s**, past YouTube's 8:00 mid-roll line, **−14.5 LUFS / −1.5 dBTP**, ZERO whooshes, **ZERO spoiler hints / ZERO eye-guidance**).
  - **v3.5 Broadcast Retention Upgrades (permanent in `DetectiveMarathonV3.tsx`, `plan.ts`, `make-sfx-v3.py`)**:
    1. **Fast 10s Thumbnail-Confirmation Cold Open**: Opens immediately on `epv01_c5_s3_photos.jpg` (exact thumbnail confirmation), cuts directly into Case #1 at `0:10` (down from `0:18`) while holding total runtime at `8:07` with `14.5s` clean YouTube End-Screen room.
    2. **Zero-Touch `(1 · 2 · 3)` Badges**: Repositioned suspect badges onto open background spots in Cases 2, 3, and 5 (never touching top glassmorphic bar or faces), while centering verdict stamps & culprit banner auto-flip on `sp.spotX`.
    3. **Live Karaoke + Animated 4-Bar Equalizer Speech Bubbles**: Word-by-word highlighted Arabic dialogue inside interrogation comic bubbles eliminates static-bubble stillness.
    4. **Loudness-Calibrated 3-Mood Adaptive Musical Soundtrack**: Rendered natively inside `DetectiveMarathonV3.tsx` with smooth voice-aware ducking (`-38.5 LUFS` under voice / `-32 LUFS` during timers & slates) and `0.45s` segment crossfades across `detective_soft_bed.wav` (Cases 1–4), `breather_bright_bed.wav` (all 3 visual breathers), and `boss_tension_bed.wav` (Case 5 Boss Case). Final FFmpeg pass uses `--bed none --ambience none` (loudnorm only).
  - **Permanent Zero-Hint Rule Locked (`RULES.md` §1.4 + `tests/rules.test.ts`)**: Removed mid-timer hint banners from `DetectiveMarathonV3.tsx` & `DetectiveCaseV3.tsx`, cleaned all eye-directing phrases from `lm04` (`s1`/`s2`) and `epv01` (`c3_s1`/`c4_s1`/`c5_s1`), and enforced `hintText === ""` in Vitest.
  - **Deep Project Cleanup Complete (`11.11 GB` freed)**: Permanently deleted old-system `lv01.mp4`, `lv02.mp4`, `qs79–qs101.mp4`, old thumbnails, `4-المحرك/_trash/*` (8.6 GB), `scene-test/`, `cover-study/`, `montage-study/`, `lv01–lv15/`, dead gen-1/2/3 voice takes, `public/covers/`, `flow/`, and old reference MP4s; kept ONLY active v2/v3 finals, covers, brand assets, and test-passing dependencies.
  - **High-CTR Cover**: `../2- الصور/الصور المصغرة/epv01.jpg` (`QuizEpThumbV2`, 3-Polaroid 2:00 cartoon scene, «ملف المحقق · 5 قضايا · مَنِ الكاذب؟ · 🔎 كلها الساعة 2:00… واحدة مزوّرة!» — ZERO «فخاخ» spoilers, ZERO realistic faces).
  - **Ready-to-Paste YouTube Packaging + Exact Chapters**: `videos/long-models/epv01-youtube.md`.
  - **Interactive Review Page**: `videos/long-models/review.html` (HERO `epv01` card at top alongside `lm04_v3` and `lm01–lm04`).
  - **Episode Structure (Monthly Plan Week 1 — `docs/MONTHLY-CONTENT-PLAN.md`)**:
    - Open-Loop Cold Open teasing Case 5 → 5 brand-new cartoon cases (`lm04` Amber Vault + 12 new local RTX 3090 Qwen-Image cartoon panels for Emerald Train, Crimson Art Gallery, Indigo Airport VIP Lounge, Royal Purple Mansion Boss Case) + 3 Sawtooth Visual Breathers (Color-Shade Grid + Mid Checkpoint, 77 Golden Padlocks `vr08` Eagle-Eye Zoom, Side-by-Side Spot 3 Differences) → Interactive Rank Finale.
    - Visual polish applied after frame-by-frame QA: smart left/right «🚨 الجاني» banner flip (never overlaps right-side Suspect #3 clues), dynamic low-clue camera tilt (keeps Case 2 bright red sneakers 100% unobstructed), and zero-overlap label staging across all 5 cases.
    - RTX 3090 VRAM verified clean/free (~22 GB free); all 5 cases logged in `ideas-log.md`; `validate-rules.py` + `tsc --noEmit` + `28/28` Vitest passing.
  - **Next (per `docs/MONTHLY-CONTENT-PLAN.md`)**:
    1. Await user review & approval to upload/schedule `epv01.mp4` + `epv01.jpg` on YouTube (`UCvwDQmwXkIOMuCspxLthF0A`).
    2. Build **Friday Episode #2 (`epv02`)**: «اختبار عمرك البصري (8–9 دقائق)» using `EyeFocusEpisode` upgraded to 7–8 diverse visual rounds!

## 2026-12-09 — v2 Viral Visual Riddle Engine (`VisualRiddleShort` + Pure-Python Viral Radar + Studio Audio)
- **Built 100% locally in code (zero untrusted downloads)**:
  - `remotion/saudi/VisualRiddleShort.tsx` (1080×1920, 30 fps): flagship 22–26 s single visual/detective riddle Short — 2.5D counter-parallax cinema frame, procedural rain/dust, word-synced Arabic karaoke captions (`scripts/word-timings.py`), 5 s SVG ring countdown, velocity motion-blur dolly-zoom onto hidden clue + spotlight mask + animated red SVG circle/arrow + comment/loop ending, 100% inside YouTube/TikTok Safe Zone (`y <= 1465`).
  - `scripts/make-sfx-v2.py` (`tools-venv` + `scipy.signal`) → `public/sfx/v2/` (stereo mechanical ticks, heartbeat, focus-lock click, cinema reveal boom, pro ding, mid-scooped mystery/quiz tension beds, stereo rain ambience — STILL ZERO whooshes).
  - `scripts/mix-viral-audio.py`: FFmpeg `sidechaincompress` auto-ducking + −14 LUFS loudnorm.
  - `scripts/viral-radar.py`: pure-Python stdlib YouTube outlier radar (zero API quota) → `videos/viral-radar/index.html` + `report.json` (42 viral outliers captured).
  - `ShortShow.tsx` Safe Zone upgraded (`TimerBar` raised to `y=1455`); `QuizShow.tsx` + `plan.ts` support `coldOpen: true` (lv03+ starts Q1 at ~0:06); `comfy-image.py` supports `--vertical` (928×1664).
- **First 3 flagship v2 HARD-MODE Visual Riddle Shorts rendered locally with BRAND-NEW photorealistic scenes generated via the latest cloud `image-generator` (old local ComfyUI images archived in `_trash/2026-12-09/old-vr-comfy-scenes/`, rejected easy batch 1 archived in `_trash/2026-12-09/easy-vr-batch1/`, retired Archimedes physics in `vr04-archimedes-physics/`, retired confusing Watch+Pen algebra in `vr09-watch-pen-algebra/`; user rules: NEVER use local ComfyUI images, NEVER make obvious 1-second visual gags, NEVER use obscure physics or confusing algebra tricks; ALWAYS use Fish Audio `s3-pro` at natural speed `1.0` with full Arabic shadda/tashkeel in `setupVoice`/`revealVoice`/`loopVoice` and clean display captions)**:
  - `vr01.mp4` (29.01 s, −14.3 LUFS — «كيف كشف المحقق كذبه؟» — interior brass door hinges → opens inward) · `vr02.mp4` (28.44 s, −14.5 LUFS — «أين الدليلُ أنَّهُ يكذب؟» — tiny unmelted ice glass in mid-ground dining table) · `vr03.mp4` (31.04 s, −14.2 LUFS — «مَن الكاذبُ في الحادث؟» — lit white LED reverse lights on front red sedan).
  - **Diverse Everyday-Logic, Focus & High-IQ Library (`vr04–vr09`, user rule: NO obscure university physics, NO confusing Watch+Pen algebra tricks, rotate across diverse formats — see `docs/VIRAL-FORMATS-PLAYBOOK.md`)**:
    - `vr04.mp4` (29.61 s, −14.3 LUFS — 🔥 Matchstick IQ: «حرّك عودًا واحدًا فقط!» — `5 + 7 = 2` → unique 1-move `9 − 7 = 2`; replaced archived Archimedes boat physics)
    - `vr05.mp4` (32.28 s, −14.2 LUFS — ⚙️ Mechanical Gears: «بأيّ اتجاهٍ يدورُ الترسُ 5؟» — 5 interlocking brass gears in closed odd ring → jammed!)
    - `vr06.mp4` (32.04 s, −14.1 LUFS — 🧪 Hydraulic Pipe Maze: «أيُّ كوبٍ سيمتلئُ أولًا؟» — sealed left tank wall + lower right outlet → Cup 4!)
    - `vr07.mp4` (30.04 s, −14.1 LUFS — 🔐 Secret Vault Code: «ما الرمزُ السريُّ للخزنة؟» — original unique 3-digit code `394` from 4 logic clues)
    - `vr08.mp4` (27.20 s, −14.1 LUFS — 👁️ Eagle-Eye Focus Test: «اعثرْ على القفلِ المفتوح!» — 77 golden padlocks, 1 subtly unlatched at Row 5 Col 4)
    - `vr09.mp4` (31.51 s, −14.1 LUFS — 🗝️ Key Shadow Silhouette Match: «أيُّ ظل يطابق المفتاح؟» — ornate 3D golden key + 4 shadows → Shadow #3 exact pixel match; replaced banned Watch+Pen algebra!)
  - Review page: `videos/visual-riddles/review.html` (all 9 flagship Shorts `vr01–vr09` across 7 distinct genres side-by-side vs old `qs82.mp4`, ALL re-voiced at natural `s3-pro` speed `1.0` with precision shadda/tashkeel and clean display captions).
  - **5 Reusable Viral Short Models (`videos/short-models/review.html`, built 2026-12-09)**:
    1. Model 1 (`VisualRiddleShort`, e.g. `vr09.mp4` / `vr01.mp4`): Single cinematic visual riddle (~29–32 s).
    2. Model 2 (`TripleVisualShort`, `m02.mp4` — 63.0 s, −14.1 LUFS): 3 escalating visual challenges (`سهل` 5×5 Arabic grid `عَبْقَرِي`/`عَقْرَبِي` → `متوسط` 3D matchsticks `6 − 4 = 9` → `عبقري` mirror clock `10:10` live horizontal flip to `1:50`!).
    3. Model 3 (`SpotDiffShort`, `m03.mp4` — 39.7 s, −14.3 LUFS): Split-screen top/bottom photorealistic study desk with 3 pixel-exact differences (red→blue mug, candle flame out, fountain pen removed) + 3 live progress badges & synced dual-image circles.
    4. Model 4 (`BrainBlitzShort`, `m04.mp4` — 53.7 s, −14.0 LUFS): Upgraded v2 3-question rapid quiz (`🧠 تحدي الـ 3 أسئلة` — NEVER says «فخاخ» on screen so viewers aren't tipped off!) with per-question luxury gradients, 3D option cards, and fact cards.
    5. Model 5 (`SurvivalDoorShort`, `m05.mp4` — 40.5 s, −14.2 LUFS): Cinematic 3-door escape riddle (electrified water / sunlit magnifying lenses / toxic gas) with live day-to-moonlit-night transformation reveal onto Door #2!
  - **4 Reusable Viral 16:9 Long-Episode Models + High-CTR Scene-Driven Covers (`videos/long-models/review.html`, built 2026-12-09)**:
    - **New Permanent Art & Local GPU Policy (User 2026-12-09)**: ALL new visual scenes are generated **100% locally on the owner's RTX 3090 via ComfyUI `Qwen-Image-2.1 Turbo`** (`scripts/comfy-image.py` default stylized illustration / `--cartoon` mode, `--reserve-vram 9`) using **stylized 2D cartoon / graphic-novel art with ZERO photorealistic human faces** (YouTube synthetic-realistic-person safe!). Always stop ComfyUI after generation to free VRAM (`22 GB` free verified).
    - **4 Long-Episode Templates (`remotion/saudi/long-models/`, 1920×1080, 30 fps, −14.0 LUFS clean mix, ZERO whooshes, ZERO «فخاخ» spoilers)**:
      1. `lm01.mp4` (`VisualMarathonEpisode`, 1:46, −14.0 LUFS): Cold Open + 3 escalating widescreen visual riddles (`vr09` Key Shadow → `vr01` Door Hinges → `m05` 3 Doors Day→Night) + live scoreboard + 7 s Interactive End Bridge.
      2. `lm02.mp4` (`EyeFocusEpisode`, 1:31, −14.1 LUFS): Giant side-by-side Spot 3 Differences + 24-tile subtle green Color-Shade Grid + 77 Golden Padlocks zoom + «Visual Age» End Bridge.
      3. `lm03.mp4` (`QuizShowV2`, 1:30, −14.1 LUFS): Upgraded luxury dark-studio 3D quiz cards + shocking post-answer facts + live **Mid-Episode Visual Break** (Mirror Clock `10:10 → 1:50`) — ZERO «فخاخ» labels!
      4. `lm04.mp4` (`DetectiveCaseEpisode`, 1:17, −14.1 LUFS): Single continuous detective story («سارق الماسة الأعسر») using 100% local RTX 3090 stylized cartoon graphic-novel scene (`public/scenes/lm04_suspects.jpg`), sequential suspect zooms, and 3-clue reveal circles (gold watch on right wrist, left-hand mouse, left-side mug).
      5. **`lm04_v3.mp4` (`DetectiveCaseV3` — Living Cinema Upgrade v3, 1:17, −14.1 LUFS, built 2026-12-09)**: Full-bleed 16:9 multi-panel cartoon storytelling (3 local RTX 3090 panels: open empty vault `lm04_shot1_vault.jpg` → forensic UV left-hand print `lm04_shot2_clue.jpg` with scanning beam → full-bleed interrogation lineup `lm04_suspects.jpg` with ZERO boxed sidebar!), selective theater spotlight + comic speech bubbles beside each suspect, animated magnifying glass sweep + mid-timer progressive hint, millisecond-synced sequential 3-clue reveal + innocent/culprit rubber stamp slams, tactile micro-Foley (`public/sfx/v3/` via `scripts/make-sfx-v3.py`), and ultra-soft auto-ducked D-minor pizzicato/Rhodes musical pulse (`--bed detective_soft --bed-db -26`, ZERO whooshes). Added one-shot VRAM-safe local generator `scripts/local-art-batch.py` (auto-stops ComfyUI in `finally:`). Featured side-by-side vs v2 at the top of `videos/long-models/review.html`.
    - **4 High-CTR Scene-Driven Covers (`QuizEpThumbV2`)**: `2- الصور/الصور المصغرة/lm01.jpg..lm04.jpg` compared side-by-side against old text-only `lv01.jpg` inside `videos/long-models/review.html`.
    - Command for new long episodes: edit `videos/long-models/lineup.py` → `python -I scripts/build-long-models.py` → `python -I scripts/make-voice.py <id>` → `python -I scripts/render-long-models.py`.
  - Command for new batches: edit `videos/visual-riddles/lineup.py` → `python -I scripts/render-visual-riddle.py vr04 ...` (or `videos/short-models/lineup.py` → `python -I scripts/build-short-models.py`).
  - **Recovery rule**: Do NOT delete/replace already-scheduled `qs89–qs101` or `lv02`; launch v2 cleanly from `vr01+` / `qs102+` / `lv03+`.

## 2026-12-06 — TikTok extension v3.1: cover + caption fix
- Bug (user screenshot qs79): TikTok pre-fills the file name «qs79» and it stayed inside the caption. setCaption now waits for the pre-fill, selects all text with a real Range, pastes, then stripId() deletes any leftover id.
- NEW setCover(): panel sends `../2- الصور/الصور المصغرة/qsNN.jpg` (QuizThumb 1080×1920); content clicks «Edit cover» → «Upload cover» tab → image input → Confirm/Save. Selectors are HEURISTICS; failure does not block posting, saves coverDiag → panel «نسخ تقرير الغلاف». NOT tested yet.

## 2026-12-05 — Short CTA = like + subscribe ONLY (user)
- CTAS_V2 in scripts/quiz-new.py from qs88. qs88–qs101 re-voiced + re-rendered + REPLACED on YouTube, same slots (new ids in videos/quiz-shorts/*.uploaded.json; log videos/rebuild-cta-2026-12-05.log; check-uploads 0 issues). Old finals permanently deleted at the user's request (2026-12-06). lv02 (Dec 11) NOT changed. TikTok caption = like + follow (extension 2.7.1).

## 2026-12-06 — TikTok extension v3.0: settings + full content check
- content.js ensureSettings(): Show more → toggles by exact label (HQ ✓, Comment ✓, Reuse ✓, Disclose ✗, AI-generated ✗, Audience control ✗, Content check lite ✓), warns if privacy ≠ Everyone. waitChecks() now waits up to 12 min for «Content check lite» to finish; verdict with issue/not eligible/restricted → does NOT post (❌, batch stops). Result in storage lastCheck → panel «🔎 آخر فحص». Not yet tested by the user.

## 2026-12-06 — qs79–qs87 local finals = new ending (user)
- quiz-new.py: reveal3 for all, A3 added for qs79–qs85 themes, CTA_V2_FROM = 79. Re-voiced + re-rendered (log videos/rerender-79-87-2026-12-06.log, verified qs80 end frames). YouTube copies (public) NOT replaced. Old finals were permanently deleted at the user's request (2026-12-06).

## 2026-12-06 — TikTok extension v2.9: «🔄 تحديث من تيك توك» dashboard
- Sync opens tiktokstudio/content (cleanup.js sync mode: scrolls, reads rows `[data-tt=components_RowLayout_FlexRow]` with `components_PostInfoCell_a` caption + `components_PublishStageLabel_TUXText` schedule label), closes the tab. Panel matches each post to qsNN by normalized title prefix (24 letters) and REBUILDS chrome.storage `posted` from TikTok (deleted posts drop out). Dashboard: last published, scheduled list, next id + title; start button = «🚀 انشر qsNN الآن». Delete v2.8.2: real markup (ActionCell_Clickable «…» → ActionCell_FlexRow «Delete» → confirm), header row excluded. Both NOT yet confirmed by the user.

## 2026-12-06 — TikTok extension v2.8: delete posts
- User: 0 views on TikTok (account is PUBLIC, user confirmed). Advice: switch to «انشر الآن» 2/day for a week. NEW `cleanup.js` + panel box «🗑️ حذف الفيديوهات»: scope scheduled-only (deleted ones return to the queue: posted entries with future slot removed) or all (posted log cleared). Confirm dialog first. Selectors are HEURISTICS (row = block with thumbnail; direct Delete or «…» menu → Delete → confirm dialog). NOT TESTED: on failure user sends «نسخ تقرير خطأ الحذف» (cleanDiag: row/menu HTML without scripts/images) → fix cleanup.js.

## 2026-12-05 — TIKTOK (new account) via Chrome extension, user-triggered
- Extension lives in ROOT folder `../5- إضافة تيك توك/` (user request; v2.1, manifest `key` pins the ID so moving the folder keeps its storage). Works alone, no server (old server → `_trash/2026-12-05/tiktok-server`). Guide: `../5- إضافة تيك توك/دليل-التثبيت.html`.
- Icon → `panel.html`: pick «شغّل مخك» root once; «ابدأ النشر» reads next approved Short qs79+ (+ caption from `videos/quiz-shorts/qsNN.json`), opens TikTok Studio upload; `content.js` sets file, pastes caption, then posts NOW or SCHEDULES at the next free slot (panel choice: 2/day 11:00Z/18:00Z = 14:00/21:00 Riyadh, or 3/day 10:00Z/15:00Z/19:00Z = 13:00/18:00/22:00 Riyadh; fills ~7 days ahead). Times = general Saudi peaks; re-check with TikTok analytics (follower activity) once the account has followers. Posted log = chrome.storage `posted` (with `slot`).
- «▶️ ابدأ» in schedule mode = BATCH: panel tab loops (20–45 s pause, same TikTok tab) scheduling 2/day until the 10-day window is full or no Shorts left; stops on any ❌. «انشر الآن» = one video only.
- Upload + caption + post: TESTED OK by the user 2026-12-05. Scheduling: NOT tested (date/time picker selectors are heuristics). If it fails it stops, shows the target time, and saves a report → user clicks «نسخ تقرير خطأ الجدولة» and pastes it → fix `pickDate`/`pickTime` in content.js.
- 2026-12-05 first schedule test FAILED (date box shows "Dec 5, 2026", not inputs; caption was pasted twice). Fixed: caption via single insertText + verify; pickers use tiktok-uploader-style selectors (date-picker-input, calendar day.valid, month-title, arrow, time-picker-input, tiktok-timepicker-left/right) + text fallbacks; time box anchored to the date row (phone preview shows "8:00"). diag now also grabs calendar/time popup HTML. Waiting for re-test.
- v2.4: caption = paste only (insertText into empty Draft editor crashed the page). v2.5: real picker markup known: `[role=combobox][aria-label="Select date"|"Select time"]` with `.Picker__value` ("Dec 5, 2026" / "12:45"), radio `input[value=schedule]`, timezone select "(GMT+1) Local Time". Plain .click() did not open the picker → now pointer/mouse sequence + Enter/Space/ArrowDown; popup HTML now KNOWN (v2.6): days = `button.DatePicker__day[aria-label="Sunday, December 6th, 2026"]` (+data-disabled), `button[aria-label="Next month"]`; time = `[role=listbox][aria-label=Hours|Minutes] [role=option][aria-label="Hours 16"|"Minutes 00"]` (minutes in 5-min steps). Pickers open with the pointer/mouse sequence. v2.7 (restored markAfterPost lost in v2.5 + waits for Content check + clicks dialog "Post now"): SCHEDULING TESTED OK by the user 2026-12-05 (qs79 scheduled correctly, batch continues to the next video).
- Moving the folder changed the extension ID once → its posted list was reset: user must set «الفيديو التالي يدويًا» in the panel to skip what was already posted.

## 2026-12-04 — NEXT WEEK BUILD (Dec 6–12) + new Short ending
- New Short ending (approved): Q3 = hardest, answer SHOWN, then rotating CTA (RULES.md §3.3). qs86–qs88 REPLACED on YouTube with it (t05MjY1YYaE, rbsY9W7rtwo, r4Vw-jiBY6E, same slots).
- Built: qs89–qs101 (videos/new-shorts-02/lineup02.py) + lv02 (scripts/episodes_new.py). Render log: videos/render-week-2026-12-06.log; re-run `bash scripts/render-quiz.sh 89 101`, `bash scripts/thumbs-quiz.sh` style covers, `bash scripts/build-episodes.sh lv02` if anything is missing.
- DONE 2026-12-04 19:39Z: ALL uploaded + scheduled + covers set (check-uploads 25/25 OK): qs89 Dec 6 17:00Z … qs101 Dec 12 17:00Z (2/day), lv02 AB84mQri8dM Fri Dec 11 15:00Z.
- NEXT: qs102+ from Dec 13 11:00Z (extend lineup in lineup02.py style; upload-shorts.py ORDER range, slot = number − 88) and lv03 for Fri Dec 18 15:00Z.

## 2026-12-03 — FULL CLEANUP, UNIFIED RULES & DEAD CODE ARCHIVED (complete)
- Single source of truth created: `RULES.md` (referenced by `.claude/CLAUDE.md`, `project.md`, `profile.md`, `bible.md`, and all 5 Skills — logged in `changelog.md`).
- **HARD RULE enforced in data + types + montage + tests**: Riddles (`riddle: true`) MUST have `options: []` and `answerText`. Fixed `scripts/episodes_new.py` (lv01 Q26 & Q29), `videos/new-shorts-01/lineup.py` (qs82 & qs87), `scripts/quiz-episode.py`, and `scripts/quiz-new.py`; regenerated `ep-lv01.ts` and `sets-new.ts`.
- Finished `remotion/saudi/plan.ts` (fixed `OUTRO_SECONDS = 20` matching `ChannelOutro` 600 frames) + created `remotion/saudi/quiz/types.ts` + `remotion/saudi/ui.tsx`.
- Decoupled `QuizShow.tsx`, `ShortShow.tsx`, `QuizEpThumb.tsx`, `QuizThumb.tsx`, `Root.tsx`, `scripts/chapters.ts`, `scripts/build-episodes.sh`, `scripts/render-quiz.sh`, and `scripts/upload-episodes.py` completely from all retired code.
- Archived all retired gen 1–3 code (`QuizBoard`, `ShortBoard`, `QuizEpisode`, `QuizShort`, `SaudiEpisode`, `sets.ts`, `sets-dec.ts`, `ep-lv02..15`, dead voice TS, dead scripts) to `_trash/2026-12-03/` with `MANIFEST.md`.
- Added automated gates: `python -I scripts/validate-rules.py` + `tests/rules.test.ts` (25/25 Vitest tests pass, `tsc --noEmit` 0 errors).
- Re-rendered `../1- الفيديوهات النهائية/lv01.mp4` (`QuizShow`), `qs82.mp4`, and `qs87.mp4` (`ShortShow`) with `-14 LUFS` loudnorm and visually verified riddle frames (zero options).
- **DONE 2026-12-03 01:35Z — ALL 8 VIDEOS UPLOADED, SCHEDULED & THUMBNAILS SET (check-uploads: 11/11 OK, 0 issues)**:
  - Long `lv01` (`CBxwM_FYHkw`): thumb + chapters + playlist set, publishes Fri **2026-12-04 15:00Z** (18:00 Riyadh).
  - Shorts (2/day, 11:00Z = 14:00 Riyadh & 17:00Z = 20:00 Riyadh; all 7 thumbnails set):
    - `qs82` `W_cWn0kxeyo` Dec 3 11:00Z · `qs83` `QBIwMTEBH6g` Dec 3 17:00Z
    - `qs84` `gkwkNmzbeaY` Dec 4 11:00Z · `qs85` `x3UDzH0M6Zw` Dec 4 17:00Z
    - `qs86` `NzouuzV5aFw` Dec 5 11:00Z · `qs87` `VoVYhIiIHR4` Dec 5 17:00Z
    - `qs88` `ABQxCUajqEc` Dec 6 11:00Z
  - Public already: `qs79–qs81`.
- **NEXT**: Write `qs89+` (next slot Dec 6 17:00Z) and `lv02` (next slot Fri Dec 11 15:00Z) following `RULES.md` (riddles with `options: []`, full audio audit before render, `audit-layouts.ts` check).

## 2026-12-02 night — USER REJECTED QuizBoard/ShortBoard montage («نفس القالب لا يتغير أبدًا، سيء») → NEW `QuizShow`
- Reference study: videos/montage-study/index.html (contact sheets of the user's model videos). New composition remotion/saudi/QuizShow.tsx: 6 question layouts rotating, own bg colour/pattern per question, stripe+logo wipes, level cards, ladder, gift-box game, typed question, shrink/zoom reveal. Test (100 s) + fast-start Short: videos/montage-study/test.html — WAITING for verdict. lv01.mp4 + qs82–88 finals in «1-» are the REJECTED QuizBoard/ShortBoard renders: do NOT upload them.
- Shorts: user «9 ثوانٍ حتى تبدأ الأسئلة كثير» → no spoken hook, Q1 voice at 0.1 s, timer runs while reading (shortPlan in ShortBoard.tsx).
- QuizShow APPROVED («رائعة جدًا»). NEW `ShortShow` (remotion/saudi/ShortShow.tsx, vertical QuizShow: per-question bg + layout, fixed logo/banner/pills/timer). qs82–qs88 re-rendered with it → «1-/الشورتات»; clip Short from lv01 (q8,23,24) → videos/montage-study/clip-lv01.mp4. Review page videos/review-shorts-show.html — WAITING for verdict. Full lv01 QuizShow render running → «1-/lv01.mp4». Then ask: upload schedule (nothing on YouTube scheduled now).

## 2026-12-02 late — LOOK + VOICE DECIDED
- Montage look = **studio** (purple/gold, `QuizBoard --props='{"ep":"lvNN","look":"studio"}'`); other looks sticker/glass/paper kept in QuizBoard THEMES (comparison videos/lv01/looks.html).
- Voice = Fish **s3-pro + "language":"ar"** (scripts/fish.py defaults; test page videos/lv01/voice-test/index.html, user «نطق سليم جدًا»). Old drama-3 lv01 takes → _trash/2026-12-02/old-voice-drama3. Fish pronunciation dictionary available: fish.tts(lexicon=[…]).
- USER: «كل المجدولة نحذفها وتعيد تصميمها» → ALL 11 scheduled videos DELETED from YouTube (qs82–qs88, lv01 Ndr-IqsP7H0, 3 old Jan-2027 Shorts; list + local uploaded markers in _trash/2026-12-02/deleted-scheduled). Channel now = qs79–qs81 public only, nothing scheduled.
- lv01 re-voiced (s3-pro) + rendered studio look → ../1- الفيديوهات النهائية/lv01.mp4 (-14.1 LUFS, TP -1.1). Upload fresh with `python -I scripts/upload-episodes.py lv01` (no replace needed now).
- NEW composition `ShortBoard` (remotion/saudi/ShortBoard.tsx, 1080×1920, studio look): `{"set":"qs82"}` or a clip of a long episode `{"ep":"lv01","pick":[8,23,24]}` (reuses episode voice + photos; shared hook/cta voice = scripts/voice-lines/sc.json). User OK to sometimes make Shorts from long-episode recordings.
- qs82–qs88 re-voiced (s3-pro) + rendering with ShortBoard (old finals → _trash/2026-12-02/old-shorts-finals). Review page videos/review-2026-12-02.html. NEXT: show user → upload (ask before uploading; space them, never several public at once).

## 2026-12-02 — USER: delete all videos, will re-link the OLD channel. Channel UCV8FJEKLQNv7vndsZqt7jcw had only qs79 sHypVPp7KUM (public) → DELETED; now 0 videos, nothing scheduled. Daily loop NOT running — keep it stopped. NEXT: user signs in with the old channel (`python -I scripts/youtube-auth.py`, pick it) → `check` → ask before any upload. Finals qs79–qs88 + lv01 still local.
- DONE 2026-12-02: re-linked to OLD channel «شغّل مخك» UCvwDQmwXkIOMuCspxLthF0A (2 subs, 0 videos). Previous token (UCV8…) backed up at %TEMP%\shaghel-youtube-token.UCV8.backup.json. Ask before uploading.
- DONE 2026-12-02 16:00Z (user: 5 now, then 1/day): qs79–qs83 PUBLIC now; qs84–qs88 scheduled Dec 3–7 17:00Z (20:00 Riyadh). All 10 thumbnails + tags set, check-uploads OK. upload-shorts.py has NOW_N=5/FIRST=Dec 3. NEXT: write qs89+ (new strict style) to continue from Dec 8; lv01 not uploaded (ask user).
- DONE 2026-12-02 16:07Z: lv01 zL_TJs1Xe4g uploaded, cover set, scheduled Fri Dec 4 15:00Z, in new playlist PLdQw0eu247Ts. User said «نعم» to writing qs89+ too.
- 2026-12-02 17:30Z: user set qs82/qs83 unlisted (5 at once was too many) → deleted + re-uploaded scheduled Dec 3: qs82 s4vFbJIZoXE 09:00Z, qs83 8noUxOaGh9k 13:00Z, qs84 stays 17:00Z. Public now: qs79–qs81. Lesson: never make several videos public at the same moment — space them out.
- 2026-12-02 evening: lv01 Q5/Q19/Q27 replaced (easy → سعد أول من رمى، البحرين أصغر دولة، مكره أخاك لا بطل); NO whoosh + Gotcha calm mix (changelog). lv01 re-rendered (-14.1 LUFS, TP -1.2) → NEW id Ndr-IqsP7H0, Fri Dec 4 15:00Z (old zL_TJs1Xe4g deleted). qs82–qs88 re-render + replace running (scripts/replace-scheduled-shorts.py); re-run it for any Short still on the old id if the upload limit stopped it.
- 2026-12-02 night: qs82–qs88 REPLACED OK (new ids in videos/quiz-shorts/*.uploaded.json). NEW montage test QuizBoard (Gotcha port, photos) → videos/lv01/board-test.html, WAITING for verdict. If approved: full lv01 render (`npx remotion render remotion/index.ts QuizBoard "../1- الفيديوهات النهائية/lv01.mp4" --props='{"ep":"lv01"}'` + loudnorm) → `python -I scripts/replace-episode.py lv01` BEFORE Fri Dec 4 15:00Z; then port ShortBoard for Shorts. Open question to user: delete 3 old rejected Shorts scheduled Jan 28/29/31 2027 (tG5HECteq3c, TXdraAmGFTg, orLOQBmgu4Y)?

## 2026-11-30 19:00Z — qs79 PUBLISHED BY HAND by the user in Studio (sHypVPp7KUM, public). API upload still uploadLimitExceeded at 18:50Z. Marked uploaded; upload-shorts.py FIRST moved to Nov 30 so qs80 = Dec 1 17:00Z, qs81 Dec 2 … Manual-upload pages: videos/quiz-shorts/qs79-upload-manual.html, videos/lv01/upload-manual.html.

## 2026-11-30 (late) — FRESH START: ALL old content rejected + deleted (YouTube: 6 Shorts + lv01–lv04 + playlist; local finals → _trash/2026-11-30/old-content-finals)
- APPROVED new style («رائعة جدًا»): videos/new-shorts-01/lineup.py → qs79–qs88 (scripts/quiz-new.py, sets-new.ts). Memory feedback_approved_question_style. NO letter riddles, NO fun-fact trivia, NO old ideas-log items.
- New lv01 = scripts/episodes_new.py (30 Qs, all 3 options, cover = riddle «كم مرة ذُكر اسم مكة صريحًا في القرآن؟»). Not shown to the user yet.
- STATUS 2026-11-30 07:50Z (user: «احفظ كل شيء، نكمل غدًا»): NOTHING NEW ON YOUTUBE YET. Manual retry 07:48Z → lv01 + qs79 still uploadLimitExceeded (channel limit = rolling 24h; last uploads were ~23:30Z Nov 29, so expect it to open ~23:30Z Nov 30). Loop retries 08:10Z daily. NEXT SESSION: `python -I scripts/upload-episodes.py lv01` then `python -I scripts/upload-shorts.py` then `python -I scripts/shorts-thumbs.py` then `python -I scripts/check-uploads.py`; if the loop is not running, restart `bash scripts/daily-youtube.sh >> videos/daily-youtube.log 2>&1`. qs79 must be up before Dec 1 17:00Z (if a slot has passed, move FIRST in upload-shorts.py forward).
- Upload plan: Shorts 1/day 17:00Z from Dec 1 (upload-shorts.py ORDER qs79–88), lv01 Fri Dec 4 15:00Z. daily-youtube.sh RUNNING since 00:50Z Nov 30 (hit channel upload limit; next pass 08:10Z). All 10 Shorts + lv01 rendered + thumbs ready.
- Next content: Shorts qs89+ and lv02 in the same style (grep ideas-log first).

## 2026-11-30 — CHANNEL = UCV8FJEKLQNv7vndsZqt7jcw «شغّل مخك» (5,860 subs; user: «هذه قناتنا الصحيحة»). Old-channel state in _trash/2026-11-30/.
- Long: lv01–lv04 ONLY for now, Fridays 15:00Z: lv01 PHVEVs4e464 Dec 4, lv02 RAWtMWuGk-w Dec 11, lv03 JssK4bGEO68 Dec 18, lv04 WHVLYvW9V6U Dec 25 (playlist new). Covers one per day (lv01 set).
- 2026-11-30 later: USER REJECTED ALL 73 OLD SHORTS (easy, no trap) → the 6 uploaded were DELETED, daily loop STOPPED. Write NEW Shorts with the rules (user is confirming the rules list). Do not upload old qs06–qs78 ever.
- (old) Shorts: NEW scripts/upload-shorts.py, 73 Shorts 1/day 17:00Z Dec 1 → Feb 11 (ORDER in script), stops at upload limit.
- Loop: `bash scripts/daily-youtube.sh >> videos/daily-youtube.log` (runs now, then 08:10Z daily). Restart after a PC restart. Ask the user before adding lv05+.

## 2026-11-30 — USER: ALL VIDEOS DELETED from «شغّل مخك» UCvwDQmwXkIOMuCspxLthF0A (85 deleted, 3 already gone; list in scratchpad deleted-videos.json). User will delete this channel and link a NEW one. Daily loop must NOT run against the old channel. NEXT: re-sign-in with the new channel (`python -I scripts/youtube-auth.py`), verify with `check`, then ask whether to re-upload the local finals on the same schedule.

## 2026-11-28 ~10:45Z — ALL 15 long-episode COVERS SET on YouTube (fixed versions, in publish order lv01→lv15). Thumbnail limit lifted.

## 2026-11-28 — NEW SCHEDULE (user, after 0 reach: 75 impressions total)
- Shorts ONE/day 17:00Z (qs.. to qs78 = 2027-02-03, `scripts/reschedule-shorts.py`, plan videos/shorts-schedule.json). Long ONE/week Fridays 15:00Z (lv02 Dec 4 … lv15 2027-03-05, upload-episodes.py days=7). NO more deletes/re-uploads. Re-read Studio reach table ~Dec 5.

## 2026-11-28 10:10Z — manual pass: lv01–lv15 all scheduled, old lv07–lv15 deleted (no duplicates). lv02 cover → 429 again (thumbnail limit still active); daily loop retries lv02 tomorrow 08:10Z, then one per day.

## 2026-11-28 — USER: «0 views, YouTube suggests nothing» → TOMORROW FIRST
- After 08:00Z quota reset: list all PUBLIC videos (privacy, uploadStatus, viewCount, publishedAt) + channel status; ask the user for Studio screens: Settings→Channel→Feature eligibility, Content (any 'Restricted/Locked'), Analytics→Traffic sources, Copyright/Community-guidelines notices. Suspects: brand-new channel (Nov 25) with no seed audience; many deletes/re-uploads in 3 days; possible link to the old restricted channel.

## 2026-11-27 — REBUILD lv02–lv15 (user: NO easy questions without a trap; memory feedback_no_dumb_questions)
- 2026-11-27 evening: lv07–lv15 REWRITTEN (easy items replaced with trap/surprise questions, all grepped vs ideas-log; covers = custom trap questions via PICK "q|opt|opt|opt" + new pictures public/covers/lv08,09,11,12,13,15). Background chain (log videos/rebuild-lv07-15.log): replace lv07, then build + replace lv08…lv15. Check the log; re-run `python -I scripts/replace-episode.py lvNN` for any 'FAILED' (channel daily upload limit) — old video stays until then.
- 2026-11-27 night RESULT: lv07 o1G9XQ04pOs scheduled Dec 15. NEW uploads (private, NOT scheduled yet — API quota 403): lv08 G2M9Wkk9EAw, lv09 eNsVZi09F4o, lv10 kMAdEC177Fg, lv11 fsHPqWt0VAo, lv12 ueMlzLmKpGY, lv13 0gaEeCxghE4, lv14 TpcVoBEi6wI lv15 IFhj05v3JmM. OLD videos still exist (lv07 B6bqcc7QUEE, lv08–lv14 in replaced-*.json). Daily loop (restarted) now: upload-episodes.py lv01…lv15 (schedules them, ONE cover per run) → NEW scripts/finish-replace.py (deletes old only after new has publishAt). Check videos/daily-youtube.log on Nov 28 after 08:10Z: no duplicates must remain.
- 2026-11-28 COVERS FIXED (user: «أغلفة خاطئة»): 15 distinct colour pairs (HB), header/option font auto-size (lv03 header was cut, lv13 option overflowed), lv03 short header, lv10 = Ramadan-count quiz (lantern pic), lv14 = first-mosque quiz (oasis pic). lv02–lv15 re-rendered; old ones in _trash/2026-11-28/old-covers. None set on YouTube yet — daily loop sets ONE per day in order.
- USER CLARIFIED: only EASY questions need a trap (else replace). Medium/hard questions stay as they are — lv07–lv15 audit = replace only the instantly-obvious ones.
- Audit: ~130–150 weak items (famous capitals/flags, obvious riddles, whole «من أنا؟» segments lv11/lv13, riddle segments lv09/lv15, obvious trivia, weak bonuses lv02/08/10/13/14). Full question dump: videos/cover-study/all-questions.tsv.
- Classic trap pool is largely USED by the 73 Shorts (grep ideas-log before every item). Unused trap pool noted 2026-11-27: egg on empty stomach (used lv02), photo/son riddle (lv02 bonus), فبراير ينام الناس أقل، الديك لا يبيض، الحلّاق، أخت أرملته، أصلع تحت المطر، حجر أزرق في البحر الأحمر=مبتل، سائق يمشي على قدميه، الطماطم فاكهة، جلد الدب القطبي أسود، أكبر صحراء=القطبية الجنوبية، المولود عظامه أكثر، البرق يضرب المكان مرتين، الصندوق الأسود برتقالي، أكسجين من المحيطات، أكثر أهرامات=السودان، الكبد ينمو، الموز عشبة، كندا أطول ساحل، أفريقيا أكثر دول، الصقر الجوال أسرع، عين الحبار العملاق، الدلفين ينام بنصف دماغه، زيد بن حارثة في القرآن، موسى أكثر نبي ذُكر، السعودية بلا نهر دائم، السويد أكثر جزر، الشمس بيضاء، ضوء الشمس 8 دقائق؛ look-alike flags td/mc/lu/sk/si/ro.
- USER 2026-11-27: episodes may be uploaded/replaced normally when ready; COVERS one at a time in publish order (daily thumbnail limit hit). lv01 published with the old cover; daily loop sets the bee cover tomorrow.
- Flow per episode: edit scripts/episodes_batchN.py → `python -I scripts/quiz-episode.py lvNN` → `bash scripts/build-episodes.sh lvNN` → `python -I scripts/replace-episode.py lvNN` (same slot, deletes old). Do each BEFORE its publish date (lv02 Nov 30, lv03 Dec 3, lv04 Dec 6, … every 3 days).
- REPLACED on YouTube (same slots): lv02 H4KlvFlt4lY, lv03 zm4cJT_cdMY, lv04 ddvFij4uynw, lv05 G4hfPlAu-N4, lv06 DPZPgFz_Fa0. NEXT: write trap replacements for lv07–lv15 (lv07 publishes Dec 15). Their new covers (pro layout) are set by the daily loop where thumb=false — one per day in publish order is enough (lv01 first).
- Ambiguous look-alike flags (td/ro, mc/id) REJECTED — use distinguishable pairs (qa/bh, lu/nl, sk/si).
- Covers: new `pro` layout (header bar + picture/riddle + 3 options, real pictures from ComfyUI in public/covers/). Cover question must be a TRAP question.

## 2026-11-27 (12:40 local) — COVER/TITLE STUDY → videos/cover-study/index.html (vidIQ research)
- User rejected bonus-question covers. New `pro` layout in QuizEpThumb (header bar + riddle card / flag + 3 options / quiz + 3 options) built by ep-thumb-props.py. Waiting for user OK, then render 15 + thumbnails.set (lv01 before 15:00Z) + new titles (table in the study page).

## 2026-11-27 — (superseded) NEW EPISODE COVERS: bonus question on the cover
- QuizEpThumb `bonus` layout (ep-thumb-props.py passes bonus text + hook line; no options, no answer; «الجواب في آخر الحلقة»; 5 variants mirror/emoji, per-episode colours). Old covers in _trash/2026-11-27/old-episode-thumbs.
- Set on YouTube: lv01, lv02. lv03–lv15 hit thumbnail 429 → thumb=false in uploaded.json, daily loop sets them tomorrow 08:10Z (loop running).

## 2026-11-27 — GOOGLE REPLY: videos.insert now = 1 unit in a separate bucket of 100 uploads/day (NOT 1600). 10,000 units are only for update/thumbnail/list (50 each ≈ 200 calls/day). Our real blocker 'uploadLimitExceeded' = CHANNEL upload limit (new channel / verification), not API quota. Recommended to user: reply «سحب» (withdraw).

## 2026-11-27 — QUOTA FORM SUBMITTED (user, ~11:50 local)
- Sent with Section 6 PDFs (architecture-diagram, user-flow-diagram, supporting-materials-recording-and-source). Wait for Google's email (usually days–weeks); answer any follow-up questions from the HTML guide. Until approved: 10,000 units/day, daily loop handles the rest.

## 2026-11-27 (after 11:00 Riyadh) — QUOTA FORM SCREEN RECORDING
- DONE 10:26Z: quota-docs/screen-recording.mp4 (118 s, real: account chooser → tool console → lv15 uploaded EenYhyuJqsU, publishAt 2027-01-08 15:00Z → Studio → Linked apps). Uploaded Unlisted by me: https://youtu.be/UH6CrA_WQPI (in the HTML guide); user pastes it in Section 6 and submits. PC clock = Romance Standard Time (UTC+1), not Riyadh. daily-youtube.sh restarted with a manual pass first.
- READY: `powershell -ExecutionPolicy Bypass -File scripts/record-quota-demo.ps1` (ffmpeg gdigrab → OAuth `youtube-auth.py signin` on camera → upload lv15 → Studio → myaccount connections → quota-docs/screen-recording.mp4). Token backup %TEMP%\shaghel-youtube-token.backup.json. daily-youtube.sh was NOT running (log empty) → restart it right after the recording.
- User fills the YouTube API quota form with `youtube-quota-request.html` (all answers) + files in `quota-docs/` (privacy-policy.png, channel-homepage.png, terms-of-service.pdf, oauth-upload-tool-screens.png = 4 REAL screen captures via scripts/screen-shot.ps1). Privacy/ToS = public Google Docs (owner dzairteam24); links added to channel description (user approved).
- Missing: Section 6 screen recording. Plan: record the real screen with ffmpeg gdigrab while uploading lv15 in a visible console (lv15 was removed from daily-youtube.sh for this) → open Studio showing lv15 → save mp4 → user uploads it Unlisted and pastes the link. Never fabricate screens.

## 2026-11-26 (afternoon) — schedule 3 days, new covers, Shorts fixed
- USER: long episodes every 3 days, 10/month. lv01 Nov 27 → lv12 Dec 30 rescheduled; lv13 Jan 2, lv14 Jan 5, lv15 Jan 8 (upload pending, daily limit).
- Covers: 5 layouts + per-episode colours (QuizEpThumb v0–4, ep-thumb-props.py). All 15 re-rendered; YouTube thumbnail 429 today → daily loop re-sets lv01–lv12 tomorrow 08:10Z (before lv01 goes live 15:00Z).
- Shorts: 16 replaced ones scheduled + old deleted; all 73 have new description/tags; thumbnails set qs06–qs25, rest pending (shorts-thumbs.py in daily loop).

## 2026-11-26 (13:10 Riyadh) — lv01–lv12 UPLOADED + scheduled (new metadata, playlist PLddyfEgqOUX4); lv13–15 hit uploadLimitExceeded
- Brand-account re-link verified (UCvwDQmwXkIOMuCspxLthF0A). daily-youtube.sh restarted (log videos/daily-youtube.log): uploads lv13–15, re-applies metadata, replaces Shorts, updates Short metas, runs check-uploads.

## 2026-11-26 — CHANNEL MOVING TO A BRAND ACCOUNT (user started it)
- Move DONE; re-signed in 2026-11-26 (new token saved, channel not verified yet: quota). Nov 27 after 11:00 Riyadh: `check` must show «شغّل مخك» UCvwDQmwXkIOMuCspxLthF0A (else re-sign-in and pick the Brand Account), then run check-uploads.py + restart daily-youtube.sh.
- (was) YouTube shows "cannot sign you in while you're moving your channel" = move in progress. When done: `python -I scripts/youtube-auth.py` (re-sign-in, pick the channel) → `check` → restart `bash scripts/daily-youtube.sh`. API quota was also exhausted today.
- NEW metadata (user asked: questions in description, strong tags, all settings): `scripts/seo_meta.py` (theme tags/hashtags, questions without answers). upload-episodes.py re-applies snippet when the hash changes + adds each episode to playlist «تحدي العباقرة» (videos/playlist-episodes.json). `scripts/update-shorts-meta.py` rewrites qsNN.json + updates uploaded Shorts (snippet only, 50 units each, in daily loop). Quota is the bottleneck: uploads 1600 each.
- Fixed QuizEpThumb: emoji in flags slot was loaded as a flag SVG (lv02/04/06 thumbs failed) → now tests ISO code.
- NEW `scripts/check-uploads.py` (added to daily-youtube.sh after finish): checks all uploads (rejected/failed, processing errors, madeForKids, age/region limits, missed publishAt) → videos/upload-check.md. Run it once after re-auth and tell the user the result. Content ID / ad-suitability are not in the API (Studio → Checks only).

## 2026-11-26 (night) — 15 LONG EPISODES (user: one every other day, 15/month, «لا تسألني»)
- Content: scripts/episodes_batch1.py (lv02–04), _batch2.py (lv05–08), _batch3.py (lv09–15); lv01 inside quiz-episode.py. Each = 3 separate segments × 10: no-option segment types ألغاز ذكاء / خمّن الدولة / خمّن العاصمة / أكمل المثل / من أنا؟ + one 3-option trivia segment (دينية، حيوان، علوم، جسم الإنسان، جغرافيا، رياضة واختراعات، تاريخ، هل تعلم؟). Bonus open riddle + score.
- Build: `bash scripts/build-episodes.sh lvNN …` (voice → render → loudnorm → thumbnail via scripts/ep-thumb-props.py). Finals ../1- الفيديوهات النهائية/lvNN.mp4, thumbs ../2- الصور/الصور المصغرة/lvNN.jpg.
- AUTOMATED: `bash scripts/daily-youtube.sh` (background loop, runs daily 08:10Z): `upload-episodes.py lv01…lv15` (upload + thumbnail + title/description/chapters + publishAt every other day 15:00Z from Nov 27), then corrected Shorts replace upload + finish. Restart it if the PC/session restarts.
- Upload plan: lv01 already uploaded private (J5se0rkwCs0). Schedule every other day 18:00 Riyadh (15:00Z): lv01 Nov 27, lv02 Nov 29, lv03 Dec 1 … lv15 Dec 25. Needs upload.json per episode (title from data, chapters) — write with a script like the lv01 one. YouTube project cap ≈ 14–15 uploads/day shared with Shorts.

## 2026-11-25 (23:50 Riyadh) — TOMORROW after 11:00 Riyadh (API quota resets 08:00Z)
0. Upload the remaining 16 corrected Shorts first (daily upload cap hit at qs34): `python -I scripts/replace-shorts.py upload qs34 qs37 qs41 qs42 qs44 qs47 qs51 qs53 qs55 qs61 qs63 qs67 qs70 qs71 qs74 qs78`
1. `python -I scripts/replace-shorts.py finish` → schedules each corrected Short (pronunciation + full-sentence riddles, 30 Shorts) at its ORIGINAL time from upload-pending.sh, sets the thumbnail, deletes the old video. Re-run until no *.replace.json is left.
2. Re-apply original times to all other Shorts (some got shifted by the interrupted run) — compare videos.list publishAt with upload-pending.sh.
3. Find the Short the user published by hand tonight → make a NEW Short for its old slot.
4. `thumbnails.set` for the Shorts still without the varied A thumbnail (qs17–qs78 not in the replaced list).
5. Long episode lv01 (3 segments, riddles + flags without options, trivia with options) uploaded PRIVATE: J5se0rkwCs0 — set thumbnail ../2- الصور/الصور المصغرة/lv01.jpg; ask the user when to publish.

## 2026-11-25 (21:00 Riyadh) — FIRST LONG EPISODE, new format (lv01)
- Composition `QuizEpisode` (1920×1080): hook before intro (title, level ladder, bonus tease) → ChannelIntroV11 → subscribe ask → 4 levels (8/8/7/7 = 30 Qs, 3 options, 7 s timer, ✅/❌ + answer word) → like prompt after level 2 → bonus open question (10 s) → score tiers «اكتب نتيجتك» → ChannelOutro. ~8.3 min.
- Content + voice: `python -I scripts/quiz-episode.py lv01` (edit EPISODES there for lv02…) → `make-voice.py lv01` → render QuizEpisode --props='{"ep":"lv01"}'. Register new eps in QuizEpisode.tsx EPS.
- Thumbnail: `QuizEpThumb` → ../2- الصور/الصور المصغرة/lv01.jpg. Upload meta with chapters: videos/lv01/upload.json.
- Final: ../1- الفيديوهات النهائية/lv01.mp4. NOT uploaded (API quota) — upload tomorrow with `python -I scripts/youtube-upload.py videos/lv01/upload.json` and schedule (user has not given a long-video slot yet; old plan was Sun/Tue/Thu 18:00 Riyadh).

## 2026-11-25 (20:30 Riyadh) — API QUOTA EXHAUSTED (10,000 units/day; resets 08:00Z = 11:00 Riyadh)
- 73 Shorts uploaded to the new channel. Thumbnails (QuizThumb A, varied) SET only for qs06–qs16; JPGs for qs17–qs78 rendered locally.
- User asked to publish 2 today. A reschedule run was interrupted by the quota: some videos may already have the NEW times (qs06 public now, qs07 2026-11-25T19:00Z, qs08… from Nov 26 11:00Z, one slot earlier than before), the rest still the old ones.
- USER DECISION (20:40 Riyadh): user published ONE Short by hand tonight. Do NOT shift the schedule. Tomorrow: keep the ORIGINAL times (qs06 Nov 26 11Z, qs07 Nov 26 17Z, … qs78 Jan 1 11Z = the times in upload-pending.sh before the shift); check which Short(s) are already public (my interrupted run may have made qs06 public too); for every slot freed by a Short published early, CREATE A NEW Short (qs79, qs80…, same style, new puzzles, thumbnail A) and schedule it in that slot.
- (superseded) TOMORROW after 11:00 Riyadh: (1) re-apply the full schedule (qs06 now, qs07 Nov 25 19Z, then qs08→qs78 from Nov 26 11Z, 2/day → qs78 Dec 31 17Z) with videos.update; (2) `thumbnails.set` for qs17–qs78 (50 units each). Budget the quota: update = 50, thumbnail = 50, upload = 1600.

## 2026-11-25 (late) — OLD CHANNEL ABANDONED → new channel
- Old channel UCV8FJEKLQNv7vndsZqt7jcw: all 8 videos deleted, token moved to `_trash/2026-11-25/old-channel/`, upload queue commented out (PAUSED). Reason: advanced features locked (past suspension).
- NEW channel LINKED: «شغّل مخك» UCvwDQmwXkIOMuCspxLthF0A. Queue = qs06→qs78, 2/day from Nov 26 14:00 Riyadh to Jan 1. Run `bash scripts/upload-pending.sh` daily until all are up.
- (was) User is creating a NEW channel with all features enabled. Then: `python -I scripts/youtube-auth.py` (sign in with the new channel) → `check` → re-time queue from the start date and un-comment → `bash scripts/upload-pending.sh`.
- Ready locally: qs06–qs78 rendered (qs06–qs19 Nov batch + 59 December) with covers in `../2- الصور/الصور المصغرة/`.

## 2026-11-25 (night) — December written (qs20–qs78)
- `scripts/quiz-december.py` = all December content (59 Shorts, themes interleaved) → voice-lines, `remotion/saudi/quiz/sets-dec.ts`, metas, ideas-log, schedule (already in upload-pending.sh, 2/day to Dec 31 20:00).
- Flags now = real SVGs from flag-icons 7.6.0 (MIT) in `public/flags/` (any ISO code). Old hand-drawn Syria flag was outdated → qs08 deleted from YouTube, re-rendered, waits for upload.
- Channel: advanced features DISABLED until 2026-12-19 (past suspension, failed appeal) → ~10 uploads/day, no custom thumbnails. Remind user to reapply on Dec 19.
- Render: `bash scripts/render-quiz.sh 20 78` (FORCE=1 to redo). Upload: `bash scripts/upload-pending.sh` daily — stops by itself at the YouTube daily limit. qs08 slot (Nov 26 20:00) may have passed: reschedule it.

## 2026-11-25 (evening) — Shorts publishing, 2 per day
- Themed QuizShorts (one theme per Short, cover = Q1 teaser at frame 0). YouTube refuses custom thumbnails for Shorts via API (403) — frame 0 is the cover.
- Uploaded + scheduled: qs06 VJBLCBSSs8g Nov 25 20:00 · qs07 rGQiVveh0jU Nov 26 14:00 · qs08 6W74y-Wqezk Nov 26 20:00 · qs09 1eTXTKApaZk Nov 27 14:00 · qs10 lhsHN-g8jXM Nov 27 20:00 · qs11 EentMxfl_Uc Nov 28 14:00 (Riyadh).
- Daily API upload limit hit. NEXT SESSION (Nov 26): `bash scripts/upload-pending.sh` → uploads qs12 (Nov 28 20:00) + qs13–qs19 (Nov 29 → Dec 2 14:00), already queued with times.
- Then write qs20+ (14 per week) in the same style.

## 2026-11-25 (later) — new Shorts live
- QuizShort template approved (qs02–qs05 «رائع», qs01 «سيء» → trashed). Old renders, old video folders, old voice lines and the old ideas-log moved to `_trash/2026-11-25/old-ideas/` (MANIFEST). ideas-log.md now only holds new-format items.
- User rule: TWO Shorts per day, 14:00 + 20:00 Riyadh. 2026-11-25: user had the 4 scheduled Shorts (qs02–qs05) DELETED from YouTube and said: create NOTHING until told. Local files kept; queue empty.
- NEXT: Shorts from Nov 27 on (14 per week) (qs06…) in the approved pattern: Q1 letter wordplay, Q2 Arab flag or basic Islamic, Q3 open for comments. Pipeline: add set to quiz/sets.ts + scripts/voice-lines/qsNN.json → make-voice.py qsNN → render QuizShort --props='{"set":"qsNN"}' → meta in videos/quiz-shorts/ → line in upload-pending.sh.

## 2026-11-25 — RESET (user: «احذف كل شيء، نريد تغيير الطريقة»)
- User rejected complex/math puzzles and long explanations (bat & ball, clock angles…). Deleted from YouTube: ep05 + 4 scheduled shorts. Moved ep06–ep20 + shorts 8–28 (renders, puzzles, voice, code) to `_trash/2026-11-25/` (see MANIFEST). upload-pending.sh queue emptied; data.ts ACTIVE = EP05.
- Still public: test03, ep04, shorts 1–3 (clock, bat/ball, boxes) — user has not decided about them.
- NEW FORMAT is being defined from the user's reference videos (memory: reference_long_examples_2026_11_25, reference_short_example_e9w3): hook before intro + levels, many instant questions (riddles with picture options, true/false, «خمّن اسم … بحرف»), flags episodes, 5 s timers, no explanations, comment CTA. Shorts = 3 quick questions with 3 options, last one for comments.
- User will send more long episodes to study FIRST. Do not write new content until the user approves the new format.

## Done 2026-11-18
- YouTube channel linked: «شغّل مخك», id `UCV8FJEKLQNv7vndsZqt7jcw` (5,860 subs, 22 videos). OAuth files are in `../3- إعدادات القناة/ربط YouTube/`. Check with `python -I scripts/youtube-auth.py check`.
- Project reorganised (no hidden files, no shortcuts): `1- الفيديوهات النهائية`, `2- الصور`, `3- إعدادات القناة`, `4-المحرك`. CLAUDE.md now lives in `../.claude/CLAUDE.md`.
- Old intros V1–V10, test-02, old logos v2/v3 and saudi_test_09 moved to `_trash/2026-11-18/`. Later the user had `_trash/`, `data/` (old generic-engine test episodes) and saudi_test_10_voice.mp4 permanently deleted. `_parallel-codex/` and the Premiere template were permanently deleted at the user's request.
- Channel art: `../3- إعدادات القناة/صورة الغلاف.png` (2560×1440) and `صورة البروفايل.png` (800×800). Made with `remotion/saudi/ChannelArt.tsx`. The user has not commented on the design yet.

## Done 2026-11-21
- User rule: every episode = 20 questions (+2 breaks, +comment puzzle). In profile.md / project.md.
- test-03 built: puzzles + script in `videos/test-03/`, code supports several episodes (`remotion/saudi/episodes/`, ACTIVE in data.ts). Episode intro/outro now use logo v4 (LogoWide no longer used in episodes).
- Rendered without narrator: ElevenLabs refused ("failed or incomplete payment").
- User sent a reference video (https://www.youtube.com/watch?v=ZQFZ8JEOZig, puzzles built on pictures) — study it later; user said finish test-03 first.

## Week of 2026-11-22 (uploaded PRIVATE 2026-11-21, user schedules in YouTube Studio)
Long (18:00 Riyadh): Sun 22 test03 oGIlj9BzNC8 · Tue 24 ep04 rLrkAniZJeU · Thu 26 ep05 xcHq0lZDqRo.
Shorts (20:00 Riyadh, Sun→Sat): N_JDJ-jEb_0 (clock) · ZCYiqPTlEHY (bat/ball) · sxBEecn_9Tg (boxes) · aR41xOszMqA (alarm) · _7ENmg_aCwY (switches) · NOvircefXPs (ل) · F0B49XEA7AI (29 Feb).
Scheduled via API 2026-11-21 (token now has the youtube scope; scripts/youtube-schedule.py). Risk: the unaudited Cloud app may keep API uploads locked private — check on Sun 22 Nov after 18:00 that test03 went public.
Pipeline now: puzzles → episodes/<ep>.ts + scripts/voice-lines/<ep>.json → make-voice.py <ep> (Fish drama-3) → ACTIVE in data.ts → render SaudiFull → make-upload-meta.py → youtube-upload.py. Shorts: videos/shorts/list.txt → scripts/render-shorts.sh. Stickers: scripts/comfy-image.py (ComfyUI on the RTX 3090) + rembg.

## STATUS at shutdown (2026-11-21 night)
- Content written to the end of the year: test03 + ep04–ep20 (18 long episodes) and Shorts 1–42. All long episodes rendered except ep18–ep20, which the final chain renders (with Shorts 29–42) before the PC shuts down — check `../1- الفيديوهات النهائية/` for ep18/19/20.mp4 and الشورتات/short29…short42; if any is missing re-run `bash scripts/render-episode.sh ep18 ep19 ep20` and `bash scripts/render-shorts.sh videos/shorts/list-week5.txt` (and week6).
- On YouTube: only week 1 (test03, ep04, ep05, shorts 1–7) is uploaded + scheduled. NEXT SESSION: run `bash scripts/upload-pending.sh` once per day (≤10 uploads/day) until it uploads nothing; it schedules each item itself. Re-sign-in first if the token expired (weekly).
- After that: continue Jan 2027 content (ep21…) to reach 1 Feb.

## Content plan to 1 Feb 2027 (user 2026-11-21) — progress
Schedule pattern: long episodes Sun/Tue/Thu 18:00 Riyadh (15:00Z), one Short every day 20:00 (17:00Z).
- Week 1 (Nov 22–28): test03, ep04, ep05 + shorts 1–7 — uploaded + scheduled; short 1 published.
- Week 2 (Nov 29–Dec 5): ep06–ep08 + shorts 8–14 — rendered, NOT uploaded (YouTube daily upload limit).
- Week 3 (Dec 6–12): ep09–ep11 + shorts 15–21 — rendered (ep11 + shorts 15–21 rendering 2026-11-21 evening).
- Week 4 (Dec 13–19): ep12–ep14 + shorts 22–28 rendered.
- Week 5 (Dec 20–26): ep15, ep16 rendered; ep17 written + voiced, rendering (`bash scripts/render-episode.sh ep17`). Shorts 29–35 to pick (add ep15–17 to Short.tsx EPS).
- Week 6 (Dec 27–Jan 2): ep18 (Sun 27) written + voiced (render next), ep19 (Tue 29), ep20 (Thu 31 = New Year special: birthday riddle «قبل أمس كان عمري 10، وسأصبح 13 السنة القادمة» → born 31 Dec, said on 1 Jan; «كم يومًا في 2027؟» → 365). Shorts 36–42.
- User goal (2026-11-21): write content to the end of the year first; then on to Feb 1.
- Add each new long episode and short to scripts/upload-pending.sh (ship lines need title/hook/thumb text/stickers/bg).
- Then ep15… about 28 episodes total to Feb 1. Never reuse a puzzle in ideas-log.md (grep it first).
Daily: `bash scripts/upload-pending.sh` (≤10 uploads/day; add new weeks to it). Token expires weekly: re-sign-in via `python -I -u scripts/youtube-auth.py` + open the printed link through a local HTML page.
Per episode: write videos/<ep>/01-puzzles.md (proofs) + log in ideas-log.md → videos/<ep>/episode.json → `python -I scripts/build-episode.py videos/<ep>/episode.json` → `python -I scripts/make-voice.py <ep>` → set ACTIVE in remotion/saudi/data.ts → `npx tsx scripts/chapters.ts > videos/<ep>/chapters.txt` → render SaudiFull → `../1- الفيديوهات النهائية/<ep>.mp4`. New stickers: scripts/comfy-image.py (ComfyUI must run on :8188) + `tools-venv/Scripts/python scripts/cut-stickers.py` + register in remotion/saudi/Stickers.tsx PNG set. Shorts: add the episode to EPS in remotion/saudi/Short.tsx, list file in videos/shorts/, `bash scripts/render-shorts.sh <list>`, metas videos/shorts/<name>.json.

## Open — ask the user
0. test-03 rendered in فصحى with Fish drama-3 voice «فخم عربي فصحه» — get the user's review. ElevenLabs still has an unpaid invoice (no Scribe checks until paid). The standalone `channel_intro_v11_ai_4k.mp4` still has the old freeze — re-render if the user wants. Channel outro (ChannelOutro.tsx) still speaks Saudi on screen («عجبك التحدي؟»…) — ask whether to switch to فصحى.

1. Google Cloud app still in **Testing**, so the YouTube token expires every 7 days. The user went to the Branding page; they still need to fill it (app name, support email, developer email; no logo, no domains) and click **Publish app**. Then run `python -I scripts/youtube-auth.py` once to sign in again.
2. The narrated test video was deleted at the user's request ("old episodes were only tests"). To get it back, re-render the `SaudiFull` composition.
3. Done 2026-11-21: episode uses logo v4.
4. Upload script not written yet. The API forces uploads from an unaudited project to Private, so the user makes each video public by hand. Write the packaging with `youtube-packaging` first.
5. Then: next test episode through the five Skills, with narration from the start.
