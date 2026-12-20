---
"@vegastack/ui": minor
---

🧩 **Rail**: the current module keeps its accent fill and ink on hover in every accent (a translucent layer over it, slop 7); `RailTop primary` holds Create under the workspace tile; `RailItem dot` takes `true` (Inbox's blue dot, decision 12); labels are 11px, the current one semibold; `RailTile` is a drawn tile (transparent, foreground ink, inner hairline) instead of a filled ink one. **NavTree**: `NavTreeItem trail` holds a row-end state (a working spinner, an unread dot) that the ⋯ action swaps over; `mark` is a second-level row's 14px mark (a project's ring, decision 92); a `NavTreeSection` without a label adds no gap (DS-2.34).
