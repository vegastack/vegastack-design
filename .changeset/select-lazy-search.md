---
"@vegastack/ui": patch
---

🐛 **Select** loads its searchable picker only when a select searches. R1 folded `SearchableSelect` into `Select search` with a static import, so every plain select carried Base UI's Combobox, load more and the person rows: about 20 KB gzip on every web app page with a select. `Select search` now loads the picker the first time one shows; server rendering draws it in place, and until its code arrives a closed plain select stands in, so the field's value, `required`, label, ref, focus and click hold. `PersonOption` is defined with `Select` (`searchable-select` re-exports it), so a list that draws person rows never loads the picker. Behaviour, exports and accessibility are unchanged.
