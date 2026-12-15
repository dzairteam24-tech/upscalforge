# شغل مخك سكيلز — جميع السكيلز والقواعد والوثائق المستعملة في مشروع «شغّل مخك»

تمّ تجميع نسخة كاملة غير معدّلة من كل السكيلز والوثائق والسكربتات المستعملة في مشروع **«شغّل مخك»** (`4-المحرك` و`.claude` و`.agents`) بغرض المراجعة والتدقيق قبل أي تعديل.

- **تقرير المراجعة الكامل والتعارضات:** [`AUDIT-REPORT.md`](./AUDIT-REPORT.md)
- **ملاحظات المراجعة ورسالة المراجعة الذاتية للمستلم:** [`REVIEW-NOTES.md`](./REVIEW-NOTES.md)

| # | المجلد | المصدر الأصلي | المحتوى |
|---|---|---|---|
| 0 | `00_constitution-and-config/` | `شغّل مخك/.claude/` + `4-المحرك/*.md` + `5- إضافة تيك توك/manifest.json` | الدستور (`RULES.md`، `CLAUDE.md`)، `NEXT-STEPS.md`، `project.md`، والملفات القديمة (`bible.md`، `profile.md`، `assets.md`، `changelog.md`) |
| 1 | `01_v6-project-skills/` | `شغّل مخك/.claude/skills/` | المهارات الأربع الأساسية لـ v6/v7: `v6-puzzle-world-architect`، `v6-visual-brand-director`، `v6-youtube-packaging`، `v7-sound-engineer` |
| 2 | `02_arabic-voice-diction/` | `C:\Users\bensa\.claude\skills\arabic-voice-diction\` + `4-المحرك/scripts/{fish,make-voice}.py` | مهارة النطق والتشكيل الفصيح وسكربتات الفحص (`diction_lint.py`، `asr_check.py`، `voice_metrics.py`) وسكربتات التوليد |
| 3 | `03_visual-hierarchy-and-color/` | `C:\Users\bensa\.claude\skills\{scene-color-harmony,scene-visual-hierarchy}` | مهارة تناسق الألوان (`palette_check.py`) ومهارة التسلسل البصري (`squint.py`) |
| 4 | `04_design-skills/` | `C:\Users\bensa\.agents\skills\` | المهارات التصميمية المرجعية المذكورة في `ART-DIRECTION-v6.md` و`HISTORY.md` (`illustration-style`، `motion-art-direction`، `better-colors`، `better-typography`، `kinetic-typography`) |
| 5 | `05_graphify/` | `شغّل مخك/.claude/skills/graphify` + `.agents/skills/graphify` | نسختا مهارة خريطة المشروع المعرفية (`graphify`) |
| 6 | `06_channel-docs-and-learning/` | `شغّل مخك/4-المحرك/docs/` | كل الأدلة والخطط وسجل التعلّم (`.md` و`.html` دون الصور الكبيرة) |
| 7 | `07_gates-and-qa-scripts/` | `شغّل مخك/4-المحرك/scripts/` + `tests/` | البوابات الآلية: `validate-rules.py`، `visual-qa.py`، `v6-scenes.test.ts`، `build-publish-packs.py`، `render-v6.sh`، `make-sfx-v7.py` |
