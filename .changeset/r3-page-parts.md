---
"@vegastack/ui": minor
---

🧩 **`RoundAction`.** One of the few things a person does most with a record, as an icon on a round ground with its word under it: Call, Message, Email and Log under a contact's name. A button, or a link with `href`.

**A drawer on a phone is the phone app's sheet.** Below 640px a `Drawer`, and so a `ResponsiveDialog` or `FormDialog`, has the short grab handle, the rounder corner, the × at the start in a 44px target, the title centred at the phone's size, and full-width capsules in the footer: Cancel in quiet grey above, the action last. A long title wraps, a header's own actions stay at its end, and at 200% text the title goes under them. Nothing to set, and nothing changes from 640px up. An `avatar` or agent face written before the `DrawerTitle` stands beside the name and the line under it, with no wrapper. A `DrawerFooter` needs no wrapper and no layout of yours: drop any `className` that forces it into a row, or the capsules stay side by side on a phone (in the web app, `connection-sheet` and `drawer-layout`'s `DRAWER_FOOTER_CLASS`).

**What the app's pages asked for**

- `CommentThread focusReply` and `CommentStream replyTo` open the reply with the caret in it, once; never on a touch screen or while the person is typing somewhere else.
- `RecordHeader` takes a `mark` (a company's logo, a contact's face) beside the title, and its own lines as children.
- `trailingColumn()` is a `DataList`'s last column with a header, a sort and `quickActions` before the ⋯. `headerHidden` keeps a list's headers for assistive technology only.
- `ShareDialog peopleRows` shows an open space as one row with its people's faces, and a private project's people with a tick each.
- `Transcript lineAside` and `lineAction` put comments beside the lines they are on, and the action that starts one.
- `SelectionBar count={null}` reads "All matching selected". `ReviewBlock state="discarding"`. `SpacePicker` items take a `note`. `Logo` has a 48 size.
