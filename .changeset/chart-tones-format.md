---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

🧩 Chart colour and number foundations for analytics. New tokens `--chart-muted` (the comparison period's dashed grey), `--chart-unknown` (a value with no basis), `--chart-seq-1…7` (sequential, heatmaps and cohort grids) and `--chart-div-1…7` (diverging, change maps); `chart-muted` and `chart-unknown` are gated at 3:1 like the hues. New lib **chart-tones**: `OUTCOME_TONES` and `OUTCOME_LABELS` (Finished, Failed, Stopped, Needs approval), `seriesTone(i)` (the calm order 1, 2, 7, 3, 8, 4, never a red for a plain category), `MEASURE_TONES`, `TOKEN_TONES`, `COST_TONES`, `successTone`, `errorRateTone`, `allowanceTone`, `specSeriesColors` for a ChartSpec's series, and `sequentialStep`/`divergingStep`. New lib **chart-format**: `formatUsd` (micro-USD; never "$0.00" for a charge), `percentOf` and `formatPercent` (rounded once; "<0.1%", ">99.9%"), `formatBytes`, `formatSeconds`, `formatChartDate` (calendar days in the workspace's date order), `formatChartValue` and `chartChange`.
