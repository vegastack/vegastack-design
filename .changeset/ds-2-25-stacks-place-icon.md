---
"@vegastack/ui": minor
---

🧩 **MembersStack** draws one proper stack: same-size faces (`size` 24 or 20), first on top, each tucked 6px (5px at 20) under the one before with a mask cut-out instead of a painted ring, initials centred on the part that shows. `variant="assignee"` shows a task's Assignee on top and its `contributors` (`maxContributors`, "+N"); `popover={false}` draws the faces alone inside another control. The people-picker trigger, the overview grid's living card and media timeline pins use it. **PlaceIcon** `variant="glyph"` draws the icon alone in its hue's ink and replaces `IconGlyph` (deprecated, retires in R2), never drawing an emoji (DS-2.25).
