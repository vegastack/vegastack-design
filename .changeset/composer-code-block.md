---
"@vegastack/ui": patch
---

🔧 In a message box that sends on Enter, three backticks on a line made with Shift+Enter open a code block; the half-written message was sent instead. Shift+Enter in the moment before the editor has loaded no longer sends either. Shift+Enter adds a line inside the block, three backticks on its last line close it, and the line under it says "↓ to exit", as ⌘Enter sends.
