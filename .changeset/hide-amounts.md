---
"@vegastack/ui": minor
---

🔧 Hidden amounts: every amount as dots with one setting

- **TimeZoneProvider**: `numberFormat.hideAmounts` turns every amount below it into "••••", in `FieldCell`s, their inputs at rest, charts, `formatAmount`, `formatShortAmount` and `formatCurrency`. Counts and percentages stay, and a chart keeps its layout.
- **`maskAmounts`**, `HIDDEN_AMOUNT`: the same for a line that arrives already written.
- **NumberField**: `masked` shows dots until the field has focus.
- **FieldTypeIcon**: `slashed` strikes a currency's sign through, for the control that hides amounts.
- **FieldCell**: a calculated field takes a `currency` when its result is an amount, and reads and hides as one.
