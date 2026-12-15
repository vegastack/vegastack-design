---
"@vegastack/ui": patch
---

🔧 Fix round 6 (final read, 16-12-2026).

- **CommentItem, CommentThread, CommentList**: a new `time` prop (`"relative"` or `"clock"`) like
  `ActivityEvent`'s. Under a day divider that names an earlier day, a comment's header reads its
  clock time ("4:12 PM"), so "Yesterday" is said once. `CommentList` does this itself; a thread's
  replies stay relative.
- **DropdownMenu**: a checkbox or radio item's check sits on the title's line, so a two-line row
  keeps its mark beside the title (as Menubar's).
