---
"@vegastack/ui": minor
---

🔧 **WorkLog**: an agent at work as the design draws it — a dotted ring in the accent (amber when it needs you), the live step swapping in with `motion-swap` and the `text-working` sweep, a timer from 5 s ("12s", "1m 04s"), and a fold over its steps that settles into the past-tense summary. New **StepRow** (kind icon, connector, verb tenses, the record as a plain `InlineChip`, plain result, unfoldable detail), **StepError** (Try again only with `onRetryStep`), **StreamText** (words sharpen in; `text-wrap: pretty` once complete) and `formatElapsed`. A task list's tasks are its steps; `MessageParts` composes it. `LiveLine`, `WorkSummary`, `StuckRow`, `isTrivialWork` and `formatClock` leave `work-log` (`chat-work-log` keeps them until R2); no `font-pixel`, no working word (DS-2.39).
