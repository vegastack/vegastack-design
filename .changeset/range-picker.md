---
"@vegastack/ui": minor
---

🧩 New **Range Picker**: the analytics range control — Last 7, 30 and 90 days, This month, Last month, This quarter, Year to date and always **Custom range** (any start and end within the last 365 days), **Compare to previous period**, and the note that days are counted in the workspace's time zone. New lib **analytics-range**: `AnalyticsRange` (`{ preset, from, to, compare }` in calendar days), `resolvePreset`, `previousPeriod`, `clampRange`, `todayIn`, `formatRange` and `defaultRange` — the same object agents’ tools take, so a page, its export and the Assistant read the same days. **DateRangePicker** gains `onOpenChange`.
