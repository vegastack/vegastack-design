---
"@vegastack/ui": patch
---

🐛 **TextEdit's placeholder stays on one line.** The placeholder is a zero-height float (so the first keystroke never reflows). In a narrow editor a long one wrapped, and its second line hung out of the box over whatever came next. A project update's "What changed, what's next, what's in the way" ran into "Draft with Tasks agent" on a phone. The placeholder now ends with "…" at the editor's edge instead.
