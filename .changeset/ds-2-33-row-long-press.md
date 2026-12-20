---
"@vegastack/ui": patch
---

🔧 **ItemTrailing swap** opens the row's ⋯ menu on a touch's long press (and the `contextmenu` a touch sends) from anywhere on the row, so `ThreadRow`, `InboxRow` and every swap row keep their actions on touch without a host gesture (API-66, no audience lost). On touch the fact stays at rest and the ⋯ anchors the open menu in its place; the ⋯ stays in the accessibility tree and shows on keyboard focus. A host with its own long press marks the row `data-long-press` (Inbox does).
