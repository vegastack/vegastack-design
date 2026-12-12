---
"@vegastack/ui": minor
---

🧩 **Inbox, Respond, Snooze, Undo and list errors**: the parts of the new Inbox ([Inbox](/docs/components/inbox), [Respond](/docs/components/respond), [Snooze Menu](/docs/components/snooze-menu), [List Error](/docs/components/list-error)).

- `InboxRow`: the calm Inbox row — a 28px tile (an agent's face, an actor's avatar or one of the eight labels' icons in `INBOX_LABEL_ICONS`), the served `kindLine` with the due text, the connected app's logo and the unread dot, the title and one `why` line; no button at rest, Unsnooze on a snoozed row, the result and who settled it on a Done row.
- `InboxUpdateGroup` and `InboxUpdateLine`: the Updates tab's row per record ("3 more", Undo) and the lines of an opened group, Undo on a line that can be undone.
- `RespondMenu`, `RespondStep` and `AnswerPair`: Respond's answer list with a line per answer, the step for an answer that needs a note, a day, a person, a reason or fields, the button that names the result, and the one- and two-button form; a bottom sheet at phone width.
- `SnoozeMenu`: the server's Snooze choices with their times, and Pick a time up to a limit.
- `ListError`: the one failed-load state for a list, with Retry.
- `UndoToast` and the `undo` lib's `UNDO_MS`: ten seconds of Undo everywhere; a toast action's `shortcut` shows its key in a tooltip.
- `TooltipContent` takes `shortcut`, drawn after the text as `Kbd`.
- `INBOX_TABS` reads Done (was Archived).
- The `InboxRow` type `useInboxRow` returns is now `InboxRowState`.
