---
"@vegastack/ui": minor
---

🔧 **TextEdit: moving, typing and pasting repairs.** A block can be dragged into a toggle or a callout and
out again, and a list line out of its list; not while a colleague's caret is in it. Backspace under a table goes into its last cell instead of
marking the table. `tabKey="stay"` keeps the caret in the text. `slashWish` answers what is typed after `/`
in one's own words. A live block gets `remove()`, a new diagram opens empty, and a picture that can't be
brought in leaves its own words as the link, not a long address.

In a shared document Replace all, a paste over a line and kept suggestions no longer pull apart what a colleague
types in that line, and a block that no longer fits the editor stays in the document. Needs
`@tiptap/y-tiptap` 3.3.3: update it together with the part, on a server that reads the document too.

The selection toolbar hands `bubbleActions` the words selected now, in an app compiled by React's compiler too, and
those actions stand after Comment.

`mentionLabels` and `mentionParts` read a long run of backticks once.

A line copied in the editor and pasted in one keeps its mentions, values, gaps, highlights and inline code; it came
back as plain words.
