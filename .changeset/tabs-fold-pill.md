---
"@vegastack/ui": patch
---

🔧 A list toolbar's views folded on a phone sit on the same soft pill as every tab

- `ScopeTabs` in a `ListToolbar` below `sm`: the one menu of views is the current tab's soft pill with ▾ (`rounded-capsule`, `foreground` at 7%, 10% in dark), at the toolbar's 36px, instead of a filled `rounded-control` box. Its count stays beside its words.
