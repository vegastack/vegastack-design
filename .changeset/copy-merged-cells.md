---
"@vegastack/ui": patch
---

🐛 **Merged table cells keep their place in the stored Markdown** — `docToMarkdown` and `TextEdit` write a merged cell's words in its first place and leave the others empty; before, the cells beside and under it moved into the wrong column. A table without merged cells is written exactly as before.
