---
"@vegastack/ui": minor
---

🧩 **`ListToolbar` can keep its search as an icon.** `search={{ variant: "icon", … }}` shows a magnifier at every width, first of the tools. Pressing it, or `/`, opens the field in its place with the focus in it. On a phone the primary button takes the next line while it is open. It stays open while it holds text, and closes on Escape or when it is left empty; a press on a button beside it is heard first, then it closes. The name stays the field's own. Left out, the search is a field where there is room, as before.

A folded search that was left holding text and entered again keeps the focus when it is cleared; before, the field closed under the person typing. That holds for `SearchInput collapsible` too.
