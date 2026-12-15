"""Lint Arabic narration text BEFORE it is sent to a TTS voice.

Usage: python -I diction_lint.py <lines.json> [more.json ...]      (lines.json = {"key": "text", ...})
Exit code 1 on any ERROR. Checks (see SKILL.md §2–§4 for the why):
  E  digits / Latin letters / symbols left in the text (the voice must read words, not guess)
  E  S1 parenthesis cues like (happy) — read aloud on Fish s3-pro
  E  missing end punctuation (the voice needs a sentence boundary to drop pitch and breathe)
  E  number + counted noun with the wrong gender form for 3–10 and 11–19 (العدد والمعدود)
  W  tashkeel coverage < 85 % of letters that truly need a mark (homograph risk)
  W  known gemination words OR sun-letter after «ال» without shadda — the voice swallows the doubled letter
  W  homographs without a haraka on the stem (case ending / tanween alone does not disambiguate)
  W  true manqus noun with tanween (تحدٍّ، قاضٍ، ثوانٍ …): check it is not read with a final ي
  W  broken waqf comma (comma immediately after a preposition/negation like «في،» or «لا،»)
  W  stray short vowel (َ ُ ِ) on final consonant directly before pause punctuation (، . ؟ ! : ؛) — violates Arabic waqf
  W  sentence longer than 16 words with no comma / pause mark
  W  more than 2 [bracket] / <tag> cues in one line, or unknown tags
  W  line starts with hamzat wasl written with a haraka on the alif (ٱ/اِ) — fine mid-line, odd after silence
  I  speaking-length estimate at 8.5 letters/s (natural فصحى narration pace measured on this channel)
"""
import json, re, sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

DIAC = "ً-ْٰ"
HARAKA = re.compile(f"[{DIAC}]")
LETTER = re.compile("[ء-ي]")
TAGS_OK = {"[break]", "[long-break]", "[emphasis]", "[pause]", "<emphasis>", "</emphasis>", "<slow>", "</slow>", "<soft>", "</soft>", "<stress>", "</stress>"}
SUN_LETTERS = set("تثدذرزسشصضطظن")
# Form VIII verbs/masdars starting with «التـ» (not definite article «ال» + ت)
FORM8_ALTA = ("التق", "التف", "التز", "الته", "التم", "التح", "التع", "التس", "التج", "التص", "التر", "التمس")
AL_SKIP_SUN = {"الذي", "التي", "الذين", "اللتين", "اللتان", "اللواتي", "اللائي", "الله", "اللهم"}

