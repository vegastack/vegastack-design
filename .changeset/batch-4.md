---
"@vegastack/ui": minor
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🧩 **A question on a phone is the phone app's sheet.** Below 640px `ConfirmDialog` and `AlertDialog` are inset from the edges with large corners and a grabber, the title on the left, and full-width round buttons: Cancel in grey above, the action last. Pulling the grabber down cancels; while a confirm runs, neither that nor Escape closes the sheet.

**A question taller than the screen keeps its title and its buttons in view.** Only what stands between them scrolls, a long description too, above a phone's keyboard as well. Where that would leave less than about four lines to read (200% text, a low window, a very long title), the whole question scrolls and opens at its title. What you write between `AlertDialogHeader` and `AlertDialogFooter` needs nothing, in a Fragment too; inside a form or a part of your own, put it in the new `AlertDialogBody`. Drop your own `max-h` and scroll around it. A popup of your own takes `alertDialogSheet`, `AlertDialogViewport` and `AlertDialogGrabber`.

**`closeDisabled`** on `DialogContent`, `DrawerContent` and `ResponsiveDialogContent` holds the ✕ while a save runs: it looks like a disabled Cancel, reads as unavailable, keeps the focus and does nothing. It covers the ✕ alone: Escape, a press outside and a swipe stay yours, in `onOpenChange`. An app that marked the ✕ by searching the page for it can stop.

**`Empty`** built from its parts keeps the design's distances, inside a `tier` too, and an `inline` one now has the same 20px over its action.

**Dialogs and sheets.** The bottom fade never covers the last row when nothing is left to scroll. An info mark in or beside a title follows its last word when the title wraps, centred on that line; the app can delete its own `flex` around the two.

**`ChoiceCard`** no longer has 26px too much under its text, and one that can't be chosen dims as a whole.

**`MemberListAdd`**, where it stacks, ends in a full-width button 44px high.

**`SortableList orderLocked`** stops the reordering alone, as while a search is typed: rows keep their × and their own menu.

**Why a value was filled in** opens for the pointer, the keyboard and touch (hold the control; a tap still does its work), and describes the control. `Decision` takes `reason`; the new `FillControl` marks a picker that draws its own value.

**A menu or a popover opened from a point stands at it with reduced motion on too.** An app can delete its own `[&>[data-slot=dropdown-menu-point]]:transition-none` wrapper.

**A `Kbd` on a primary or a destructive `Button`** takes the button's own colour; an app can delete the colours it set by hand. **`RecordingDot`** shows in a forced-colours theme: a steady dot live, a square for a warning, a ring paused.

**`DraftBlock`** takes `sendLabel` ("Schedule") and `sendingLabel` for its main button. While it sends, a screen reader hears "Sending", no longer "Send Sending".

**A closing dialog lets shortcuts pass.** Ctrl and ⌘ chords (copy, reload, ⌘K) work while a dialog, a sheet or a drawer closes; ⌘Enter still submits nothing. The slides full screen (`DeckPresenter`) now take no presses while they close either.
