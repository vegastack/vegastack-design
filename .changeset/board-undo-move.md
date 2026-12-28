---
"@vegastack/ui": patch
---

🐛 **Board: an undone move shows at once.** An optimistic move now ends at the host's first change of the lists, or when its save fails. Lists that come back to what they were before the move (an undo) show as they are: the card and the lane counts no longer stay where the move put them.
