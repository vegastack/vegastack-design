---
"@vegastack/ui": patch
---

🔧 Changed components

- **`data-grid`**: when a filter, a search or a folded group changes the rows, those that leave fade where they stood before the others move up, with the summary row, and rows that come back wait until there is room, so no row is drawn over another. Where most of the rows on screen are others, the new ones are there in one step. Only the rows on screen move.
