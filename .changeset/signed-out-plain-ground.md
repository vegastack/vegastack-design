---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
"@vegastack/design": patch
---

🔧 SignedOutFrame and SignedOutLine: the app's own ground, a clean hairline and a smooth light

- The page is the app's own ground in both themes: the faint aurora under the dark page is gone, so dark reads near-black, not navy.
- The stroke under the line is a thin hairline with no glow. `motion-glow-breathe` is removed.
- `motion-light-pass` is a soft band whose edges fade along an ease, sized to the words (`--light-span`, which `SignedOutLine` measures) and off them at both ends of its pass, so it never jumps as it loops. It glides across in `light-pass`, now 3.4s of the 9s period, easing in and out. Reduced motion shows the words plain.
