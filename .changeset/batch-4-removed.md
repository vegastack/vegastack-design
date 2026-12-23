---
"@vegastack/ui": minor
---

🗑 **Parts no app uses are gone.** Delete the app's own copies; nothing else imports them.

- `view-tabs` → `ScopeTabs`; `overview-grid` with `LivingCard` and `JoinRow` → `PlaceCard`; `agent-directory-card` → `AgentCard` of `agent-card` (not `person-card`'s part of the same name); `people-strip` → `MembersStack`; `entry-list` → `<ItemGroup size="xs">`; `record-menu` → `RowActionsMenu`; `new-button` → `Button`; `message-media` → `AttachmentPreview`.
- `InboxEmpty` and `ThreadListEmpty` → `<Empty tier="page" art="sketch-inbox">`; `ChatRow` and `ChatGroup` of `chat-card` → `ThreadBlockRow` and `ThreadBlockGroup`; `TimeZoneScript` of `relative-time` → the same name in `shell-scripts`.
- With nothing in their place: `activity-filters`, `activity-type-chips`, `block-header`, `create-sheet`, `memory-group`, `record-card`.
