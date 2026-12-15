---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
---

🐛 Shared parts the Phase 8 screen pass found short of the frames.

- **CommandSearch**: picking a scope from More closes the menu and puts the caret back at the end
  of the search field, so the next key types instead of being lost. Escape still returns to More.
- **InteractionSummary**: First interaction, Last interaction and Next activity are hairline tiles,
  each led by its icon tile, side by side from 32rem and stacked below. A count in the 90-day strip
  can read by its type's icon (`byType[].icon`, from `ACTIVITY_TYPE_ICONS`); with none, its name.
- **TouchpointItem**: the rolled-up badge carries the host's words, "via Nitin Shah" or
  "on Hotel Pune – Job 214"; docs and preview show both.
- **Switch**: in dark, off is a bare track in a `control-boundary` outline with a muted thumb, so on
  and off no longer read close in tone. `contrast-check` holds on against off at 5:1 in both themes.
- **Native search clear**: a `type="search"` field's clear button is a muted ×, the ink on hover,
  instead of the browser's accent blue.
