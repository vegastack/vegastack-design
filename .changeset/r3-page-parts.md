---
"@vegastack/ui": minor
---

🧩 **`RoundAction`.** One of the few things a person does most with a record, as an icon on a round ground with its word under it: Call, Message, Email and Log under a contact's name. A button, or a link with `href`.

**What the app's pages asked for**

- `CommentThread focusReply` and `CommentStream replyTo` open the reply with the caret in it, once; never on a touch screen or while the person is typing somewhere else.
- `RecordHeader` takes a `mark` (a company's logo, a contact's face) beside the title, and its own lines as children.
- `trailingColumn()` is a `DataList`'s last column with a header, a sort and `quickActions` before the ⋯. `headerHidden` keeps a list's headers for assistive technology only.
- `ShareDialog peopleRows` shows an open space as one row with its people's faces, and a private project's people with a tick each.
- `Transcript lineAside` and `lineAction` put comments beside the lines they are on, and the action that starts one.
- `SelectionBar count={null}` reads "All matching selected". `ReviewBlock state="discarding"`. `SpacePicker` items take a `note`. `Logo` has a 48 size.
