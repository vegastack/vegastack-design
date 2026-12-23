---
"@vegastack/ui": patch
---

🐛 **Nothing cut, off its line or off the page.**

- **`DropdownMenuAtPoint`** stands at its point inside a drawer or a dialog too. It measured the point from that box, so the menu could land off the page.
- **Two dialogs opened at the same moment, side by side**, no longer make each other unusable for a pointer or a keyboard: the later one is on top, the first waits behind it. For a screen reader the top one can still be hidden by Base UI's own `aria-hidden`; known, not fixed.
- **`DataList`**: in a row of several lines the ⋯ stands level with the title and the chevron. It was 6px too low.
- **`OptionListEditor`**: in a narrow panel the note and the usage go under the name, so "Indoor Luminaires" is no longer cut by "Used by 3 families". A default reads "Default · Used by 3 families". On a phone with enlarged text the name takes a line of its own.
- **`MiniStages variant="names"`**: when the names don't all fit whole, the current one stands under its own segment, and the last at the end if both fit. Under 1024px too.
- **`Board openOnFirstCard`**: from 768px the lane stops 40px in, clear of the faded edge.
- **`RunTimeline`**: a failed step has the work log's red dot and says "Didn't finish". It had a hand and no words, so it read as done. The hand now marks a permission or a question still waiting for a person.
- **`FieldChoiceBadge`** (a choice in a grid, a card, a picker) is 22px high with 6px of padding, as designed. It was 20 and 8. An editable grid cell and a truncating line show the whole tag.
