# v6 Art Direction — Colour, Type & Restraint (2026-12-13)

These rules were written with the `motion-art-direction`, `better-colors`, `better-typography` and `illustration-style` skills, after the owner judged the colours poor and the design not elegant enough.

## 1. Diagnosis of the pilot (before)

- **The wall and the water were both teal/cyan.** The hero colour therefore had nothing to stand out against.
- **Seven or more saturated hues were competing:** rainbow flasks, a rainbow poster, orange brass, cyan window, green flask, red cap, coral X, green ring and gold UI. Texture props were as loud as the hero.
- **Colour meanings were inconsistent:**
  - Red cap, coral X and the coral caption word all meant "blocked", but they were three different reds.
  - Gold was used both for "constraint" in the UI and for "pipe" in the scene.

## 2. Colour system (per world)

| Ramp | Count | Lab world values | Job |
|---|---|---|---|
| Neutral (cool slate, one hue held across the ramp) | 1 | wall `#283142 → #161B26`, counter `#4B5668 → #353F50`, cabinet `#222A37`, floor `#10141B` | 85% of the frame: room, furniture, glass outlines |
| Hero accent | 1 | water `#3EC6F0` | Used only by the thing the puzzle is about |
| Warm key light | texture | `#FFD7A3` at ≤ 0.2 opacity | Window light and glows: the warm/cool contrast that makes the scene look expensive |
| Material | 1 | brushed brass `#EAD6A8 → #B48E57 → #6A5233` (low chroma) | Pipes and fittings; never brighter than the hero |
| Danger | status | `#E5484D` | "Blocked/wrong", everywhere: cap, ✗ marks and caption word |
| Success | status | `#46C48A` | The answer ring and the answer caption word, nowhere else |

### Rules
- **One colour, one meaning, across the scene and the UI.** A word coloured red in the caption must match the red object on screen.
- **Texture props** (shelves, posters, flasks, microscope) use only neutral steps plus at most one muted tint (chroma ≤ 0.05). They never carry a status colour or the hero colour.
- **The hero colour stands apart from the neutral.** Keep its hue at least 60° from the neutral hue, or its chroma at least 0.12 above it. Same-family backgrounds are banned.
- **Each future world gets its own neutral hue and one hero accent.** Danger and success stay the same channel-wide.

## 3. Typography

| Role | Font | Weight | Size 9:16 / 16:9 | Line-height | Colour |
|---|---|---|---|---|---|
| Cover headline | Alexandria | 800 | 80–84 | 1.3 | ivory `#F5F1EA`, dual soft shadow (`0 6px 26px`, `0 2px 6px`) |
| Headline (the question) | Alexandria | 800 | 54 / 46 | 1.32 | ivory `#F5F1EA`, soft shadow only |
| Rule badge / pill | Alexandria | 700 | 30 / 24 (cover 44) | 1.3–1.35 | ivory, with a meaning-coloured dot; generous vertical padding (`≥ 14px` on cover) so Arabic dots (`ي`) and tashkeel (`ُّ`) stay inside the rim |
| Caption (keywords only) | Alexandria | 700 | 44 / 36 | 1.38 | ivory; one keyword in a meaning colour |
| Numbers on props & timer | Alexandria | 800–900 | — | — | ivory on slate disc; `tabular-nums` on countdowns |

- **Strictly `letter-spacing: 0` on Arabic** (connected script breaks if tracked).
- **Arabic-safe leading (`≥ 1.3`):** Latin display leading (`1.1–1.2`) causes Arabic upper dots/tashkeel and lower descenders (`ر و ي ق`) to collide across lines or clip pill borders. Always add `lang="ar"` and `text-wrap: balance` on multi-line headings/captions.
- **No inner strokes or hard 4 px offset drop shadows** (strokes choke Arabic letter counters like `م ه ط` at 15 % mobile thumbnail scale). Use soft layered depth shadows or glass scrims.
- Glass panels use a neutral 12 % white border. Gold borders are gone, because gold no longer carries a meaning.

## 4. Motion language

The motion personality is **Premium (calm–soft)**.

- Easing: `easeIO` (0.4, 0, 0.2, 1) for camera moves and entrances.
- Base unit: 0.4 s. Camera moves take 0.8–1.2 s.
- Transitions: camera moves within one continuous world. No wipes, no spins.
- Restraint:
  - There is one "wow" per piece: the answer lighting up.
  - Background motion stays subliminal (motes, bubbles).
  - Text never moves while it is being read.

## 5. Per-world palettes (applied 2026-12-13, all 8 worlds)
| World | Neutral (OKLCH hue · max chroma) | Hero accent that must pop | Warm key light |
|---|---|---|---|
| Workshop | cool slate 235° · 0.028 | matchsticks (wood + red heads) | sunset window, pendant lamp |
| Lab | slate 255° · 0.03 | water `#3EC6F0` | dusk window |
| Vault | grey-teal 215° · 0.03 | gold `#E2A43A` on the hero only (dial); floor bars muted brass `#7E7258` | ceiling spots |
| Observatory | indigo 272° · 0.055 | brass telescope, star gold `#FFD36B` | candle, moon |
| Library | blue slate 255° · 0.035 | parchment letter tiles | candle |
| Market | dusk mauve 330° · 0.035 | brass balance scale | sunset sun, lanterns |
| Gorge | slate violet 285° · 0.04 | rope bridge + lantern | low sun |
| Courtyard | stone 250° · 0.03 | wooden doors | torches |

- How it was applied: one OKLCH pass per world. Every colour moves to the world's neutral hue with its chroma capped. Warm light colours (L ≥ 0.76, hue 30–100°) are kept and softened to chroma ≤ 0.11.
- Props: brass and wood are capped at chroma 0.11, and every saturated red becomes the channel danger red `#E5484D`.
- The files before this pass are kept in `_trash/2026-12-13/v6-before-palette/`.
- For a new world: choose its neutral hue at least 60° away from the hero accent, then follow the same rules.
