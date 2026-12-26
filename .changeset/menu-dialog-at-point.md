---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **Dropdown menu form**: `DropdownMenuAtPoint` takes `role="dialog"` and `aria-label`, for a menu that holds a field. A screen reader then hears a named dialog with the field and its rows, where a field straight in a menu is not allowed.
