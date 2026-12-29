---
"@vegastack/ui": minor
---

🧩 Made Card offers an automation; Record Changes keeps its first line still on hover

- `MadeCard` takes `kind="automation"`: an automation the agent offers to set up from its answer, with the repeat tile, its name, a quiet line, a button that opens the form (`onOpen`, words from `labels`) and the instruction it would follow as the preview. `FileTile` and `fileGlyphOf` know the `automation` kind.
- `RecordChanges`: pointing at the first line no longer pushes its mark and words 12px to the side. The hover hid a divider the first line doesn't have, and in doing so made one that stood in the row. The divider under a hovered line now hides too, as a list's rows do.
