---
"@vegastack/ui": minor
---

🔧 Command Search: an open search row that underlines the words it understood

- `CommandSearch` takes `variant="line"`: a 56px row with no box, larger text and a hairline under it, over roomier results.
- In it, `CommandSearchInput`'s `marks` underlines parts of the typed text ("failed", "last week"), and they move with a long query.
- `CommandSearchMarks` draws the same underlines behind a borderless field elsewhere, such as the search page's.
