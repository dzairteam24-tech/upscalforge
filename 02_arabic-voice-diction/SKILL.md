---
name: arabic-voice-diction
description: Use when writing, voicing, casting or judging Arabic (فصحى) narration for any video or audio — TTS scripts, voiceover lines, pronunciation fixes, choosing or changing a TTS voice, or when the owner says the voice sounds wrong, robotic, unclear, rushed, "مخارج" are wrong, a letter is swallowed, or a word is misread. Covers makharij and sifat of every letter, tashkeel/shadda/tanween/hamza rules, homographs, number grammar, prosody (pauses, stress, intonation, waqf), Fish Audio TTS settings and markup, voice casting, and three checker scripts (text lint, ASR round-trip, delivery metrics).
---

# Arabic Voice & Diction (فصحى narration)

A narrator wins or loses the viewer in the first two seconds of sound. The goal: **every letter from its right place, every word with its right vowels, every sentence with a breath where a listener needs one.** Three gates, in order: the **text** is right (lint), the **ear** hears what was written (ASR round-trip), the **delivery** is clean and alive (metrics + your own listening).

## 1. Makharij — where each letter is born (17 places, 5 regions)

| Region | Letters | Point | Typical TTS / dialect fault |
|---|---|---|---|
| الجوف (the open mouth/throat space) | مدّ ا و ي | air only, no closure | madd cut short → word sounds clipped; or stretched > 2 beats |
| الحلق — deepest | ء هـ | glottis | hamza dropped (أسئلة→اسيلة); هـ at word end swallowed |
| الحلق — middle | ع ح | pharynx | ع → ء (عود→أود), ح → هـ |
| الحلق — nearest | غ خ | upper pharynx/velum | غ → ق/ج in dialect voices |
| اللسان — back | ق ك | ق deeper (uvula), ك just before it | ق → ء or گ (dialect); ك too fronted |
| اللسان — middle | ج ش ي | middle tongue vs palate | ج → ژ/گ (dialect); ش whistling |
| اللسان — side | ض | side edge vs molars, **emphatic, voiced** | ض → د or ظ |
| اللسان — edge/tip | ل ن ر | tip vs gums | ر over-trilled; ل heavy in non-Allah words |
| اللسان — tip + teeth roots | ط د ت | tip vs upper teeth roots | ط loses emphasis → ت |
| اللسان — tip + teeth (whistle) | ص ز س | tip near lower teeth, air whistles | ص loses emphasis → س; sibilance harsh |
| اللسان — tip + teeth edges | ظ ذ ث | tongue tip between teeth | **ذ → د/ز, ث → ت/س, ظ → ض/ز (the commonest dialect leak)** |
| الشفتان | ف (lip + teeth) · ب م و (both lips) | lips | ب/م swallowed at word end |
| الخيشوم (nasal) | غُنّة of ن م | nose | ghunna missing on نّ/مّ |

**Sifat that carry meaning:** emphatic letters (ص ض ط ظ, plus ق غ خ — حروف الاستعلاء) darken the vowels next to them (الطاولة ≠ التاولة), **without leaking heaviness onto neighbouring thin letters** (عدوى التفخيم: keep أ/ت/س light next to ص/ط/ق). Voiced/voiceless pairs (د/ت, ز/س, ذ/ث, ض/ط) and **qalqala** letters (ق ط ب ج د) bounce crisply on sukoon without adding a trailing vowel (أَحَدْ, not أَحَدَ). Keep **ر** heavy on fatha/damma and light on kasra. A narrator who flattens emphatics sounds foreign; one who drops ذ/ث/ظ sounds dialect. **Reject a voice for a repeated makharij fault, not for timbre.**

## 2. Writing the text the voice will read

