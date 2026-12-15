#!/usr/bin/env python3
"""Universal Killer Hook & Retention Script Linter (killer-hook-retention skill).

Zero external dependencies (Python 3.9+ stdlib only). Works on:
  - Structured JSON scripts (blocks[].lines[], blocks[].vo_line, scenes[], segments[])
  - Plain-text or Markdown scripts (.txt, .md)
  - English and Arabic scripts

Usage:
  python audit_retention.py --script path/to/script.json --format short-30
  python audit_retention.py --script path/to/script.txt --format short-60 --caption-hook "WHY THEY BANNED BEARDS"
  python audit_retention.py --script path/to/script.json --format short-30 --json
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

WORD_RE = re.compile(r"[^\W_]+(?:[-'’][^\W_]+)*", re.UNICODE)
SENTENCE_SPLIT_RE = re.compile(r"[.!?؟]+(?:\s|$)", re.UNICODE)

# Banned throat-clearing openers (English + Arabic)
THROAT_CLEAR_PATTERNS = [
    r"^\s*in\s+this\s+video\b",
    r"^\s*today\s+(?:we(?:'re|\s+are|\s+will)?|i(?:'m|\s+am|\s+will)?)\b",
    r"^\s*did\s+you\s+know\b",
    r"^\s*have\s+you\s+ever\s+wondered\b",
    r"^\s*welcome\s+back\b",
    r"^\s*hey\s+(?:guys|everyone|friends)\b",
    r"^\s*in\s+the\s+year\s+\w+",
    r"^\s*throughout\s+history\b",
    r"^\s*let'?s\s+talk\s+about\b",
    r"^\s*في\s+هذا\s+الفيديو\b",
    r"^\s*هل\s+تعلم\b",
    r"^\s*اليوم\s+(?:سنتحدث|سنتعرف|سأشرح)\b",
    r"^\s*أهلاً\s+بكم\b",
    r"^\s*مرحباً\s+بكم\b",
]

# Retention-cliff closing signals (Shorts/Reels instant swipe triggers)
OUTRO_CLIFF_PATTERNS = [
    r"\bthanks?\s+for\s+watching\b",
    r"\bdon'?t\s+forget\s+to\s+(?:like|subscribe|follow)\b",
    r"\blike\s+and\s+(?:subscribe|follow)\b",
    r"\bfollow\s+for\s+more\b",
    r"\bsubscribe\s+for\s+more\b",
    r"\bin\s+conclusion\b",
    r"\bto\s+sum\s+up\b",
    r"\bso\s+that'?s\s+why\b",
    r"\band\s+that'?s\s+the\s+story\b",
    r"\bsee\s+you\s+(?:next\s+time|in\s+the\s+next)\b",
    r"شكراً\s+للمشاهدة",
    r"لا\s+تنس(?:ى|وا)?\s+(?:الاشتراك|الإعجاب|المتابعة)",
    r"في\s+الختام",
    r"وهكذا\s+نرى",
]

# Flat chronology ("and then...") vs causal friction ("but / therefore")
FLAT_CHRONOLOGY_RE = re.compile(
    r"\b(?:and\s+then|after\s+that|next\s+they|later\s+on|afterwards)\b|ثم\s+بعد\s+ذلك|وبعد\s+ذلك",
    re.IGNORECASE | re.UNICODE,
)
CAUSAL_FRICTION_RE = re.compile(
    r"\b(?:but|except|so|until|instead|yet|however|wait|forced|banned|trapped|saved|because|refused|unless)\b|"
    r"لكن|إلا\s+أن|حتى|لذلك|فـ|انتظر|ممنوع",
    re.IGNORECASE | re.UNICODE,
)
DANGLING_TTS_END_RE = re.compile(
    r"(?:\.{3}|…)\s*$|\b(?:because|which\s+is\s+why|so\s+that|and\s+that'?s\s+how|asking|saying)\s*$",
    re.IGNORECASE | re.UNICODE,
)

FORMAT_LIMITS = {
    "short-15": {"hook_max_words": 9,  "hook_warn_words": 7,  "caption_max": 6, "require_loop": True},
    "short-30": {"hook_max_words": 12, "hook_warn_words": 9,  "caption_max": 6, "require_loop": True},
    "short-60": {"hook_max_words": 13, "hook_warn_words": 10, "caption_max": 7, "require_loop": True},
    "long-form": {"hook_max_words": 18, "hook_warn_words": 14, "caption_max": 8, "require_loop": False},
}


def words_of(text: str) -> list[str]:
    return WORD_RE.findall(text or "")


def first_sentence(text: str) -> str:
    parts = [p.strip() for p in SENTENCE_SPLIT_RE.split((text or "").strip()) if p.strip()]
    return parts[0] if parts else (text or "").strip()


def load_segments(script_path: Path) -> tuple[list[str], dict[str, Any]]:
    raw = script_path.read_text(encoding="utf-8-sig").strip()
    meta: dict[str, Any] = {}
    if script_path.suffix.lower() == ".json":
        data = json.loads(raw)
        if not isinstance(data, dict):
            raise ValueError("JSON script root must be an object")
        meta["title"] = data.get("title", "")
        meta["hook_caption"] = data.get("hook_caption") or data.get("caption_hook") or ""
        blocks = data.get("blocks") or data.get("scenes") or data.get("segments") or []
        segments: list[str] = []
        for blk in blocks:
            if isinstance(blk, str):
                if blk.strip():
                    segments.append(blk.strip())
            elif isinstance(blk, dict):
                if isinstance(blk.get("lines"), list) and blk["lines"]:
                    txt = " ".join(str(x.get("text", "")).strip() for x in blk["lines"] if isinstance(x, dict) and x.get("text"))
                    if txt.strip():
                        segments.append(txt.strip())
                else:
                    txt = str(blk.get("vo_line") or blk.get("text") or blk.get("narration") or "").strip()
                    if txt:
                        segments.append(txt)
        return segments, meta

    # Plain-text / Markdown: split into paragraphs, strip markdown headings/bullets
    chunks = re.split(r"\n\s*\n+", raw)
    segments = []
    for ch in chunks:
        lines = []
        for ln in ch.splitlines():
            s = ln.strip()
            if not s or s.startswith("#"):
                continue
            s = re.sub(r"^[-*•]\s+", "", s)
            s = re.sub(r"^[A-Za-z0-9_\u0600-\u06FF ]{1,20}:\s*", "", s)
            if s:
                lines.append(s)
        if lines:
            segments.append(" ".join(lines))
    return segments, meta


def audit_script(
    segments: list[str],
    fmt: str,
    caption_hook: str = "",
    min_score: int = 80,
) -> dict[str, Any]:
    lim = FORMAT_LIMITS[fmt]
    errors: list[str] = []
    warnings: list[str] = []
    passes: list[str] = []
    score = 100

    if not segments:
        return {
            "pass": False,
            "score": 0,
            "format": fmt,
            "errors": ["Script contains zero readable spoken segments."],
            "warnings": [],
            "passes": [],
        }

    full_text = " ".join(segments)
    opening_seg = segments[0]
    opening_sent = first_sentence(opening_seg)
    opening_words = words_of(opening_sent)
    closing_seg = segments[-1]

    # 1. Throat-clearing check (Blocking)
    throat_hit = None
    for pat in THROAT_CLEAR_PATTERNS:
        if re.search(pat, opening_seg, re.IGNORECASE | re.UNICODE):
            throat_hit = pat
            break
    if throat_hit:
        errors.append(f"Throat-clearing opener detected in opening line ({opening_sent!r}) — cut preamble and start mid-crisis or mid-contrast.")
        score -= 25
    else:
        passes.append("Zero throat-clearing preamble on opening line.")

    # 2. Cold-open sentence length & hook punch
    if len(opening_words) > lim["hook_max_words"]:
        errors.append(
            f"Opening sentence is {len(opening_words)} words ({opening_sent!r}) — exceeds {lim['hook_max_words']}-word max for {fmt}."
        )
        score -= 20
    elif len(opening_words) > lim["hook_warn_words"]:
        warnings.append(
            f"Opening sentence is {len(opening_words)} words ({opening_sent!r}) — tighten to <= {lim['hook_warn_words']} words for faster 1-second comprehension."
        )
        score -= 5
    else:
        passes.append(f"Punchy cold open ({len(opening_words)} words <= {lim['hook_warn_words']} target).")

    # 3. 5th-grade readability check on opening hook (Latin scripts)
    latin_open = [w for w in opening_words if re.fullmatch(r"[A-Za-z'-]+", w)]
    if latin_open:
        long_words = [w for w in latin_open if len(w) >= 10]
        if len(long_words) >= 2:
            warnings.append(
                f"Heavy/complex words in 0-3s hook ({', '.join(long_words)}) — simplify to 5th-grade vocabulary for instant scroll-stop."
            )
            score -= 6
        else:
            passes.append("5th-grade vocabulary clarity on 0-3s hook.")

    # 4. On-screen text hook length (if provided)
    if caption_hook.strip():
        cap_words = words_of(caption_hook)
        if len(cap_words) > lim["caption_max"]:
            warnings.append(
                f"Text hook caption has {len(cap_words)} words ({caption_hook!r}) — cap at 3-{lim['caption_max']} words for 1-second Mute Test readability."
            )
            score -= 8
        else:
            passes.append(f"Mute-Test text hook concise ({len(cap_words)} words).")

    # 5. "But / Therefore" causality vs flat "And then..."
    flat_hits = FLAT_CHRONOLOGY_RE.findall(full_text)
    causal_hits = CAUSAL_FRICTION_RE.findall(full_text)
    if flat_hits:
        warnings.append(
            f"Flat chronological connector(s) detected ({', '.join(sorted(set(flat_hits)))}) — replace with 'But / Except / So / Until' causal friction."
        )
        score -= 8 * min(2, len(flat_hits))
    if not causal_hits and len(segments) >= 2:
        warnings.append("No explicit causal/tension pivot cues ('but', 'except', 'so', 'wait', 'until') found across segments — check for flat trivia pacing.")
        score -= 8
    else:
        passes.append(f"Causal friction / tension cues present ({len(causal_hits)} hit(s)).")

    # 6. Mid-video Re-Hook presence (when >= 3 segments)
    if len(segments) >= 3:
        mid_text = " ".join(segments[1:-1])
        mid_cues = CAUSAL_FRICTION_RE.findall(mid_text)
        has_question_or_excl = ("?" in mid_text or "؟" in mid_text or "!" in mid_text)
        if mid_cues or has_question_or_excl:
            passes.append("Mid-video Re-Hook / escalation cue detected in middle act(s).")
        else:
            warnings.append("Middle act(s) lack a sharp Re-Hook pivot or tension question — risk of mid-video slump.")
            score -= 10

    # 7. Outro / Retention-Cliff detector (Blocking on Shorts)
    outro_hits = [pat for pat in OUTRO_CLIFF_PATTERNS if re.search(pat, closing_seg, re.IGNORECASE | re.UNICODE)]
    if outro_hits:
        msg = f"Retention-cliff closing phrase detected in final segment ({closing_seg!r}) — remove outro/CTA signal to stop early swipes."
        if lim["require_loop"]:
            errors.append(msg)
            score -= 25
        else:
            warnings.append(msg)
            score -= 10
    else:
        passes.append("Zero swipe-inducing outro / CTA cliff phrases.")

    # 8. TTS-unsafe dangling fragment check for Seamless Loops
    if lim["require_loop"] and DANGLING_TTS_END_RE.search(closing_seg.strip()):
        warnings.append(
            f"Final segment ends on a dangling/ellipsis fragment ({closing_seg[-40:]!r}) — AI TTS may drop pitch unnaturally; prefer a complete circular trigger (Loop Pattern L1/L2)."
        )
        score -= 8
    elif lim["require_loop"]:
        passes.append("Closing sentence is grammatically complete & TTS-loop safe.")

    score = max(0, min(100, score))
    passed = (len(errors) == 0) and (score >= min_score)

    return {
        "pass": passed,
        "score": score,
        "min_score": min_score,
        "format": fmt,
        "segment_count": len(segments),
        "total_words": len(words_of(full_text)),
        "opening_sentence": opening_sent,
        "opening_words": len(opening_words),
        "errors": errors,
        "warnings": warnings,
        "passes": passes,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Universal Killer Hook & Retention Script Linter")
    ap.add_argument("--script", required=True, type=Path, help="Path to script (.json, .txt, or .md)")
    ap.add_argument("--format", choices=tuple(FORMAT_LIMITS), default="short-30")
    ap.add_argument("--caption-hook", type=str, default="", help="Optional Frame-0 on-screen text hook to check")
    ap.add_argument("--min-score", type=int, default=80, help="Minimum passing score (default: 80; Ordinary Ages uses 90)")
    ap.add_argument("--json", action="store_true", help="Emit machine-readable JSON")
    args = ap.parse_args()

    segments, meta = load_segments(args.script)
    cap = args.caption_hook or str(meta.get("hook_caption") or "")
    report = audit_script(segments, args.format, caption_hook=cap, min_score=args.min_score)

    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        status = "PASS" if report["pass"] else "FAIL"
        print(f"KILLER HOOK & RETENTION AUDIT: {status} | Score: {report['score']}/100 | Format: {report['format']} | Words: {report['total_words']}")
        print(f"  Opening ({report['opening_words']}w): {report['opening_sentence']!r}")
        for p in report["passes"]:
            print(f"  [OK]   {p}")
        for w in report["warnings"]:
            print(f"  [WARN] {w}")
        for e in report["errors"]:
            print(f"  [FAIL] {e}")

    return 0 if report["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
