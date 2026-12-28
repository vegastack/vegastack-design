---
"@vegastack/ui": patch
---

🐛 `TruncatedText`: a heading's last letter is no longer cut at its right edge

- Large headings are set tighter, which made the clip box narrower than its last letter. Inside a heading the box now ends a little after it (2 to 3px on a page title); the text's start and where the "…" falls are unchanged. `PageHeader` and `RecordHeader` titles get it without a change.
