---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **List toolbar**: `tabsPlacement="inline"` puts a table's views and tools on one row. The search is an icon there; open, it stands beside the views, or over them while you search in a short row. The default stays `above`.
- **Data grid**: the Open button takes no room beside the first column's values. It lies over their end on hover and focus, and stays beside them on touch.
- **Data grid**: a column without a total is blank in the summary row until you hover or focus it, or on touch.
- **Data grid**: where a click selects a cell (`readOnlyHint`, `editOn="doubleClick"`), typing, the arrows, copy and Delete work after a click on the value itself. Before, only after a click beside it.
- **Data grid**: a narrow column's name is no longer cut to make room for its hidden menu arrow.
- **Data grid**: the fill handle goes with the selection's tint when the focus leaves the grid.
- **Scope tabs**: the ⋯ stays in reach beside a long view name on a phone.
