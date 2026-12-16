---
"@vegastack/ui": patch
---

🐛 Agent presence is one periwinkle dot, and a round of fixes for cards, fields and rows at phone width.

- **PersonAvatar**, **MembersStack**: an agent never shows a person's green online dot or viewing
  ring; `indicator` is for people, and an agent's face carries its own state (R14).
- **AgentFace**: the Pebble (40px and up) shows the 6px presence dot while working or thinking, like
  the Mini. Mist and Glass faces take a hairline edge so they hold their shape on a light page.
- **CommentWorkingRow**: the answering agent's face shows the row's state (working: its presence dot).
- **PreviewCard**: one presence mark per card, `live` or the preview's working faces, never both.
- **PlanCard**: a new or changed step says "New" or "Changed" in words instead of a bare dot; a
  settled plan reads "Priya asked for changes".
- **ForYouCard**: the deadline, unread dot and ⋯ wrap together, so the ⋯ never drops alone; the
  title no longer draws its own fill while its menu is open (and the same for **Inbox** row titles).
- **MultiValueField**: in a narrow field the in-input pickers drop their chevrons, a phone shows its flag without the dial code, and the input's
  padding tightens, so a phone number reads whole; the primary star sits 4px from its kind.
- **PropertyList**: inline and panel lists stack label over value below `@2xs` (288px), so an email or a code
  no longer breaks mid-token.
- **MemberList**: a locked role runs to the row's end, so the owner's name stays whole on a phone.
- **InputGroup**: a read-only or disabled field is one fill, with no second patch over the input.
- **Menubar**: a two-line checkbox or radio row keeps its mark on the title's line.
- **GlobalBar**: the search box takes 48% of the bar, so "Search or ask anything…" fits beside Ask.
- **FileCard**: a row's thumbnail takes its media box's tile corner (it read as a circle), and the
  `source` icon follows the name, so every row's name starts at one x.
- **MarkdownCitation**: a citation card inside a `RecordBrief` stays inside the brief's text column.
- **MiniThread**: Geist Pixel is the running step's voice only; a settled step reads in Geist Sans.
- **PropertyValue**: a popover-trigger button hangs like any 28px control, centred on the label.
