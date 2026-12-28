---
"@vegastack/ui": patch
---

🐛 `DataList`: while the next page loads, the rows already there stay in place. On a touch phone a grey row's checkbox cell is hidden as the loaded rows' is, so it keeps its column, and the grey bars (`SkeletonRows` `fit`) fill their cells without widening a column.
