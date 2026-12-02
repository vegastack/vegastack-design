---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

🧩 `@vegastack/design-tokens/charts.dart`: the chart colours for the Flutter app, generated with the other tokens. `DesignChartColors.light` and `.dark` hold every token a chart draws with (`chart-1…8`, `chart-single`, `chart-muted`, `chart-unknown`, `chart-seq-1…7`, `chart-div-1…7`, the ink, grid, well, card and page, the status inks and the basis badge's tag hues), converted to sRGB like `accents.dart`, alpha kept; `byToken('chart-1')` looks one up by the name `chart-scene` writes, so the phone's port of the scene draws the web's exact values in both themes. The mobile app pulls it with `scripts/pull-design-corners.sh`.
