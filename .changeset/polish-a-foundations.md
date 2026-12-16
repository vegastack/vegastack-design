---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

⚠️ **The polish program's design language, foundations L1–L6** (BRD-14, COL-31, COL-32, TYP-22, MOT-16, LAY-27, API-50). Depth from tone, not lines: three tonal steps per theme, `canvas`, `surface` and `raised` (`bg-canvas`, `bg-surface`, `bg-raised`); `card` takes the `surface` value (light oklch 0.982, dark 0.178) and resting surfaces lose their border, with `data-surface` giving the edge back under forced colours. `surface-grain` is the one static noise texture for canvas-level moments. Type roles: `text-hero` and `text-reading-title` in Geist Serif, `prose-reading` (16/1.65 in 720px) and `font-pixel` for Geist Pixel (`--font-family-pixel`; load `geist/font/pixel/square` and bind it, as you bind the serif). Layout measures `max-w-reading`, `w-panel`, `h-page-bar`. Motion helpers on the motion tokens: `motion-check`, `motion-list-insert`, `motion-list-remove`, `motion-number`, `motion-indicator`, `motion-send`. Agent presence (COL-32): `presence`, `presence-text` (AA ink) and `presence-glow` follow the accent (Black: a warm amber), with `glow-presence` for the focused composer and a working agent.
