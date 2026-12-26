---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **Dropdown menu form**: `DropdownMenuAtPoint` takes `role="dialog"` and `aria-label`, for a menu that holds a field. A screen reader then hears a named dialog with the field and its rows, where a field straight in a menu is not allowed.
- **Dropdown menu form**: when the pointer passes over a menu's rows and leaves them, `DropdownMenuInput` gives the focus back to the field that had it, so typing goes on.
- **Dropdown menu**: `preferred` also shows in a menu whose popup has a slot name of its own.
- **Select**: with `onCreateOption`, typing no longer highlights the "Add “…”" row, so a slip and Enter add nothing. Enter highlights it, a second Enter adds; a click still adds at once.
- **Field cell**: Escape keeps what was picked in a multiple choice, several people or a date with a time. Typed text still goes back.
