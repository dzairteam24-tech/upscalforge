"""Master 2026 YouTube + TikTok Packaging & Queue Generator for «شغّل مخك».

Builds SEPARATE, platform-native SEO metadata for every ready Short (vr01+ & m02+):
  - YouTube Shorts: concise <=65-char curiosity title + #Shorts, 2-3 line keyword-frontloaded
    description + 3-4 focused hashtags (NO #fyp), 6-8 clean non-spoiler tags, custom 9:16 cover,
    and Related Video link hint (e.g. epv01).
  - TikTok Native: searchable 1st-line hook (NO #Shorts, NO #fyp), format-specific pause/comment
    CTA, and exactly 4 laser-targeted Arabic hashtags + custom 9:16 cover.

Outputs:
  - videos/publish-queue.json           (curated 2/day paired queue read by Chrome extension v4.0)
  - videos/visual-riddles/<id>.json     (refreshed YouTube + TikTok fields)
  - videos/short-models/<id>.json       (refreshed YouTube + TikTok fields)
  - videos/publish-guide.html           (Arabic 1-click Copy dashboard for YouTube Studio & TikTok)

Usage (from 4-المحرك/):
  python -I -X utf8 scripts/build-publish-packs.py
"""
from __future__ import annotations

import html
import importlib.util
import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
SHORTS_DIR = ROOT.parent / "1- الفيديوهات النهائية/الشورتات"
THUMBS_DIR = ROOT.parent / "2- الصور/الصور المصغرة"


def load_module(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, str(path))
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


# Hand-tuned concise 2026 titles (<=65 chars visible on mobile, front-loaded keywords, ZERO spoilers, ZERO fake %)
YT_SHORT_TITLES: dict[str, str] = {
    "vr10": "ادّعى أن اللص هرب من هذا الباب قبل دقيقة… أين الدليل؟ 🔎 #Shorts",
    "vr01": "ادّعى الحارس أن لصًا حبسه خلف الباب… كيف كُشف كذبه؟ 🔐 #Shorts",
    "vr02": "أقسم أن الشقة فارغة منذ أسبوعين… تفصيل واحد فضحه! 🕵️ #Shorts",
    "vr03": "حادث عند الإشارة: مَن السائق الكاذب في هذه الصورة؟ 🚗 #Shorts",
    "vr04": "لغز أعواد الثقاب: حرّك عودًا واحدًا لتصحيح 5+7=2! 🔥 #Shorts",
    "vr05": "تحدي ذكاء بصري: بأيّ اتجاه يدور الترس رقم 5؟ ⚙️ #Shorts",
    "vr06": "اختبار تركيز: أيُّ كوب سيمتلئ بالماء أولًا؟ 🧪 #Shorts",
    "vr07": "لغز فكّ الشيفرة: هل تكتشف رمز الخزنة من 4 أدلة؟ 🔐 #Shorts",
    "vr08": "اختبار قوة الملاحظة: بين 77 قفلًا… أين المفتوح؟ 👁️ #Shorts",
    "vr09": "اختبار دقة النظر: أيُّ ظل يطابق المفتاح الذهبي؟ 🗝️ #Shorts",
    "m06": "تحدي 3 مستويات ذكاء: هل تكشف الرقم تحت السيارة؟ 🔥 #Shorts",
    "m07": "أوجد 3 اختلافات صعبة في المخبز (أوقف الفيديو!) 🔍 #Shorts",
    "m09": "لغز الأبواب الثلاثة في القصر المهجور… أيها ينقذك؟ 🚪 #Shorts",
    "m08": "تحدي 3 أسئلة سريعة: ما أطول كلمة في القرآن الكريم؟ 🧠 #Shorts",
    "m02": "تحدي 3 مستويات: سهل ← متوسط ← عبقري (ساعة المرآة!) 🔥 #Shorts",
    "m03": "اختبار عيون الصقر: أوجد 3 اختلافات في 10 ثوانٍ! 🔍 #Shorts",
    "m05": "محبوس أمام 3 أبواب قاتلة: أيُّ باب ينقذ حياتك؟ 🚪 #Shorts",
    "m04": "تحدي 3 أسئلة سريعة في الجغرافيا والعلوم والقرآن 🧠 #Shorts",
}

