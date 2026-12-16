---
"@vegastack/ui": patch
---

🐛 **Accessibility sweep fixes.** `Slider` sends `aria-valuetext` to its thumbs (it was landing on the group, so Audio Player's seek bar read a bare number). `CommandSeparator` is presentational inside the list, and an empty list drops its name with its role. `SearchableSelect` names its listbox. `RecordPanelToggle` points `aria-controls` only at a panel that is mounted. `Respond`'s menu shows its error without an alert inside the menu and announces it beside the trigger. `CodeBlock`, `ChartTableView` and a read-only `TextEdit` code block are a tab stop while they scroll sideways or down, so a keyboard can reach the rest.
