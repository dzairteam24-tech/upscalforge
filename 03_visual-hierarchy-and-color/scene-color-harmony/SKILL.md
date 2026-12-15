---
name: scene-color-harmony
description: Use when choosing, fixing or judging the colours of any visual — video scenes, motion graphics, illustrations, thumbnails, slides, UI mockups — especially when the owner says colours look "bad", "cheap", "tiring", "not harmonious" or wants a scene that rests the viewer's eye. Gives a colour-harmony method (hue, saturation, luminosity, temperature, psychology, analogous / monochromatic / complementary groups) turned into concrete rules, a palette recipe, a QA checklist and a palette checker script.
---

# Scene Colour Harmony

This skill gives a calm, harmonious palette that **rests the eye**. The viewer looks at the hero, not at a fight between colours.

The method follows colour-theory practice for photography (Pat Kay, *Color Theory — Visual Patterns #4*). I turned it into rules for illustrated and motion scenes.

## 1. The four controls of a colour

| Term | Meaning | What it does to the eye |
|---|---|---|
| **Hue** | Which colour (the angle on the wheel). | Sets the meaning (see §2). |
| **Saturation** (chroma) | Intensity, from vivid to muted. | High saturation pulls attention and tires the eye. Spend it on one thing only. |
| **Luminosity** (lightness) | How light or dark the colour is. | Builds depth and readability. Adding white makes a colour lighter and less saturated. Adding black makes it darker and richer. |
| **Temperature** | Warm (toward orange) or cool (toward blue). | Warm advances and feels close and inviting. Cool recedes and feels calm and far. |

Work in **OKLCH** (L = lightness, C = chroma, H = hue) so lightness steps look even. Screens are RGB/sRGB: light adds up to white, so a glowing colour on a dark ground reads brighter than its number.

## 2. Colour psychology (choose the hue for its job)

| Hue | Meaning | Common uses |
|---|---|---|
| Red | Danger, passion, energy, love. | Errors, blocked, wrong, warning. |
| Orange | Creativity, friendliness, confidence. | Warm key light, playful accent. |
| Yellow / gold | Warning, optimism, prosperity. | Brand, rules, attention. |
| Green | Health, nature, freshness, luck. | Correct answer, success. |
| Blue | Calm, trust, reliability. | Backgrounds, water, cold. |
| Purple | Luxury, wealth, comfort. | Night, magic, premium. |
| Black | Contrast: sophistication, power. | Depth. Avoid pure `#000`. |
| White | Clean, pure, simple. | Highlights and text. Avoid big areas of pure `#FFF`. |

Culture changes meanings, so always state the meaning you intend. **One colour = one meaning** across the whole video, scene and text alike. If green means "correct", nothing decorative is green.

## 3. The three harmony groups (pick one per scene)

1. **Monochromatic.** One key hue at several saturations and lightnesses.
   - The calmest and easiest option.
   - Use it for the world (walls, floor, furniture).
2. **Analogous.** Three or more hues fanned evenly, 20–40° apart, around one middle hue.
   - Feels natural, like sunsets, sky gradients or the sea.
   - Use it for skies, light gradients and soft depth.
3. **Complementary.** A key hue plus its opposite (about 180°).
   - Strong contrast that grabs the eye. Teal and orange is the classic cinema pair.
   - Use it only to separate the hero from the world.

**Standard recipe (use this unless you have a reason not to):**
- **World:** a monochromatic or analogous cool or neutral ramp, low chroma (C ≤ 0.04–0.06).
- **Key light:** warm and soft, an analogous orange/amber glow at low opacity.
- **Hero:** the complementary or contrasting accent, and the **only** high-chroma area (C 0.12–0.20).
- **Meaning colours:** red for wrong and green for right, used only at the moments they mean something.

## 4. Eye-comfort rules (these make a scene restful)

1. **60-30-10.** About 60 % dominant neutral (world), 30 % secondary (furniture and mid-ground in the same family), 10 % accent (hero and UI meaning colours).
2. **Saturation budget.** One saturated area per frame. Everything else is muted. Two vivid colours fighting is the main cause of "ugly" and "tiring".
3. **The hero's hue never shares a family with the background.** Wood on wood or blue water on a blue wall disappears. Shift the world's hue, or make the hero complementary.
4. **Lightness does the work.** Check the frame in greyscale. The hero must still stand out by value alone, and fg / mid / bg must be three distinct lightness bands.
5. **Split temperature.** Warm light with cool shadows (or the reverse) gives depth without adding new hues.
6. **No pure extremes.** Darkest about L 0.15–0.20 (tinted toward the world hue). Brightest text about L 0.95, warm off-white such as `#F5F1EA`. Large areas of pure black or white look cheap and cause glare.
7. **Tint neutrals.** Greys lean toward the world hue (blue-grey, warm grey), never dead grey.
8. **Background props stay neutral.** No rainbow of decorations. Props in the dominant ramp, ±1 lightness step.
9. **Text contrast.** At least 4.5 : 1 against what is behind it; use a soft glass panel or shadow when needed. Text colour follows the same meaning rules.
10. **Calm saturation over time.** Keep the frame calm and let saturation rise only at the payoff (reveal, success glow), then calm down again.

## 5. Workflow

1. **Intent.** Write one line: the scene's mood (3 adjectives) and what the hero is.
2. **Pick the group.** Monochromatic, analogous or complementary (§3). Name the key hue and the hero hue.
3. **Build the ramp.** Five lightness steps of the world hue at low chroma, plus 1–2 warm-light tints, the hero accent and the meaning colours. Ten swatches at most.
4. **Run the checker:** `python -I scripts/palette_check.py "#hex,#hex,..." --hero "#hex" --bg "#hex"` (in this skill folder). Fix every FAIL. Pass the hero inside the palette too: the checker now fails any **hero twin** — a background swatch within ΔL < 0.08, ΔC < 0.03 and Δhue < 20° of the hero (e.g. a tan wood shaving next to tan matchsticks). Pass only **opaque surface colours** — key-light / glow tints at low opacity (e.g. a 0.18 warm glow) are meant to echo the hero and are not twins.
5. **Render one still,** then view it in colour and in greyscale (`ffmpeg -i f.png -vf hue=s=0 g.png`). Squint test: the first thing you see must be the hero.
6. **QA checklist:**
   - [ ] One saturated area per frame.
   - [ ] The hero is in a different hue family from the background.
   - [ ] fg / mid / bg are readable in greyscale.
   - [ ] Each colour has one meaning; red and green appear only when they mean something.
   - [ ] No pure `#000` or `#FFF` areas; neutrals are tinted.
   - [ ] Text contrast is at least 4.5 : 1.
   - [ ] Warm light and cool shadow (or the reverse), applied consistently.
   - [ ] The whole palette is ≤ 10 swatches.
7. **Training habit** (from the reference): give each world **one** key colour for a whole series. Repeating one colour builds a library of compositions you can recall quickly. Pair it with its complement only where the story needs it (red wall + green coat).

## 6. Common fixes

| Symptom | Fix |
|---|---|
| "Colours are bad / cheap" | Too many saturated hues. Mute the world (C ≤ 0.05) and keep one accent. |
| Hero blends in | Same hue family as the background. Rotate the world 120–180° away, or darken it. |
| Scene is tiring | Saturation or contrast too high everywhere, or pure white areas. Lower chroma, tint neutrals, soften highlights. |
| Flat, no depth | One lightness band only. Add value steps and warm-light / cool-shadow. |
| Muddy | Desaturated warm and cool mixed in mid-tones. Choose one temperature for the world. |
| Red / green confusion | A colour has two meanings. Remove decorative red and green. |
