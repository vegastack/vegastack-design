---
"@vegastack/ui": minor
---

🐛 **`ChangeReview` loads, opens and sends right.** Found when the app moved its product reviews onto it:

- A long list whose pages the app loads (`more`) no longer stops partway (100 of 320 rows): every row arrives.
- It opens on the first tab that can be used, and a tab that lists a row can be, even when it counts 0: a value that must be replaced no longer hides behind a disabled "Changing · 0". `defaultTab` names another. After that only the person moves it: new counts never change the open tab, even when it empties ("Nothing left here", or your `empty`). Before, an answer that emptied a tab moved on by itself.
- `onFieldChange` is called as text and numbers are typed, no longer on blur or Enter. Apply never looks ready over a value you don't have, a mouse press is never swallowed, and one press sends what is on screen. If you check on each call, wait for a short pause, or set `held` while the check runs: typing goes on, and the last value comes once when the hold ends, also when the new answer moves its row to another place or tab.
- A row that moves inside its tab keeps the focus while it is on screen, so typing goes on.
- A text or number field shows your `invalid` once it is left, not while it is typed in; a select shows it at once, as before.
- A long choice in its selects ends in an ellipsis, with the whole of it on hover.
- `maxHeight` gives the rows their own scroll area under the tabs, for a review inside a page.

**`DestinationPicker` is no longer deprecated.** `RecordPicker browse` picks a folder a level at a time and can't replace the whole tree of a Move to… dialog, so both stay.
