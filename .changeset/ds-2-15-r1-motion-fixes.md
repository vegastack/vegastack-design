---
"@vegastack/design-tokens": patch
"@vegastack/ui": patch
---

🔧 A sheet springs in from its edge (`duration-panel` on `ease-spring-sheet`, out on `duration-panel-exit`), not a 40 px slide. Under reduced motion a sheet, a drawer and a stacked toast now fade in and out at their own duration with no travel, instead of appearing at once: they mark themselves `data-reduced-motion="fade"`, which `base.css` honours. The docs site loads `base.css` like every consumer. See [Motion helpers](/docs/utilities/motion).
