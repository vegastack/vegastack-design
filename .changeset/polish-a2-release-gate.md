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
  `mentionToken`, `MentionToken`, `DisplayLabel`, `trustedDisplayLabel`, `mapMentionLinks`,
  `mentionStateLabel`, `mentionKindNoun`, `kindEntry`, `withoutIdentifying`, `headingSlugText`,
  `headingPartsText`, `HeadingPart` (`text-edit-grammar`), `displayAnchor`, `mentionNodeToken`
  (`text-anchor-doc`), `inlineChipRestricted`, `inlineChipHeadingText`, `mentionDisplay`, `mentionAsShown`,
  `markdownAsShown`
  (`inline-chip`) and `MarkdownAnnotationName` (`markdown-view`).
- **One boundary for restricted mentions**: the mention tokenizer (`mentionToken`, and through it
  `parseMentionLink`, `mentionParts`, `mapMentionLinks`, the editor's mention node and its HTML
  reader, `MarkdownView`'s Markdown and HTML readers, live-block snapshots) drops a restricted
  mention's stored label at parse: it reads "Restricted `<noun>`" and keeps its opaque `restricted:`
  id, so nothing downstream can reach the label. Its label is a branded `DisplayLabel`; the one
  other way to make one is `trustedDisplayLabel`. `mentionDisplay(token, resolver)` (in
  `inline-chip`) is the one display path when a provider is present: a target it restricts gives
  "Restricted `<noun>`" and no href, status or id. Comment highlights in `MarkdownView` are named
  from the document's own words (never the host's stored quote), their mentions through
  `mentionDisplay` (`MarkdownAnnotationName`); `TextEdit` hands out comment anchors
  (`displayAnchor`) and copies text and HTML with each mention as this reader may see it; a
  live-block row's status reads its mentions through the tokenizer. A save by a reader without
  access writes the opaque token back unchanged. `redactMention` is replaced by `mentionToken`.
- **Copies and quotes**: `UserBubble`'s and `ThreadMessage`'s Copy, `ThreadReplyActions`' Copy and
  `TextEdit`'s Copy as Markdown give their Markdown through `markdownAsShown` (the tokenizer and
  the provider, via `mentionAsShown`); `QuotedReplyChip` shows and titles its quote with each
  mention by the words the reader may see. Make task names its line and hands over its title
  with each mention through `mentionDisplay`. The policy is written down in the Text Edit and
  Markdown View docs ("Restricted mentions") and on `mentionToken` and `mentionDisplay`.
- **InlineChip**: a restricted or deleted chip shows no status tag, its own or the provider's.
- **BrandLogo**: a comment records that the px minimums assume the 16px root.
- **Every render surface**: a heading's id is read from its words alone (`headingSlugText`), so it
  is the same for every reader and never carries a mention's name — a `MarkdownView` renders ids on
  the server, where the provider can't be asked, and `TextEdit`'s ids match it. The outline text
  and the `#` copy-link label read a mention through `headingPartsText` / `inlineChipHeadingText`,
  with the provider's restriction applied (`MarkdownViewEffects` `outlineParts`,
  `MarkdownHeadingLink` `parts`). A restricted checklist task offers no open action by key either
  (Alt+Enter) and keeps a plain box. A live-block row read as text shows each mention by its label
  through its chip (`LiveBlockRow.parts`): a restricted one as its kind, never its title or id.
- **RecordChip, ResourcePill**: a restricted `RecordChip` drops the caller's identifying attributes
  (`withoutIdentifying`, now in `text-edit-grammar`, which also drops `id` and `title`; `InlineChip`
  uses it too). `ResourcePill` honours a restriction (the id's prefix or the provider's state): the
  restricted pill, with no title, URL, preview or accessible name.
- **Kind lookups**: every lookup by kind reads own properties only (`kindEntry`), so a host kind
  named `constructor` is an unknown kind rather than a crash. A noun with capitals past its first
  letter keeps them in "Restricted Google Doc".
- **JoinRow**: Undo is offered only with `onUndo`, and calls it once the join has settled (never
  while `onJoin` runs, not at all after a failed join); a press while a join or its undo is in flight
  does nothing. The row follows `joined`: a new value from the parent replaces its own, and a join or undo that
  fails after it no longer reverts past it.
- **Drawer**: a side drawer open from a server render locks its form on the first render that has
  read the real viewport, so a phone no longer keeps the desktop form until it closes.
- **FieldCell**: a long text's mention line measures clipping at its inline end, so a right-to-left
  line shows the whole line on hover and focus too.
- **site**: `normalizeSite` checks the host again once `www.` is gone, so `www.localhost` (a single
  label) is refused and never reaches the favicon route.
- **BrandLogo**: Cursor's kit states no clause that permits an app's use, so `cursor` now draws its
  site icon, like the other brands whose terms don't clearly permit the mark.
- [Chat Composer](/docs/components/chat-composer): a queued steer shows its mentions as shown — a restricted one
  as its kind — in its text and its Take back name.
- [Draft Block](/docs/components/draft-block) and [Diff View](/docs/components/diff-view): a read-only body or
  message, and both sides of a diff, show their mentions as shown — a restricted one as its kind.
- **One way to show Markdown as plain text**: `useShownText()` (in `inline-chip`) returns
  `(markdown) => string`, the reader-safe plain text (`mentionLabels(markdownAsShown(…))`) for
  visible text and attributes; Chat Composer's steers, Draft Block's read rows and
  `QuotedReplyChip` use it. Through it, a restricted mention shows only as its kind in
  `FieldCellEditor`'s long-text anchor, `WorkLog`'s thoughts and verbose call input (every string
  in the input, display only), `MessageActivityNote` (the whole note before it is cut),
  `MemoryGroup`'s notes and their Undo and Edit names, `RecordBrief` (streaming holds back a
  mention link until it closes), `ChatRequestCard`'s quote and `review-split-01`'s summary.
  `CommentItem`'s Copy text (and `CommentThread`'s and `CommentList`'s) hands the host the body
  through `markdownAsShown`. `MiniThread`, a server-safe part, reads a `restricted:` mention as its
  kind. The policy gains rule (f): plain-text props are text the host prepares for this reader;
  props documented as Markdown go through `useShownText`, `MarkdownView` or `TextEdit`.
