---
"@vegastack/ui": patch
---

**A dialog that is closing takes no presses.** `Dialog`, `AlertDialog`, `ConfirmDialog`, `Drawer`, `ResponsiveDialog` and `FormDialog` stay on screen for a moment while they slide or fade out, and their buttons still worked then: Escape followed by Enter ran the action that was just cancelled, and a second press on Create could create twice. Now nothing in them can be clicked, submitted or started by a key until they are gone or open again. `ConfirmDialog` also closes in the same moment its `onConfirm` succeeds. Focus returns as before. An app can delete its own "is it still open" checks in the handlers.
