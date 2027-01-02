---
"@vegastack/ui": minor
---

🧩 Activity: reply times, earlier items and the jump button as drawn

- `CommentThread` and `CommentItem`: a reply from a later day says its clock too ("Yesterday, 4:12 PM", "Today, 9:20 AM"), and `time="ladder"` does the same for a thread under no day label. `onFootChange` says when replies, or the box for one, open under a comment.
- `ActivityFeed` shows "Show earlier" while older items wait (`moreLabel`), and its count is a size smaller than the heading. `ActivityJumpToLatest` is a white pill.
- `ActivityEvent` takes `time="none"` for something that has a day and no time; an agent's "for Ravi Kumar" closes with a comma.
- `ComposerAddButton` takes `side="bottom"`, for a box at the top of its page.
- On a narrow player the comment button opens a pin only at that pin's own moment; anywhere else it starts a comment.
- An attachment that draws nothing no longer adds a gap under a comment, and the replies line stands 10px under the words.
- The page bar draws its thin line before the details button again.
