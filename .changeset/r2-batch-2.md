---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
"@vegastack/design": patch
---

🧩 **The pages outside the app, and drawings at any size.**

- `SignedOutFrame` is new: the one frame for signing in, a new password, a second step, a connection or an unsubscribe. `SignedOutMoment` is its drawing and line, `SignedOutPanel` the title and form, `SignedOutPanelSkeleton` the wait. The Login block uses it.
- `OneTimeCodeInput` is new: a six-digit code in one field. A code pastes with the words and spaces around it, a phone offers it from the message, and the `Field`'s label and error reach it.
- `Illustration` draws crisp at any size: the hand wobble is in the paths, not a filter that tore lines when they grew, and the line keeps its weight past a drawing's use size. New sketches: key, phone and door. An animated drawing now takes a width from CSS.
- `HeroBand` is a preset of `HeroPanel` (its `children` goes; use `HeroPanel`). `HeroPanel titleAs` also takes `h3` and `p`.
- `PlaceCard`'s wash is its `Cover`; give a place its `id` so its cover is the same on every screen. A `MediaCard variant="thumbnail"` with no `kind` is a `Cover` too, with a `seed`. A `Cover` whose picture fails shows its `art`.
- `surface-mesh-wash` is gone: `surface-mesh-faint` is the mesh under a card's own words (`Card pattern="mesh"`), and any still ground lies over a fill of your own with `--wash-ground: transparent`.