# Curated paired daily launch order:
# Day 1 (Fri): vr10 (14:00, links to epv01) -> then Sat..Sun alternating Fast (vr*) + Deep (m*)!
CURATED_ORDER: list[str] = [
    "vr10",
    "vr01", "m06",
    "vr08", "m07",
    "vr04", "m09",
    "vr02", "m08",
    "vr05", "m02",
    "vr06", "m03",
    "vr09", "m05",
    "vr03", "m04",
    "vr07",
]

# Shorts that naturally funnel into Friday Episode #1 (epv01: Detective Cases) via YouTube Related Video
RELATED_EPISODE: dict[str, str] = {
    "vr10": "epv01",
    "vr01": "epv01",
    "vr02": "epv01",
    "vr03": "epv01",
}


def strip_hashtags(text: str) -> str:
    return re.sub(r"\s*#\S+", "", text).strip()


def clean_tags(tags: list[str], limit: int = 8) -> list[str]:
    out: list[str] = []
    for t in tags:
        t = t.strip()
        if t and t not in out:
            out.append(t)
        if len(out) >= limit:
            break
    return out


def vr_pack(r: dict) -> dict:
    rid = r["id"]
    yt_title = YT_SHORT_TITLES.get(rid, r["ytTitle"][:70])
    hook = strip_hashtags(yt_title)
    is_detective = any(w in (r["headline"] + r["setupText"]) for w in ("يكذب", "كذب", "الكاذب", "المحقق", "اللص"))
    is_focus = any(w in (r["headline"] + r["setupText"]) for w in ("قفل", "ظل", "تركيز", "ملاحظة"))

    if is_detective:
        yt_hashes = ["#ألغاز_بوليسية", "#قوة_الملاحظة", "#شغل_مخك", "#Shorts"]
        tk_hashes = ["#ألغاز", "#ألغاز_بوليسية", "#قوة_الملاحظة", "#شغل_مخك"]
        tk_cta = "🕵️ أوقف الفيديو ودقّق… هل كشفت الدليل قبل التقريب؟ اكتب 👇"
        yt_tags = clean_tags([r["seoTopic"], "ألغاز بوليسية", "من الكاذب", "لغز المحقق", "قوة الملاحظة", "ألغاز ذكاء", "شغل مخك", "Shorts"])
    elif is_focus:
        yt_hashes = ["#اختبار_التركيز", "#قوة_الملاحظة", "#شغل_مخك", "#Shorts"]
        tk_hashes = ["#اختبار_التركيز", "#قوة_الملاحظة", "#ألغاز_بصرية", "#شغل_مخك"]
        tk_cta = "👁️ في كم ثانية كشفت الحل؟ اعترف في التعليقات 👇"
        yt_tags = clean_tags([r["seoTopic"], "اختبار التركيز", "قوة الملاحظة", "ألغاز بصرية", "اختبار النظر", "ألغاز ذكاء", "شغل مخك", "Shorts"])
    else:
        yt_hashes = ["#ألغاز_ذكاء", "#اختبر_نفسك", "#شغل_مخك", "#Shorts"]
        tk_hashes = ["#ألغاز", "#ألغاز_ذكاء", "#تحدي_العباقرة", "#شغل_مخك"]
        tk_cta = "🧠 هل عرفت الحل قبل انتهاء العداد؟ اكتب إجابتك 👇"
        yt_tags = clean_tags([r["seoTopic"], "ألغاز ذكاء", "ألغاز صعبة", "تحدي العباقرة", "اختبار الذكاء", "ألغاز بصرية", "شغل مخك", "Shorts"])

    yt_desc = (
        f"{r['headline']} — {r['setupText']}\n\n"
        f"⏱️ لديك {r.get('timer', 6)} ثوانٍ فقط لاكتشاف الدليل (أوقف الفيديو إن احتجت تركيزًا)!\n"
        f"💬 اكتب في التعليقات: هل كشفت الحل قبل التقريب؟\n\n"
        + " ".join(yt_hashes)
    )
    tk_caption = "\n".join([hook, tk_cta, "", " ".join(tk_hashes)])

    return {
        "id": rid,
        "format": "VisualRiddleShort",
        "slotRole": "fast",
        "slotLabel": "شورت الظهر السريع (12:00 الجزائر · 14:00 السعودية)",
        "file": f"../1- الفيديوهات النهائية/الشورتات/{rid}.mp4",
        "thumbnail": f"../2- الصور/الصور المصغرة/{rid}.jpg",
        "relatedLongEpisode": RELATED_EPISODE.get(rid),
        "youtube": {
            "title": yt_title,
            "description": yt_desc,
            "tags": yt_tags,
            "hashtags": yt_hashes,
            "made_for_kids": False,
            "category": "24",
            "language": "ar",
        },
        "tiktok": {
            "caption": tk_caption,
            "hashtags": tk_hashes,
            "cover": f"../2- الصور/الصور المصغرة/{rid}.jpg",
        },
        "metaPath": f"videos/visual-riddles/{rid}.json",
    }


