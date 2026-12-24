---
"@vegastack/ui": minor
---

🗑 **Old parts nothing uses are gone.** Neither the web app nor the desktop app sets any of them.

- `UploadCard` and `UploadCardProps`: use `FileCard` with `upload={{ progress, error, finishing, onCancel, onRetry, labels }}`. Leaving out `onCancel` replaces `cancellable={false}`.
- `RecentStrip`'s `collapsible`, `open` and `onOpenChange`: leave them out, Recent is always open.
- `DocumentLayoutIcon`'s `reveal`: leave it out. A page's icon is its kind's `IconTile`, always shown.
