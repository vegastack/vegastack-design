---
"@vegastack/ui": patch
---

🐛 Every docs preview now passes the accessibility sweep with no serious or critical finding.

- **Calendar**: a disabled or booked day's button carries `aria-disabled`, so a screen reader hears
  that it can't be picked (A11Y-26). react-day-picker passed an explicit `aria-disabled={undefined}`
  that erased the attribute.
- **ConfirmRow**: dismissed, replaced and already-confirmed rows read in the muted ink instead of
  fading to 60% opacity, so their text and before → after stay readable (AA); the state's word at
  the end of the row still says how it settled.
- **PlanCard**: a removed step's effect and what it touches no longer fade; the step stays struck
  through and muted.
- **ChipInput**: disabled, the chips read in the muted ink instead of the field fading to 50%.
- **AskCard**, **ChatRequestCard** and **ThreadRequestCard**: the link inside a refusal or saved
  line ("Ask an admin ›", "Agent permissions") is underlined at rest, so it reads as a link in both
  themes.
- **ChatComposer**: the attachments row is a tab stop while it overflows, so a keyboard can scroll
  to attachments past the edge. The composer's resting edge (and `CommentComposer`'s) is
  `control-boundary`, 3:1 on every surface (FOC-17), stepping up on hover and on focus.
- **settings-01**: its field ids come from `useId`, so two copies on one screen never point a label
  at the other's control.
