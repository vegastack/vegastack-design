---
"@vegastack/ui": minor
---

🐛 **A part that can't load no longer blanks the page.** When the code of the calendar (`DatePicker`, `DateRangePicker`, `FilterRow`, `MilestoneList`) or of the `TextEdit` editor couldn't be fetched, the whole page went away with everything typed on it. Now "Couldn’t load the calendar" stands in its place with **Try again**. An editor's text stays readable, and what was typed meanwhile goes in once it loads. `loadPart` does the same for your own parts.
