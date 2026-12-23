---
"@vegastack/ui": patch
---

🐛 **A borderless chip lines up with plain values inside an app's wrapper.** `PropertyValue` hangs a ghost `RecordChip` or `SpaceChip` by its padding also when a `<span className="contents">` stands around it.
