---
"@vegastack/ui": minor
---

🔧 Pickers that start where you are, names that keep their end, and a phone bar that keeps its words

- `RecordPicker` (and `RecordPickerDialog`) take `defaultPath`: with `browse`, the folders open when it opens, top first, as if opened one by one. A product page's Compare opens on the product's family and sub-family; the breadcrumb climbs back, typing still searches everything.
- `titleLines={2}` lets a row's title wrap to a second line before it is cut, for records whose names differ only at their end. The default stays one line.
- `ActionBar` docked on a phone keeps its actions' words while they fit between the count and ×, and goes icon-only only when they don't. "2 selected · Compare · ×" now says Compare instead of showing a lone icon. The words' width is measured before paint, and again when the actions change.
