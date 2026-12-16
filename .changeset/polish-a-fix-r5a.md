---
"@vegastack/ui": patch
---

🐛 Polish fix round 5 (accordion to context-menu).

- **ChatRequestCard**: a title that asks for you ("William needs your OK", "William needs 4
  answers") leads with the still ✋ in the body ink (COL-25). A settled "Always allowed" line says
  its scope once: a title that already names the address no longer repeats it.
- **BasisBadge**: "Written by the agent" is the neutral tag in the body ink, never orange (R14).
- **ChatComposerAgent**: the agent's name stays beside its face on a phone, truncating only when
  long; the docs pass an `AgentFace` as its media.
- **AvatarPicker**: over initials the hover is a neutral fill with the pencil in ink, so a person's
  hue never tints it; over a photo it stays the shared scrim.
- **ChatRow**: a short outcome ("12 results", "Running") stays whole and the subject truncates
  instead.
- **WorkLog**: the turn's summary wraps at a phone's width instead of cutting its counts.
- **AgentPanel**: the section header keeps "Working · 4 min" whole and cuts only the detail; the
  state word sits on the "Agent" label's baseline. Runs read in the 12px of their View and Undo.
- **AskCard**: the action's class joins its title with a dot ("· Delete or send"), and a long
  title wraps without leaving one word on its last line.
- **Board**: on a phone the lane strip lists the hidden lanes too ("Hidden columns 3"); a loading
  lane shows card placeholders.
- **BoardCard**: editable fields that are set come first, so an empty field waiting for hover no
  longer leaves a gap before the first chip.
- **ChangeLine**: items wrap in their own column, under the first item rather than under the lead.
- **ActivityFeed**: `ActivityEvent` takes `time="clock"` for an event under a day divider that
  already names its day; the comment count hides while the filter shows only activity; a folded
  run's disclosure no longer opens a gap before its time; event sentences wrap without orphans.
- **InputGroup**: a disabled or read-only control no longer draws `Input`'s read-only fill inside
  the group's own (FOC-16), so a locked `ChipInput` is one surface, not a band inside a box.
- **CodeBlock**: in light the block is a 5% ink wash, a visible step off a white page or a card.
- **ChatComposer**: turned off, its words ("William is paused") stay at full strength in the muted
  ink; the box's wash says it is off.
- **AskCard**: "Allow once" sits one clearer step off the card.
- **Checkbox**: an invalid box keeps the full destructive edge in dark too (FOC-17, 3:1).
