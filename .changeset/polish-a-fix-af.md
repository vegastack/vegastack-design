---
"@vegastack/ui": patch
---

🐛 Parts A to F hold their layout at phone width, and a wrap never strands a separator.

- **ConfirmRow**: its text keeps at least 12rem; below that Dismiss and Confirm wrap under it at the
  trailing edge instead of squeezing the title to one word a line. The source's "·" rides with the
  word or change before it.
- **ActivityFeed**: "· 2h" travels with the last word of the sentence, and a short time starts right
  after its dot.
- **AskCard** and **ChangeLine**: a wrapped line never starts (or, on AskCard, ends) with "·".
- **Comments**: an author's name keeps about eight characters and ends in an ellipsis; the badge
  and time wrap to their own line when they don't fit. "Resolved by … · 10m" wraps as one sentence.
- **Field**: an invalid field reds only the control's border and the error. The label and typed
  value keep their ink, and several errors stack as plain lines under the one mark.
- **InputGroup**: a button inside an invalid group (Combobox's chevron) draws no second red box.
- **Combobox**: the chips field's clear-all × holds a trailing reserve and never wraps alone.
- **DataGrid**: an editable column's header, and the merged lines under an editable value on a
  phone, take the editor's inset, so they line up with the values.
- **Calendar**: a dropdown caption sits on the nav buttons' centre line.
- **Bubble**: ghost text no longer loses the first glyph of each line to the corner radius.
- **DataList**: in compact density a cell under 20rem puts its merged values on a line under the
  title instead of collapsing them to slivers beside it.
- **DatePicker** and **DateTimePicker**: the inline tiers never give their value up to a row's title.
- **DocumentLayoutBlockTable**: columns need 8rem and 5rem, so a three-column block fits a phone.
- **ForYouCard**: the agent's name keeps 6rem (the deadline wraps under it), and the row menu opens
  below the title when neither side has room.
- **FileCard**: an upload error wraps instead of ending in an ellipsis.
- **Chip**: without a remove control both edges carry the label's padding.
- **ChatRequestCard**: "Decline ▾" reads as one control.
- **AgentPanel**: a provider equal to the agent's name is not repeated under it.
- Docs previews: comment margin, price calendar, context menu sides, dropdown menu, work log, data
  list and empty-state copy fixed for 390px and the copy rules.
