---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
"@vegastack/design": patch
---

🐛 **Cards answer hover with a background fill only** (MOT-20, operator 2026-12-22). `Card`, `PreviewCard`, `TemplateCard`, `AgentCard`, Home's starter cards and `get-app-01` no longer widen, lift, move or gain a shadow. The `lift` props of `Card` and `PreviewCard`, and the `hover-lift` and `hover-lift-fill` utilities, are deprecated: they give the same plain fill and go in R3.

🐛 **The check-in hero no longer turns black.** Half way through each loop `surface-aurora` had slid its colour fields off the card, which left the bare surface. The hero grounds are rebuilt: a solid tinted base, and moving layers that never leave the card and move by `transform` alone, with no filter or blend mode. `surface-conic` turns the same way. In dark the fields are laid a little lighter, so secondary text keeps 4.5:1 where they overlap. The phone gets the same geometry (`DesignHero.auroraDrift`, `auroraOverhang`, `auroraMixLight`, `auroraMixDark`); `auroraSizes` and `auroraSaturate` are gone.
