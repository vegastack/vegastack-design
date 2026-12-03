---
"@vegastack/ui": patch
---

🐛 `Chart` draws only once it has measured its width: a server render and a page still hydrating keep the plot's height instead of a chart drawn at a guessed width (shrunken text, a donut's legend beside it and clipped in a narrow card).
