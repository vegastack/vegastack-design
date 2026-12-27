---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

🔧 Popovers, menus and pickers share one layout: the same inset at both sides, one left line, and no room kept for what can't be seen.

- **`SortableList`:** the × and the ⋯ are there at rest, in the muted ink. With `handle="row"` the ⋯ lies over the row's end and takes no room. `handle` is now `auto` by default: no grip and no empty column until two rows can move. Pass `handle="always"` where two lists line up.
- **`SortBuilder`, `GroupByPicker`, `DisplayMenu`, `SortMenu`, `FilterRow`:** their lines are a menu's 28px rows (44px on a touch screen), from the new `panel-row`. A row's words stand on one line with and without a grip, and its hover fill runs under the grip. "Clear" in Sort shows from two sorts on, since one sort has its own ×. A Sort popover without a sort is only as wide as it needs to be.
- **`FilterBuilder`:** in a narrow box the value takes a full line of its own and the × stays at the end of the first line. In `AddFilterMenu` its boxes and its × have the same inset at both sides.
- **`Command` in a popover:** its search and rows stand on the menu's inset, so status, people, space and country pickers match every other menu.
- **`Select`, `Combobox`, `Command`:** the check's column is there only while a row is checked, or in a list with several choices.
- **`Select`:** its list is as wide as its longest option, never narrower than the trigger; past 384px an option wraps in place of being cut at the edge.
- **`FieldCell` editors:** a wide field's list of choices, people or records is as wide as names need, not as the field.
- **`DestinationPicker`:** no empty line under the tree until a place is refused.
- **Menus:** many fixed and least widths are gone, so a menu is as wide as its words. Rows with `inset` start exactly under the words of rows with an icon.
- **`StatusPicker`:** a group whose only status has the group's name shows no heading over it.
- **`MembersStack`:** its popover is as wide as its people.
- **`FieldCellDisplay` in a property row:** the value stands on its label's line, and a tick box you can change is a Tab stop.
- **`ComposerPill`:** closed, it opens for a press, the caret, or words or files in its box. A line alone (`ComposerNotice`: "You're offline"), an error or `holdOpen` no longer opens it; the line shows once the box is open.
- **`Input` and `Textarea` `ghost`:** no round corner, so the text cursor before the first letter is whole.
- **Tokens:** the new utility `row-end-overlay` lays a row's controls over its end.
