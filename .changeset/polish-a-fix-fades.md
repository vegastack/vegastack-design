---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
---

🐛 **Phase A final read: edge fades and quiet fills.** `Board` drops its own overlay fade (a page-white band that, on a phone, sat over the one full-width lane and cut its cards' edge) for the shared `scroll-fade-x` mask, side-by-side lanes only, so an edge fades only while lanes run past it; the phone's lane strip fades at its overflowing edge. COL-24: the `Slider` and `Progress` track, `Skeleton` (and the `Image` placeholder and `Timeline` loading bar that spell its recipe) and the `QuickActions` card fill with translucent `state-tile` instead of opaque `muted`, which melted into the `surface` tone a card is; `contrast-check` now gates a progress status fill on that track over every resting tone.
