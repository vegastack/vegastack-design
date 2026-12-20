---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
---

🧩 Thread and Home parts read the landed tokens (DS-2.36, DS-2.38, DS-2.42): `ThreadMessage` and `Chip` use `text-chat` and `text-small`, the bubble pads with `bubble-padding-x`/`-y`, and the `thread-rhythm` utility reads the `thread-*` gaps with no fallbacks. `ThreadMessage`, `QuestionOptionRow`, `MediaGroup`, `MadeCard`, `RecordChanges` and `ThreadBlock` draw their hairline in `thread-hairline` (was `chat-hairline`). Home's quote is `text-quote`; `CheckInCard`'s hero is the aurora ground (`surface-aurora`) in `hero-ink` and `hero-ink-muted`; `WorkRow`'s status is `MetaStatus`, so its word takes MetaLine's state inks.
