---
"@vegastack/ui": minor
---

🧩 Record Layout: one named Details button for the side panel

- `RecordPanelToggle` shows ▥ and the panel's name ("Details") on every record: outlined while the panel is hidden, filled while it shows. A narrow bar hides the word, never the button's name. `label` sets a word other than the provider's.
- `RecordPanelProvider` takes `phoneToggle`: `"page"` puts the named button under the record's header on a phone, first in `RecordLayoutMain` (`RecordPanelPageToggle`), and the bar's ▥ gives way to it; `"bar"` (the default) keeps ▥ in the bar as before. Focus coming back from the panel goes to whichever of the two is drawn.
