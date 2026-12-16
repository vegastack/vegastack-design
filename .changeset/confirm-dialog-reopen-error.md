---
"@vegastack/ui": patch
---

🔧 **A `ConfirmDialog` reopened by its host starts clean.** A failed confirm left its error line in place, and a dialog the host opens through `open` (not its own trigger) showed that old error again the next time. Each opening now clears it, as do Cancel and closing.
