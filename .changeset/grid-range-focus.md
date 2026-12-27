---
"@vegastack/ui": patch
---

🐛 Fixes

- **Data grid**: after Shift+click on a value that opens on a click (a choice, a date, a person), the keys work on the selected cells again, so Delete empties them all.
- **Data grid**: a column that leaves long after its header menu closed no longer pulls the focus to the header when the host passes new `columns` on each render.
