---
"@vegastack/ui": patch
---

🐛 Record pages read cleanly at every width: one Details title on a phone, facts on one baseline, values that wrap instead of cutting.

- **PropertyList**: a `ContactValue` (phone, email, website) hangs its 24px link over the line, so
  its row is as tall as a plain one and its text sits on the key's baseline. Inside a
  `PropertyValue` an email, a link, an address, an `EditableCell` value and a one-line
  `TruncatedText` wrap instead of truncating; a phone number keeps its one line.
- **RecordPanelSection**: on a phone, where the panel is a sheet titled "Details", the Details
  section drops its own header, so the sheet never says "Details" twice.
- **PageShareButton**: `access="shared"` shows a people icon where the bar hides the word "Share",
  so it is never a blank button. **ShellTopBarShare** is a 28px square there.
- **ShellTopBarTitle**: a bar under 320px drops the breadcrumb rather than cut the title to a
  sliver mid-glyph.
- **RecordHeader**: the description line clamps at a word ("with…"), never after a space.
- **ContactMenu**: with two or more numbers, a hairline parts each number's group and the email.
- **RecordOverviewSection**: an empty section's starter reads at the label's size and, when it
  wraps, starts where the label does.
- **UpNext**: a row's detail wraps to two lines before it clamps, like a touchpoint's.
- **MembersStack**: the popover opens from the stack's start edge, flipping to end-aligned at the
  page bar's end.
- **RelativeTime**: a tooltip trigger is as wide as its label (24px tall), so inline after " · " it
  sits right after the separator.
