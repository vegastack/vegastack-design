---
"@vegastack/ui": patch
---

🐛 **Chart Card** on a device with no pointer at all (`pointer: none`, neither fine nor coarse) no longer shows Ask AI, Full screen and the ⋯ menu side by side: the ⋯ menu (and its Ask AI item) is for touch only, keyed on a coarse pointer rather than "not fine", so a narrow card keeps its title and badge on one line there too.
