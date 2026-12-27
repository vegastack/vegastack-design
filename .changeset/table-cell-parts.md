---
"@vegastack/ui": minor
---

🔧 Editing a table's cell changes only that cell.

- **`FloatingCellEditor`:** the row keeps its colour while a cell is edited. A choice or a date keeps the cell's frame, text grows with its words up to 320px, and a taller editor ends on a row's line with a popover's shadow. `wide` is now 320px at least, and `picker` has no least width of its own.
- **`FieldCellEditor`:** the text stands on the cell's 10px inset, and a refused value turns the frame red until it is changed.
- **`FieldProperty`:** editing a value no longer changes the row's height. A number's − and + stand together at the box's end, so the number stays where it was, and on a touch screen each has a 44px target.
