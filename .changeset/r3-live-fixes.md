---
"@vegastack/ui": minor
---

🐛 **Faults from the live review, fixed at the part.**

- **Escape in a closed picker** (`ComboboxInput`, `ComboboxChipsInput`, and so `AddressInput`'s country) no longer erases the value or every chip, and it reaches the dialog around it. The × clears. Escape on an open list still closes it and drops typed, unpicked text.
- **A picker's list** is at least 14rem wide, so a list under a narrow field shows its labels whole; a very long country name wraps. It is never wider than the room it has: on a phone a searchable `Select` with long names widened the page to 1560px. With `wrap`, a name above a description wraps instead of being cut at one line.
- **`FieldAction` after the control**, straight in the `Field`, draws at the end of the label's row and follows the control in the tab order: Email, Password, then "Forgot password?". The Login block does this.
- **`PageHeader`** titles take up to two balanced lines (`titleLines` is `2` by default, was `1`). The new `mark` puts a space's tile beside the title while the tabs stay on the page's edge.
- **`RecordHeader`** titles stop at two lines, and its actions wrap instead of running off a phone at large text.
- **`ListToolbar`** measures at the reader's text size, and when everything is folded and the row is still too narrow the primary button takes a line of its own.
- **`RecordOverview`** starts on the page's edge instead of centring its column.
- **`SignedOutMoment`** centres its drawing on a wide window and draws it larger; a class-order fault had left it small, at the top left.
- **`ShellBottomBar`** items keep a longer label whole at large text, and a `MediaCard`'s meta takes up to three lines.
- **`DataList`** at a phone's width: rows start on the page's edge and the ⋯ ends on it, stacked or `line`, with or without checkboxes; a `line` list's meta line runs to two lines. A long `FileChip` no longer scrolls the list sideways and hides the ⋯.
- **`FileChip`** short of room drops its size first (it stays in the accessible name), then shortens the name before its extension: "Hyatt inst….csv".
- **`TextEdit`** dictation: a word typed into where two settled pieces of speech meet stays whole when ✕ takes the speech back.

**Removed:** `SignedOutPanel greeting`. Every page outside the app has one title style; drop the prop.
