---
"@vegastack/ui": minor
"@vegastack/design": minor
---

🔧 Changed components

- **FieldCellEditor**, **EditableCell**: a number typed with grouping commas (`1,25,000`) is saved whole; only its first digits were kept. What was typed stays as typed and is read once, on saving: text that is not one clear number (`99,50` where the mark is a point) is marked invalid, not saved as another amount; letters stay too, so `5L` is refused instead of saved as 5. `EditableCell` reads and opens in the reader's own decimal mark, and several pasted cells are not one number. `readNumber` and `decimalMark` in `number-format`.
- **Toaster**: a message stands above the bar for selected rows instead of covering its buttons.
- **Shell**: the column's edge can be seen and dragged over its whole 8px in Chrome, Edge and Firefox; its outer half was clipped away. Safari has no `overflow-clip-margin` yet and keeps the inner half.
- **SortMenu**: a picked field starts in its natural direction (names A to Z, dates newest first, numbers highest first); the page's `defaultValue` counts first, and `startDirection` sets another.
- **Inbox**: a row no longer shows in a strip above the stuck group label.
- **EditableCell**: the length note has its own surface, so it reads over the line under it.
- **DestinationPicker**: `defaultOpen`, places that start open, so the Move window can open where the item is now.
- **UploadPanel**: a failed file shows its whole reason, and `canRetry: false` leaves out "Try again" where it can't work.
- **TextEdit**: several selected blocks move together, by the handle and with ⌘⇧↑ / ⌘⇧↓, and stay selected; after a bookmark is added the caret is on the line below, so typing no longer replaces the card; a table's own menu has Move up, Move down and Duplicate; tables, cards, code and dividers have Add line above and Add line below, the only way to a line between two of them.
- `ActionBar`: with a `containerRef` the bar is never wider than that list, so beside an open panel its count, actions and × stay in reach; the actions scroll between them.
- `DataList`: `section.count: null` shows no count, for a list that is still loading.
- `HomeForYouCount` shows "99+" above 99, as the Inbox tab does.
- `formatShortAmount`: European numbers in an English product read "₹19,3M", not "19,3 Mio. ₹".
- `RecordPanelItem`: names start at the same place when the row is a button.
- **RecordPanel** docks from 68rem of record width (was 69), and `dockAt` takes 73 beside 74: with the 264px sidebar a 1440px window leaves 1102px, so the panel floated over the page and its buttons. 69 and 74 still work.