# counted nouns: gender of the SINGULAR (3–10 take the opposite form: masc noun -> ثلاثة, fem noun -> ثلاث)
COUNTED = {
    "ثوان": "f", "ثواني": "f", "دقائق": "f", "ساعات": "f", "مرات": "f", "محاولات": "f", "كلمات": "f", "خطوات": "f",
    "أسئلة": "m", "مفاتيح": "m", "أعواد": "m", "أبواب": "m", "أرقام": "m", "أيام": "m", "أشخاص": "m", "دبابيس": "m",
    "أكواب": "m", "صناديق": "m", "مصابيح": "m", "أسهم": "m", "قطع": "f", "كرات": "f", "علب": "f", "صور": "f",
    "أحجار": "m", "رجال": "m", "نساء": "f", "أعمدة": "m", "صفوف": "m", "مربعات": "m", "مثلثات": "m", "دوائر": "f",
    "نقاط": "f", "حروف": "m", "أحرف": "m", "أعداد": "m", "أقلام": "m", "أنابيب": "m", "أقفال": "m", "أسلاك": "m",
    "تروس": "m", "عجلات": "f", "بطاقات": "f", "قضايا": "f", "أدلة": "m", "مشتبهين": "m", "مشتبهون": "m", "شخصيات": "f",
    "مستويات": "m", "مراحل": "f", "ثغرات": "f", "فتحات": "f", "أزرار": "m", "خزائن": "f", "ألغاز": "m", "فروق": "m",
    "فروقات": "m", "اختلافات": "m", "خيارات": "m", "إجابات": "f", "أجوبة": "m", "جولات": "f", "سنوات": "f", "أشهر": "m",
    "أسابيع": "m", "أمتار": "m", "درجات": "f", "أوزان": "m", "أطباق": "m", "عملات": "f", "أوراق": "f", "خزانات": "m",
}
# singular counted nouns for 11–19 (تمييز مفرد منصوب)
COUNTED_SG = {
    "ثانية": "f", "دقيقة": "f", "ساعة": "f", "مرة": "f", "محاولة": "f", "كلمة": "f", "خطوة": "f", "سؤالا": "m",
    "مفتاحا": "m", "عودا": "m", "بابا": "m", "رقما": "m", "يوما": "m", "شخصا": "m", "دبوسا": "m", "كوبا": "m",
    "صندوقا": "m", "مصباحا": "m", "سهما": "m", "قطعة": "f", "كرة": "f", "علبة": "f", "صورة": "f", "حجرا": "m",
    "رجلا": "m", "امرأة": "f", "مربعا": "m", "مثلثا": "m", "دائرة": "f", "نقطة": "f", "حرفا": "m", "عددا": "m",
    "أنبوبا": "m", "قفلا": "m", "ترسا": "m", "لغزا": "m", "سنة": "f", "شهرا": "m", "فتحة": "f", "سنا": "f",
}
NUM_M = {"ثلاثة": 3, "أربعة": 4, "خمسة": 5, "ستة": 6, "سبعة": 7, "ثمانية": 8, "تسعة": 9, "عشرة": 10}  # with ة -> before masc nouns
NUM_F = {"ثلاث": 3, "أربع": 4, "خمس": 5, "ست": 6, "سبع": 7, "ثماني": 8, "ثمان": 8, "تسع": 9, "عشر": 10}  # without ة -> before fem nouns
SHADDA = {
    "الشمس", "الثلاثة", "الثالث", "الذهبي", "السري", "الدبوس", "الدبابيس", "الصحيح", "الصحيحة", "الطريق", "الضوء",
    "النور", "الذي", "التي", "اللغز", "الرقم", "السؤال", "الدقيقة", "الثانية", "لكن", "لكنه", "لكنها", "ثم", "كل",
    "كله", "كلها", "مرة", "قوة", "جدا", "حتى", "أول", "أولا", "الأول", "تحد", "الزر", "السر", "الظل", "النار",
    "الصندوق", "الطاولة", "الدرج", "الشجرة", "تشغل", "شغل", "إنه", "إنها", "أنه", "أنها", "كأن", "كأنه", "كأنها",
    "إلا", "أما", "أي", "ست", "ستة", "حرك", "شد", "مد", "سد", "يسد", "دبوس", "صنبور", "الخط", "الحد", "السد",
    "استقر", "تستقر", "مما", "عما", "توقف", "يتدفق", "خزان", "الخزان",
}
HOMOGRAPHS = {  # bare stem -> hint (must carry a haraka on the STEM, not only prefix/case-ending)
    "علم": "عَلَم (flag) / عِلْم (knowledge) / عَلِمَ (knew)", "عود": "عُود (stick) / عَوْد (return)",
    "حب": "حُبّ / حَبّ", "ملك": "مَلِك / مَلَك / مُلْك", "قدم": "قَدَم / قَدَّمَ / قِدَم", "بر": "بَرّ / بِرّ / بُرّ",
    "سنة": "سَنَة / سُنَّة", "جد": "جَدّ / جِدّ", "ذهب": "ذَهَب (gold) / ذَهَبَ (went)", "كتب": "كُتُب / كَتَبَ",
    "حمل": "حَمْل / حَمَل", "عين": "عَيْن / عَيَّنَ", "شعر": "شَعْر / شِعْر / شَعَرَ", "قبل": "قَبْل / قَبِلَ / قُبَل",
    "دين": "دِين / دَيْن", "عرض": "عَرْض / عِرْض / عُرْض", "صحف": "صُحُف", "سر": "سِرّ / سُرَّ / سَرَّ",
    "من": "مِن (from) / مَن (who)", "بعد": "بَعْد (after) / بُعْد (distance)", "بين": "بَيْن (between) / بَيَّنَ",
    "حل": "حَلّ (solution) / حَلَّ / حِلّ", "ظل": "ظِلّ (shadow) / ظَلَّ (remained)", "مر": "مَرَّ (passed) / مُرّ (bitter)",
    "دور": "دَوْر (turn/role) / دُور (houses)", "صور": "صُوَر (images) / صَوَّرَ", "قلب": "قَلْب (heart) / قَلَبَ (flipped)",
    "فتح": "فَتَحَ / فَتْح / فُتِحَ", "نقل": "نَقَلَ / نَقْل / نُقِلَ", "كسر": "كَسَرَ / كَسْر / كُسِرَ",
    "رقم": "رَقْم (number) / رَقَّمَ", "شكل": "شَكْل (shape) / شَكَّلَ", "ثمن": "ثَمَن (price) / ثُمُن (eighth)",
    "ربع": "رُبْع (quarter) / رَبْع", "طرف": "طَرَف (end/side) / طَرْف", "حرك": "حَرَّكَ / حَرِّكْ",
    "إن": "إِنْ (if) / إِنَّ (indeed)", "أن": "أَنْ (to) / أَنَّ (that)",
}
# Known manqus nouns whose indefinite nominative/genitive drops ي and takes kasratan (ٍ)
MANQUS_WORDS = {
    "ثوان", "قاض", "محام", "راع", "واد", "ماض", "عال", "غال", "خال", "باق", "ثان", "تال", "صاف", "كاف",
    "داع", "ساع", "ناج", "مبان", "معان", "أغان", "أوان", "ليال", "متعال", "متوال", "متساو", "مواز", "مجر",
    "تحد", "تعد", "تجل", "تمن", "ترق", "ترد", "تلق", "تول", "متحد",
}
NO_COMMA_AFTER = {"في", "إلى", "على", "من", "عن", "مع", "لا", "لن", "لم", "أن", "إن", "إذا", "عندما", "بين"}


