---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **Data grid**, cells mode: once a cell was pressed or edited, Tab steps from cell to cell and on to the next row; Escape makes the grid one tab stop again.
- **Field cell editor** `onRefuse`: told what was typed when it isn't a value of the field's type. In a grid cell the text stands exactly where the resting cell has it.
- **Floating cell editor**: is the cell being typed in: its rectangle, its selection line and square corners, with no shadow, and no fade that shows the value twice. Text wraps in its own column; `size="people"` gives names and their list room.
- **Data grid**: the active cell is outlined only, with no focus tint over its value.
- **Record header** `defaultRenaming`: a record made just now opens with its title being renamed.
- **Dropdown menu at a point**: its items stay while it closes.
- **Contact value** `cell`: in a grid cell an address reads on one line, and Copy is the only action, so nothing covers the value.
- **List toolbar**: the filter row opens and closes in place instead of jumping.
- **Data grid**: when a filter, a search or a folded group changes the rows, the ones that stay glide to their place and the ones that come fade in. Nothing moves under an open editor or under reduced motion.
- **Board**: cards make room visibly again (the slide was read as 0.22 ms), and a card that joins fades in.
- **People picker**: Enter typed right after a name waits for the people it finds, instead of picking from the list before it. The first one found is highlighted; a search that fails or finds nobody picks nobody.
- **Searchable select** `settled`: whether the items answer the words typed so far; until they do, Enter waits. `useAsyncSearch` returns it, and a linked record's list and filter use it.
- **Field cell**: a double click opens an address's form and leaves it open; its second press closed it again.
- **Contact value** `cell`: under the pointer the value makes room for Copy and shortens with "…", instead of being cut under it.
- **Board**: a card dropped with the keyboard keeps the focus in its new lane, and `endRoom` keeps a lane's last card clear of what floats over the board.
