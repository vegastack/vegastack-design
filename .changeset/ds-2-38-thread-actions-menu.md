---
"@vegastack/ui": minor
---

🧩 New `thread-actions-menu` (DS-2.38): `ThreadActionsMenu` is a thread page's one ⋯, the same on web and phone, in a fixed order — Rename · Add to favourites · Notify me when done · Share · Export thread · Save to… · Thread details · Delete (Leave when `shared`). `temporary` hides Rename, favourites, Share, Export thread and Save to…; `favourite` reads "Remove from favourites"; `sharedWith` reads `"Shared with {n} people"`; `notify` checks Notify me when done. An item shows only when its callback is given (`onRename`, `onFavouriteChange`, `onNotifyChange`, `onShare`, `onExport`, `onSaveTo`, `onDetails`, `onDelete`); Delete has no confirm, the host shows the 10 s Undo toast. No Mute items (decision 82).
