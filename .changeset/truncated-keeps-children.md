---
"@vegastack/ui": patch
---

🐛 **TruncatedText: what's inside stays mounted when it's cut.** Rich content (not plain text) keeps its Tooltip wrapper, so when the text gets cut, or stops being cut, only props change and the element and its children stay mounted. A title renamed in place keeps its draft and focus while it grows past its lines. No tooltip opens while something inside is being edited. Plain text still gets the Tooltip only when it's cut.
