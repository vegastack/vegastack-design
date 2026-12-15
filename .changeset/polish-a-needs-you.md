---
"@vegastack/ui": minor
---

🔧 **Needs you is never amber** (COL-25 amended 2026-12-15): it is the person's turn, not an error,
so every part shows it as a still ✋ in the body ink with the words in weight.

- **StatusGlyph**: needs-you is `Hand` in `text-foreground`, no longer ⚠ in the warning ink. It is
  the one needs-you mark the parts below share.
- **AgentPanel**: `AgentStateBadge`, the state block and `AgentStateRing`'s corner glyph draw the ✋
  in ink, and the Needs you word is medium weight; `AgentStateRing` rings in ink, not amber.
- **ActivityFeed**: an `agent-needs-you` event's icon is the ✋ in ink.
- **ThreadRow**: Needs you is ✋ and words in ink, and sits on the summary line's baseline.
- **Comments**: a `question` shows ✋ and "Needs your reply" in ink after the name, with no amber
  pill and no bar.
- **AgentFace**: the needs-you cue (its ticks and glow) and the badge dot are ink, not amber.
