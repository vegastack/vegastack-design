---
"@vegastack/ui": minor
---

🐛 **A text box keeps the keys pressed straight after it is focused or filled.** `TextEdit`'s `focus()` waited a frame, and `Composer`'s `setValue` and a sent message built a new editor, so a fast typist lost the first letters.

- `focus()` puts the caret in at once.
- `Composer`'s `setValue` changes the text in the editor that is there. ⌘Z still stops at the new text: it never brings back a sent message or another thread's draft.
- `TextEditHandle` has a new `setValue(value)`. A hand-written stand-in for the handle (in a test) adds it.
