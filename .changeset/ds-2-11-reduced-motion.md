---
"@vegastack/design-tokens": minor
"@vegastack/ui": patch
---

🔧 Reduced motion keeps fades and stops movement (MOT-5): an overlay, popup, toast or list still fades in at its own duration, but nothing travels, scales or turns; transitions, springs and smooth scroll settle at once; the working shimmer holds a still frame; aurora and conic grounds pause; a skeleton is a plain fill. The page transition (`.vs-page`, rising 4 px over 200 ms) now ships in `base.css` and only fades under reduced motion. See [Motion helpers](/docs/utilities/motion).
