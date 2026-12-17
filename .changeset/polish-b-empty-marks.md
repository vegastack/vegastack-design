---
"@vegastack/ui": patch
---

🔧 **Inbox and Home empties can draw a pixel mark** (L27, tier-2 empties). `InboxEmpty` and `WorkList` take an optional `mark` (an `EmptyHeroMarkName`), which draws `EmptyHeroMark` at `sm` in place of the icon tile. Callers that leave it out look the same as before. `inbox` and `home` now depend on `empty-hero`.
