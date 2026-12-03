---
"@vegastack/ui": patch
---

🐛 Text Edit's `/` menu puts the items whose name the query spells first, so `/chart` then `Enter` picks a host's Chart, not Diagram (whose keywords say "chart"). Range Picker: every choice closes the menu, and Custom range opens the calendar at once (its trigger keeps its own width); Date Range Picker takes `open` to make the calendar's open state the host's.
