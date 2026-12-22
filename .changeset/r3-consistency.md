---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

🧩 **One phone-width page header.** `ShellTopBar` floats at phone width: no ground, no hairline. `ShellTopBarStart` (new) is one glass circle for the menu or the way back, `ShellTopBarActions` (new) puts the slots after the title in one glass capsule, and the title is centred. `phone="root"` keeps the page's own large title; `phone="pushed"` makes the bar's title the page's, and its `PageHeader` hides its own. `ShellColumnSwitch` without children is the menu glyph. Tokens: `chrome-float` (utility), the edge, light and drop of a floating piece of phone chrome.

**The same thing looks the same everywhere**

- `module-icons` (new lib): `MODULE_ICONS` and `MODULE_TONES`, one icon and one hue per module for the rail, the column, the tab bar, the drawer and the command palette.
- `Logo` sits on one soft tile in light and dark, with the mark's dark-surface file in dark: no white squares.
- `Empty tier="compact"` is the drawn empty at a menu's size; `CommandEmpty` makes room for it.
- A thread's status word takes the shared status ink, so "Done" is green in its header too.
- Docs: list rows say when with `RelativeTime`'s one ladder; every palette row starts with a tinted tile, a logo or a face.

**Move your bar.** Wrap the slots after `ShellTopBarTitle` in `ShellTopBarActions`, and put the menu or back button in `ShellTopBarStart`.
