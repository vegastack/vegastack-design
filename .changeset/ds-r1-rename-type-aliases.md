---
"@vegastack/design": patch
---

🐛 `vegastack-design rename`: when a barrel's `export *` moves to a renamed part, the old names it keeps as aliases now re-export types with `export type { … }`, read from the part's own copy, so the barrel compiles under `isolatedModules`.
