---
"@vegastack/ui": minor
"@vegastack/design-tokens": patch
---

🗑 **Delegation, Away and old Inbox parts the web app stopped using are removed, with no aliases** (catch-up DS-9). Registry items: `delegate-popover`, `delegate-row` and `coverage-banner`. Exports: `AgentSlot`, `AgentChip`, the `delegateAgain` label and `onDelegateAgain` from `agent-panel`; `InboxItem`, `InboxItemProps`, `InboxItemEvent`, `InboxItemAction`, `InboxActor`, `InboxEmphasis`, `InboxError` and `InboxMarkAllRead` from `inbox` (use `InboxRow`, `InboxUpdateGroup`, `ListError` and an `InboxHeaderAction`). Renamed: `ActivityKind` `delegated` → `contributor-added` and `undelegated` → `contributor-removed`; `tool-permission-list` exports its own `ToolClass` and no longer depends on `ask-card`. The `notifications-01` block is rebuilt on `InboxRow`, `InboxUpdateGroup` and `ListError`, and `list-page-01`'s files are `company-list.tsx` and `sample-companies.ts` with Mine | My reports. Examples, docs and token descriptions say company, project and group, never customer, initiative or team. A consumer that still holds a copy of a removed item deletes it before `ds:pull`.
