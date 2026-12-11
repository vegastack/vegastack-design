---
"@vegastack/design-tokens": minor
"@vegastack/design": patch
"@vegastack/ui": patch
---

📦 **Geist Serif and the Check-in gradient**: the serif is Geist Serif (Newsreader is gone), with two named steps, `text-opening` (34/40, Home's opening) and `text-quote` (22/30, the thought for the day), each carrying the serif itself (TYP-21 amended). The Check-in card's gradient is `bg-check-in` over six `check-in-*` tokens in light and dark, contrast-gated (COL-28). The Flutter app gets `dist/type.dart` and `dist/checkin_gradient.dart`, and every Dart file's header names `scripts/pull-design-tokens.sh`. `cn` merges the two new steps as font sizes.
