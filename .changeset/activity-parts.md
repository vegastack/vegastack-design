---
"@vegastack/ui": minor
---

🧩 Activity: the parts of a thread row as drawn

- `MarkdownView people="mention"` (the chip's `mention`): in a thread's words every person and agent reads "@Name" in blue on its soft tint, with no face, because the row's name line already shows the faces. Tasks, pages and files keep their chips, and a person the reader may not see keeps the muted one.
- `FileCard size="chip"`: a file under a comment's or an email's words. It is 44px, with a 28px tile in the file's type colour (PDF red, sheet green, a page blue) and the name over its size in 13px muted text. It is as wide as the name and stops at 240px. It opens the viewer, which has Download, so it draws no ⋯.
- `Attachment label`: the open button's name, when the file's name alone doesn't say all the tile opens (a "+2" photo tile).
- `Reactions`: your own reaction is ringed in the link blue on its soft tint (the accent's ink once a workspace picks one), and Add reaction is a soft round disc after the pills, 6px from them.
