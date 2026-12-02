---
"@vegastack/ui": minor
---

🧩 Chart Card's full screen stands on its own: `ChartFullScreen` is exported, so a page opens a chart full screen from an address with no card on screen (a link, a reload), with a `state` for the moment it loads. Full screen now shows the whole takeaway under the title (never cut to one line) and the (i). A new `provenance` prop holds where the values came from beyond the one source line — the pages an agent read for values it wrote itself, a note — under the chart in the card and under the numbers in full screen. In a narrow card (a chat beside a page) the title and the takeaway wrap to two lines instead of being cut to one.
