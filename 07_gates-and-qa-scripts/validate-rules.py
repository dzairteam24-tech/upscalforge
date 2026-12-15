"""Automated rules & integrity gate for «شغّل مخك» (enforces 4-المحرك/RULES.md).
Run from 4-المحرك/:
  python -I scripts/validate-rules.py
Exits non-zero if ANY rule is violated.
"""
import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent
ERRORS: list[str] = []
WARNINGS: list[str] = []

RIDDLE_THEMES = ("انتباه", "لغز", "ألغاز")
BANNED_PATTERNS = (
    (r"إذا حذفتَ?\s+(أوله|آخره|أولها|آخرها)", "Banned letter-deletion riddle"),
    (r"رتّب\s+الحروف|حرف\s+خاطئ|الحرف\s+الخاطئ|حروف\s+المخطوطة", "Banned letter/wordplay riddle"),
    (r"أسئلة\s+فخاخ|تحدي\s+الفخاخ|تحدي\s+الخدع", "Banned 'فخاخ/خدع' spoiler label"),
    (r"ساعة\s+وقلم.{0,20}110|110.{0,20}ساعة\s+وقلم", "Banned Watch+Pen 110 algebra riddle"),
    (r"حبلين.{0,30}45\s*دقيقة", "Banned uneven burning ropes 45m riddle"),
    (r"تقطيع.{0,20}كعكة.{0,20}أفقي", "Banned horizontal cake-cut gimmick"),
)
RIDDLE_PHRASE_HINTS = (
    r"ما الشيء الذي",
    r"كيف\؟$",
    r"كم شهرًا في السنة فيه 28",
    r"دجاجة واقفة على قدم",
)
RETIRED_IMPORTS = (
    "QuizBoard", "ShortBoard", "QuizEpisode", "QuizShort",
    "SaudiEpisode", "SaudiFull", "quiz/sets\"", "quiz/sets-dec",
    "studio3d", "DemoA_Editorial", "DemoB_NeoNoir", "DemoC_MotionLab",
    "Demo3D_GoldScale", "Episode3D_01", "\"three\"", "'three'",
    "colorGrid",
)


def err(msg: str) -> None:
    ERRORS.append(msg)


def warn(msg: str) -> None:
    WARNINGS.append(msg)


def check_question(ctx: str, q: dict, is_riddle_theme: bool, allow_open: bool) -> None:
    text = q.get("text", "")
    riddle = bool(q.get("riddle"))
    opts = q.get("options", [])
    ans = q.get("answer")
    ans_text = q.get("answerText")

    for pat, label in BANNED_PATTERNS:
        if re.search(pat, text):
            err(f"{ctx}: {label} → {text}")

    if is_riddle_theme and not riddle:
        err(f"{ctx}: inside riddle theme but missing `riddle: true` → {text}")

    if not riddle and opts:
        for pat in RIDDLE_PHRASE_HINTS:
            if re.search(pat, text):
                err(f"{ctx}: looks like a riddle but has options (must be `riddle: true, options: []`) → {text}")

    if riddle:
        if opts:
            err(f"{ctx}: HARD RULE VIOLATION — riddle has {len(opts)} options (must be []) → {text}")
        if ans not in (-1, None):
            err(f"{ctx}: riddle answer index must be -1 or null, got {ans!r}")
        if ans is not None and not (isinstance(ans_text, str) and ans_text.strip()):
            err(f"{ctx}: revealed riddle missing `answerText` → {text}")
        if ans is None and not allow_open:
            err(f"{ctx}: unexpected open (null answer) riddle")
    else:
        if len(opts) != 3:
            err(f"{ctx}: knowledge question must have exactly 3 options, got {len(opts)} → {text}")
        if ans is None:
            if not allow_open:
                err(f"{ctx}: knowledge question has null answer outside open slot")
        elif ans not in (0, 1, 2):
            err(f"{ctx}: invalid answer index {ans!r}")


