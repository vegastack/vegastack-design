---
"@vegastack/ui": patch
---

🐛 **Every field has the same edge in dark.** `Input`, `Textarea`, `InputGroup` and the field look of `Select`, `DatePicker`, `DateTimePicker`, `PeoplePicker` and `Select search` now stop their fill at the edge (`bg-clip-padding`, as `Button` already did). Dark's edge is a translucent white, so a fill under it made a text field's edge brighter than a picker's beside it. Hover, focus and invalid keep their border tokens and what they mean, and light looks the same.

- On a touch screen the words in `Select`, `Select search`, `DatePicker`, `DateTimePicker` and `PeoplePicker` triggers at the default size are 16px, the same as `Input` there. `size="sm"` (filters, toolbars, rows) and the ghost, flat and chip looks keep 14px.
- `IllustrationPicker` shows three rows and part of the fourth, under the edge fade, so you can see that it scrolls.
