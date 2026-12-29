---
"@vegastack/ui": minor
---

🔧 Filter values: a server's search, a page of their own, and a chip's menu with Filter's head

- `FilterValueList`: `onQueryChange` hands the search to the page, whose answer (`options`, with `loading` and `error`) is shown as given; an `extra` row with `keep` stays while a search is typed and when nothing matches. An option's `page` opens one sub-page in the same panel ("Choose a date…" with the calendar), headed "‹ title", a phone sheet's next page; Back and Escape return to the row. A single-choice list opens on its chosen row, a picked date's row included, with the check.
- `FilterChip` and `FilterRow`'s chips: `editorHead` heads the menu as + Filter's page does, the field's name and is / is not. On a phone the row's chips are 32px, as tall as Save view.
- `Board`: a folded lane reads its dot, its name from the top and, under it, `collapsedSummary` ("7 in January") or its count.
