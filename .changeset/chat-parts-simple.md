---
"@vegastack/ui": minor
---

🧩 The parts of an answer are simpler. `WorkLog` is one line that opens to its steps when pressed, with no fill under the pointer; a failed step says why under it. `HelpersBlock` is one row per helper that opens in place (`renderSteps`), to steps drawn by the new `WorkSteps`. `ThreadMessage` draws more than six files as one pile and a queued message says "Answering next". `RequestCard` shows the change with the old value and the new, then plain answers side by side. `DraftBlock` shows the finished message whole, edited where it stands, with Send, an optional Always (`alwaysLabel`, `onAlways`) and Don't send in the open, and takes several emails in one card (`kind="emails"`).
