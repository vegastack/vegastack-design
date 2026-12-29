---
"@vegastack/ui": minor
---

🔧 Filters, dates and the linked-row editor for lists

- `ListFacet`: a short list without a search field opens below its chip, from its start edge, as a searched one does; it no longer covers the chip. `SearchableSelect` and a searchable `Select` take `alignItemWithTrigger={false}` for that.
- `FilterBuilder`: a condition's field column is 10rem wide (it was 8rem), so a name like "Type of visit" reads whole; the value gives way, and the row still fits the panel.
- `DateValueEditor`: the kind of date also offers Tomorrow, Next week and Next N days (`tomorrow`, `next_week`, `next_days`, with `days` as for `last_days`). Every existing value is kept. A relative kind the editor doesn't offer, saved by the host, stays chosen and reads in words ("Last month"), and `describeFilter` reads it too. `FilterRelativeDateKind` names the kinds.
- `useCellEditorList` (`FloatingCellEditor`): a list a cell's editor opens (a `ComboboxContent` under a `ComboboxInput`) hangs from the editor's edge (above it where the window has no room below) as one frame, as wide as the editor, with one hairline between the search line and the list.
- `FilterRow` `saveView.update` (`{ name, onUpdate }`): `Update "<name>"` first in Save view's menu, for a list whose views are saved by name. `saveView.onSaveToSpace`: "Save to a space…" after "Save as personal view". Both in the phone's sheet too; without them the menu is as before. New labels `update` and `saveToSpace`.
