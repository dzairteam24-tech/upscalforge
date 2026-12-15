---
name: v6-youtube-packaging
description: Creates YouTube and TikTok packaging for finished «شغّل مخك» v6 Shorts and Long Episodes — covers (V6Cover), A/B/C Long thumbnails (LongThumbPro), Arabic titles, descriptions, chapters, hashtags, and publish-queue.json entries. Enforces zero spoilers, Western numerals (0-9), no options on riddles, TikTok 3:4 safe zones, and explicit owner approval before publishing. Use when packaging, titling, writing descriptions/chapters, or preparing thumbnails/covers.
---

# «شغّل مخك» — v6 YouTube & TikTok Packaging

Packaging and publishing prep for finished `v6` videos (`4-المحرك/RULES.md` §5–§6).

## 1. Hard Packaging Rules
1. **100% Truthful & Zero Spoilers:** Every title, cover, and thumbnail promises only what the video actually delivers. NEVER reveal the answer in titles, thumbnails, covers, tags, or the opening two lines of descriptions.
2. **NO «فخاخ» / «خدع» labels** and **NO fake percentages** («99% يفشلون») without real data.
3. **NO answer options (`أ / ب / ج`)** on any riddle thumbnail or cover.
4. **Western Numerals ONLY (`0-9`):** Never use Eastern Arabic-Indic digits (`٠-٩`) in titles, covers, thumbnails, chapters, or descriptions.
5. **Modern Standard Arabic (فصحى):** Clear, engaging فصحى; never leak internal IDs (`v6_lock`, `short_22`, `long_01`, etc.) into public titles or captions.
6. **Publishing Safety Gate:** ALWAYS obtain explicit owner approval AND confirm `"made for kids": false` («ليست مخصّصة للأطفال») before any upload or schedule action.

## 2. Shorts Packaging (`9:16` — YouTube Shorts + TikTok)
- **Cover (`V6Cover` in `remotion/saudi/v6/Cover.tsx`):**
  - Exact pre-reveal scene artwork from the video, borderless `BrandTag` centered at top, headline + rule pill inside TikTok's **`3:4` safe zone (`y = 320..1520`)**.
  - Save matching cover to `2- الصور/أغلفة تيك توك/short_<NN>.jpg` and `2- الصور/الصور المصغرة/short_<NN>.jpg`.
- **YouTube Shorts:**
  - Title `≤ 60` chars (core hook + constraint in first `45` chars) + `#Shorts`.
  - Concise `2–3` line description + `3–4` niche Arabic hashtags, `6–8` spoiler-free tags.
  - Link weekly Shorts to Friday's Long Episode via Related Video.
- **TikTok:**
  - Line 1: curiosity hook (`55–70` chars) → Line 2: short CTA → **exact 4 targeted Arabic hashtags** (ZERO `#Shorts`, ZERO `#fyp`).

## 3. Long Episode Packaging (`16:9` — 8–9 min, 6 Worlds)
- **A/B/C Thumbnails (`LongThumbPro.tsx`):**
  - Generate **3 distinct variants** (`long_<NN>_A.jpg`, `long_<NN>_B.jpg`, `long_<NN>_C.jpg`) in `2- الصور/الصور المصغرة/` for YouTube Studio `Test & Compare`.
  - 1 clear focal point, `0–3` Arabic words max (`0-9` digits), zero human faces, clean bottom-right clearance (`x > 1060, y > 610`) for YouTube's timestamp badge.
- **Chapters:**
  - Compute exact timestamps directly from the episode plan (`00:00` first, at least 3 timestamps in ascending order, each `≥ 10 s`, chapter titles `3–5` words each without spoiling answers).
- **Official YouTube Policy Check:**
  - Keep official YouTube Help guidance separate from creator opinion; check [references/official-guidance.md](references/official-guidance.md) for current limits.

## 4. Queue & Automated Validation
- Update `4-المحرك/videos/publish-queue.json` (via `scripts/build-publish-packs.py` or structured update).
- Run `python -I -X utf8 scripts/validate-rules.py` and verify zero errors/warnings on `publish-queue.json`.
