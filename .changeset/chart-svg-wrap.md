---
"@vegastack/ui": patch
---

🔧 A chart's static picture (`renderChartSvg`, used for PDF and Word exports, images and email) shows its whole takeaway: the summary under the title wraps by words onto up to three lines, and the chart, legend and source line move down with it, where it used to be cut to one line with an ellipsis. `wrapText` is exported beside `fitText`.
