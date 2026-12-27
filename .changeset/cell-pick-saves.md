---
"@vegastack/ui": patch
---

🐛 Fixed

- **`field-cell`**: in a person cell that takes several, a pick is saved and closes the editor at once, as for one person, and the next Enter opens it again and adds nobody. A person taken off is saved through the new `onSave` with the editor open; with it, the people shown and the ones a pick adds to are always the cell's live `value`. In a multiple choice, Enter after a press on an option ends the edit and no longer takes it off again, and what was ticked is also saved when its row or the page goes, or another browser tab is opened.
