---
"@vegastack/ui": patch
---

🔧 **A page's own ⋯ and page actions ship less code.** `data-table-parts` gains `row-actions.tsx` (`RowAction`, `RowActionMenuItems`, `isRowActionItem`, `pickShortcut`, `defaultActionsLabel`) and `list-toolbar` gains `list-toolbar-context.tsx` (`useListToolbar`), so a host that only renders a row's actions in its own menu, or reads the toolbar's state, no longer ships the data table or the toolbar. Both old paths still export everything; nothing changes on screen.
