---
"@vegastack/ui": patch
---

🔧 **Inbox rows read their full date aloud** (Codex follow-up to the minimal-time change). `InboxRow`, `InboxUpdateGroup` and `InboxUpdateLine` keep the short time on screen ("2d") and give screen readers the full date and time in its place, since the row's roving focus keeps the hover tooltip out of keyboard reach and a row's menu covers the time on hover. The spoken date is written after hydration and tied to the row's open control (`aria-describedby`), so J / K reads it with the row.
