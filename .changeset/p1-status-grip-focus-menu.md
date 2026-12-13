---
"@vegastack/ui": minor
---

🔧 **StatusGroupEditor** lines every group's glyphs up: a `single` group (Triage) and a group's only status keep the grip's column, empty, where they used to start 36px further left. The grip shows on hover or focus (always on a touch screen). This is `handle="hover"`, new on **SortableList** and **OptionListEditor**: every row keeps the handle column, a row that can move shows its grip on hover or focus, and one that can't (locked, alone, or in a list that does not reorder) keeps an invisible spacer. **DataList** rows show keyboard focus, and the keys' cursor, with the soft focus tint (`state-focus`) alone: the 2px start-edge bar is gone (FOC-13, no rings or bars on rows). The open row (`activeRowId`) keeps its edge. **RowActionsMenu** adds `alwaysMenu` (also on `rowActionsColumn`): a row with a single icon action keeps the ⋯ menu, the icon inside it, instead of a bare icon button. The default is unchanged.
