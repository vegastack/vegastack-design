---
"@vegastack/ui": patch
---

🐛 **Edit in a comment’s ⋯ keeps the caret in the edit box.** While the box’s editor came in, focus stood nowhere for a moment. The closing menu took that as its cue and gave focus to a button, inside a popover to the one that opened it, and typed letters were lost. The menu now leaves focus with the box, and the caret stands after the text on a page’s first edit too.
