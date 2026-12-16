---
"@vegastack/ui": patch
---

🔧 The record side panel is back to how it looked before 0.174.0 (Regent operator, 16-12-2026).

- [Record Layout](/docs/components/record-layout): the panel sits on the page's own ground again
  (not the surface step), its sections parted by hairlines; floating, it keeps that ground with
  `shadow-xl` (COL-26).
- [Property List](/docs/components/property-list): `inline` and `panel` rows keep each key beside
  its value at every width. 0.174.0 stacked values under their keys below 288px, so every row of
  the 320px side panel stacked. The rows keep 0.174.0's shared key column, wrapping and muted
  "Add …" prompt.
- The side panel's key and value sit 16px apart (from 12px), so a muted key never runs into a
  muted "Add …" prompt.
