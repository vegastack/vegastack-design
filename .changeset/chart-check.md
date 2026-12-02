---
"@vegastack/ui": minor
---

🔧 Chart renderers now check every payload with `chart-check`, a new checker with no Zod in it, so drawing a chart no longer brings Zod into a client bundle. Chart View, Chart Card and the static SVG export call `checkChartPayload`. It applies every rule `validateChartPayload` does (shape, limits, types and the spec's rules) and reports issues at the same paths, though the messages may read differently. `chart-spec` keeps the Zod schemas, `parseChartSpec`, `validateChartPayload`, the JSON Schemas and the fixtures, and still exports everything it exported before, so server and tool code doesn't change.
