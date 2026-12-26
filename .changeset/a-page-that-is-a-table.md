---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **Data grid**: `page` for a grid that is its whole page: a quieter header, medium-weight names, the checkbox clear of the edge and the row count under it. A header with a menu is now one button that fills its cell, its name on the same line as the values below it.
- **Scope tabs**: `actionsIn="tab"` puts the open tab's actions on the tab itself (press it again, ↓ or right-click), with no ⋯ after the tabs. A `+` that would make the tabs fold moves into that menu.
- **List toolbar**: `phonePrimary="float"` floats the main button at the bottom of a phone's window. Beside inline tabs, Layout and Sort stay in Display under 40rem, and the search suggestion opens under the field without moving the rows.
- **Editable cell**: a click with Shift, ⌘ or Ctrl selects and no longer opens the cell's editor.
