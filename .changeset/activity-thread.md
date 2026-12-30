---
"@vegastack/ui": minor
---

🧩 Activity: one thread of rows for every entry kind

- `CommentThread variant="plain"` is a record's Activity row: the 24px face, the name and the clock 8px apart on one line, and the words, files, reactions and replies at the face's left edge, 6px under it. React, Reply and ⋯ float at the row's right on a soft tint while it is pointed at or holds the focus (on a touch screen a long press opens the ⋯, which holds them all); Resolve and the host's own items (`renderMenuItems`) are in the ⋯. An agent says **Agent** beside its name.
- Replies fold to one line, "2 replies  Last reply 2:30 PM", and open in place behind a 2px line, 14px in, with their own Reply… box and **Hide replies** at their foot. The focus goes to the first reply, and back to the line on Hide replies. A posted reply keeps the box open.
- `continuesThread(previous, next)`: the same person within five minutes adds only its words, 4px down (`continued` on `CommentThread` and `ActivityFeedItem`).
- `CommentData.sendState`: `sending` shows the words muted; `failed` reads **Not sent** in place of the time, with "Couldn't send the comment" and Try again (`onRetrySend`).
- `CommentStream` takes `order` and `newFrom` and draws changes as `ActivityEvent` lines, with an optional `actor`, `icon`, `action` and `under` each. Its filter now comes from the host's All menu, so `onFilterChange` and its chips are gone.
- `ActivityEvent`: one quiet line. The icon sits in the faces' 24px column, the 14px words start at the names' edge, "· Undo" appears in the link ink at rest, and the clock sits at the right. `actor` is optional. `ActivityEventGroup` lines up with the words.
- `ActivityFeed` has one **All** menu with Show (All, Comments, Changes) and Order (Oldest first, Newest first). It replaces the filter select and the order button.
- `ActivityFeedItem` spacing: people 20px apart, changes 8px, a day or New line 28px above and 12px below.
- `CommentDayDivider` is a ruled `DayLine` with the long date. `DayLine` takes `rule` and `now`.
- `NewLine` and `ActivityUnreadDivider` read "New", and "New · Today" on a day's first entry, all in the accent ink with no dot.
- New parts:
  - `ActivityTypeLine`, `ActivityEmailPreview` and `ActivityTranscript` for logged calls, meetings, visits, notes and emails.
  - `ActivityDecided` for what a linked recording decided.
  - `ActivityWorkSummary` for an agent's line of work.
  - `ActivityFeedEmpty`, `ActivityFeedError` ("Couldn't load activity" with Try again) and `ActivityFeedNotice` for a reader who can't comment.
- New `ActivityKindIcon` kinds: `stage`, `won`, `lost`, `mentioned`, `task-created` and `task-done`. `ActivityValue` takes `intent` (Won in green, Lost in red). `CommentMedia` takes `max`: square tiles, the last one showing "+N".
- `ActivityFeedSkeleton` and `CommentStreamSkeleton` are one placeholder, drawn in the rows' shape.
