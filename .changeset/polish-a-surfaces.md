---
"@vegastack/design-tokens": minor
"@vegastack/ui": patch
---

🔧 Surfaces no longer melt into their parent (BRD-14 amended). `contrast-check` now measures every adjacent tone pair, state fill and ink on them in OKLCH lightness, both themes and all seven accents (`--steps` prints the table). A resting surface with `data-surface` draws a new `--surface-edge` (6% light, 4% dark) as a 1px outline, because light's page-to-card step (ΔL 0.018) cannot grow without status text losing AA. `state-focus` eases to 13% light and 18% dark so every ink holds AA on a focused row. A nested surface is `data-surface="nested"` on `bg-raised`, and nesting stops two deep; design-lint's new `surface-edge` and `surface-depth` rules hold both.
