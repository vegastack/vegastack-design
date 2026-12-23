---
"@vegastack/ui": patch
---

🐛 **A dialog that is closing takes no presses.** `Dialog`, `AlertDialog`, `ConfirmDialog`, `Drawer` and `ResponsiveDialog` stay on screen for a moment while they slide or fade out, and their buttons still worked then: Escape followed by Enter ran the action that was just cancelled. `ConfirmDialog` and `FormDialog` had a guard of their own; now one covers them all, modal or not, and a drawer that is swiped away: nothing in them can be clicked, submitted or started by a key until they are gone or open again. `ConfirmDialog` also closes in the same moment its `onConfirm` succeeds. Focus returns as before. An app can delete its own "is it still open" checks in the handlers.
