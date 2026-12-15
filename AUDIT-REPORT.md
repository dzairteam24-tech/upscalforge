# تقرير مراجعة قواعد وسكيلز مشروع «شغّل مخك» (مراجعة بدون تعديل)

تاريخ المراجعة: 2026-12-15  
النطاق: جميع القواعد والسكيلز والوثائق والبوابات المنسوخة في [`شغل مخك سكيلز/`](./README.md).  
**تنبيه:** لم يتم تعديل أو إصلاح أي قاعدة؛ هذا التقرير يعرض كل الملاحظات والتعارضات المكتشفة فقط.  
**للمراجع / النموذج المستلم:** اقرأ [`REVIEW-NOTES.md`](./REVIEW-NOTES.md) وراجع نفسك وافتراضاتك ومطابقة كلامك مع الكود الفعلي قبل اعتماد أو تعديل أي قاعدة.

---

## ملخص تنفيذي
المشروع يمتلك منظومة قواعد ومهارات قوية جداً في النسخة الحديثة **`v6.1` / `v7`**، لكنه يعاني من **تراكم وثائق وسكربتات من 4 مراحل سابقة (`v2/v4` ← `world2d v5` ← `v6` ← `v6.1`)** دون تنظيف كامل، مما أنتج **12 تعارضاً مباشراً** بين القواعد، وبين الوثائق والكود/البوابات الآلية.

---

## أولاً: تعارضات حرجة بين الوثائق القديمة (`v2/v4/v5`) والدستور الحالي (`v6.1`)

### 1. المحرك الفعلي والهوية المعمارية (`QuizShow / world2d` مقابل `remotion/saudi/v6/`)
* [`00_constitution-and-config/bible.md`](./00_constitution-and-config/bible.md) و[`profile.md`](./00_constitution-and-config/profile.md) ما زالا يُعرِّفان القالب النشط بأنه `QuizShow.tsx` و`ShortShow.tsx` (30 سؤالاً للحلقة الطويلة، 3 أسئلة للشورت آخرها مفتوح بلا كشف، انتقالات خطوط مائلة `Wipe` بشعار `v4`).
* بينما [`RULES.md`](./00_constitution-and-config/RULES.md) و[`CLAUDE.md`](./00_constitution-and-config/CLAUDE.md) و[`project.md`](./00_constitution-and-config/project.md) تقفل المحرك على **`remotion/saudi/v6/`** (`PuzzleScene`، 10 محطات للحلقة الطويلة، شورت بلغز واحد أو متعدد المراحل، بدون wipes أو شعار `v4`).
* **تعارض داخل `RULES.md` نفسه:** الفقرة `§6.2` (سطر 169) ما زالت تذكر إنتاج حلقة `Classic Quiz Show` بتصميم **`world2d/` (`long_03` in Month 1)**، بينما الفقرة `§1.3` (سطر 59) تمنع ملفات `world2d/` المنسوخة، والفقرة `§4.1` (سطر 121) تسميها **`long_02_v6` في `remotion/saudi/v6/`**.

### 2. التميمة «المصباح» (`Mascot`) والشعار (`v4` مقابل `v6 BrandTag`)
* `bible.md` و`profile.md` تستعملان شعار `v4` (`logo-transparent-1024.png`).
* [`06_channel-docs-and-learning/QUALITY-PLAN-v6.md`](./06_channel-docs-and-learning/QUALITY-PLAN-v6.md) (المرحلة E) و[`V6-ENGINE.md`](./06_channel-docs-and-learning/V6-ENGINE.md) (سطر 17) يتعاملان مع **`Mascot.tsx`** كشخصية مضيفة حيّة بـ 7 تعابير على الشاشة.
* بينما `RULES.md` (`§0.3`، `§7.6`) و`CLAUDE.md` و[`v6-visual-brand-director/SKILL.md`](./01_v6-project-skills/v6-visual-brand-director/SKILL.md) تؤكد **إزالة الـ Mascot السفلي نهائياً (`ZERO bottom Mascot`)** والاكتفاء بشعار `BrandTag` الحر أعلى الشاشة.
* في الكود الفعلي `PuzzleScene.tsx` لا يرسم `Mascot`، لكن اختبار [`tests/v6-scenes.test.ts`](./07_gates-and-qa-scripts/v6-scenes.test.ts) (سطر 111، 123–132) ما زال يفحص `spec.mascot`!

### 3. بنية الشورت والهوك الافتتاحي
* `profile.md` (سطر 15): الشورت 3 أسئلة، و**ممنوع الهوك الصوتي** (`NO spoken hook, Q1 voice at 0.1 s`).
* `RULES.md` (`§1.1`، `§1.3`) و[`v6-puzzle-world-architect/SKILL.md`](./01_v6-project-skills/v6-puzzle-world-architect/SKILL.md): **إلزامية الهوك الصوتي عند الثانية `0`** (`≤ 0.5 s`، حتى 16 كلمة).

