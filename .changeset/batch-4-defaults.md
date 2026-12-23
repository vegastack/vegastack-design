---
"@vegastack/ui": minor
"@vegastack/design-tokens": patch
---

⚠️ **Defaults that changed, and one prop to swap.** Check these where you use them.

- **`ChoiceCardGroup` stands two across on a phone as well.** A group that forced one column with a class must say `columns={1}`; `columns={3}` replaces `@sm/choice-cards:grid-cols-3`.
- **`ConfirmDialog` turns into a sheet at 640px**, like every other dialog. It was 768px, so a small tablet now gets the centred dialog.
- **`SortableList`: `orderLocked` instead of `disabled` to hold the order.** `disabled` works as before and takes each row's × and menu away too; an app that used it only to stop the reordering moves over and drops the menu it drew itself.
- **Firefox shows no fade at the top or bottom of a scrolling area.** It can't tell when nothing is left to scroll, so the fade covered the last row.
