---
"@vegastack/ui": minor
---

🐛 **A text box keeps the keys pressed straight after it is focused or filled.** `TextEdit`'s `focus()` waited a frame, and `Composer`'s `setValue` and a sent message built a new editor, so a fast typist lost the first letters.

- `focus()` puts the caret in at once.
- `Composer`'s `setValue` changes the text in the editor that is there. ⌘Z still stops at the new text: it never brings back a sent message or another thread's draft.
- Called from a menu's item, both keep the caret in the box as the menu closes.
- A new text starts clean: no heading or blank line left from the old one, and an open @, emoji or slash list of the old text writes nothing into it. A Send still waiting for the mic is dropped with the text it was for.
- `setValue(value, { focus: false })` leaves the focus where it is, in the box too; it used to drop it.
- `TextEditHandle` has a new `setValue(value)`. A hand-written stand-in for the handle (in a test) adds it.
