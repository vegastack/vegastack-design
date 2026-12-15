---
"@vegastack/ui": patch
---

🐛 Chat rows keep their subject readable on a phone, a disabled editor keeps its placeholder, and capped editors fade where text runs past.

- **ChatRow** (thread-block, and ChatCard's copy): the subject comes first. Meta takes only the room
  the subject leaves, never under 4rem, and truncates before the duration; the duration never
  shrinks. At 390px "Couldn't call Slack search" now shows the whole subject.
- **TextEdit**: a disabled field (and a disabled ChatComposer) still shows its placeholder, like a
  disabled input; a read-only document still shows none, and editing hints (toggle titles and
  bodies) stay off while it can't be edited.
- **TextEdit**: a `maxHeight` editor and the composer's capped text area fade only at the edge
  where content runs past (`scroll-fade-y`, L17).
- **PropertyList**: stacked rows (below the `@xs` container width) part by 12px, so each label
  reads as the start of its pair.
