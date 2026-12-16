---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
---

🐛 Agent presence and a round of craft fixes from the final read (accordion to context menu).

- **AgentFace**: only a working or thinking agent carries a mark at its face's corner, one 6px dot
  in the presence colour (R14, R15). Needs you, done and failed faces carry no dot; needs you is
  the still Hand and its words in the row. The unused `motion-face-ping` utility is gone.
- **ChatWorkLog**, **BackgroundWork**: a failed step or partly failed work shows the muted ✗, never
  the needs-you Hand.
- **Comments**: an agent's comment has no bar at its start (its face and "for Manoj" mark it), the
  agent name reads "Claude Code, for Priya" with no gap before the comma, and a short name no longer
  leaves a gap before its badge.
- **ActivityFeed**: wrapped event rows use a 20px line instead of 24px (the time's 24px target
  overhangs the line).
- **AskCard**: the default answer's fill stands off the chat card in light; a receipt wraps with
  its who and when together; a settled line with no glyph keeps the glyph's column; the deadline
  line reads "If nobody answers, it won't send."; inline (inside a ForYouCard) it no longer repeats
  the agent's face and name, and Why? sits on the title's line.
- **Board**: lanes fade from the translucent tile step, so they read on a light page.
- **Attachment**: a file name truncates in its middle and keeps its extension ("portrait-ada….png").
- **ChatRequestCard**: a settled line with no glyph keeps the glyph's column; bundle rows separate
  by spacing until each row carries its own buttons.
- **BoardCard**: a done card shows no due chip; editable chips sit the row's one gap apart.
- **ConfirmRow**: the checkbox and icon stay on the title's line at narrow widths; a box inside a
  strip is the nested surface; a borderless last action ends on the row's trailing edge.
- **ContactValue**: the flag sits on the number's line.
- **CodeBlock**: a long line fades at the edge it runs past.
- **Chart**: legend labels truncate at 16rem instead of 10rem.
- **ChartCard**: the Ask AI sparkle is ink, not tinted.
