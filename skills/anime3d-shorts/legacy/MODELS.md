# Models (download yourself; not included)

Put them in `reference/models/` next to `main.js`. Check each licence yourself before use.

| File | What | Where it was found | Licence as stated (not verified at the source) |
|---|---|---|---|
| `models/ual.glb` | Universal Animation Library mannequin with all motion clips | github.com/hh-hang/three-player-controller (example assets) | Quaternius, CC0 |
| `models/male/Superhero_Male_FullBody.gltf` + `.bin` + textures | Male base body (same skeleton as the clips) | github.com/ryanfitzpatrickio/threejs-playground, `assets-source/universal-base-characters/gltf` | Quaternius "Universal Base Characters", CC0 |
| `models/hero.vrm` (optional) | VRM sample character | github.com/pixiv/three-vrm (examples), `VRM1_Constraint_Twist_Sample.vrm` | VRM meta: commercial use, modification and redistribution allowed |

The original sources are Quaternius (quaternius.com) and pixiv; prefer downloading from them.

Run: `HERO=male node render.cjs out/test.mp4`. Add `CUT=explain`, `CUT=episode`, or `CUT=remake` for the other cuts in the example.
