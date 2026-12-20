---
"@vegastack/ui": patch
---

🐛 **LazyAgentName** and **LazyPersonName**: keyboard focus is never lost while the name card loads. The name stays focusable while it loads (it was skipped by Tab once the pointer had started the load), takes back the focus the swap dropped, and hands it to the card's name as soon as that exists, rather than once on mount.
