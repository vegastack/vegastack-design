---
"@vegastack/ui": minor
---

🔧 Lists stand still while they load, a popover's list stays above a phone's keyboard, and no popover opens empty or runs out of its panel.

- **`DataList`:** a column takes a `width`: its edges stay where they are when the rows arrive, and a longer value ends in "…". The first column takes the rest and is cut last. Without `width` nothing changes.
- **`DataList` while loading:** `loadingRow` says what a real row looks like (a round or square mark, one or two lines), so a loading row is as high as it. Bars have uneven lengths, cells take their column's `className`, and a trailing column's bar is as short as a date (`loadingWidth` for any other). On a phone the server's first frame shows folded rows, not a wide table cut off.
- **`ListToolbar`:** `search.fill` lets the open field take the row's free room; without it the field stops at 320px as before.
- **`PopoverContent`:** never taller than the part of the screen in sight, so on a phone its list scrolls above the keyboard and its search field stays.
- **Pickers while loading:** `CommandLoading` without children in a popover, and `PeoplePicker`, draw rows as high as a full list, so the panel opens at its size; a new search moves no row that is still there.
- **`DropdownMenuContent`:** `loading` shows a "Loading…" line while its rows are on their way. **`SelectContent`:** a list with no options says `emptyLabel`. A `PopoverContent` whose content hasn't arrived stays hidden.
- **One search row in every popover:** `CommandInput` has no box of its own there, as `Select`'s search and `RecordPicker`, and its words stand on the rows' words.
- **`FilterBuilder`:** a long field name ends in "…", so the operator stays beside it and the × beside the value.
- **`DisplayMenu`** and **`PermissionMenu`** are as wide as their words. **`AddFilterMenu`**'s list fades where it runs on.
- **`HoverCard`:** one card is open at a time.
- **`Button` `secondary` in dark:** hover is one step stronger, so it can be seen.
