---
"@vegastack/ui": minor
"@vegastack/design": minor
---

🐛 Fixed

- **TextEdit**: the block handle, the table handles and the image toolbar no longer go from under a resting pointer, so a block can be dragged. Dragging near the edge scrolls the page column it sits in, not only the window.
- **TextEdit**: a list pasted from Word is a list, nested and numbered as it was, and a Google Docs checklist is a checklist. Both came in as loose lines.
- **TextEdit**: a table added near the bottom of the window scrolls into view.
- **Checklists and toggles**: the checkbox and the arrow sit on the first line's middle at every text size.
- **RecordPanelItem** is as wide as its list when it is rendered as a button.
- **DataList**: a tile in `leading` no longer stands on the line above.
- **PeoplePickerContent** loaded after its popover opened puts the focus in the search field.
- **RecordBrief** no longer keeps an empty second line under a one-line brief.
- **RecordChip**: the link of a name that wraps stays on the first line.
- **Text edit**: Escape lets go of a dragged block, row or column without moving it.
- **FieldCellEditor**: a number is typed at the end of its cell, where it stands at rest.
- **DataList**: "No matches" no longer says the same thing twice.
