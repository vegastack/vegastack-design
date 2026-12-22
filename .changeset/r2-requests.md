---
"@vegastack/ui": minor
"@vegastack/design-tokens": patch
---

✨ `FormDialog` takes `error`: why a save failed, one line above the buttons, in view however far the form is scrolled. Its submit button spins in place while `pending`, and a form opened from inside another form submits only itself.

✨ **Email kit:** a white card with the app's type and spacing, long names and addresses that break instead of widening the mail, and `art`, one drawing above the heading.

🐛 A focused `InputGroup` draws one shadow. The field inside it used to draw a second one across the group's border.

A drawer with unsaved changes can still be closed with no connection: if its question can't load, the browser asks instead. `ChangeReview` sends text that isn't a number once, not after every check. On a phone, a cut title in an `ActivityItem` that opens is no longer a button inside the row's button.

A stat card names its basis ("Written by the agent") only when it differs from the chart's, which stands by the title. In a chart's table, long words wrap, so the numbers beside them stay in view on a phone.
