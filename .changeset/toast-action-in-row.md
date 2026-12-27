---
"@vegastack/ui": minor
"@vegastack/design": minor
"@vegastack/design-tokens": minor
---

🔧 Changed components

- **Toaster**: one action (Undo, Try again) stands in the toast's row, before the close, so a short message is one line high; two actions go under the text, the first `secondary`, the second `ghost` in the muted ink. The row is 48px high, 60 with two lines; longer text pads 12 and keeps the icon, the action and the close on its first line. On touch, a tap beside the action never reaches the close. `ToastAction` composed by hand gets the same small `secondary` look. Present calls need no change.
- **Toaster**: `data.progress` draws a ring that fills in place of the glyph, and `ProgressToast({ label, value, max, onStop })` writes a progress toast: "Filling 3 of 14" with Stop and no close, until it is updated or closed. Counts use even-width digits, so they don't shift.
- **Toaster**: the close is 15px with a 1.75 stroke, and the toast lifts off the page with the new `shadow-toast`.
