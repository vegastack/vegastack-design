---
"@vegastack/ui": minor
---

🔧 **One header for every list and table.** The views lead the row, and Search, Filter, Sort and View options follow as quiet icons before the page's primary. A set tool carries a dot, and its count is in its tooltip ("Filter (2)") and its accessible name; the number no longer shows on the button.

- `ListToolbar` `filter.menu`: Filter opens the page's filter menu (it receives the Filter button as its trigger). The filter row then shows only while a filter or sort is set and goes with the last chip; the first row never moves.
- `FilterRow`: chips read "Status is Ordered" (`operator`) and carry their ×; the focus moves to the next ×, and back to Filter after the last one. New `sorts` ("↑ Due ×") and `saveView` (Save view with Save for everyone, Save as personal view, Copy link and Reset, shown while the view is changed; `canSaveForEveryone: false` offers only a personal view). Chips that don't fit fold into "+2" on a wide screen; on a phone they scroll and Save view stays at the end. Clear is a text button, shown from two items.
- `ListToolbar` `answer` and the new `ListToolbarAnswer`: the answer to a question asked in the search, one line above the rows. `search.pending` shows a spinner in the field (`SearchInput` `pending`).
- An open inline search is 280px wide. The views keep their places beside it, and only those without room fold into "+2" (`ScopeTabs` in a toolbar folds with `overflow="rest"` by default, also at rest with many views); the field covers them only when not even the current view fits. A question in the search (`suggestion.isQuestion`) shows its Ask row highlighted, and Enter asks.
- On a phone: the views are one filled 36px menu with New view inside it, the tools are 36px, and an open search takes the whole 40px row until it closes.
- A view that differs from what is saved keeps the filter row open, also with no filter left, so Save view and Reset stay in reach.
- New `FilterToggleChip`: an on/off filter in the row ("Include deactivated"), set while on.
- On a phone, `ListToolbarPopover`'s sheet has one head. A page drilled into (`ListToolbarDrillHeader`) sets its title and ‹, and gives the head back when it goes; what stands at the head's end (Clear, Done) is a `ListToolbarSheetAction`, which belongs to the page it came in on. With `filter.menu`, the filter row's Clear stands in the Filter sheet's head and the row draws none on a phone; without a filter menu the row keeps its Clear.
- `DisplayMenu` is "View options" by default. Fields are rows with the field's icon and a switch, with `columns.onAdd` for New field; new `group` (Group as its own page, `lead` for a board) and `pages` (what a view adds, such as a calendar's Date and Colour). Row height is a segmented choice.
- `search.suggestion` takes a list of offers ("Ask about this table", "Go to Due"): the first is highlighted, ↑ ↓ move, Enter takes the highlighted one, Escape hides them. One offer works as before.
- A `DisplayMenu` page takes `select` (`DisplayMenuSelect`): a named select row, the same as Group's, that opens its options with the chosen one checked.
- A set tool's dot hangs on its icon, the same distance at every button size.
- On a phone, a drawer head with an action (or the sheet's back button) is as tall as one without: the title stays in place between a sheet and its pages.
- A dropdown menu's separator reaches the menu's edges: its scroller no longer clips the line 5px short.
