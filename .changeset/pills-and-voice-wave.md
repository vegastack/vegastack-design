---
"@vegastack/ui": patch
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🔧 Changed components

- **Labels are pills again** (BRD-12): badges, tags, statuses, value, record and file chips, combobox chips and the × inside one, wherever they sit (`rounded-chip`, `--corner-chip`). The 6px chip of 15 December is withdrawn. The field that holds a value keeps its 10px corner; a mention or code in running text its 6px. `corner-scope` no longer changes a chip's corner.
- **Record chip**: the parts inside a split chip are pills and circles too.
- **Composer**: while someone speaks, the line of sound reaches from ✕ to the stop square, 8px from each, in one line and in the open box alike. Its first marks no longer fade away.
- **KPI card**: a notice too long for one line sits in a 10px rounded rectangle, so the corner never cuts into its words.
- **Tables**: a badge that wraps in a narrow column takes the same 10px corner.
- **Number source**: the small size has a little more room at both ends.
