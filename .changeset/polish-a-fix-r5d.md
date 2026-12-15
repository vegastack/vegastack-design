---
"@vegastack/ui": patch
---

🔧 Fix round 5 (record … utilities) and stacked footers (operator, 16-12-2026).

- **Dialog, AlertDialog, ConfirmDialog, ResponsiveDialog, Drawer**: a footer stacked on a phone keeps
  source order, so Cancel sits above and the action last, at the bottom (OVL-31, amended: "action
  last also when stacked"). `VersionCompare`'s stacked actions follow. A drawer footer written
  action first now shows the action on top: write Cancel first.
- **ResponsiveDialog**: the phone sheet's quiet Cancel stays borderless in dark mode too.
- **RecordBrief**: Undo and See changes sit 8px apart and 8px after the summary.
- **RecordFiles**: 8px between the toolbar and the first file.
- **Respond**: on a phone, the error line starts where the answers' words do.
- **ShareDialog**: the Space access hint wraps instead of truncating; on a phone the Share and
  Publish tabs' rule stops at the sheet's inner edge.
- **TaskList**: a wrapped header never starts a line with "·"; rows after a stop no longer each
  show "not done" (a screen reader still hears it).
- **ThreadRequestCard**: the Running spinner hangs in the status glyph's column, so "Running" lines
  up with the words above it.
- **ThreadRow**: a paused automation reads "Paused · Last run …", so a narrow row keeps the state.
- **StatusChip**: the chip's baseline is its label's, so in a table cell or a line of text it sits
  on the neighbours' baseline (was 1.5px high); the glyph stays centred.
- **SheetBody**: fades at the edge it scrolls past, as `DialogBody` does.
- **ChatRow** (thread-block): a short outcome ("12 results") keeps its width and the subject
  truncates instead.
- **Timeline**: the label column's header cell fades at its end like the rows, so a scrolled
  calendar heading eases out instead of being cut.
