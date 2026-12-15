---
"@vegastack/ui": patch
---

🐛 **MultiValueField keeps its kind inside the input at every width (R11).** The narrow-field rule that moved the kind to its own line under the input is gone: the kind stays a compact dropdown at the input's end, tightening in a narrow field where "Primary" becomes a star, and a long value ends in an ellipsis instead of a hard cut.

**Empty record sections are one quiet line (R4).** A `RecordAsideSection` with `count={0}` shows its muted title and its action only: no "0" and no empty-state line under a heading.

**Smaller fixes.** Mermaid edge labels back onto the surface the diagram sits on, fully opaque, instead of a box of the page colour. MemberList keeps "(you)" and a member's tag whole and truncates the name with an ellipsis. MediaCard's meta is one line with "·" between its parts ("8 products · 3 sub-families · 2h ago"), wrapping at a word, and its ⋯ shares only the title's line and takes no width until it shows on a fine pointer, so the title and meta keep the card's width. PlanCard's status icon holds the first line beside a wrapping status. RecordFiles puts air between two-line rows. RadioGroup's invalid edge keeps the full destructive colour in dark, so an unchecked radio's sole cue stays at 3:1 (FOC-17).
