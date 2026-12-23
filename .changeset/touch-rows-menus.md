---
"@vegastack/design": patch
"@vegastack/design-tokens": minor
"@vegastack/ui": minor
---

🔧 **Menu rows are at least 44px on touch.** `DropdownMenu` with its sub-menus, checkbox, radio and switch rows, `ContextMenu`, `Menubar`, `Select`, `Combobox`, `CommandItem` and `AddFilterMenu`, and what is built on them.

- By the pointer, never the width: 44px or taller, 17px text, 20px icons. With a mouse nothing changes.
- A `Select` opened from a narrow trigger is as wide on touch as its longest option, so no option is cut.
- The new `touch-row` utility holds the size; wear it as `pointer-coarse:touch-row` on a menu row of your own.
- A row of yours with two lines and `flex-col` adds `justify-center`, so a single line stands in the middle of its 44px.
- Delete an app's own rule that makes these rows 44px on touch.
