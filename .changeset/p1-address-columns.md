---
"@vegastack/ui": patch
---

🐛 **FieldCell**: an address edited in its popover now saves on <kbd>Enter</kbd> (unless the country list is open, where Enter picks the country), and still saves when a press outside closes the popover. Before, Enter did nothing and the edit could be lost. **AddressInput**: the country field shows the country's name. It used to show the whole country object as text, because the name was passed as the value; the name is now the label (`itemToStringLabel`) and the code the value. **DisplayMenu**: in Columns, a column's whole row toggles it. The label and the eye are one button, so a press on the name or <kbd>Enter</kbd>/<kbd>Space</kbd> on the row shows or hides the column. It is named "Hide Due" / "Show Due" and no longer carries `aria-pressed`.
