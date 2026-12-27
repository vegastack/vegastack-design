---
"@vegastack/ui": patch
---

🐛 `TruncatedText`: a heading's last letter is no longer cut at its right edge

- Large headings are set tighter, which made the clip box narrower than its last letter. Inside a heading the box now reaches a little further; the text's start, the width it takes and where the "…" falls are unchanged. `PageHeader` and `RecordHeader` titles get it without a change.
