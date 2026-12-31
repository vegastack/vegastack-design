---
"@vegastack/ui": minor
---

🧩 Activity: the parts of a thread row as drawn

- `MarkdownView people="mention"` (the chip's `mention`): in a thread's words every person and agent reads "@Name" in blue on its soft tint, with no face, because the row's name line already shows the faces. Tasks, pages and files keep their chips, and a person the reader may not see keeps the muted one.
- `FileCard size="chip"`: a file under a comment's or an email's words. It is 48px with a 12px corner, a 28px tile in the file's type colour (PDF red, sheet green, a page blue), and the name in 13px over its size in 12px muted text. It is as wide as the name and stops at 240px. It opens the viewer, which has Download, so it draws no ⋯.
- `Attachment label`: the open button's name, when the file's name alone doesn't say all the tile opens (a "+2" photo tile).
- `Reactions`: everyone's reactions are soft filled pills with no edge; your own is ringed in the link blue on its soft tint (the accent's ink once a workspace picks one), and Add reaction is a soft round disc after the pills, 6px from them.
- `CommentThread` rows (`variant="plain"`): a face is two letters, semibold in the hue's ink on the soft tint with no ring; an agent's is its own face on a soft square in the agents' tint; the words name people as "@Name".
- `CommentMedia max`: the tiles share one line, each up to 128px, and shrink together to fit a 390px column; the "+N" tile is named for all it opens ("Open Clubhouse photo 3, and 2 more photos").
- One box everywhere (CMT-7 v3): `CommentComposer` is 44px at rest and stays one line while you write (`Composer line`), opening only when the words wrap or files come. Every `CommentThread` reply box is now this box, "Reply to `{name}`" with the host's `mic` (`composer.mic`).
- `CommentComposer title`: the Updates box. At rest it is the comment box; writing, it grows to a title, the words, and a row of +, the host's `attachments` (the health menu, Draft it for me) and Send. `onSubmit` gets `details.title`, and `handleRef` reaches the words.
- `CommentComposer mic`: the host's mic, a plain glyph at the box's right while it is empty; the round Send takes its place once there are words or files, and the caret goes back to the text if the one with the focus goes. At rest + and the mic are 32px.
