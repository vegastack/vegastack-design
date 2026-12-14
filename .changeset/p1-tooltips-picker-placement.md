---
"@vegastack/ui": patch
---

🔧 **BlockToolbar** and **ListToolbar** have one tooltip each: moving between their buttons with Tab or the pointer moves it, and it closes when focus leaves, so names no longer stack up while their closing copies fade (B-90). **PeoplePicker** in a dialog keeps its popover clear of the dialog's footer, so Add stays reachable: it opens on the side with more room, never sideways, and its list scrolls (A-104). **PopoverContent** passes `collisionAvoidance`, `collisionBoundary` and `collisionPadding` to its positioner. The accent preview reads "Notify the group".
