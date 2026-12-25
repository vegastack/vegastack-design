---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
---

🔧 The aurora ground (check-in card, first-run heroes) keeps its colour in dark, has a finer grain, and drifts at one even speed where it used to stop and start. `hero.dart` carries the same path for the phone: play it with linear time between the stops, because easing there would stop at each one.
