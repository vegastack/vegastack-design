---
"@vegastack/ui": patch
---

🐛 Popup and card fixes from the final #1193 read.

- **Select**: an item-aligned popup is 6px wider than its trigger, so the trigger no longer peeks past
  its right edge (BRD-12).
- **Command**: `CommandFooter` wraps between hints, never inside one, so a narrow palette keeps each
  hint on one line (API-18).
- **Home**: a work card's hover fill takes the row corner, so it no longer pokes past the list's
  rounded edge.
- **QuickActions**: a tile keeps an 8px gap between its icon and a two-line label with a sublabel.
- **SearchableSelect**: a plain-text value in a trigger that draws a face truncates with an ellipsis
  instead of clipping mid-word.
- **SourceList**: the closed row's site icons sit side by side with no plate or ring, so they read
  the same on a card as on the page.
