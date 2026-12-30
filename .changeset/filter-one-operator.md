---
"@vegastack/ui": patch
---

🔧 A filter field with one condition shows it as words, not a one-item menu

- `AddFilterMenu`'s value page head and `FilterPageHead` (a `FilterChip`'s or `FilterRow` chip's `editorHead`): with one item in `operators`, its words ("is") stand at the head's end as plain muted text, with no chevron and no stop for the keys, in the menu's 28px box so the head does not move. Two or more are the quiet menu, as before.
- `FilterBuilder`: a field with one operator shows it as muted words in the condition row's operator column, at the menu's height; on a phone its Condition row has no chevron and opens no page.
