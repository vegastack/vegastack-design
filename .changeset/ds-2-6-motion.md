---
"@vegastack/design-tokens": minor
"@vegastack/ui": patch
---

🔧 Motion tokens for the refresh: `duration-quick` is 180 ms, `duration-panel` 280 ms in with `duration-panel-exit` 160 ms out, and new `duration-complete-hold`, `duration-stagger-step` (20 ms, up to `stagger-max` 8), `duration-page` with `page-lift`, `duration-spin` and `duration-breath`. The sheet and drawer springs ship as `ease-spring-sheet` and `ease-spring-drawer` (CSS `linear()`), with `drawer-scale` and `drawer-radius`; the phone's `DesignMotion` gets the same springs and every loop period. Registry parts move off `duration-fast`, `-base` and `-slow`, which ship until R2. See [Motion](/docs/foundations/motion).
