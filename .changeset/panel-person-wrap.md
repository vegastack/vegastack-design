---
"@vegastack/ui": patch
---

🔧 **A long person no longer runs off the record side panel.** `PropertyPerson` is bounded by its column and wraps instead of truncating: "Zoë Fernandes-Abramowicz" breaks onto a second line beside its key, the 20px avatar stays on the first line, and an "Inactive" badge follows the last word (moving to the next line when it doesn't fit). A one-line person is unchanged, and now sits on the panel's 30px row instead of 31.7px. A ghost `RecordChip` hung in a `PropertyValue` takes the full column width (its 6px start hang no longer comes off its end), so it wraps at the same edge as a plain value.
