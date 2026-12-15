---
name: scene-visual-hierarchy
description: Use when laying out or judging any frame, cover, thumbnail, slide or UI so the viewer's eye goes to the right thing first and the screen feels easy to read — especially in short videos where every beat has one job. Gives the 5 rules of visual hierarchy, the 10 contrast levers ranked by strength, uniformity/cohesion rules, composition patterns (incl. right-to-left for Arabic), a per-beat primacy plan for puzzle/explainer Shorts, and a blur/squint check script.
---

# Scene Visual Hierarchy

**Visual hierarchy is the order in which the eye notices things: first, second, third.** Good hierarchy tells the eye where to start and where to go next, so the screen feels easy. Bad hierarchy makes everything shout at once and tires the viewer.

Source: DesignSpo, *The Beginner's Guide to Visual Hierarchy*, adapted for motion Shorts. Pair this skill with `scene-color-harmony`: colour supplies one of the levers, and hierarchy decides where it is spent.

## 1. The five rules
1. **Hierarchy leads the viewer.** Decide the reading order before you design.
2. **Few things come first.** Only **one** element is primary. A few are secondary. Most of the frame stays calm and uniform.
3. **No hierarchy without contrast.** Something comes first only because it differs from everything around it.
4. **Uniformity gives structure.** Things of the same type share the same values (size, weight, colour, radius, spacing).
5. **Composition places the order on a path the eye already follows.**

## 2. The 10 contrast levers (strongest first)

| # | Lever | Rule for us |
|---|---|---|
| 1 | **Motion** | The strongest lever. Use it to nudge the eye, then settle. Only the hero (or the thing being solved) moves noticeably; background motion stays subliminal (slow drift, dust). Never two strong motions at once. |
| 2 | **Task information** | The eye hunts for what it needs: in a puzzle, the question and the choices (numbered options, the rule). Make those trivially easy to find. |
| 3 | **Focal point / empty space** | Leave breathing room around the hero. A crowded frame looks like *Where's Waldo* and loses primacy. |
| 4 | **Faces** | A face (even a cartoon mascot) grabs the eye before anything else. Keep faces small and away from the hero, and off-screen when the answer appears unless they react *after* it. |
| 5 | **Colour** | Push values apart: light on dark, or a hue against its opposite. Text needs ≥ 4.5 : 1. **Red is the most attention-grabbing hue**, so reserve it for "wrong / danger" moments. |
| 6 | **Size** | Relative. Make the headline only a little bigger than the body. If everything is big, nothing is. |
| 7 | **Weight** | Bolder strokes or text guide scanning without shouting. Good for a keyword in a caption. |
| 8 | **Imagery** | A supporting picture adds context. Many images, or irrelevant ones, destroy primacy. |
| 9 | **Extra element** | A tag, ring, border or badge on one item of a uniform set makes it stand out (the winning key's green ring). |
| 10 | **Misalignment** | One item out of line draws the eye. Use it once, on purpose. |

## 3. Uniformity (cohesion)
- Repeated items (options, keys, cups, cards) are identical in size, spacing, label style and colour. They may differ **only** in the feature the puzzle asks about. That way the difference *is* the puzzle, not noise.
- UI is consistent across the whole video: one headline style, one badge style, one caption style, one timer position.
- If you change one value of a type, change it on every member of that type.

## 4. Composition paths
- **Top → bottom** in every language. In vertical video: headline on top, hero in the middle, caption and timer below.
- **Arabic and RTL:** the horizontal reading order is **right → left**. Mirror the Z and F patterns:
  - first item at top-right;
  - numbered options ordered so the reading direction is clear (1 at the right, or a vertical stack 1→3 top to bottom);
  - a mixed Arabic/number caption must read correctly in RTL.
- **Z pattern** (sparse frames, covers): top-right headline → hero across the middle → bottom-left call or rule.
- **F pattern** (text-heavy slides): headline, then lines scanned from the right edge.
- **Context before content:** the viewer needs the question (headline) to understand the hero, so the headline appears first even though the hero is "more important".

## 5. Per-beat primacy plan (puzzle and explainer Shorts)
Write one line per beat before building: **1st → 2nd → 3rd**, and which lever makes the 1st win.

| Beat | 1st | 2nd | 3rd | Lever for the 1st |
|---|---|---|---|---|
| Hook (0–3 s) | Headline (question) | Hero + choices | Host face (small) | Size + position + entry motion |
| Setup | The rule / mechanism on the hero (close-up) | Rule badge | Background | Camera push (motion) + empty space |
| Timer | Hero + choices (no new motion) | Timer ring | Nothing else | Calm: remove motion so the eye can think |
| Reveal | The moving answer (key turning, water flowing) | Success colour / ring | Caption keyword | Motion + colour (green) |
| Wrong options | The mark on what fails | Red keyword in caption | Hero | Red + extra element (ring) |
| CTA | Caption | Host face | Hero (settled) | Weight + host reaction |

Check each beat: **does anything compete with the 1st?** If so, demote it (smaller, slower, muted or later).

## 6. Workflow
1. Write the per-beat primacy plan (§5).
2. Choose the lever for each 1st and remove levers from everything else.
3. Make repeated items uniform (§3).
4. Place things on the reading path (§4, RTL-aware).
5. **Squint check:** run `python -I scripts/squint.py <frame.png> [more.png ...]` (in this skill folder). It writes a blurred greyscale version of each frame plus a heat map of the strongest contrast. The brightest blob must sit on the intended 1st element. If it lands elsewhere (a lamp, the host, a gold prop), demote that thing. Since 2026-12-13 the heat map also adds **detail density** (fine edges at half resolution), so thin line-art heroes (matchsticks, wires, text) are no longer invisible to it; `--no-detail` gives the old contrast-only map. With detail on, the headline may legitimately win in setup frames — then judge the hero against everything *except* the headline. A big light window / sky with dark muntins is a classic contrast trap: lower its value and chroma (dusk, not noon) before touching the hero.
6. **Checklist per key frame:**
   - [ ] Exactly one 1st element; it wins on at least two levers.
   - [ ] Only the 1st moves noticeably right now.
   - [ ] Empty space around the 1st.
   - [ ] Faces are not competing with the answer.
   - [ ] Red appears only for "wrong / danger"; the success colour only for the answer.
   - [ ] Repeated items are uniform apart from the puzzle feature.
   - [ ] The reading path is clear (top → bottom, right → left for Arabic).
   - [ ] The squint check lands on the 1st.
