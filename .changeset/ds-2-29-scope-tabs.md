---
"@vegastack/ui": minor
---

🧩 **ScopeTabs** is the one switcher (DS-2.29): `mode` links or state, `overflow` menu or none, and a table's saved views — `locked`, `changed` and `section` on its items, `onCreate` with `createKinds`, and `getItemActions` for the current view's ⋯ (merged with the `+` when folded). The default look is the list switcher: no track, a soft 8px tile under the current tab, 13px labels and muted counts. **useOverflow** takes `{ fold: true, … }` and returns `{ rootRef, contentRef, folded }`; `Tabs` folds through it. `RouteTabs`, `ViewTabs`, `useOverflowFold` and `TabsList overflow="menu"` are deprecated and retire in R2.
