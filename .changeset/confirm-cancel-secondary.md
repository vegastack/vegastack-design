---
"@vegastack/ui": patch
---

🐛 ConfirmDialog: Cancel is the grey secondary button from 640px up

- From 640px up, `ConfirmDialog`'s Cancel was an outlined button. Every other overlay's Cancel is the grey `secondary` one (OVL-18), and so is this dialog's own Cancel on a phone. It now uses `AlertDialogCancel`, so the dialog matches the other overlays at every width. Nothing changes on a phone.
