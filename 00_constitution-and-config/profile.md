# Profile (read by every Skill)

> Full operational rules live in `RULES.md`. Keep this file aligned with `RULES.md`.

## User
- Works alone, writes Arabic, not a programmer; reviews by watching the rendered video.
- Prefers targeted improvements on what works over full redesigns.
- Wants smart, real puzzles and tempting knowledge traps — never dumb/obvious questions, never letter-deletion riddles.
- Record source and licence for anything imported (`public/photos/CREDITS.json`). No scraping of copyrighted sites.

## Approved format (2026-12-02 / 2026-12-03)
1. **Riddles NEVER have options** (`riddle: true`, `options: []`): question → pulsing `؟` + timer → revealed answer card.
2. **Knowledge questions** get 3 tempting options (`أ / ب / ج`); wrong options shrink+grey, right option zooms green + confetti.
3. **Long episodes (`QuizShow`)**: 30 questions across 3 themed segments (10 each, 7 s timer) + gift-box mini-games between segments + open bonus question (10 s) + score tiers + `ChannelOutro` (20 s).
4. **Shorts (`ShortShow`)**: 3 questions (Q1 & Q2 revealed, Q3 open for comments). Fast start: NO spoken hook, Q1 voice at 0.1 s, timer runs while reading.
5. **Visual variety**: different background colour + pattern for every question; rotating layouts never repeated twice in a row; diagonal stripe + logo v4 wipe between questions; real free-licence photos where available.
6. **Calm sound mix**: Fish Audio `s3-pro` (`language: "ar"`), **NO whooshes, NO background music bed**, soft clock ticks (0.16 / 0.42 last 3 s), ~−14 LUFS final loudness.

## Never
- Answer options on riddles or «سؤال انتباه».
- Letter-deletion riddles or obvious questions without a trap.
- Repeating the same static template/layout for every question (reason `QuizBoard`/`ShortBoard` were rejected).
- Whoosh SFX or background music bed in episodes/Shorts.
- Neon, glow, 3D chrome text, robot/AI imagery.
- Copying reference channels' mascots, logos, songs, or commenters' names.
- Revealing answers in titles, thumbnails, or first description lines.
- Image credits on screen (credits go in `CREDITS.json` and YouTube description only).
- Exaggerated claims ("99% fail") without data.

## Language (user decision 2026-11-21): Modern Standard Arabic (فصحى) — narration AND on-screen text
Simple, warm, lively فصحى that every Arab viewer understands; short sentences, no dialect, no stiff or bookish words. Add tashkeel only where the narrator could mispronounce a word (`scripts/voice-lexicon.json`).
Phrasebook: أهلًا يا عباقرة · أين أنتم يا عباقرة؟ · ركّز جيدًا · هيا نبدأ! · ما…؟ · من…؟ · لماذا؟ · أسرع! · أحسنت! · للأذكياء فقط · اكتب جوابك في التعليقات · اشترك وفعّل الجرس · كم نتيجتك؟
The channel name «شغّل مخك» stays as it is. Proverbs keep their original wording.