def bare(w: str) -> str:
    return re.sub(f"[{DIAC}ـ]", "", w)


def strip_word_affixes(w: str):
    """Return (bare_stem, raw_stem_with_harakat) after removing leading proclitics/ال and trailing punctuation/tanween alif."""
    raw = re.sub(r"[^\u0621-\u0652\u0670]", "", w)
    # strip optional leading proclitic و/ف/ب/ل/ك (plus its harakat) only when enough letters remain
    units = re.findall(f"[\u0621-\u064A][{DIAC}\u0651]*", raw)
    if len(units) >= 4 and units[0][0] in "وفبلك":
        # avoid stripping root letter if the bare word itself is a known homograph (e.g. «من», «قبل»)
        b_full = "".join(u[0] for u in units)
        if b_full not in HOMOGRAPHS:
            units = units[1:]
    if len(units) >= 4 and units[0][0] == "ا" and units[1][0] == "ل":
        units = units[2:]
    # strip trailing tanween-fath alif (عودًا -> عود) for homograph matching
    if len(units) >= 3 and units[-1][0] == "ا" and "ً" in (units[-2] + units[-1]):
        units = units[:-1]
    b_stem = "".join(u[0] for u in units)
    # stem letters excluding the final letter's case-ending haraka (keep shadda or sukoon on final letter, e.g. سِرّ / إِنْ)
    non_final = "".join(units[:-1])
    final_marked = ("ّ" in units[-1] or "ْ" in units[-1]) if units else False
    return b_stem, non_final, final_marked


