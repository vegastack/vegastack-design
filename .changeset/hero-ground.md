---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
"@vegastack/design": patch
---

🐛 **The check-in hero no longer turns black.** Half way through each loop `surface-aurora` had slid its colour fields off the card, which left the bare surface. The hero grounds are rebuilt: a solid tinted base, and moving layers that never leave the card and move by `transform` alone, with no filter or blend mode. The ground is its own element behind the content, so the host keeps its `::before` and `::after`. `surface-conic` turns the same way, a little softer so text in its corners reads. In dark the fields are laid a little lighter, so secondary text keeps 4.5:1 where they overlap. The phone gets the same geometry (`DesignHero.auroraDrift`, `auroraOverhang`, `auroraMixLight`, `auroraMixDark`); `auroraSizes` and `auroraSaturate` are gone.
