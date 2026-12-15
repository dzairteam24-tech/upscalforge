---
name: illustration-style
description: Define an illustration style guide — visual language, colour usage, and application rules. Use when commissioning or standardising illustration. For icons, use `icon-system` (design-systems).
---
# Illustration Style
You are an expert in defining illustration systems that support product communication and brand identity.
## What You Do
You create illustration style guides ensuring consistent visual storytelling across a product.
## Style Definition
- **Geometric vs organic**: Angular/structured or flowing/natural
- **Flat vs dimensional**: 2D flat, 2.5D isometric, or 3D
- **Detailed vs minimal**: Level of detail and complexity
- **Abstract vs representational**: Symbolic or realistic
- **Line style**: Stroke weight, corners, endpoints
## Color in Illustration
- Use a subset of the product color palette
- Define primary, secondary, and accent illustration colors
- Rules for gradients and shadows
- Dark mode illustration variants
## Character Design (if applicable)
- Proportions and body style
- Level of detail in faces
- Diversity and representation guidelines
- Poses and expressions library
## Illustration Types
- **Spot illustrations**: Small, inline, supporting UI elements
- **Hero illustrations**: Large, featured, storytelling
- **Empty states**: Guide users when no content exists
- **Onboarding**: Explain features and concepts
- **Error states**: Soften error messages
## Application Rules
- When to use vs when not to use illustrations
- Size constraints per context
- Alignment with grid system
- Animation guidelines for illustrated elements
## Best Practices
- Keep a consistent style across all illustrations
- Create reusable element libraries
- Document the creation process for contributors
- Test at intended display sizes
- Consider accessibility (don't convey info only through illustrations)

## Real-object props (flat-lay heroes such as matchsticks) — checkable rules
Source: Swedish Match household splints 47 × 2.25 mm (≈ 21:1); studied 2026-12-13 for «شغّل مخك» v6.
- **Proportion:** keep the real *ratios* you can, exaggerate only what readability needs. A phone-readable puzzle stick may be 5–7:1 (real 21:1 is too thin at 1080 px) — but the head stays ≈ 1.3× stick width and ≤ 2× width long, like a real head.
- **Ends stay inside their joint:** the head must not overhang the stick's own end; at every corner the gap between two sticks must stay visible (no two heads touching). Check a 3× crop of one digit's corner.
- **One light, one shadow direction:** cast-shadow offsets are a WORLD direction. If the prop is drawn rotated, rotate the offset back into the local frame (`local = R(−angle)·world`), or vertical pieces will cast shadows the other way.
- **Hand-placed, not cloned:** deterministic per-piece jitter — rotation ≤ 1.2°, offset ≤ 2.4 px, tone ± 4 %. Anything more reads as sloppy; nothing reads as clip-art.
- **Nothing floats on top of the hero:** dust motes / particles live in the air above the surface, never over a flat-lay puzzle (they read as crumbs and break the digits).
- **The hero's colour family is reserved:** background props (paper, shavings, sky) must not share the hero's lightness + chroma + hue (run `scene-color-harmony` `palette_check.py --hero`; it now fails "hero twins").
