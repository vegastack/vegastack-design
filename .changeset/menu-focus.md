---
"@vegastack/ui": patch
---

🐛 **Dropdown menu form**, **Data grid**: a box with a field that opens under a resting pointer keeps the focus in its field until the pointer moves. `DropdownMenuAtPoint` takes `finalFocus`, for what gets the focus as it closes, and a column hidden from its own menu gives it to the header that takes its place.