def model_pack(kind: str, m: dict) -> dict:
    mid = m["id"]
    yt_title = YT_SHORT_TITLES.get(mid, m["ytTitle"][:70])
    hook = strip_hashtags(yt_title)

    if kind == "TripleVisualShort":
        yt_hashes = ["#تحدي_الذكاء", "#ألغاز_بصرية", "#شغل_مخك", "#Shorts"]
        tk_hashes = ["#ألغاز", "#تحدي_الذكاء", "#ألغاز_بصرية", "#شغل_مخك"]
        yt_summary = "3 مستويات متدرجة من السهل إلى العبقري في فيديو واحد: تركيز بصري ← أعواد ثقاب ← لغز العباقرة!"
        tk_cta = "🏆 كم مستوى اجتزت من 3؟ اكتب نتيجتك في التعليقات 👇"
        yt_tags = clean_tags([m["seoTopic"], "تحدي 3 مستويات", "ألغاز بصرية", "ألغاز ذكاء", "أعواد الثقاب", "تحدي العباقرة", "شغل مخك", "Shorts"])
    elif kind == "SpotDiffShort":
        yt_hashes = ["#أوجد_الاختلافات", "#قوة_الملاحظة", "#شغل_مخك", "#Shorts"]
        tk_hashes = ["#أوجد_الاختلافات", "#قوة_الملاحظة", "#اختبار_التركيز", "#شغل_مخك"]
        yt_summary = "اختبار عيون الصقر: بين الصورتين 3 اختلافات دقيقة متدرجة الصعوبة — أوقف الفيديو إن احتجت وقتًا إضافيًا!"
        tk_cta = "⏸️ أوقف الفيديو إن احتجت وقتًا واكتب كم اختلافًا وجدت من 3 👇"
        yt_tags = clean_tags([m["seoTopic"], "أوجد الاختلافات", "اختبار عيون الصقر", "قوة الملاحظة", "اختبار التركيز", "ألغاز بصرية", "شغل مخك", "Shorts"])
    elif kind == "BrainBlitzShort":
        yt_hashes = ["#أسئلة_ثقافية", "#معلومات_عامة", "#شغل_مخك", "#Shorts"]
        tk_hashes = ["#أسئلة_وأجوبة", "#معلومات_عامة", "#اختبر_نفسك", "#شغل_مخك"]
        qs = " · ".join(q["question"] for q in m["questions"])
        yt_summary = f"3 أسئلة سريعة لاختبار ثقافتك (والسؤال الثالث هو الأصعب): {qs}"
        tk_cta = "🧠 كم إجابة صحيحة جبت من 3؟ اكتب نتيجتك 👇"
        yt_tags = clean_tags([m["seoTopic"], "أسئلة ثقافية", "معلومات عامة", "اختبر نفسك", "أسئلة وأجوبة", "تحدي المعلومات", "شغل مخك", "Shorts"])
    else:  # SurvivalDoorShort
        yt_hashes = ["#ألغاز_ذكاء", "#لغز_الأبواب", "#شغل_مخك", "#Shorts"]
        tk_hashes = ["#ألغاز", "#ألغاز_ذكاء", "#تحدي_الذكاء", "#شغل_مخك"]
        yt_summary = m["setupText"]
        tk_cta = "🚪 أي باب اخترت للنجاة قبل كشف الحل؟ اعترف 👇"
        yt_tags = clean_tags([m["seoTopic"], "لغز الأبواب الثلاثة", "ألغاز نجاة", "ألغاز ذكاء", "ألغاز صعبة", "تحدي العباقرة", "شغل مخك", "Shorts"])

    yt_desc = (
        f"{yt_summary}\n\n"
        f"{tk_cta}\n\n"
        + " ".join(yt_hashes)
    )
    tk_caption = "\n".join([hook, tk_cta, "", " ".join(tk_hashes)])

    return {
        "id": mid,
        "format": kind,
        "slotRole": "deep",
        "slotLabel": "شورت المساء العميق (18:30 الجزائر · 20:30 السعودية)",
        "file": f"../1- الفيديوهات النهائية/الشورتات/{mid}.mp4",
        "thumbnail": f"../2- الصور/الصور المصغرة/{mid}.jpg",
        "relatedLongEpisode": None,
        "youtube": {
            "title": yt_title,
            "description": yt_desc,
            "tags": yt_tags,
            "hashtags": yt_hashes,
            "made_for_kids": False,
            "category": "24",
            "language": "ar",
        },
        "tiktok": {
            "caption": tk_caption,
            "hashtags": tk_hashes,
            "cover": f"../2- الصور/الصور المصغرة/{mid}.jpg",
        },
        "metaPath": f"videos/short-models/{mid}.json",
    }


