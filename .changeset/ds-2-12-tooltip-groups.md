---
"@vegastack/ui": patch
---

🔧 After the first tooltip in a group, its neighbours show at once with no fade (`data-instant`); a tooltip or hover card opened by keyboard focus, or closed with Escape or a press, skips the fade too. ToggleGroup and Tooltip drop the Radix `data-[state=on|delayed-open]` selectors Base UI never sets.
