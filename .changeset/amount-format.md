---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🔧 Changed components

- **Field cell**: numbers, percentages and amounts follow the number style that was chosen, through `numberFormat` on `TimeZoneProvider`, when they are shown and when they are typed. Without a choice, rupees still group in lakhs and crores.
- **Field cell**: a number no longer groups its digits outside a grid either, so a year reads 2026 on a card and in a form. `config.grouping` turns grouping on for a total.
- **Field cell**: a form's number field reads what is typed, pasted or stepped as a cell does, and keeps the value before it when the text isn't one clear number.
- **Data grid**: a copied number carries its exact value, so pasting it back never depends on how it was written.
- **Number format**: `formatAmount`, `formatShortAmount` and `formatNumber` with a currency write rupees in lakhs and crores when `style` is null. New: `amountStyle`, `amountLocale`, `numberLocale` and the hook `useNumberFormat`.
- **Chart**: amounts in a currency follow the same rule, in the plot, the table and the full-screen view.
