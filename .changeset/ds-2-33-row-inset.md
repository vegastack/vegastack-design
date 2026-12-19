---
"@vegastack/ui": patch
---

🔧 **DataList** without hairlines (`variant="sections"`, or folded to one column) insets its row fill by `--row-inset` and rounds it with the item corner; `variant="sections"` drops the row hairlines, as the Tasks list is drawn. **FolderTree**: a row's badge and its ⋯ share one box, the ⋯ taking the count's place on hover, focus, the current row and touch (DS-2.33). **SiteIcon** takes `name` and then draws a 16px `Logo` plate with the site's monogram as its fallback; every DS caller (sources, link chips, activity results, source marks) passes it (DS-2.22).
