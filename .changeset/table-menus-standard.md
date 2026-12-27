---
"@vegastack/ui": minor
---

🧩 **Table menus follow one dropdown standard, and Advanced filter is a condition list.** Every select, combobox, menu and popover opens in 100ms. A list shows a search row from nine options on, exactly ten whole rows (28px, 44px on touch) and then scrolls. While it loads it keeps that height. On touch a menu hides its key shortcuts and a row led by a plus starts on the line of the rows above it.

- `FilterBuilder` is one condition list. A head with `title` and **Match all | Match any** (from two conditions on). One row per condition in even columns, with a ⋯ menu (Duplicate, Turn into group, Ungroup) and an × always shown. A foot with **Add condition** and your `actions`. `emptyState` replaces the rows while there are none. New groups go one level deep; saved deeper groups open whole and stay editable. Below 448px the rows become summaries that open an edit page (Field, Condition, Value, Duplicate, Turn into group, Remove), each group keeping its Match switch. A value no longer in the options stays chosen until removed. `labels.addGroup` is no longer used.
- `AddFilterMenu` searches all fields, shows each field's values in place and applies them at once, with Advanced filter at the foot. New: `trigger`, and on a field `section`, `summary`, `operators`, `operator` and `onOperatorChange`. New parts: `FilterValueList` (checks or checkboxes, extra rows, loading, Try again) and `FilterValueInput`. The search reads "Search fields", or "Filter by…" while the AI filter is on.
- `SortBuilder`: `SortField.directions` is removed; every field reads Ascending and Descending. With nothing sorted it is the field list. With sorts there is one row per field (direction, ×), a grip from two rows on, and **Add sort** and **Clear** (from two rows) at the foot.
- `SearchableSelect` shows its search row from nine options, with `defaultSearch`, while loading, paging or failed (`searchable` still decides when set); once shown it stays until the list closes. A shorter list is a plain Select with the full keys. On a phone (a phone's width and a finger) it opens as a bottom sheet with ×, its name and Clear; `inline` draws the list in place, as Advanced filter's phone pages do. `clearOption` keeps its clear row. A failed load waits for Try again.
- `PopoverContent` takes `collisionBoundary="page"`, which keeps a panel inside the page and off the side navigation.
- `select` exports `OptionSkeletons`, `LIST_VISIBLE_ROWS` and `LIST_SEARCH_FROM`. On touch the default-size trigger's words are 16px.
- `PanelList` scrolls after ten whole rows.
- New utility `scrollbar-shown`: a list past ten rows shows its thin bar at rest, also with macOS overlay bars.
- `FilterBuilderLabels`, `SortBuilderLabels` and `AddFilterMenuLabels` members added in this release are optional.
- `ListToolbarPopover` takes `anchor` (its `trigger` is optional), and so does `AddFilterMenu`: a table column's own menu opens Filter or Sort beside it with `open` and `onOpenChange`.
