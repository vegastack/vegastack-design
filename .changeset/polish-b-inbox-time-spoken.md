---
"@vegastack/ui": patch
---

🔧 **Inbox rows read their full date aloud** (Codex follow-up to the minimal-time change). `InboxRow`, `InboxUpdateGroup` and `InboxUpdateLine` keep the short time on screen ("2d") and give screen readers the full date and time in its place, since the row's roving focus keeps the hover tooltip out of keyboard reach and a row's menu covers the time on hover. Written only inside a `TimeZoneProvider` with a zone, so server and browser agree.
