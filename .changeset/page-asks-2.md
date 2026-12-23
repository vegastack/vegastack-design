---
"@vegastack/ui": minor
"@vegastack/design-tokens": patch
"@vegastack/design": patch
---

🧩 **`RecordChip` is filled.** The default chip is 28px of light fill (32px under a finger) with 13px text: no border, no ▾ and no dashed edge while empty, where the placeholder is muted instead. A chip with no ↗ link is one button and tints whole. `SplitChip`, `SuggestionChip` and `variant="ghost"` look as before. `StatusPicker variant="outline"` is this chip, so it is filled too: no border, no ▾. The app can delete any classes that take the border or the ▾ off a chip.

**A list's row is right from the first paint.** `ListToolbar` now folds in CSS until the page is live, so a phone's first paint shows the phone's row: the search as an icon, Sort and Layout inside Display, the primary button on screen. Nothing moves when the page comes alive, at any width, and a folded search icon or undo/redo's ⋯ reached before then keeps the focus. It answers a tap too, except in Safari, which doesn't focus a tapped button. A tap on any other tool before the page is live is still lost. The row keeps 160px for `state`; pass `stateWidth` for a wider one. The primary button now sits beside `list-toolbar-tools`, not inside it, for anyone who selects on that slot.

**`Board` shows more lanes.** Lanes share the board's width: 320px each while there is room, giving way together to 212px, then scrolling. Four lanes and the hidden list, now 160px, stand side by side on a laptop. `columnWidth` still fixes every lane at one width; before, leaving it out meant 320px always. A card's status glyph has its place already: pass `status` to `BoardCard` and it leads the title's line, with `titleWeight="medium"` for the design's weight.

**Decisions open their own picker.** `DecisionLine onAccept` and the new `DecisionsSent onSelect` are called with the decision's `id` and the pressed phrase, so a picker can open under it. The app can delete the click capture around `DecisionLine` and the link `Button` it puts in each `DecisionsSent` sentence. `underlineValueClass` dots the value inside a phrase of your own.

**`MultiStepForm` takes one press as one move.** A double click on Next, a second Enter or a held key could pass the next step, or press the finish button that took the arrow's place. For half a second after a move or a finish the form now ignores another, from any control that moves it, and a held key counts once. Going back straight after Next still works, and so does Enter after a newly typed answer. The keyboard's focus stays as the arrow becomes the finish button. An app test that presses Next twice in a row waits for that moment first. `Questionnaire` and `AgentQuestionForm` do the same: a double click on Next or Review no longer submits or sends, and Submit, Send all or a compact form's option pressed twice sends once. A flow of your own can take the rule from the new `use-one-press` (`useOnePress`).

**Two drawings:** `sketch-space-home` for a space's empty page and `sketch-trash` for an empty Trash, on the web and in the phone's assets.

**Smaller**

- `PriorityIcon`: Urgent is the solid red and High the solid orange, no longer a dark red and a brown.
- The row open beside a `DataList` or `DataGrid` (`PEEK_ACTIVE_ROW_CLASS`) is the tint alone, with no dark bar at its start.
- `Empty`: the icon's tile has its rounded corner back (`rounded-tile`); it was a sharp square.
- `download-01` keeps to the 1200px page width, and a brief's words and a streamed reply's blocks fade in over 180ms, as designed: all named a token as if it were a class.
- `SignedOutFrame`, its moment, panel and skeleton work in a server component; only a step's title, the ground and the form controls are client parts. Imports stay the same; the copy has a second file, `signed-out-step-title.tsx`.
- `BrandLogo`: a site icon has no ground until it has loaded, then the soft tile `Logo` uses, so dark mode no longer shows a white block or a white plate. `BrandFavicon` takes `known` for a service named by `isServiceSite`; without it an unknown site's icon keeps a dimmed light ground in dark. Where the app draws `BrandFavicon` itself (the consent card), pass `known={isServiceSite(host)}`.
