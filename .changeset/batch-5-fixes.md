---
"@vegastack/ui": patch
---

🐛 **Nothing cut, off its line or off the page.**

- **`DropdownMenuAtPoint`** stands at its point inside a drawer or a dialog too. It measured the point from that box, so the menu could land off the page.
- **Two dialogs opened at the same moment, side by side**, no longer make each other unusable: the later one is on top, the first waits behind it.
- **`DataList`**: in a row of several lines the ⋯ stands level with the title and the chevron. It was 6px too low.
- **`OptionListEditor`**: in a narrow panel the note and the usage go under the name, so "Indoor Luminaires" is no longer cut by "Used by 3 families".
- **`MiniStages variant="names"`**: when the names don't all fit whole, it shows the current and the last stage, as it does under 1024px.
- **`Board openOnFirstCard`**: from 768px the lane stops 40px in, clear of the faded edge.
