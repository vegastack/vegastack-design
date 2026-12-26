---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **List toolbar**: `tabsPlacement="inline"` puts a table's views and tools on one row. The search is an icon there; open, it stands beside the views, or over them where the row is short. The default stays `above`.
- **Data grid**: the Open button takes no room beside the first column's values. It lies over their end on hover and focus, and stays beside them on touch.
- **Data grid**: a column without a total is blank in the summary row until you hover or focus it, or on touch.
