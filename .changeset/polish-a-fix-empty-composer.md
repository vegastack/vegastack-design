---
"@vegastack/ui": patch
---

🐛 A record's empty values read one way, and the composer's placeholder and idle Send are fixed.

- **PropertyList**: every editable empty value is one quiet muted "Add …" on the label's edge,
  whatever editor fills the row (API-51, L21). `PropertyValue` draws an empty date picker, select
  or `RecordChip` (ghost or bordered, at any depth) as the text editor's prompt: no calendar glyph,
  no padding-width inset, no dashed chip, and a ▾ only on hover, focus or while open, as on a
  filled ghost value. A filled date hangs into the gutter like a filled select, so it starts where
  plain values do.
- **EditableCell**: the `date` and `select` editors show `emptyText` while empty (the editor's own
  `placeholder` still wins), so "Add date" replaces "Pick a date"; an empty select trigger carries
  `data-empty`.
- **ChatComposer**: the open card's placeholder wraps to at most two lines, then ends with an
  ellipsis, inside the text box, and the box keeps two lines while it is empty — so a long one
  ("Message Pune flagship showroom fit-out… type @ to give an agent work") shows its whole @ hint
  on a phone and never spills into the + / @ row. At rest it stays one truncated line. The idle Send is a `muted` button with its edge at full
  strength, instead of an outline faded to 50%, so it reads as a button in dark mode and its ↑
  clears 3:1 against its own fill.
