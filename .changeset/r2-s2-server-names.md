---
"@vegastack/ui": patch
---

🐛 A labelled control has its name before the page's code runs (A11Y-16). `Checkbox`, `Input`, `RadioGroupItem`, `Switch` and `Textarea` point at their label or their `Field`'s label in the server's HTML, where they were anonymous until hydration; `Label` with an `htmlFor` carries the id `<htmlFor>-label`, with any space in it replaced so the reference still holds. A `CommandEmpty` no longer says "no results" in the server's HTML of a list that has some.
