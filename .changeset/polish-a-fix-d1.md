---
"@vegastack/ui": minor
---

⚠️ **Bubble** drops its `secondary` and `tinted` variants, with no alias: on these tokens both drew
the same grey as `muted`. Use `muted` (or `default`) for a person's own message and `ghost` for an
agent's plain reply (API-52). 🧩 New **MessageSystemNote**: a note from the system in a
conversation is one small muted centred line. **MessageBubble** is always the muted filled bubble
and no longer takes `variant`. **MiniStages** fills its finished segments in the current stage's
colour: passed segments at 55%, the current one full, the stages ahead a faint track (COL-30).
**Chart** tooltip values read in Geist with even digits (`tabular-nums`), never monospace (API-43).
