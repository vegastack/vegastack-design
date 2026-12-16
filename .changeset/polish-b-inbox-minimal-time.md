---
"@vegastack/ui": patch
---

🔧 **Inbox rows say their time the list way** (polish Phase B, sweep 05 #15). `InboxRow`, `InboxUpdateGroup` and `InboxUpdateLine` draw their time with `RelativeTime format="minimal"` ("10m", "1h", "2d"), as every list row does; the long form stays in detail views and tooltips.
