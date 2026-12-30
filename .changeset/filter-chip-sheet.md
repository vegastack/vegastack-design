---
"@vegastack/ui": minor
---

🧩 Filters and lists: a chip's editor in the phone sheet, no jump on "Value required", Layout in View options

- `FilterChip`: at phone width (the toolbar's phone form, else the window's) a chip's editor opens in the toolbar's bottom sheet (`ListToolbarPopover`), as Filter and Save view do, not in a popover. The sheet follows the sheet rule: × at the start, the field's name as its title (`editorHead`'s label, or the new `editorTitle`), and Clear and the green ✓ at the head's end. Clear closes the sheet and then takes that one filter away (`onRemove`), the focus going on to the next chip's × (the toolbar's Filter tool after the last); ✓ closes it and hands the focus back to the chip. A Filter sheet's Clear-all never shows there. Wide screens keep the popover beside the chip. New `clearLabel` and `doneLabel`; `FilterRow` passes its `clear` and new `sort` and `done` labels.
- `FilterPageHead` in a phone sheet draws only is / is not, at the top of the page: the sheet's title already names the field.
- `FilterBuilder`: "Value required" no longer moves anything. While a condition's value is wanted and empty its message line is kept under the value, and the message stays inside the row's four columns, so the value keeps its width and the × its place. It stays tied to the value by `aria-describedby`.
- `DataList`: `views` with `onViewChange` put a Layout choice into a `ListToolbar`'s View options (its `DisplayMenu`, mounted when there is none), beside Row height, instead of a Layout tool on the row. The API is unchanged; a toolbar that sets its own `layout` keeps it, and a `display` of the host's own that isn't a `DisplayMenu` keeps the Layout tool.
- `ListToolbarPopover`: new `onOpenChangeComplete`, called once it has finished opening or closing.
