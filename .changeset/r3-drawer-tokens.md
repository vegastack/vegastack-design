---
"@vegastack/design-tokens": minor
"@vegastack/design": minor
---

🔧 **A phone menu's corner and shadow come from one place.** `--drawer-shadow` joins `--drawer-radius` (44px) and `--drawer-scale`: the `shadow-drawer` utility and Dart's `DesignShadows.drawer` both read it, and dark draws the hairline. A page that moves aside over its menu uses these instead of values of its own.