### 4. الأنماط المحظورة مقابل المسموحة (`VIRAL-FORMATS-PLAYBOOK.md` و`QUALITY-PLAN-v6.md` مقابل `RULES.md`)
* [`VIRAL-FORMATS-PLAYBOOK.md`](./06_channel-docs-and-learning/VIRAL-FORMATS-PLAYBOOK.md) ما زال يدرج:
  * مشاهد واقعية مولّدة بالذكاء الاصطناعي (`image-generator` — سطر 12 و20) رغم حظر `RULES.md` (`ZERO AI raster scenes`).
  * نمط `vr12` (سطر 37): **«اختبار تركيز عربي: شبكة 64 بطاقة عَبْقَرِي بينها عَقْرَبِي»** رغم حظر `RULES.md` (`§1.3`) القاطع لألغاز الحروف والكلمات والـ `colorGrid`/الشبكات.
* `QUALITY-PLAN-v6.md` (سطر 79) يقول: **«فكرة ساعة المرآة مغلقة الآن»**، بينما `RULES.md` (`§1.1 #5` و`V6-ENGINE.md §4`) تنص صراحةً على أن **فئة `mirror clocks` لا تتقاعد أبداً**!

---

## ثانياً: تعارضات داخل منظومة `v6 / v6.1` نفسها (وثائق، مهارات، وسكربتات)

### 5. أرقام السقف الزمني (`Pre-Timer` والمدة الكلية)
* `RULES.md` (`§1.1`) و`CLAUDE.md` و`v6-puzzle-world-architect/SKILL.md`:
  * تمهيد الشورت `hook + setup ≤ 9.0 s`، الطويل `≤ 10.0 s`، مدة الشورت `32–46 s` بحد أقصى **`50 s`** (متعدد المراحل `≤ 58 s`).
* [`MASTER-ROADMAP-v6.md`](./06_channel-docs-and-learning/MASTER-ROADMAP-v6.md) (سطر 40–41) و`V6-ENGINE.md` (سطر 35) و`v6-scenes.test.ts` (سطر 140–144):
  * تمهيد الشورت `≤ 9.5 s`، الطويل `≤ 10.5 s`، وحد الشورت الآلي **`52.0 s`** (متعدد المراحل **`60.0 s`**).
* كما أن `v6-scenes.test.ts` و[`validate-rules.py`](./07_gates-and-qa-scripts/validate-rules.py) يستثنيان **24 مشهداً سابقاً (`LEGACY_PRE_V61_SCENES`)** من فحوص `v6.1`.

### 6. عدد عوالم الحلقة الطويلة واسم المكوّن للمصغّرة
* [`v6-youtube-packaging/SKILL.md`](./01_v6-project-skills/v6-youtube-packaging/SKILL.md) (سطر 29): يصف الحلقة الطويلة بأنها **`6 Worlds`**، ويشير في سطر 30 إلى `LongThumbPro.tsx`.
* `RULES.md` (`§4.1`، `§7.8`) و`v6-puzzle-world-architect`: تشترط **`≥ 8` عوالم مختلفة** (من أصل 12)، وتسمي مكوّن الصورة المصغرة في `§4.2` بـ `V6LongThumb` (و`LongThumbPro.tsx` في `§5.3`).

### 7. جدول النشر وقوالب التغليف (`build-publish-packs.py`)
* `RULES.md` (`§6.2`) و`MASTER-ROADMAP-v6.md`: **شورت واحد يومياً** (`18:30` الجزائر)، بترقيم `short_01.mp4...` وغلاف تيك توك منفصل في `2- الصور/أغلفة تيك توك/short_<NN>.jpg`.
* `VIRAL-FORMATS-PLAYBOOK.md` (سطر 30) و[`build-publish-packs.py`](./07_gates-and-qa-scripts/build-publish-packs.py) (سطر 11، 67، 140، 156): ما زالا مبنيين على **شورتَين يومياً** (أحدهما ظهرًا `12:00`)، وللملفات القديمة (`vr01..vr10` و`m02..m09`)، ويضعان مسار غلاف تيك توك على `2- الصور/الصور المصغرة/` بدل مجلد أغلفة تيك توك!

### 8. نسبة التشكيل المطلوبة في النصوص الصوتية
* `profile.md` (سطر 31): ضع التشكيل فقط عند احتمال الخطأ.
* [`02_arabic-voice-diction/SKILL.md`](./02_arabic-voice-diction/SKILL.md) (سطر 32): الهدف في الفحص **`≥ 85%`**.
* `v6-puzzle-world-architect/SKILL.md` (سطر 45): الهدف **`≥ 90%`**.