def check_episodes() -> int:
    ep_files = sorted((ROOT / "remotion/saudi/quiz").glob("ep-*.ts"))
    if not ep_files:
        err("No active episode files found in remotion/saudi/quiz/ep-*.ts")
        return 0
    for ep_file in ep_files:
        src = ep_file.read_text(encoding="utf-8")
        m = re.search(r"= \{ \.\.\.(\{.*\}), voice:", src, re.S)
        if not m:
            err(f"{ep_file.name}: could not parse episode JSON payload")
            continue
        data = json.loads(m.group(1))
        ep_id = data["id"]
        voice_dir = ROOT / f"public/voice/{ep_id}"
        for k in ("h1", "h2", "h3", "like", "midlike", "bonus", "score"):
            if not (voice_dir / f"{k}.wav").exists():
                err(f"{ep_id}: missing voice WAV public/voice/{ep_id}/{k}.wav")
        total_q = 0
        for li, L in enumerate(data["levels"], 1):
            if not (voice_dir / f"l{li}.wav").exists():
                err(f"{ep_id}: missing level voice WAV public/voice/{ep_id}/l{li}.wav")
            is_riddle_seg = any(w in L.get("diff", "") for w in RIDDLE_THEMES)
            for q in L["qs"]:
                total_q += 1
                n = q["n"]
                check_question(f"{ep_id} Q{n}", q, is_riddle_seg, allow_open=False)
                for vk in (f"q{n}", f"a{n}"):
                    if not (voice_dir / f"{vk}.wav").exists():
                        err(f"{ep_id} Q{n}: missing voice WAV public/voice/{ep_id}/{vk}.wav")
        if total_q != 30:
            warn(f"{ep_id}: expected 30 questions, found {total_q}")
        # Bonus check
        b = data.get("bonus", {})
        if b.get("riddle") and b.get("options"):
            err(f"{ep_id} bonus: riddle bonus cannot have options")
    return len(ep_files)


def check_shorts() -> int:
    sets_file = ROOT / "remotion/saudi/quiz/sets-new.ts"
    if not sets_file.exists():
        err("Missing remotion/saudi/quiz/sets-new.ts")
        return 0
    src = sets_file.read_text(encoding="utf-8")
    count = 0
    for m in re.finditer(r'^\s*(qs\d+):\s*\{.*?theme:\s*(\{.*?\}),\s*sub:.*?\bqs:\s*(\[.*?\])\s*\},', src, re.M):
        count += 1
        sid, theme_s, qs_s = m.group(1), m.group(2), m.group(3)
        theme = json.loads(theme_s)
        qs = json.loads(qs_s)
        is_riddle_theme = any(w in theme.get("title", "") for w in RIDDLE_THEMES)
        voice_dir = ROOT / f"public/voice/{sid}"
        if not (voice_dir / "cta.wav").exists():
            err(f"{sid}: missing CTA voice WAV public/voice/{sid}/cta.wav")
        if len(qs) != 3:
            err(f"{sid}: Short must have 3 questions, got {len(qs)}")
        for i, q in enumerate(qs, 1):
            check_question(f"{sid} Q{i}", q, is_riddle_theme, allow_open=(i == len(qs) and int(sid[2:]) < 86))
            if not (voice_dir / f"q{q['id']}.wav").exists():
                err(f"{sid} Q{i}: missing voice WAV public/voice/{sid}/q{q['id']}.wav")
            if q.get("answer") is not None and not (voice_dir / f"a{q['id']}.wav").exists():
                err(f"{sid} Q{i}: missing answer WAV public/voice/{sid}/a{q['id']}.wav")
    if count == 0:
        err("No Short sets parsed from remotion/saudi/quiz/sets-new.ts")
    return count


def check_visual_riddles() -> int:
    vr_file = ROOT / "remotion/saudi/quiz/visual-riddles.ts"
    if not vr_file.exists():
        return 0
    src = vr_file.read_text(encoding="utf-8")
    count = 0
    for m in re.finditer(r"^\s*(vr\d+):\s*\{\s*\.\.\.(\{.*?\}),\s*voice:", src, re.M):
        count += 1
        vid, payload_s = m.group(1), m.group(2)
        item = json.loads(payload_s)
        if not item.get("riddle"):
            err(f"{vid}: visual riddle must have `riddle: true`")
        if item.get("options"):
            err(f"{vid}: HARD RULE VIOLATION — visual riddle has options (must be [])")
        if not str(item.get("answerText", "")).strip():
            err(f"{vid}: visual riddle missing `answerText`")
        scene_p = ROOT / "public" / item.get("scene", "")
        if not scene_p.exists():
            err(f"{vid}: missing scene image public/{item.get('scene')}")
        clue = item.get("clue", {})
        if not (0 <= float(clue.get("x", -1)) <= 100 and 0 <= float(clue.get("y", -1)) <= 100):
            err(f"{vid}: invalid clue coordinates {clue}")
    return count


