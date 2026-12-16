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
- **CommentThread**: under a day divider, a reply from the same day as the first comment reads its
  clock time too; one from a later day stays relative.
- **ConfirmRow**: a read-only row with no status no longer leaves an empty line under its text when
  the row wraps on a phone.
- **MultiValueField**: on a phone, only an input with a picker at its start tightens its start
  padding, so the primary row's text lines up with the rows below.
