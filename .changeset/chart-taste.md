---
"@vegastack/ui": minor
"@vegastack/design-tokens": patch
---

🔧 Charts read better at chat width. Chart View's plot takes the soft keyboard-focus tint on its wrapper (FOC-13) and draws no outline rectangle. A chart's stat cards sit two a row from 17rem in a new `KpiGrid density="compact"` (an odd last tile spans the row; three-line tiles, no sparkline, 10px above and below and a 20px value), so two to six cards no longer stack one a row with empty height. Ranked bars give the label column what its longest name needs from the room the value and change columns leave (both now sized to their text, set flush right in tabular figures), keeping at least a third for the bars, so "Tower Fitout 2 — handover…" is no longer cut to "Tower Fitou…"; tooltips and the table name each row in full. `charts.dart` gains `state-focus` and `warning-text`, so the phone's plot takes the same tint.
