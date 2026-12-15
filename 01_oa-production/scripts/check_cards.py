#!/usr/bin/env python3
"""check_cards.py — channel-identity gate for oa3d cards (defect D-014, owner 2026-12-14: 'where are the first designs?').

Every PERSON on screen is drawn by the channel rig (V3/engine/oa_char/v35_rig.py + oa_costume for clothes); a new look is a
costume/archetype on that rig, never a new drawing. Animals and props may have their own Cairo drawing.

  python check_cards.py <card_dir> [<card_dir> ...]
Per card meta.json:
  kind in NON_HUMAN (animals)                      -> PASS (own drawing allowed)
  meta.character set (a person)                    -> needs meta.check.rig starting with 'v35'          else FAIL
  anything else                                    -> FAIL (unknown source: declare character + rig, or add the animal kind here)
  meta.check.pass == False                         -> FAIL (the bake's own gate)
  person card without check.hands == "sdf"         -> FAIL (D-035: flat 2D fists instead of the oa_hand_sdf hands)
  kind in WEAPON_HOLD (a person firing a weapon)   -> meta.check.hold must equal the real hold          else FAIL (D-028, D-033)
"""
import json
import sys
from pathlib import Path

NON_HUMAN = {"emu_cycle", "emu_alert_run", "prop_lewis"}      # animals and props: own Cairo drawing allowed
# D-028 (owner 2026-12-15: "his hand is behind the gun"): the real hold per weapon, as the bake must declare it in check.hold
WEAPON_HOLD = {"soldier_lewis": "near:grip far:under_shroud v2"}   # D-033: owner-approved v2 hold


def main(dirs):
    bad = 0
    for d in dirs:
        m = json.loads((Path(d) / "meta.json").read_text(encoding="utf-8"))
        kind, ck = m.get("kind", "?"), m.get("check", {})
        if kind in NON_HUMAN:
            msg = "PASS animal/prop"
        elif m.get("character") and str(ck.get("rig", "")).startswith("v35"):
            msg = f"PASS person '{m['character']}' on {ck['rig']}"
        else:
            msg = "FAIL person/unknown card not drawn by the channel rig (v35_rig + oa_costume)"
        if m.get("character") and ck.get("hands") != "sdf":
            msg = "FAIL person card without the channel's 3D-SDF hands (oa-hands-sdf skill: HS.install_into_oa_grip) (D-035)"
        if kind in WEAPON_HOLD and ck.get("hold") != WEAPON_HOLD[kind]:
            msg = f"FAIL weapon hold '{ck.get('hold')}' != real hold '{WEAPON_HOLD[kind]}' (weapons.md)"
        if ck and ck.get("pass") is False:
            msg = "FAIL bake gate: " + json.dumps(ck)
        bad += msg.startswith("FAIL")
        print(f"{Path(d).name}: {kind}: {msg}")
    print("PASS" if not bad else f"FAIL ({bad})")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
