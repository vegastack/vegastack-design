---
"@vegastack/design-tokens": minor
"@vegastack/ui": minor
---

🧩 **The live sweep** (MOT-19, operator 16-12-2026). Two utilities in `@vegastack/design-tokens`: `shimmer-live`, a soft band of the new `shimmer-highlight` token through muted ink every 2.1s for the words of a live agent state, and `skeleton-sweep`, the `state-tile` fill with a barely-there `skeleton-highlight` band laid in viewport space so every skeleton on a page sweeps together. Both are paint-only `background-position`, with no JavaScript, and still under reduced motion and forced colours. `contrast-check` gates the words at AA at both ends of the sweep and at nine points between, on every tone, row state and accent.

Adopted by `LiveLine` ("Thinking" and every step verb, held still while paused), `AgentActivity` (inline words while thinking or working, so `ThreadRow`, `RunTimeline`, `PreviewCard` and `AgentDirectoryCard` follow), `SubagentsBlock` (a running Subagent's verb), `MessageActivity` and `MessageStatus` (the Assistant's "Reading…"), `AgentPanel`'s live step, `RecordBrief` (reading and a live change), the chat group summaries in `ChatCard` and `ThreadBlock`, `ThreadRequestCard`'s "Running", `MiniThread`'s running step, `ChatComposerNotice` at `tone="progress"` and `ForYouCard`'s "Sending". `Skeleton` drops upstream's `animate-pulse` for `skeleton-sweep`, as do `Image`'s placeholder and `Timeline`'s loading rows. `AgentFace` no longer draws a badge: a working agent's presence dot is `AgentActivity`'s.
