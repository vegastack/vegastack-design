---
"@vegastack/ui": patch
---

🐛 Status, needs-you and narrow-row fixes from the fresh-capture read.

- **TaskList**: a waiting item is the person's turn, not a warning: a still hand in the body ink,
  its action beside it and "Waiting for you · …" in the header. The row's extra "Waiting for you"
  badge is gone (one mark per row). A stopped list marks its unfinished row and header with a
  still, neutral stop in muted ink and says "didn't finish"; nothing turns amber. On a narrow
  column the header wraps instead of cutting the live item mid-phrase, and its count never splits.
- **PersonAgentLabel**: the "Agent" label is a neutral outline chip like `PersonBadge`, not violet
  text on a violet tint (presence colour is never text or a fill).
- **BoardCard**: a wrapped title balances its lines, so a lone word ("3") never sits on the last
  line.
- **ShareDialog**: the space-access hint truncates before the level chip instead of running under
  it.
- **ThreadRow**: on a phone the faces stack gives its room to the summary, like the produced and
  by lines.
- **TouchpointItem**: the via badge wraps under the title on a narrow row instead of both cutting
  short.
- **StatusIcon**, **StatusPicker**: the examples draw In review in its default ink, so it is one
  colour wherever it appears.
