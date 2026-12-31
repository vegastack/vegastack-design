---
"@vegastack/ui": minor
---

🔧 ActivityItem: `expandable` opens a long secondary in place

- `ActivityItem` takes `expandable` (default `false`). With it, a secondary longer than its two lines gets **Show more** under it, which opens it in full; **Show less** folds it again. The cut is measured, so a short one shows no link. A row with `onOpen` ignores it. Without it nothing changes.