def check_code_hygiene() -> None:
    plan_src = (ROOT / "remotion/saudi/plan.ts").read_text(encoding="utf-8")
    # Check photos referenced in plan.ts exist
    m = re.search(r"export const PHOTOS[^=]*=\s*\{([^}]*)\}", plan_src, re.S)
    if m:
        for ep, nums in re.findall(r"(\w+):\s*\[([^\]]*)\]", m.group(1)):
            for n in re.findall(r"\d+", nums):
                p = ROOT / f"public/photos/{ep}/q{n}.jpg"
                if not p.exists():
                    err(f"plan.ts PHOTOS.{ep}: missing photo public/photos/{ep}/q{n}.jpg")

    # Check active Remotion files have zero dead imports and zero whoosh/music_bed
    active_files = (
        list((ROOT / "remotion/saudi").glob("*.ts*"))
        + list((ROOT / "remotion/saudi/world2d").glob("*.ts*"))
        + [ROOT / "remotion/Root.tsx"]
    )
    for f in active_files:
        txt = f.read_text(encoding="utf-8")
        for bad in RETIRED_IMPORTS:
            if re.search(rf"from\s+[\"'][^\"']*{re.escape(bad)}", txt):
                err(f"{f.relative_to(ROOT)}: imports retired module `{bad}`")
        if f.name in ("QuizShow.tsx", "ShortShow.tsx", "VisualRiddleShort.tsx") or "world2d" in f.parts:
            if re.search(r"whoosh", txt, re.I) and not all("no whoosh" in line.lower() or "zero whoosh" in line.lower() for line in txt.splitlines() if "whoosh" in line.lower()):
                err(f"{f.relative_to(ROOT)}: references whoosh SFX (forbidden by RULES.md §2)")
            if "music_bed" in txt:
                err(f"{f.relative_to(ROOT)}: references music_bed (forbidden by RULES.md §2)")
            for pat, label in BANNED_PATTERNS:
                if re.search(pat, txt):
                    err(f"{f.relative_to(ROOT)}: {label}")


def check_v6_hygiene() -> int:
    """Enforce v6 constitution: Western numerals 0-9 only, pure v7 audio (no music/amb_*/whoosh), no letter-play."""
    v6_root = ROOT / "remotion/saudi/v6"
    if not v6_root.exists():
        return 0
    v6_files = sorted(list(v6_root.rglob("*.ts")) + list(v6_root.rglob("*.tsx")))
    brand_file = ROOT / "remotion/saudi/world2d/ChannelBrand2D.tsx"
    if brand_file.exists():
        v6_files.append(brand_file)

    eastern_re = re.compile(r"[٠١٢٣٤٥٦٧٨٩]")
    banned_audio_re = re.compile(r"""["'][^"'\n]*(?:amb_|brand_intro|brand_outro|music_bed|whoosh)[^"'\n]*["']""", re.I)

    for f in v6_files:
        txt = f.read_text(encoding="utf-8")
        rel = f.relative_to(ROOT)
        for bad in RETIRED_IMPORTS:
            if re.search(rf"from\s+[\"'][^\"']*{re.escape(bad)}", txt):
                err(f"{rel}: imports retired module `{bad}`")
        if eastern_re.search(txt):
            err(f"{rel}: contains Eastern Arabic-Indic digits (٠-٩); Western numerals 0-9 ONLY (RULES.md §3)")
        for line in txt.splitlines():
            s_line = line.strip()
            if s_line.startswith("//") or s_line.startswith("*") or s_line.startswith("/*"):
                continue
            for m in banned_audio_re.finditer(line):
                err(f"{rel}: references banned audio asset {m.group(0)} (pure v7 audio: zero music/amb_*/whoosh)")
        for pat, label in BANNED_PATTERNS:
            if re.search(pat, txt):
                err(f"{rel}: {label}")
    return len(v6_files)


LEGACY_PRE_V61_VOICE_IDS = {
    "v6_pipes", "v6_lock", "v6_match_swap", "v6_market_scale",
    "v6_library_pages", "v6_observatory_clock", "v6_gorge_crossing",
    "v6_courtyard_doors", "v6_lab_doubling", "v6_vault_chain",
    "v6_observatory_gears", "v6_episode_bridge", "v6_brand",
    "v6_ep1_bridges", "v6_ep1_harbor_pulley", "v6_ep1_greenhouse_siphon",
    "v6_ep1_workshop_saw", "v6_ep1_watermill_wheels", "v6_ep1_railway_tunnel",
    "v6_ep1_observatory_overlap", "v6_ep1_match_976", "v6_ep1_library_ibn_nafis",
    "v6_ep1_gorge_speed", "v6_ep1_lab_ice",
    "v6_brain_blitz", "v6_spot_diff", "v6_triple_level",
}
SCHOOL_PHYSICS_PATTERNS = (
    (r"السُّرْعَةُ\s+الْمُتَوَسِّطَة|السرعة\s+المتوسطة", "v6.1 Gate 0: banned school harmonic average speed problem"),
    (r"يَتَساوى\s+فيهِ\s+الشَّد|توزيع\s+الشد|الأواني\s+المستطرقة", "v6.1 Gate 0: banned school physics formula"),
)


