---
"@vegastack/ui": minor
---

🧩 Activity: one thread of rows for every entry kind, on two left edges

- `CommentThread variant="plain"` is a record's Activity row, on two left edges. The face's edge holds the 24px face, the words, files, reactions and the replies line, with no indent under the face. The name's edge, 32px in, holds the name, a change's words and opened replies. The name line ends in a quiet **Reply** text button. The words (14px on 22px lines) sit 6px under the name line, files 12px under the words, and the reactions and the replies line 10px under those. Long words fold at three lines with **Show more**. React, Resolve and ⋯ float just before Reply on a soft tint while the row is pointed at or holds the focus (on a touch screen a long press opens the ⋯); the host's own items (`renderMenuItems`) are last in the ⋯. An agent says **Agent** beside its name, and an edited comment says "· Edited" after its clock.
- Replies fold to one line beside the reactions ("2 replies Last reply 2:30 PM"). They open in place on the name's edge, 16px apart, with 20px faces and no rule, and end in the comment box. The line then reads **Hide replies** in the same place and keeps the focus both ways; while a reply is in use it stays in sight but can't be pressed. A posted reply keeps the box open. ⚠ The separate Hide replies button (`comment-replies-hide`) is gone, and opening the replies no longer moves the focus to the first one.
- A deleted comment that keeps its replies is one quiet line: "Comment deleted" beside a bin in the face's place, with its replies line.
- `continuesThread(previous, next)`: the same person within five minutes adds only its words, 6px down (`continued` on `CommentThread` and `ActivityFeedItem`).
- `CommentData.sendState`: `sending` shows the words muted; `failed` reads **Not sent** in place of the time, with "Couldn't send the comment", Try again (`onRetrySend`) and Delete (`onDiscardSend`, new).
- `CommentStream` takes `order` and `newFrom`, and draws changes as `ActivityEvent` lines with an optional `actor`, `icon`, `action` and `under` each. Its filter now comes from the host's All menu, so `onFilterChange` and its chips are gone. It sets people, agents and changes 24px apart, changes in a run 12px, and day and New lines 36px above and 20px below. The box sits 28px under the last entry.
- `CommentStream` folds long runs of changes: on an earlier day a run of three or more folds whole ("4 changes by Vikram Nair"); on the latest day a run of five or more keeps its first two and last two ("3 more changes by Asha Rao and Scout"). Older entries wait behind one button, "Show 14 earlier" (`earlierCount`, new), instead of loading as you scroll. Opened, a run's line reads **Show fewer changes** and stays in its place. ⚠ The earlier entries no longer load on their own as the reader scrolls up.
- `ActivityEvent`: one quiet line. The icon sits in the faces' 24px column, the 13px words start at the names' edge, the clock follows 6px after the words and Undo 10px after the clock, in the link ink at rest. `actor` is optional.
- New `ActivityEventFold`: a folded run of changes as one line. `ActivityEventGroup`'s `children` form folds with it. ⚠ Its toggle (`activity-event-group-toggle`, "Show less") is now the fold line, "Show fewer changes".
- `ActivityFeed` has one **All** menu with Show (All, Comments, Changes) and Order (Oldest first, Newest first). It replaces the filter select and the order button.
- `ActivityFeedItem` spacing follows the same gaps: people 24px apart, changes 12px, a day or New line 36px above and 20px below.
- `CommentDayDivider` is a ruled `DayLine` with the long date. `DayLine` takes `rule` and `now`.
- `NewLine` and `ActivityUnreadDivider` read "New", and "New · Today" on a day's first entry, all in the accent ink with no dot.
- New parts:
  - `ActivityTypeLine`, `ActivityEmailPreview` and `ActivityTranscript` for logged calls, meetings, visits, notes and emails.
  - `ActivityDecided` for what a linked recording decided.
  - `ActivityWorkSummary` for an agent's line of work.
  - `ActivityFeedEmpty`, `ActivityFeedError` ("Couldn't load activity" with Try again) and `ActivityFeedNotice` for a reader who can't comment.
- New `ActivityKindIcon` kinds: `stage`, `won`, `lost`, `mentioned`, `task-created` and `task-done`. `ActivityValue` takes `intent` (Won in green, Lost in red). `CommentMedia` takes `max`: square tiles, the last one showing "+N".
- `ActivityFeedSkeleton` and `CommentStreamSkeleton` are one placeholder in the rows' shape: the face, name and clock, then two lines of words, rows 24px apart.
