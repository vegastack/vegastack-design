---
"@vegastack/ui": minor
"@vegastack/design": patch
---

🧩 Mention chips show every record state, and plain references and app links become chips.

- **InlineChip**: new states, each a prop and a field of the provider's `state(kind, id)` (the
  provider's answer applies wherever the chip doesn't pass its own): `restricted` (a lucide lock,
  "Restricted `<noun>`", never a link), `deleted` ("Deleted `<noun>`", never a link), `trashed` (the
  title muted with an "In Trash" tag; with `canRestore` and `onRestore`, Restore shows on hover or
  focus and is a tab stop), `former` (muted), `loading` (the stored label, pulsing, `aria-busy`) and
  `self` (the soft blue "you" tint). `label` in the state is the record's current name and wins
  over the stored one. A restricted or deleted chip never shows its stored name, key, photo, card
  or preview. Every state keeps the one glyph box (ICO-10, C31).
- **InlineChip**: every kind now wears the one neutral chip, a person included; only the reader
  themselves (`self`) is blue.
- **InlineChipResolver**: `ref(text)` and `appLink(href)` name the record a plain reference
  (`#889`, `P-12`, `R-12`) or an app link stands for. `MarkdownView`, and so `TextEdit`'s read
  view and `Comments`, draw each as its chip when the hook answers, never inside a code span or a
  link's words, and redraw when the provider changes.
- **LinkProvider**: `origins` lists every address the workspace's app answers on; a full address
  on any of them stays in the app. It defaults to the current page's origin and adds to `origin`.
  `appOrigins(links)` returns them all, and `inAppPath` takes one origin or a list.
- **FieldCell**: a restricted, unavailable, deleted or trashed link target draws as its chip's
  state instead of a bare "Restricted", "Unavailable" or "Deleted"; a long text's mentions in a
  grid cell are one chip each, clipped at whole chips (a chip that doesn't fit is left out, never cut) with the whole line on hover and focus.
- **Comments**: an outside address in a comment shows as its site's link chip, as in chat.
