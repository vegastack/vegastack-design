---
"@vegastack/ui": minor
"@vegastack/design": patch
---

🧩 **Parts and props no app uses are gone.** Each had a replacement for at least one release. Run `npx vegastack-design rename --map r1` and `--map r2` before deleting the old files.

**A part your app kept may still import one.** `rename` now rewrites those too: files under `components/ui` that `components.owned.json` doesn't list are the app's own. An app-kept `icon-picker` is one. By hand it is two changes:

- `import { PickerPanel, EMOJI_CATEGORY_ICONS } from "@/components/ui/picker-panel"` → `import { PickerRow, EMOJI_CATEGORY_ICONS } from "@/components/ui/picker-row"`, with the same props.
- `[data-slot="picker-panel"]` → `[data-slot="picker-row"]`, where it looks up its search field. Without it, opening the picker no longer focuses the search.

**What went, and what replaces it**

- `Sheet` → `Drawer` with `swipeDirection="right"` (`--map r2`).
- `ListPageHeader` → `PageHeader` with `toolbar` and `tabs`.
- `MiniFaces` → `MiniList` with `from` on each item.
- `get-app-01` → `download-01`.
- `RouteTabs` → `ScopeTabs` with links.
- `ActionListEmpty` (record details) → `<Empty tier="inline">`.
- The key names re-exported from `shortcuts` → import them from `shortcut-keys`.
- The old names of the renamed parts, published beside the new ones until every project had moved: `chat-composer`, `chat-skeleton`, `chat-chip`, `chat-work-log`, `chat-subagents`, `chat-task-list`, `chat-message-parts`, `identity-mark`, `identity-mark-picker`, `meeting-icon`, `touchpoint-item`, `status-picker`, `svg-block`, `shell-assistant`, `record-aside`, `agent-name-lazy`, `respond`, `data-cells`, `status-icon`, `filter-bar-managed`, `basis-badge`, `cohort-grid`, `interaction-summary`, `change-line`, `context-ring`, `context-panel`, `picker-panel`, `global-bar` and `make-01`. `--map r1` moves a project over.
- Replaced parts: `ask-card` and `chat-request-card` → `RequestCard`; `chat-question-card` → `QuestionCard`; `chat-plan-card` → `PlanCard`; `chat-user-bubble` → `ThreadMessage`; `request-status-chip` → `StatusChip`; `digest-group`, `tool-permission-list`, `routine-row` and `side-chat` had no user left.
- `ComposerAgent` → `ComposerMeta`'s `agent`; `MessageActions` and `ThreadReplyActions` → `ReplyRow`; `maxLines` on `ThreadMessage` → `clampLines`.
- `StatEmpty` → `<Empty tier="inline" title="No connection" />`; `EmptyHeroMark` → `Empty` with `art`.
- `useOverflowFold` → `useOverflow({ fold: true })`; the `accent` module → `accent-scope`.
- In `thread-block` and `thread-block-rows`: `ChatRow`, `ChatGroup` and their props → `ThreadBlockRow` and `ThreadBlockGroup`. `chat-card`'s own parts of the same names stay.
- `PreviewCard` no longer re-exports `MiniStages`: import it from `mini-stages`.
- Props that drew nothing: `lift` on `Card` and `PreviewCard`, `quickActions` on `HomeFrame`, `mark` on `WorkList`, `icon` and `mark` on `InboxEmpty`, `icon` on `DataList`'s `noResults` and on a Board lane's `empty`, and `defaultOpen` on `RecentStrip`.