1. **Full tashkeel on every word whose reading can change** (verbs, passive forms, nouns with case endings that matter, every geminate). Leave pause-final letters and obvious madd letters bare. Lint target ≥ 85 % of letters that need a mark.
2. **Shadda is not optional.** A missing shadda is the most common swallowed sound: سَبّورة، الشّمس، الثّلاثة، إنّ، ثمّ، كلّ، أوّل. Sun letters after «ال» take shadda (الشَّمس), moon letters take sukoon on ل (القَمَر).
3. **Hamza:** write قطع hamza always (أ إ ؤ ئ ء). Never start a line with a marked hamzat wasl after silence (start with the word that carries the hamza, or write it as قطع).
4. **Homographs** (علم، عود، ذهب، ملك، سنة، قبل، شعر، دين، من، حل، ظل…): vowel the **stem** itself (`عُودًا`, not `عودًا` — case endings/tanween alone do not disambiguate), or rephrase so only one reading is possible. If a test still misreads → rephrase (`scripts/voice-lexicon.json` in the project holds known rewrites).
5. **Numbers in words, with the right gender:** 3–10 take the opposite gender of the singular counted noun (ثلاثةُ مفاتيح · سبعُ ثوانٍ · خمسُ محاولات). 11–99: تمييز singular accusative (أحدَ عشرَ عودًا). Never leave digits or symbols (+ = %) — the normaliser guesses, and sometimes in English.
6. **Manqus with tanween** (ثوانٍ، تحدٍّ، قاضٍ): correct فصحى, but some voices read a final ي or drop it — listen once; rephrase only if it fails (لتحدٍّ جديد → لِتحدٍّ آخر / لِتحدٍّ قادم is fine; لِتحدٍّ at line end is riskier).
7. **Sentence length:** ≤ 16 words between pause marks; one idea per sentence. Commas are breaths: put them where a narrator would breathe, not where English grammar would.
8. **Waqf & Wasl (الوقف قبل الترقيم والوصل):**
   - **Pause before punctuation (الوقف قبل الترقيم):** Any word immediately before a pause mark (`، . ؟ ! : ؛`) is spoken in Arabic pausal form (sukoon; `ة` → soft `ه`; tanween fath `ـًا` → long `ـا`). **Do NOT put a trailing short case vowel (`َ ُ ِ`) on the final consonant directly before punctuation** (write `القُفْل.` not `القُفْلَ.`, `الْأَوَّل،` not `الْأَوَّلِ،`) — stray short vowels before punctuation make Fish `s3-pro` clip or stutter an unnatural final vowel. (Attached pronouns like `حَوْلَهُ` / `نَفْسِه` and tanween fath `مَعًا؟` / `تَمامًا،` are fine.)
   - **Connected speech (إعراب الوصل):** Inside a clause where words flow together without pause, mark exact grammatical case endings (`أَرْبَعَةُ دَبابيسَ`, `خَمْسُ قِطَعٍ`, `سَبْعَةَ كِيلُوغْراماتٍ`, `التُّرْسُ الْعُلْوِيُّ`) so the narrator's إعراب stays crisp and authoritative.
   - **Never break tight wasl pairs** with a comma (preposition + noun `في،`, negation + verb `لا،`, مضاف + مضاف إليه) — a broken wasl drops pitch in the wrong spot and distorts meaning.
9. **Questions** end with ؟ and are short; the voice rises on the question word. **Exclamations** sparingly; one ! per line max.
10. No dialect words, no English, no Latin letters. Brand names (شغّل مخك) keep their spelling.

## 3. Prosody — the music of the sentence

- **Pace:** natural فصحى narration ≈ 1.7–2.3 words/s, 7.5–9.5 letters/s, 4.5–5.8 syllable peaks/s. Faster (> 10 letters/s on dense lines) = rushed (add one breath comma); slower = sleepy. Never speed up in post (owner rule: 1.0× only).
- **Intonation (التنغيم):** rising (`↗`) on questions and unfinished clauses; falling (`↘`) on statements, reveals, and firm rules; level (`⎯`) on neutral setup.
- **Pitch movement:** 2–4 semitones std is a lively narrator; < 1.8 is robotic; > 5 is theatrical. One rising peak per sentence on the key word.
- **Stress:** the word the viewer must remember gets the stress — put it **last** in the sentence (Arabic end-focus) rather than adding an emphasis tag.
- **Pauses & Sakt:** 0.2–0.4 s at commas (or a brief sakt right before the key reveal word), 0.5–0.8 s between sentences, a longer beat right before the answer. Silence inside a take ≥ 28 % sounds gappy.
- **Line edges:** trim to ~0.05 s lead / **0.08–0.5 s tail**; tails < 0.08 s risk clipping final consonants (the ASR tail figure shows it).

## 4. Fish Audio (project TTS) — what actually controls the sound

