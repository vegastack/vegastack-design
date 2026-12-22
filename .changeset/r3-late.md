---
"@vegastack/ui": minor
"@vegastack/design": patch
---

🐛 **`TextEdit` keeps words its host couldn't save.** `onCommit` may return the save: `false`, a rejection or a throw leaves the text uncommitted, so the next blur, hide, unmount or `flush()` hands it over again, and a new `value` waits rather than replace it. An older answer never settles newer words. Returning nothing works as before. When the app keeps or drops refused words itself, it calls `markSaved()`: do that before a Discard that remounts the editor, or closing it hands them over once more. A failed save is also reported, once (`reportError`).

**Who must pass `TextEdit recordId`.** Any host that returns its save and shows one record after another in the same editor, without a `key` per record: a side panel, a next/previous page. A new id ends the last record's edit under its own `onCommit` and starts clean, so refused words never reach another record and a save that never answers holds nobody up. Pass it too when `onCommit` carries something that changes, such as a version: without it, refused words go back to the `onCommit` that refused them. A draft that can give way to another record needs an id of its own.

**One time in list rows.** `Inbox`, `AgentPanel` and `PeopleStrip` read `RelativeTime`'s ladder (now · 5m · 3h · Yesterday · Mon · 15 Dec · 15 Dec 2025). `RelativeTime format="minimal"` now reads the same and is deprecated: drop it. For how long something has waited, use `Duration`.

**Rows alike but for their time keep the clock.** `RelativeTime clock`, and `formatRelativeLadder(at, { clock: true })`, read 14:00 · Yesterday, 14:00 · Mon, 14:00 · 15 Dec, 14:00 · 15 Dec 2025, 14:00 once an hour has passed, in the reader's own clock, and are spoken in full. `VersionList` uses it, so two versions from one day are told apart; pass it for an automation's runs too.

**What the app can delete**

- `ThreadJumpToLatest` takes `atBottom` and `scrollToBottom` straight from `useStickToBottom`: no `data-active`, `inert`, `tabIndex`, position classes, `onClick` or `MessageScrollerProvider` of your own. It stands over a `ComposerDock` at any depth in it.
- `ComposerDock` finds what scrolls it each time, so it needs no `key` when the thread moves between a panel and the page.
- `ReviewBlock layout="list"` takes `barContainer`, the page's own column: the bar stands at that column's foot, last on the page, with no layout from you. `data-slot="review-block-bar"` stays on what sticks, so a rule that lifts it over the phone's tab bar still does.

**Smaller**

- A toast never covers an open sheet's buttons, nor the discard question's: it stands above the sheet, or above its footer when there is no room, and follows when the phone's keyboard lifts it.
- `ThreadMessage` draws its actions with `ReplyRow`, and `ReplyRow`'s icons have tooltips. A message's copy button is named "Copy", as a reply's is. `ThreadStatusWords` stands 8px after the title in a breadcrumb.
- `TableOfContents`: a long heading takes two lines before it is cut.
- `DataList`: a phone list of files no longer scrolls sideways at 200% text, with its checkboxes shown.

**Fixes from the batch's review**

- `--shell-topbar-height` is the phone bar's 56px at phone width too, so a page sized by it no longer runs 8px long. `ShellColumnHeader` follows it. Setting the token still sets both.
- `FormDialog`: while `pending`, the ways out work as before (`dirty` asks first); only a second submit is blocked, so a save that never answers traps nobody.
- `Transcript lineAction`: once pressed, the line's button stays mounted, so a popover opened beside it keeps its place and gives the focus back.
- `FileChip`: a chip nobody can press copies its whole name ("report.final.pdf"), and a page search finds it.
