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
