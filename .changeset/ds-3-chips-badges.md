---
"@vegastack/ui": minor
---

🧩 **ConnectionIcon, LinkChip, FileChip, SuggestionChip** and the `site`, `resource-kind` and `number-format` libs: a connected app's logo on a tile that stays light in dark mode (moved from the Regent app, with an `iconUrl` for hosts without `/api/favicon`); an outside page as a chip with its site's icon and title; a file in a row with its icon or thumbnail, size and Google's Docs, Sheets or Slides mark; the one "Suggested: …" chip; and `formatAmount`, the one formatter for an amount in the workspace's currency. `RecordChip` gains `onOpen` (↗ opens the peek, ⌘-click still navigates), `restricted` and `loading`; `MarkdownView` gains `linkChips` and `linkTitle`. ⚠️ `Badge` has two kinds (API-46): `outline` says what a thing is, the tinted variants say its state; its `ghost` and `link` variants are removed (use `outline`). `LoadMore`'s retry button reads "Retry".
