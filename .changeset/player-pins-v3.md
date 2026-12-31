---
"@vegastack/ui": minor
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🧩 Media Dock, Media Player Controls and Comment Popover: the recording player's comments as drawn (CMT-6 v3)

- The dock's bar is glass (`surface-chrome chrome-float`), floating at the foot of its column over what scrolls under it; its time and length read `text-glass-ink-muted`. Under Reduce Transparency and Increase Contrast it is solid.
- Under 28rem (a phone) the dock stacks: the rail across the whole width with its pins above it, then one row with the time at the start, back 10 seconds, a 44 px play button and forward 10 seconds in the middle, and "21:40 · 1.2×" at the end, where 1.2× is still the speed button. From 28rem it is the one row it was, back, forward and the chapters menu included. Where that row has no room for the length too (with chapters, an hour or longer, or under 20rem), the length steps aside so play stays in the middle and the row never wraps.
- A comment pin is one bubble round its faces and its "+4": the page's colour, a hairline edge, a short drop and a 2 × 6 px line down to its moment; over video a dark see-through bubble with a light edge and a white line. A marker with `active` (its thread is open) wears the link ring.
- The dashed pin of a comment being written is the size of a pin (white over video), and a pin or stack it touches steps aside until it goes, so no count is half hidden. A pin that steps aside stays in place, unseen and out of the tab order; one that has focus or its list open never does.
- On a player under 28rem with `onCommentAt`, a round comment button rides the playhead ("Comment at 6:52", `data-slot="media-player-comment-at"`) and calls `onCommentAt` at the moment playback is at, as C does (`MediaSeekRail` takes `readPlayhead` for that). Over a pin it takes the pin's place and opens that moment instead: its thread, or a stack's list. It is hidden while a comment is being written, while a thread or a stack's list is open, and while the pin just pressed sits under the playhead.
- A stack's list is 360 px wide, with 40 px rows, 22 px faces, the time at 12 px in the link colour and the words at 13 px.
- `CommentPopover` takes `arrow`: a 14 px caret on the side facing the anchor, in the popover's own surface (its space to the anchor grows to 12 px).
