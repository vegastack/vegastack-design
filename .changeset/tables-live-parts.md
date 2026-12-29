---
"@vegastack/ui": minor
---

🔧 Tables, as drawn: filters, cells, views and phone sheets

- `FieldCellDisplay`: a several-choice cell shows every choice that fits again once its column widens or its editor closes ("Lobby | Terrace", no longer "Lobby +1"). A hover's × lies over a value already cut instead of cutting it further.
- `AddFilterMenu`, `FilterValueList`, `FieldPickList`: ten whole rows, then the list scrolls (a section's hairline counted); Back from a value page selects the words searched for; on touch no row looks chosen until the arrow keys move.
- `FilterBuilder`: a date condition is one box ("12 Jan 2027", or a kind such as "Last 7 days" from its menu); a choice condition's value shows its tags; `FilterOperator.oneLabel` reads "is" / "is not" for one value. On a phone a condition's Done goes back to the list of conditions, and its value page is named by its field. `SortBuilder` with `max={1}`: choosing another field replaces the sort.
- `DatePicker`: `actions` (kinds beside the calendar) and `valueLabel`; `phoneSheet` opens the calendar in a sheet with ×, the field's name and Clear. The field editors use it, and an address field's editor is a sheet on a phone too.
- `TimeZoneProvider weekStartsOn`: every date picker's calendar starts the week there (Monday, as a calendar view does).
- `DataGrid highlight`: a search's words are marked in text cells; nothing is done while it is empty. The current cell's × hides while the pointer is on another row. In a narrow column the type icon goes before the name is cut.
- `ScopeTabs`: views that overflow into "+n" keep the + for a new view; in a phone's views menu every icon is one size and a destructive action ("Delete view") comes last.
- `ListToolbar phonePrimary="float"`: a split primary (`ButtonGroup`) floats as one capsule. `ListToolbarSheetDone onDone` finishes a page instead of closing the sheet.
- `DrawerBack`: a sheet's ‹ in the ×'s place, also used by the toolbar's sheets.
- `ComboboxChips flat`: chips in a grid cell, on one line, with no box of their own.
- `DisplayMenu`: New field closes the menu before `columns.onAdd` runs.
- `PanelActions` in a menu no longer reaches past the menu's scroller, so the menu doesn't scroll when the last action is highlighted.
- `DataList`: a selection the page empties (a new sort, filter or search) forgets the Shift-click anchor.
