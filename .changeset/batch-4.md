---
"@vegastack/ui": minor
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🧩 **A question on a phone is the phone app's sheet.** Below 640px `ConfirmDialog` and `AlertDialog` are inset from the edges with large corners and a grabber, the title on the left, and full-width round buttons: Cancel in grey above, the action last. Pulling the grabber down cancels; while a confirm runs, neither that nor Escape closes the sheet. The desktop is unchanged, and `ConfirmDialog` now turns into it at 640px like every other dialog (it was 768px). A popup of your own can take `alertDialogSheet` and `AlertDialogGrabber`.

**`ChoiceCardGroup` stands two across on a phone as well**, and a card no longer has 26px too much under its text. `columns={3}` or `columns={1}` replaces the app's own `@sm/choice-cards:grid-cols-…` classes: a group that forced one column must say `columns={1}`, or a phone shows two.

**`Empty`** built from its parts keeps the design's distances, so an action no longer sits tight under the text, inside a `tier` too.

**Dialogs and sheets.** The bottom fade never covers the last row when nothing is left to scroll (Firefox, which can't tell, no longer fades up and down at all). An info mark in or beside a title follows its last word when the title wraps; the app can delete its own `flex` around the two.

**`MemberListAdd`**, where it stacks, ends in a full-width button 44px high.

**`SortableList orderLocked`** stops the reordering alone, as while a search is typed: rows keep their × and their own menu. `disabled` still takes those away too, so an app that used it to hold the order moves to `orderLocked` and drops the menu it drew itself.

**Why a value was filled in** opens for the pointer, the keyboard and touch (hold the control; a tap still does its work), and describes the control. `Decision` takes `reason`; the new `FillControl` marks a picker that draws its own value.

**A menu or a popover opened from a point stands at it with reduced motion on too.** `DropdownMenuAtPoint` and `PopoverAnchor` were measured where the point still was: the corner, or the last place. An app can delete its own `[&>[data-slot=dropdown-menu-point]]:transition-none` wrapper.

**A `Kbd` on a primary or a destructive `Button`** takes the button's own colour, and **`RecordingDot`** shows in a forced-colours theme. An app can delete the colours it set on the key by hand.

**`DraftBlock`** takes `sendLabel` ("Schedule") and `sendingLabel` for its main button. While it sends, a screen reader hears "Sending", no longer "Send Sending".

**A closing dialog lets shortcuts pass.** Ctrl and ⌘ chords (copy, reload, ⌘K) work while a dialog, a sheet or a drawer closes; ⌘Enter still submits nothing. The slides full screen (`DeckPresenter`) now take no presses while they close either.

**Parts no app uses are gone.** Delete the app's own copies; nothing else imports them.

- `view-tabs` → `ScopeTabs`; `overview-grid` with `LivingCard` and `JoinRow` → `PlaceCard`; `agent-directory-card` → `AgentCard`; `people-strip` → `MembersStack`; `entry-list` → `<ItemGroup size="xs">`; `record-menu` → `RowActionsMenu`; `new-button` → `Button`; `message-media` → `AttachmentPreview`.
- `InboxEmpty` and `ThreadListEmpty` → `<Empty tier="page" art="sketch-inbox">`; `ChatRow` and `ChatGroup` of `chat-card` → `ThreadBlockRow` and `ThreadBlockGroup`; `TimeZoneScript` of `relative-time` → the same name in `shell-scripts`.
- With nothing in their place: `activity-filters`, `activity-type-chips`, `block-header`, `create-sheet`, `memory-group`, `record-card`.
