---
"@vegastack/ui": patch
---

🐛 A restricted record is never named, through any renderer, and the A.2 release-gate fixes.

- **Restriction wins everywhere**: one rule decides whether the reader may not open a target —
  `isMentionRestricted` and `redactMention` in `text-edit-grammar`, and `inlineChipRestricted` (the
  same rule plus the provider's `state`) in `inline-chip` — and every renderer asks it: `InlineChip`,
  `MarkdownView` and its checklist tasks, `TextEdit`'s chips, checklist lines and outline,
  `FieldCell` links and long text, `typedFirstLine`, `mentionLabels`, `typedFirstLineParts`,
  `parseLiveBlockRows`, comment anchor text and the email kit. Any source saying restricted is
  enough (a `restricted:` id, the caller's flag, a link target's state, the provider's answer); an
  explicit `restricted={false}` no longer lifts the id's prefix or the provider's restriction.
- **InlineChip**: a restricted or deleted chip drops every attribute the caller put on it that could
  name the target — `title`, every `aria-*` and every `data-*` (a comment anchor's
  `data-anchor-text` included). `TextEdit` gives a restricted chip no "⌘-click to open" title.
- **Text extractors**: a restricted mention reads "Restricted item" (`typedFirstLine`,
  `mentionLabels`, a live block's row), never its stored label; `FieldCell`'s long text outside a
  grid uses the host's noun and the provider's restriction too. New exports: `isMentionRestricted`,
  `redactMention`, `mentionStateLabel`, `mentionKindNoun` (`text-edit-grammar`) and
  `inlineChipRestricted` (`inline-chip`).
- **JoinRow**: Undo is offered only with `onUndo`, and calls it once the join has settled (never
  while `onJoin` runs, not at all after a failed join); a press while a join or its undo is in flight
  does nothing. The row follows `joined`: a new value from the parent replaces its own.
- **Drawer**: a side drawer open from a server render locks its form on the first render that has
  read the real viewport, so a phone no longer keeps the desktop form until it closes.
- **FieldCell**: a long text's mention line measures clipping at its inline end, so a right-to-left
  line shows the whole line on hover and focus too.
- **site**: `normalizeSite` checks the host again once `www.` is gone, so `www.localhost` (a single
  label) is refused and never reaches the favicon route.
- **BrandLogo**: Cursor's kit states no clause that permits an app's use, so `cursor` now draws its
  site icon, like the other brands whose terms don't clearly permit the mark.
