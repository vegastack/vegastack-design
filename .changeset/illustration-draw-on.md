---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

🧩 **Illustration** draws on: `animate="draw"` draws a drawing's strokes on once in path order, then fades its accent in (`duration-draw`, 800ms); `animate="erase"` runs it back as it leaves (`duration-draw-exit`, 400ms) and `onAnimateEnd` reports the end. Pure CSS (`illustration-draw` / `illustration-erase`), still by default, never looping, no layout shift, `aria-hidden`; reduced motion fades the whole drawing (MOT-5). `tooling/gen-illustrations.mjs` emits every drawing's stroke timeline (`illustrationArt(name).strokes`, and `illustrationStrokes` in the phone's `illustrations.g.dart`) and `illustration-lint` fails a timeline that drifted from its source. Tokens: `duration-draw`, `duration-draw-exit` (`DesignMotion.drawMs` / `drawExitMs`). The illustrations foundations page shows the whole set with Replay.
