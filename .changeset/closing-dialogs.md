---
"@vegastack/ui": patch
---

🐛 **A dialog that is closing can't be confirmed or submitted.** While `ConfirmDialog`, `useConfirm` and `FormDialog` slide out, a press on their button or Enter in a field does nothing, so a second press can't create a thing twice. Opened again straight away, they work as ever.
