---
"@vegastack/ui": minor
"@vegastack/design": minor
---

🔧 Changed components

- **Toaster**: one action (Undo, Try again) stands in the toast's row, before the close, so a short message is one line high; two actions go under the text, the first `secondary`, the second `ghost`. The row is 48px high, 60 with two lines. Present calls need no change.
- **Toaster**: `data.progress` draws a ring that fills in place of the glyph, and `ProgressToast({ label, value, max, onStop })` writes a progress toast: "Filling 3 of 14" with Stop and no close, until it is updated or closed.
