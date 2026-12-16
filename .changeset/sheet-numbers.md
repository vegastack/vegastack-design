---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 **File viewer: numbers line up in sheet previews** (polish B, micro-craft 5). A CSV or workbook column whose filled cells are all numbers ("1,840", "-3.5", "₹2,350", "12%") reads right-aligned in tabular figures, with its header over its values. Text and code columns ("A-03", "DRV-36") stay left-aligned.

**Document titles in Geist Serif** (polish B, L3/R3). `DocumentLayoutTitle` — a Library page's title — reads in the reading role, Geist Serif 32/40 (`text-reading-title`), in place of 30/36 semibold sans; its skeleton reserves the 40px line. The text column stays the 720px measure. `cn()` keeps `text-reading-title` beside a text colour (it was dropped by `text-foreground`, on Home's opening line too).
