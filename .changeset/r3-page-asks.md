---
"@vegastack/ui": minor
---

🧩 **Small things the pages asked for.**

- `FormDialog`: while `pending`, Escape, a press outside, the × and Cancel do nothing, instead of asking to discard what is already on its way. `noValidate` leaves checking to the app.
- `DataList` takes `trailingHeader`, the visible heading over `trailing` ("Updated"). On a phone a section's label lines up with its rows.
- `VersionList layout="line"`: one line per version, for a small menu.
- `KpiGrid narrow="pair"`: two tiles a row on a phone, sparklines kept.
- `SettingsMatrix` rows take `cells`, a control beside a switch.
- `AvatarPicker` takes `buttonLabel` ("Edit photo") and a 96px `2xl` size; `ConnectionIcon` takes `size="lg"` (32px).
- `Logo`: a service known by name sits on the soft tile in dark too; only a company's own icon keeps the light ground.
- `Thumbnail`: an image that failed before the page was interactive shows its fallback instead of staying blank.
- `Illustration`: a drawing with `animate` keeps its accent colour; it was black on the status pages.
- `NavTree` shows its current row by moving only its own scroller, never the page around it.
- `ItemTitle lines={2}` clamps at two lines.
- `RoundAction`'s circle shows on a card, `SelectionBar`'s × holds the bar's end on a phone, a linked title in `ReviewBlock` starts where the others do, and a sortable heading sits over its column in an inset list.
