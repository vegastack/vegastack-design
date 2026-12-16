---
"@vegastack/design-tokens": minor
"@vegastack/ui": minor
---

🔧 A pipeline stage with no configured hue takes its own ordered list of six clearly distinct stage
hues, not the chart series (R17; coordinator 16-12-2026: stage colours clearly distinct, decoupled
from the chart series), so stage 1 (blue) and stage 4 no longer look alike.

- **Tokens** (new): `stage-1` to `stage-6` in both themes, with `bg-stage-*` and `text-stage-*`:
  blue (`chart-1`'s value), orange, teal (`chart-2`'s value), violet, gold and pink. None is green
  (won), red (destructive) or neutral (lost); neighbours sit at least 113° of OKLCH hue apart and
  every pair at least 40° and ΔE_OK 0.118. Each clears the 3:1 non-text floor on background, card,
  surface and muted in both themes (`contrast-check`).
- **stage-color:** `STAGE_PALETTE` is `stage-1` … `stage-6`, `StagePaletteHue` names them, and a
  stage's `color` is `var(--stage-N)`. A seventh open stage starts the list again; a configured tag
  hue still wins. The docs' demo pipelines configure Proposal / Quote pink, clear of every stage hue.
