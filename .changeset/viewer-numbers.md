---
"@vegastack/ui": patch
---

🐛 `FileViewer`'s sheets never show part of a number: one a little too wide for its column closes up, a wrapped one stays on one line, and a word in a CSV's column of amounts stays a word. A cell whose rows are still loading says so instead of "Empty", a "too many requests" answer keeps the sheet open to try again, and the chosen cell stays in sight above its line on a phone. A CSV shows its first 1,000 columns.