Docs read 2026-12-13 (docs.fish.audio: /v1/tts reference, S3 Pro card, emotions, fine-grained control):
- Model `s3-pro` (default, Arabic = Tier 1 native). `language: "ar"` affects only text normalisation, not the voice.
- On s3-pro, `temperature`, `top_p`, `repetition_penalty` are accepted but **do not change the audio**. The real levers are: **the voice (reference_id)**, **the text**, `prosody.speed` (keep 1.0), `normalize`.
- Delivery cues on s3-pro: `[bracket]` natural-language directions at sentence start (e.g. `[calm, warm]`), scoped tags `<emphasis>…</emphasis>`, `<slow>`, `<soft>`, `<stress>`. Max 2 per line; Arabic behaviour is undocumented — test with asr_check before using in production. Parenthesis tags `(happy)` are S1-only and are read aloud on s3-pro.
- `pronunciation_dictionary` (alias type) works for whole-word swaps; phoneme type is documented only for EN/ZH/JA.
- `latency: "normal"` = best quality. Output: request mp3 192 or wav; final mix −14 LUFS / ≤ −1 dBTP / 48 kHz.
- Voice search: `GET https://api.fish.audio/model?language=ar&sort_by=task_count&title=<word>` (`fish.call('/model?…')` in the project). Most popular Arabic voices are celebrity/dialect clones — search with «فصيح», «راوي», «وثائقي», «قارئ».

## 5. Casting a voice (do this before any voice change)

1. Write 3 test lines that stress the weak spots: ذ ث ظ ض ص ط ق ع ح غ, sun-letter shaddas, a number+noun, a manqus, a question. (Project file: `videos/voice-casting/test-lines.json`.)
2. Generate every candidate with identical settings, loudnorm to −16 LUFS.
3. `asr_check.py` — any substituted word on a clean line = makharij or reading fault (e.g. يحذف heard يحدف = ذ→د). One fault on the test set disqualifies.
4. `voice_metrics.py` — reject `noisy-floor` (clone hiss, > −55 dBFS in pauses), `muffled` (sib < −30 dB: S/ش/ص lose clarity on phones), `monotone`, `rushed`.
5. Build an A/B page; the owner listens to the finalists on the real lines of the next video. One-Video-First: the new voice goes on one video, owner approves, then it becomes the default.

## 6. Gates for every voiced video (Mandatory 4-Step Pipeline)

```bash
python -I <skill>/scripts/diction_lint.py scripts/voice-lines/<id>.json          # 1. text: 0 ERR, check WRN (waqf/homographs/tashkeel)
python -I -X utf8 scripts/make-voice.py <id>                                     # 2. voice: Fish s3-pro 1.0x (1c3294e9c96b47dc8621dc8b2283bc97)
tools-asr/Scripts/python -I <skill>/scripts/asr_check.py scripts/voice-lines/<id>.json public/voice/<id>   # 3. ASR: every line OK (≥ 92 %)
tools-asr/Scripts/python -I <skill>/scripts/voice_metrics.py public/voice/<id>   # 3b. metrics: no unexplained flags
```
**4. Mandatory Ear-Audit Gate:** Listen directly to every single generated `.wav` line (and to the final mastered video mix) before shipping. Whisper does not catch wrong short vowels (فَتَحَ vs فُتِحَ) or awkward pausal endings — any word that sounds slightly off → adjust tashkeel/waqf or rephrase, re-voice **that line only**, and re-audition.

## 7. Scripts (in `scripts/`)

| Script | Needs | Checks |
|---|---|---|
| `diction_lint.py` | plain Python | digits/symbols/Latin, end punctuation, number–noun gender (3–10), tashkeel coverage, missing shadda on known geminates, unvowelled homographs, manqus tanween, long clauses, cue-tag count, length estimate |
| `asr_check.py` | `faster-whisper` (project venv `tools-asr`, GPU) | Whisper large-v3 hears each take like an untrained listener: word accuracy, every misheard word, words/s, letters/s, long pauses, edge silence. Normalises spelling variants and case-ending spellings so only real misreadings count |
| `voice_metrics.py` | numpy + ffmpeg | pitch median and movement (semitones), syllable rate, pause %, sibilance balance, noise floor, clipping, with flags |

Known limits: Whisper outputs undiacritised text, so a wrong **vowel** (فَتَح vs فُتِح) is invisible to asr_check — that is what the lint (full tashkeel) and your ears are for.

## 8. Common fixes

| Symptom | Fix |
|---|---|
| A word is misread | Vowel it fully; if still wrong, rephrase (homograph list). |
| A letter is swallowed | Add the missing shadda/sukoon; split a cluster with a comma. |
| ذ/ث/ظ sound like د/ت/ز | Voice fault — change voice (casting §5); text cannot fix it. |
| Sounds rushed | Shorter sentences, more commas; never slow the audio in post. |
| Robotic / flat | Put the key word last; add a question; try `[warm, curious]` cue and test. |
| Hiss between words | Clone noise floor — choose a cleaner voice (metrics `floor`). |
| Dull on phones | Voice is muffled (`sib` < −30) — choose a brighter voice; EQ cannot add lost consonants. |
| Number read in English / wrong gender | Write it in words with the gender rule (§2.5). |
