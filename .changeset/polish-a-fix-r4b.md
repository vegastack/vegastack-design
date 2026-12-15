---
"@vegastack/ui": patch
---

🐛 Fixes from the final read of Data List through Input Group.

- **DataList**: a status chip on a one-line meta ends in an ellipsis on a tight line ("Suspen…"),
  never a hard cut, and gives up its width after the text beside it. A row's checkbox sits level
  with its title: on a one-line row the title no longer rides 1.5px above the row's centre, and on a
  row of several lines the checkbox joins the title's first line. An empty folded value ("—") is
  dropped in the stacked layout too, so a folder never shows a lone dash under its name.
- **DatePicker** and **DateTimePicker**: the `ghost` and `chip` triggers have no border at rest in
  dark mode either, as in light mode (`ghost` still shows one on hover).
- **EditableCell**: `flush` also lines up the `select` and `date` editors' text with the label above.
- **FieldAction**: centres on the label row, so a button that leads with an icon ("+ Add more") no
  longer sits 2.5px above the label.
- **UploadCard**: a failure reason wraps instead of ending in an ellipsis, as FileCard's does.
- **ForYouCard**: an urgent deadline is its words in the body ink and weight, never an amber ⚠ on a
  card that already needs you. A single question that repeats the card's title no longer shows it
  twice.
- **GlobalBarSearch**: the Ask chip is a button in the body ink; the agent's colour stays on its
  presence marks.
