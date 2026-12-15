---
"@vegastack/ui": minor
---

🐛 `KpiGrid` tiles are never narrower than 13.75rem (220px): six tiles too wide for one row take three and three, and one long label, value or change no longer stretches its row. Each row of tiles shares only its own lines. `KpiCard` labels keep one line with the full label in a tooltip, and the `unit` stays on the value's line. `formatUsd` (and so `formatChartValue` and `chartChange`) shows a charge under a cent as "< $0.01", never "$0.0042" or "<$0.0001"; CSV exports keep the exact figure.