### 9. تعارضات اللون الذهبي وعالم المكتبة (`ART-DIRECTION-v6.md` مقابل `RULES.md`)
* `ART-DIRECTION-v6.md` (سطر 43) و`RULES.md` (`§7.9`): *"No gold borders ... gold no longer carries a meaning"*.
* بينما `v6-visual-brand-director/SKILL.md` (سطر 20) و`ui.tsx` (سطر 23) و`QUALITY-PLAN-v6.md` (سطر 70) تستعمل **الذهبي `#F2C36B`** كلون دلالي صريح لـ **"القيد / التمييز / الشارة"** (`Constraint / highlight gold`).
* كذلك `ART-DIRECTION-v6.md` (سطر 57–67) تغطي **8 عوالم فقط** (لا تذكر `Greenhouse`, `Harbor`, `Watermill`, `Railway Yard`)، وتعرّف بطل عالم `Library` بأنه **`parchment letter tiles`** رغم أن `ManuscriptTiles` وألغاز الحروف محظورة في `RULES.md` `§1.3`!

### 10. فجوات بين الوثائق والسكربتات الفعلية (`visual-qa.py`، `validate-rules.py`، `make-voice.py`)
* `QUALITY-PLAN-v6.md` (سطر 88–90) تدّعي أن [`visual-qa.py`](./07_gates-and-qa-scripts/visual-qa.py) يفشل الفيديو إذا كان حجم البطل `< 55%`، أو خرج النص عن المنطقة الآمنة، أو تطابق العنوان مع الشريط السفلي — **لكن `visual-qa.py` الفعلي لا يفحص أياً من هذه الثلاثة** (يفحص فقط الثبات > 2.5ث، الفراغ الداكن، سطوع الإطار 0، والصوت `-14 LUFS`).
* `QUALITY-PLAN-v6.md` (سطر 75–76) ما زالت تذكر `ding_pro` و`make-sfx-v3.py`، و`V6-UPGRADES.md` يذكر `make-sfx-v6.py` بينما السياسة المقفلة هي **`v7/` (`reveal_warm.wav` و`make-sfx-v7.py`)**.
* [`validate-rules.py`](./07_gates-and-qa-scripts/validate-rules.py) (سطر 88–153) ما زالت تفرض وجود ونجاح ملفات `remotion/saudi/quiz/ep-*.ts` و`sets-new.ts` وملفات الصوت القديمة `qs*` لكي تنجح البوابة.
* [`make-voice.py`](./02_arabic-voice-diction/project-voice-scripts/make-voice.py) يحتوي في ترويسته وأسطره الأولى على بقايا قديمة (`ElevenLabs`، `atempo=1.05`، و`FISH_TAGS` بصيغة `(happy)` التي يحذفها لاحقاً في سطر 83، بينما `arabic-voice-diction` يحذر من أن الأقواس الدائرية تُنطق بصوت مسموع على `s3-pro`).

### 11. تداخل `graphify` مع قاعدة توفير التوكنز وازدواج نسخه
* توجد **نسختان مختلفتان** من `graphify/SKILL.md` داخل المشروع (`.claude/skills/graphify` و`.agents/skills/graphify` بينهما 361 سطر فرق رغم تساوي رقم الإصدار `0.9.130`).
* [`00_constitution-and-config/settings.json`](./00_constitution-and-config/settings.json) يفعّل hooks لـ `graphify` على `Bash|Grep` و`Read|Glob` و`SessionStart`، و`CLAUDE.md` يفرض استخدامه دائماً، بينما [`NEXT-STEPS.md`](./00_constitution-and-config/NEXT-STEPS.md) يوجّه بقراءة ملفين خفيفين فقط عند بدء الجلسة لتوفير التوكنز.

### 12. ملفات حالة متضاربة / قديمة
* [`06_channel-docs-and-learning/learning/next-topic.md`](./06_channel-docs-and-learning/learning/next-topic.md) ما زال يشير إلى **Task 4C (`short_22..28`) ثم Task 5A**، بينما `NEXT-STEPS.md` يؤكد أن المرحلتين 4 و5 انتهتا وأن العمل الحالي في **المرحلة 3 (سكربتات الأسبوع 2 من الشهر الأول)** مع أرشفة `short_22..32`.
* [`04_design-skills/illustration-style/SKILL.md`](./04_design-skills/illustration-style/SKILL.md) و[`motion-art-direction/SKILL.md`](./04_design-skills/motion-art-direction/SKILL.md) مضافٌ إليهما أقسام خاصة بمشروع «شغّل مخك» داخل المهارات العامة في `.agents/skills/`، ما يعني أن تعديلهما يؤثر على أي مشروع آخر يستخدم نفس المهارات العامة.
