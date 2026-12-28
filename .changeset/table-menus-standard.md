---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

🧩 **Table menus follow one dropdown standard, and Advanced filter is a condition list.** Every select, combobox, menu and popover opens in 100ms. A list shows a search row from nine options on, exactly ten whole rows (28px, 44px on touch) and then scrolls. While it loads it keeps that height. On touch a menu hides its key shortcuts and a row led by a plus starts on the line of the rows above it.

- `FilterBuilder` is one condition list. A head with `title` and **Match all | Match any** (from two conditions on). One row per condition in even columns, with a ⋯ menu (Duplicate, Turn into group, Ungroup) and an × always shown. A foot with **Add condition** and your `actions`. `emptyState` replaces the rows while there are none. New groups go one level deep; saved deeper groups open whole and stay editable. Below 448px the rows become summaries that open an edit page (Field, Condition, Value, Duplicate, Turn into group, Remove), each group keeping its Match switch. A value no longer in the options stays chosen until removed. `labels.addGroup` is no longer used.
- `AddFilterMenu` searches all fields, shows each field's values in place and applies them at once, with Advanced filter at the foot. New: `trigger`, and on a field `section`, `summary`, `operators`, `operator` and `onOperatorChange`. New parts: `FilterValueList` (checks or checkboxes, extra rows, loading, Try again) and `FilterValueInput`. The search reads "Search fields", or "Filter by…" while the AI filter is on.
- `SortBuilder`: `SortField.directions` is removed; every field reads Ascending and Descending. With nothing sorted it is the field list. With sorts there is one row per field (direction, ×), a grip from two rows on, and **Add sort** and **Clear** (from two rows) at the foot.
- `SearchableSelect` shows its search row from nine options, with `defaultSearch`, while loading, paging or failed (`searchable` still decides when set); once shown it stays until the list closes. A shorter list is a plain Select with the full keys. On a phone (a phone's width and a finger) it opens as a bottom sheet with ×, its name and Clear; `inline` draws the list in place, as Advanced filter's phone pages do. `clearOption` keeps its clear row. Every head shows the same loading, failed and paging states, also with `searchable={false}`; a failed load waits for Try again. In a sheet the form control stays in the form (posts under `name`, honours `required`). A value the list no longer holds stays chosen until removed.
- `PopoverContent` takes `collisionBoundary="page"`, which keeps a panel inside the page and off the side navigation.
- `select` exports `OptionSkeletons`, `LIST_VISIBLE_ROWS` and `LIST_SEARCH_FROM`. On touch the default-size trigger's words are 16px.
- `PanelList` scrolls after ten whole rows.
- New utility `scrollbar-shown`: a list past ten rows shows its thin bar at rest, also with macOS overlay bars.
- `FilterBuilderLabels`, `SortBuilderLabels` and `AddFilterMenuLabels` members added in this release are optional.
- `ListToolbarPopover` takes `anchor` (its `trigger` is optional), and so does `AddFilterMenu`: a table column's own menu opens Filter or Sort beside it with `open` and `onOpenChange`.
- On a phone, a list of several choices draws a checkbox before each option. A sheet keeps its height while you type, says when nothing matches in a 44px row, and its Try again is a 44px target. Nothing in a phone sheet reaches past its edges.
- Add condition and Add sort read at 12px medium. At narrow widths a group stands 8px inside its panel and its Add condition is as large as the rows.
- **Every phone menu and list changes:** a row under a finger (`touch-row`: menus, selects, comboboxes, command lists, the filter menu) now reads at 16px, not 17px (A11Y-24).
- **Every segmented switch changes:** `ToggleGroup variant="segmented"` (Match all | Match any, Layout, Row height) reads at 12px medium with a mouse; under a finger it stays 16px.
