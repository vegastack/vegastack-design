---
"@vegastack/ui": patch
---

🔧 Round 2 polish decisions (operator, 16-12-2026).

- **Field**: `FieldLegend variant="label"` sits 8px over its group, like every label (FRM-18).
- **Select**: an option's leading glyph (a status icon) centres on its label (LAY-31).
- **Dialog, Drawer**: every overlay footer reads Cancel first and the action last (OVL-31).
  `DialogFooter`'s `showCloseButton` close now comes before the footer's actions, and
  `DrawerFooter` stacks in reverse, so a footer written Cancel then the action shows the action on
  top, as a stacked `DialogFooter` does.
- **Input**: `type="file"` looks like our other fields — the same border, height and corner, never
  read-only styled — and its chooser is a small secondary button (FRM-19).
- **EditableCell**: `align="end"` for numbers compared down a column (an amount): the value, its
  field and its caret sit at the end in tabular figures, and `flush` hangs the box past its end.
