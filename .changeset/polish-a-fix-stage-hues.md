---
"@vegastack/design-tokens": minor
"@vegastack/ui": minor
---

🔧 A pipeline stage with no configured hue takes its own ordered list of six clearly distinct stage
hues, not the chart series (R17; coordinator 16-12-2026: stage colours clearly distinct, decoupled
from the chart series), so stage 1 (blue) and stage 4 no longer look alike, and a won stage is
green (coordinator 16-12-2026: Won takes the success green; COL-27's ink stays for check marks).

- **Tokens** (new): `stage-1` to `stage-6` in both themes, with `bg-stage-*` and `text-stage-*`:
  blue (`chart-1`'s value), orange, teal (`chart-2`'s value), purple, gold and pink. None is green
  (won), red (destructive), neutral (lost) or the presence blue-violet (purple sits 38° off it);
  neighbours sit at least 113° of OKLCH hue apart and every pair at least 33° and ΔE_OK 0.115.
- **Tokens** (new): `stage-won`, a green at hue 142 (`bg-stage-won`, `text-stage-won`), 43° and
  ΔE_OK 0.124 or more from teal and 42° from gold. Each clears the 3:1 non-text floor on background, card,
  surface and muted in both themes (`contrast-check`), `stage-won` included.
- **stage-color:** `STAGE_PALETTE` is `stage-1` … `stage-6`, `StagePaletteHue` names them, and a
  stage's `color` is `var(--stage-N)`. A won stage's dot, track and glyph are `stage-won` (were
  `check`); check marks keep `check`. A seventh open stage starts the list again; a configured tag
  hue still wins. The docs' demo pipelines configure Proposal / Quote pink, clear of every stage hue.