def lint_line(key: str, t: str):
    out = []
    if re.search(r"[0-9٠-٩]", t):
        out.append(("E", "digits in the text — write the number in words"))
    if re.search(r"[A-Za-z]", re.sub(r"\[[^\]]*\]|<[^>]*>", "", t)):
        out.append(("E", "Latin letters — transliterate or remove"))
    if re.search(r"\([^)]+\)", t):
        out.append(("E", "parenthesis text/tag (...) — Fish s3-pro reads S1 cues aloud; remove or use [bracket]"))
    if re.search(r"[%&@#=+/*]", t):
        out.append(("E", "symbol in the text — write it in words"))
    if not re.search(r"[.!؟?…:]\s*$", t.strip()):
        out.append(("E", "no end punctuation"))
    words = t.split()
    bw = [re.sub(r"[^ء-ي]", "", bare(w)) for w in words]
    # 3–10 number + counted noun agreement (also handle proclitic و/ف/ب/ل on number)
    for i, w in enumerate(bw[:-1]):
        w_num = re.sub(r"^(و|ف|ب|ل)", "", w) if w not in NUM_M and w not in NUM_F else w
        nxt = bw[i + 1]
        nxt_s = re.sub(r"^(ال)", "", nxt)
        g = COUNTED.get(nxt_s)
        if g:
            if w_num in NUM_M and g == "f":
                out.append(("E", f"«{words[i]} {words[i+1]}»: counted noun is feminine → use «{[k for k,v in NUM_F.items() if v==NUM_M[w_num]][0]}» (without ة)"))
            if w_num in NUM_F and g == "m":
                out.append(("E", f"«{words[i]} {words[i+1]}»: counted noun is masculine → use «{[k for k,v in NUM_M.items() if v==NUM_F[w_num]][0]}» (with ة)"))
    # 11–19 compound numbers: أحد عشر / إحدى عشرة / ثلاثة عشر / ثلاث عشرة + singular counted noun
    for i in range(len(bw) - 2):
        w1 = re.sub(r"^(و|ف|ب|ل)", "", bw[i])
        w2, w3 = bw[i + 1], bw[i + 2]
        g = COUNTED_SG.get(w3)
        if not g:
            continue
        if w2 in ("عشر", "عشرة"):
            if g == "m" and w2 != "عشر":
                out.append(("E", f"«{words[i]} {words[i+1]} {words[i+2]}»: masculine singular → «عَشَرَ» (without ة)"))
            if g == "f" and w2 != "عشرة":
                out.append(("E", f"«{words[i]} {words[i+1]} {words[i+2]}»: feminine singular → «عَشْرَةَ» (with ة)"))
            if w1 in ("أحد", "اثنا", "اثني") and g == "f":
                out.append(("E", f"«{words[i]} {words[i+1]} {words[i+2]}»: feminine 11–12 takes إحدى/اثنتا/اثنتي"))
            if w1 in ("إحدى", "اثنتا", "اثنتي") and g == "m":
                out.append(("E", f"«{words[i]} {words[i+1]} {words[i+2]}»: masculine 11–12 takes أحد/اثنا/اثني"))
            if w1 in NUM_M and g == "f":
                out.append(("E", f"«{words[i]} {words[i+1]} {words[i+2]}»: 13–19 first part opposes feminine → drop ة"))
            if w1 in NUM_F and g == "m":
                out.append(("E", f"«{words[i]} {words[i+1]} {words[i+2]}»: 13–19 first part opposes masculine → add ة"))
    letters = len(LETTER.findall(t))
    har = len(HARAKA.findall(t))
    # letters that NEED a mark: skip alif/alif maqsura/hamza-below-alif, final letter (pause form),
    # madd و/ي, «ل» of «ال» (even after prefix و/ف/ب/ك), and letter directly before ا/ى (always fatha)
    need = 0; marked = 0
    for w in words:
        core = re.sub(r"[^\u0621-\u0652\u0670]", "", w)
        units = re.findall(f"[\u0621-\u064A][{DIAC}\u0651]*", core)
        for i, u in enumerate(units[:-1]):
            ch = u[0]
            nxt_ch = units[i + 1][0]
            if ch in "اآٱىإ":
                continue
            if i >= 1 and ch in "وي" and len(u) == 1:
                continue
            if ch == "ل" and ((i == 1 and units[0][0] == "ا") or (i == 2 and units[0][0] in "وفبك" and units[1][0] == "ا")):
                continue
            if nxt_ch in "اى" and i + 1 < len(units):
                continue
            need += 1; marked += bool(HARAKA.search(u) or "\u0651" in u)
    cov = marked / max(1, need)
    if round(cov * 100) < 85:
        out.append(("W", f"tashkeel coverage {cov:.0%} of letters that need a mark (< 85 %)"))
    for w, b in zip(words, bw):
        core_w = re.sub(r"^(و|ف|ب|ل|ك)", "", b)
        # 1) known geminates without shadda
        if (b in SHADDA or core_w in SHADDA) and "ّ" not in w and har > 0:
            out.append(("W", f"«{w}»: geminated letter without shadda"))
        # 2) general sun-letter shadda after definite article «ال»
        elif har > 0:
            raw = re.sub(r"[^\u0621-\u0652\u0670]", "", w)
            units = re.findall(f"[\u0621-\u064A][{DIAC}\u0651]*", raw)
            al_idx = None
            if len(units) >= 4 and units[0][0] == "ا" and units[1][0] == "ل":
                al_idx = 0
            elif len(units) >= 5 and units[0][0] in "وفبك" and units[1][0] == "ا" and units[2][0] == "ل":
                al_idx = 1
            if al_idx is not None:
                al_bare = "".join(u[0] for u in units[al_idx:])
                sun_u = units[al_idx + 2]
                if (sun_u[0] in SUN_LETTERS and "ّ" not in sun_u
                        and al_bare not in AL_SKIP_SUN
                        and not al_bare.startswith(FORM8_ALTA)):
                    out.append(("W", f"«{w}»: sun letter «{sun_u[0]}» after «ال» missing shadda"))
        # 3) homograph without stem haraka (ending tanween/case vowel alone is NOT enough)
        b_stem, non_final, final_marked = strip_word_affixes(w)
        h_key = b if b in HOMOGRAPHS else (core_w if core_w in HOMOGRAPHS else (b_stem if b_stem in HOMOGRAPHS else None))
        if h_key and not (HARAKA.search(non_final) or final_marked):
            out.append(("W", f"«{w}»: homograph without stem haraka — {HOMOGRAPHS[h_key]}"))
        # 4) true manqus noun with kasratan (ٍ) — match known MANQUS_WORDS only (avoid false positives on كُلٍّ / حَدٍّ)
        if "ٍ" in w:
            if b in MANQUS_WORDS or core_w in MANQUS_WORDS:
                out.append(("W", f"«{w}»: manqus noun with tanween — check it is not read with a final ي; rephrase if ASR fails"))
        # 5) broken waqf comma directly after a preposition/negation
        if re.search(r"[،,؛]\s*$", w) and b in NO_COMMA_AFTER:
            out.append(("W", f"«{w}»: avoid a pause comma right after «{b}» (breaks Arabic wasl)"))
        # 6) pause before punctuation (الوقف قبل الترقيم): avoid trailing short case vowel (َ ُ ِ) right before ، . ؟ ! : ؛
        if re.search(r"[،,؛.!؟?…:]\s*$", w):
            raw_end = re.sub(r"[^\u0621-\u0652\u0670]", "", w)
            units_end = re.findall(f"[\u0621-\u064A][{DIAC}\u0651]*", raw_end)
            if units_end:
                last_u = units_end[-1]
                # Allow tanween (ً ٌ ٍ), sukoon (ْ), shadda alone, and attached pronouns ending in ه/ك (e.g. حَوْلَهُ)
                if last_u[0] not in ("ه", "ك") and re.search(r"[َُِ]$", last_u) and not re.search(r"[ًٌٍ]", last_u):
                    out.append(("W", f"«{w}»: trailing short vowel before pause punctuation — drop final haraka for natural Arabic waqf"))
    for sent in re.split(r"[.!؟?…:]", t):
        for clause in re.split(r"[،,؛]", sent):
            n = len(clause.split())
            if n > 16:
                out.append(("W", f"{n} words without a pause mark — add a comma at a breath point"))
    tags = re.findall(r"\[[^\]]+\]|<[^>]+>", t)
    if len(tags) > 2:
        out.append(("W", f"{len(tags)} delivery cues in one line (max 2)"))
    for tg in tags:
        if tg not in TAGS_OK:
            out.append(("W", f"cue {tg} not in the tested list"))
    if re.match(r"^\s*(ٱ|اِ)", t):
        out.append(("W", "line starts with a marked hamzat wasl — after silence it is read as أَ/إِ; write the hamza"))
    secs = letters / 8.5
    return out, cov, secs


def main():
    bad = 0
    for path in sys.argv[1:]:
        lines = json.load(open(path, encoding="utf-8"))
        print(f"== {path}")
        for k, t in lines.items():
            issues, cov, secs = lint_line(k, t)
            e = sum(1 for s, _ in issues if s == "E")
            bad += e
            print(f"{'ERR' if e else ('WRN' if issues else 'OK ')} [{k}] tashkeel {cov:.0%} · ~{secs:.1f}s")
            for s, m in issues:
                print(f"     {s} {m}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