def check_v61_voice_scripts() -> int:
    """Enforce v6.1 Script-First writing gates on all NEW v6_*.json voice scripts."""
    vdir = ROOT / "scripts/voice-lines"
    if not vdir.exists():
        return 0
    files = sorted(vdir.glob("v6_*.json"))
    eastern_re = re.compile(r"[٠١٢٣٤٥٦٧٨٩]")
    eye_guide_re = re.compile(r"دقّ?ق\s+في|انظر\s+إلى|ركّ?ز\s+على|انتبه\s+إلى")
    for f in files:
        vid = f.stem
        if vid in LEGACY_PRE_V61_VOICE_IDS:
            continue
        data = json.loads(f.read_text(encoding="utf-8"))
        full_txt = " ".join(str(v) for v in data.values())
        if eastern_re.search(full_txt):
            err(f"voice-lines/{f.name}: contains forbidden Eastern Arabic-Indic digits (٠-٩)")
        if eye_guide_re.search(full_txt):
            err(f"voice-lines/{f.name}: contains forbidden eye-guiding phrase before reveal")
        for pat, label in BANNED_PATTERNS + SCHOOL_PHYSICS_PATTERNS:
            if re.search(pat, full_txt):
                err(f"voice-lines/{f.name}: {label}")
        hook_words = len(str(data.get("hook", "")).split())
        setup_words = len(str(data.get("setup", "")).split())
        if hook_words > 16:
            err(f"voice-lines/{f.name}: hook too long ({hook_words} words > 16 max for <= 3s hook)")
        if (hook_words + setup_words) > 36:
            err(f"voice-lines/{f.name}: hook+setup too long ({hook_words + setup_words} words > 36 max for <= 9s Pre-Timer Cap)")
        cta = str(data.get("cta", ""))
        if cta and ("اضْغَطْ إِعْجاب" in cta or "اضغط إعجاب" in cta) and ("التَّعْليقات" not in cta and "التعليقات" not in cta and "؟" not in cta):
            err(f"voice-lines/{f.name}: generic subscribe-only CTA banned in v6.1 (add a comment-trigger question)")
    return len(files)


def check_publish_queue() -> None:
    pq = ROOT / "videos/publish-queue.json"
    if not pq.exists():
        return
    data = json.loads(pq.read_text(encoding="utf-8"))
    id_leak_re = re.compile(r"\b(vr\d+|m0\d|s2d_\d+|short_\d+|long_\d+|epv\d+|qs\d+)\b", re.I)
    for item in data.get("items", []):
        iid = str(item.get("id", "?"))
        yt = item.get("youtube", {})
        tt = item.get("tiktok", {})
        yt_title = str(yt.get("title", ""))
        tt_cap = str(tt.get("caption", ""))
        for field_name, val in (("youtube.title", yt_title), ("tiktok.caption", tt_cap)):
            if id_leak_re.search(val):
                err(f"publish-queue.json [{iid}] {field_name}: leaks internal ID → {val}")
            for pat, label in BANNED_PATTERNS:
                if re.search(pat, val):
                    err(f"publish-queue.json [{iid}] {field_name}: {label}")
        if "#Shorts" in tt_cap or "#fyp" in tt_cap.lower():
            err(f"publish-queue.json [{iid}] tiktok.caption: contains forbidden #Shorts or #fyp")
        if tt_cap and len(tt.get("hashtags", [])) != 4:
            err(f"publish-queue.json [{iid}] tiktok.hashtags: must have exactly 4 hashtags")
        clean_yt_title = yt_title.replace("#Shorts", "").strip()
        if len(clean_yt_title) > 60:
            warn(f"publish-queue.json [{iid}] youtube.title exceeds 60-char mobile safe limit ({len(clean_yt_title)} chars): {clean_yt_title}")


def main() -> None:
    ep_n = check_episodes()
    sh_n = check_shorts()
    vr_n = check_visual_riddles()
    check_code_hygiene()
    v6_n = check_v6_hygiene()
    v6_voice_n = check_v61_voice_scripts()
    check_publish_queue()
    for w in WARNINGS:
        print("WARN:", w)
    if ERRORS:
        print(f"\nRULES VALIDATION FAILED ({len(ERRORS)} error(s)):")
        for e in ERRORS:
            print("  ✗", e)
        sys.exit(1)
    print(f"OK: all rules passed ({ep_n} episode(s), {sh_n} Short set(s), {vr_n} visual riddle(s), {v6_n} v6 file(s), {v6_voice_n} v6 voice script(s), clean imports, media verified).")


if __name__ == "__main__":
    main()
