---
"@vegastack/ui": patch
---

🐛 **Board: an undone move shows at once.** An optimistic move now ends at the host's first change of the lists, or when its save fails. Lists that come back to what they were before the move (an undo) show as they are: the card and the lane counts no longer stay where the move put them.

🧩 **Board: grey cards as tall as yours.** `BoardCardSkeleton` takes `lines` (`place`, `title` 1 or 2, `quiet` or `"chips"`, `foot`, `face`) and `Board` takes `cardLines`, so the cards a loading lane shows are line for line the host's and the board doesn't jump when they arrive. Without them nothing changes.
