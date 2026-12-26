---
"@vegastack/ui": minor
---

🧩 **TextEdit: suggested changes in the text.** `suggestions` draws proposed changes over the words:
the old ones struck, the new ones on a purple ground, with Keep and Undo for each and for all. They are
never part of the document until one is kept, in a shared document too. With `onSuggestionsKeep` your
server writes a kept one instead. `show: "new"` rewrites words in place, and `show: "mark"` underlines
them for a list beside the page.
