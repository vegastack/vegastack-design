---
"@vegastack/design-tokens": minor
"@vegastack/ui": patch
---

🔧 A primary button shows where the keyboard is. On a solid primary fill the focus tint barely showed (about 1.2:1), so a primary `Button`, a pressed `solid` `Toggle` and a `Badge` link now step to a new `primary-focus` fill on keyboard focus: 3:1 or more against the resting fill, with the label still at AA, and still no ring (FOC-13). Black steps to a lighter grey in light and a darker grey in dark; each colour accent steps to a deep shade of its own hue. The solid Toggle's focus bar is gone; an unpressed solid chip takes the tint like everything else. New token `--primary-focus` (an accent role, authored per accent and mode; contrast-check gates it against `primary` and under the label).