def write_html_guide(queue: list[dict]) -> None:
    cards = []
    for idx, item in enumerate(queue, 1):
        sid = item["id"]
        role_color = "#D97706" if item["slotRole"] == "fast" else "#7C3AED"
        rel = f" · 🔗 اربطه بحلقة <b>{item['relatedLongEpisode']}</b>" if item.get("relatedLongEpisode") else ""
        yt = item["youtube"]
        tk = item["tiktok"]
        tags_csv = ", ".join(yt["tags"])
        cards.append(
            f"""<article class="card" style="border-top:4px solid {role_color}">
              <div class="top">
                <img class="thumb" src="../../2-%20%D8%A7%D9%84%D8%B5%D9%88%D8%B1/%D8%A7%D9%84%D8%B5%D9%88%D8%B1%20%D8%A7%D9%84%D9%85%D8%B5%D8%BA%D8%B1%D8%A9/{sid}.jpg" alt="{sid}">
                <div class="meta">
                  <div class="row"><span class="badge" style="background:{role_color}">#{idx} · {sid}</span><span class="role">{html.escape(item['slotLabel'])}{rel}</span></div>
                  <div class="box">
                    <div class="lbl">📺 عنوان يوتيوب ({len(yt['title'])} حرفًا) <button onclick="cp(this)" data-txt="{html.escape(yt['title'], quote=True)}">نسخ</button></div>
                    <div class="val">{html.escape(yt['title'])}</div>
                  </div>
                  <div class="box">
                    <div class="lbl">📝 وصف يوتيوب <button onclick="cp(this)" data-txt="{html.escape(yt['description'], quote=True)}">نسخ</button></div>
                    <pre class="val">{html.escape(yt['description'])}</pre>
                  </div>
                  <div class="box">
                    <div class="lbl">🏷️ تاغات يوتيوب ({len(yt['tags'])}) <button onclick="cp(this)" data-txt="{html.escape(tags_csv, quote=True)}">نسخ</button></div>
                    <div class="val small">{html.escape(tags_csv)}</div>
                  </div>
                  <div class="box tk">
                    <div class="lbl">🎵 كابشن تيك توك (تلقائي في الإضافة v4.0) <button onclick="cp(this)" data-txt="{html.escape(tk['caption'], quote=True)}">نسخ</button></div>
                    <pre class="val">{html.escape(tk['caption'])}</pre>
                  </div>
                </div>
              </div>
            </article>"""
        )

    out_html = ROOT / "videos/publish-guide.html"
    out_html.write_text(
        f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>دليل النشر الموحد (يوتيوب + تيك توك) — شغّل مخك</title>
<style>
  body{{margin:0;background:#0a0f1c;color:#f3f6fc;font-family:'Segoe UI',Tahoma,sans-serif;padding:24px}}
  main{{max-width:1280px;margin:auto}}
  h1{{margin:0 0 8px;color:#FFD23F;font-size:28px}}
  .sub{{color:#9fb0cc;margin:0 0 22px;font-size:14.5px;line-height:1.7}}
  .card{{background:#141c2e;border:1px solid #26334f;border-radius:16px;padding:16px;margin-bottom:18px}}
  .top{{display:flex;gap:18px;align-items:flex-start}}
  .thumb{{width:165px;aspect-ratio:9/16;object-fit:cover;border-radius:12px;border:2px solid #334155;flex-shrink:0}}
  .meta{{flex:1;display:flex;flex-direction:column;gap:10px;min-width:0}}
  .row{{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}}
  .badge{{color:#fff;font-weight:900;padding:4px 12px;border-radius:99px;font-size:13px}}
  .role{{font-size:13px;color:#cbd5e1}}
  .box{{background:#0d1424;border:1px solid #22304c;border-radius:10px;padding:10px 12px}}
  .box.tk{{border-color:#0ea5e9;background:#0b1a2a}}
  .lbl{{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:#93c5fd;font-weight:700;margin-bottom:5px}}
  .val{{margin:0;font-size:13.5px;color:#f8fafc;white-space:pre-wrap;font-family:inherit;line-height:1.6}}
  .val.small{{font-size:12.5px;color:#cbd5e1}}
  button{{background:#FFD23F;color:#0a0f1c;border:0;border-radius:7px;padding:3px 10px;font-weight:800;cursor:pointer;font-size:12px}}
  button.ok{{background:#22c55e;color:#fff}}
</style></head><body><main>
  <h1>🚀 دليل النشر الاحترافي الموحّد — «شغّل مخك» (توقيت الجزائر 🇩🇿)</h1>
  <p class="sub">قائمة النشر المرتّبة لـ <b>{len(queue)} شورتاً جاهزاً</b> (تُقرأ تلقائياً في إضافة تيك توك v4.1) — المواعيد: <b>12:00 ظهراً و 18:30 مساءً بتوقيت الجزائر</b> (= 14:00 و 20:30 السعودية)، وحلقة الجمعة الطويلة <b>16:00 بتوقيت الجزائر</b> (= 18:00 السعودية).</p>
  {''.join(cards)}
</main>
<script>
function cp(btn) {{
  navigator.clipboard.writeText(btn.dataset.txt);
  const old = btn.textContent; btn.textContent = "✓ نُسخ"; btn.classList.add("ok");
  setTimeout(() => {{ btn.textContent = old; btn.classList.remove("ok"); }}, 1200);
}}
</script>
</body></html>""",
        encoding="utf-8",
    )
    print(f"OK: wrote 1-click publish guide -> {out_html}")


def main() -> None:
    vr_mod = load_module("vr_lineup", ROOT / "videos/visual-riddles/lineup.py")
    sm_mod = load_module("sm_lineup", ROOT / "videos/short-models/lineup.py")

    by_id: dict[str, dict] = {}
    for r in vr_mod.VISUAL_RIDDLES:
        p = vr_pack(r)
        if (SHORTS_DIR / f"{p['id']}.mp4").exists():
            by_id[p["id"]] = p

    for kind, lst in (
        ("TripleVisualShort", sm_mod.TRIPLE_VISUAL_MODELS),
        ("SpotDiffShort", sm_mod.SPOT_DIFF_MODELS),
        ("BrainBlitzShort", sm_mod.BRAIN_BLITZ_MODELS),
        ("SurvivalDoorShort", sm_mod.SURVIVAL_DOOR_MODELS),
    ):
        for m in lst:
            p = model_pack(kind, m)
            if (SHORTS_DIR / f"{p['id']}.mp4").exists():
                by_id[p["id"]] = p

    # Assemble queue in exact curated paired order + append any brand-new future IDs automatically paired!
    queue: list[dict] = []
    used: set[str] = set()
    for sid in CURATED_ORDER:
        if sid in by_id:
            queue.append(by_id[sid])
            used.add(sid)
    extra_fast = [v for k, v in sorted(by_id.items()) if k not in used and v["slotRole"] == "fast"]
    extra_deep = [v for k, v in sorted(by_id.items()) if k not in used and v["slotRole"] == "deep"]
    while extra_fast or extra_deep:
        if extra_fast:
            queue.append(extra_fast.pop(0))
        if extra_deep:
            queue.append(extra_deep.pop(0))

    # Update individual Short JSONs with complete YouTube + TikTok fields (preserving captionLines/bed/ambience!)
    for item in queue:
        mp = ROOT / item["metaPath"]
        existing = json.loads(mp.read_text(encoding="utf-8")) if mp.exists() else {}
        existing.update({
            "id": item["id"],
            "file": item["file"],
            "thumbnail": item["thumbnail"],
            "title": item["youtube"]["title"],
            "description": item["youtube"]["description"],
            "tags": item["youtube"]["tags"],
            "tiktokCaption": item["tiktok"]["caption"],
            "tiktokHashtags": item["tiktok"]["hashtags"],
            "relatedLongEpisode": item["relatedLongEpisode"],
            "made_for_kids": False,
            "category": "24",
            "language": "ar",
        })
        mp.write_text(json.dumps(existing, ensure_ascii=False, indent=1), encoding="utf-8")

    # Write unified queue JSON (read directly by 5- إضافة تيك توك v4.0!)
    q_path = ROOT / "videos/publish-queue.json"
    q_payload = {
        "version": 4,
        "channel": "شغّل مخك",
        "timezone": "Africa/Algiers (UTC+1)",
        "scheduleAlgeria": {"fast": "12:00", "deep": "18:30", "fridayLong": "16:00"},
        "scheduleRiyadh": {"fast": "14:00", "deep": "20:30", "fridayLong": "18:00"},
        "items": queue,
    }
    q_path.write_text(json.dumps(q_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK: generated unified publish queue ({len(queue)} ready Shorts) -> {q_path}")

    # Verify every video & cover actually exists!
    missing = []
    for it in queue:
        if not (SHORTS_DIR / f"{it['id']}.mp4").exists():
            missing.append(f"{it['id']}.mp4")
        if not (THUMBS_DIR / f"{it['id']}.jpg").exists():
            missing.append(f"{it['id']}.jpg")
    if missing:
        sys.exit(f"Missing media files: {missing}")

    write_html_guide(queue)


if __name__ == "__main__":
    main()
