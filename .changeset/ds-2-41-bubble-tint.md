---
"@vegastack/ui": patch
---

🔧 [Thread Message](/docs/components/thread-message): your bubble wears the `bubble-tint` utility (the agent's colour at 8% light, 15% dark; the accent outside an agent scope) instead of its own colour mix, and the clamp fade reads `--bubble-tint`, so it melts into the bubble's own tint. Someone else's bubble sets `--bubble-tint` to `muted`; a queued one to the page (DS-2.41).
