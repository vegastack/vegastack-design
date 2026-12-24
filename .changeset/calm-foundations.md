---
"@vegastack/ui": minor
"@vegastack/design": minor
"@vegastack/design-tokens": minor
---

🔧 Changed

- **No click effect** (INT-4, amended): nothing shrinks, sinks, shifts or darkens under a click. Buttons, cards, rows and tabs keep their hover fill while pressed. Button's `press` and Card's `press` props and the `press` utility are removed; delete them where you pass them. Keyboard focus is unchanged.
- **Skeletons breathe** (MOT-19, amended): the light that crossed each block on its own is gone. Every skeleton fades down and up in one slow, shared time, and a block that mounts later joins in step. The fill is lighter (one layer, not two). `skeleton-period` is 2.2s, also in the phone's `DesignMotion.skeletonPeriod`: a phone that still sweeps slows down until it breathes too. `skeleton-sweep` is now `skeleton-breathe`.
- **Settings rows keep their lines** (BRD-12, BRD-14): a hovered row that opens something fills from edge to edge between its two lines, clipped by the card's corners. No line moves or fades, and the card has no extra room at its top and bottom.
- **One look per kind of tab** (API-50): `ScopeTabs variant="track"` takes the segmented control's own corners at 28px instead of pills, and the tabs inside ChangeReview, FileViewer, ShareDialog, TextEdit's insert panel and the `review-split-01` block are that same small segmented control instead of underlined words. `/docs/components/scope-tabs#which-look` says which look each job takes.
- **Shell** (LAY-22): the module column is 264px, not 240, so fewer names wrap. Its cookie is `vs_shell_column` and keeps a width only after a drag; double-clicking the edge forgets it. `RailTop` gives the primary action 12px above and below.
- **The Settings module's icon is the gear** (`Settings`) again.
