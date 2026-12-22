---
"@vegastack/ui": minor
"@vegastack/design": patch
---

🧩 **Parts and props no app uses are gone.** Each had a replacement for at least one release, and no app imports them.

- `Sheet` → `Drawer` with `swipeDirection="right"` (`npx vegastack-design rename --map r2` moves a project over).
- `ListPageHeader` → `PageHeader` with `toolbar` and `tabs`.
- `MiniFaces` → `MiniList` with `from` on each item.
- `get-app-01` → `download-01`.
- `StatEmpty` → `<Empty tier="inline" title="No connection" />`; `EmptyHeroMark` → `Empty` with `art`.
- `useOverflowFold` → `useOverflow({ fold: true })`; the `accent` module → `accent-scope`.
- In `thread-block` and `thread-block-rows`: `ChatRow`, `ChatRowProps` and `ChatGroupProps` → `ThreadBlockRow`, `ThreadBlockRowProps` and `ThreadBlockGroupProps`. `chat-card`'s own parts of the same names stay.
- `PreviewCard` no longer re-exports `MiniStages`: import it from `mini-stages`.
- Props that drew nothing: `lift` on `Card` and `PreviewCard`, `quickActions` on `HomeFrame`, `mark` on `WorkList`, `icon` and `mark` on `InboxEmpty`, `icon` on `DataList`'s `noResults` and on a Board lane's `empty`, and `defaultOpen` on `RecentStrip`.
