---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
"@vegastack/design": minor
---

🧩 **Page character: a look of its own for each main page, from one family.**

- `PageHeader` takes a `ground`, a `tone` and one `art`: the title, facts and actions sit on a still ground with a drawing at its end, at every width. Without `ground` nothing changes. `PageHeaderSkeleton ground` holds its height.
- `HeroSurface` has three new still grounds, `mesh`, `daylight` and `dots`, and `tone` takes a tag hue (any but lime and gray). Every ground in every tone keeps both hero inks at 4.5:1. The grounds are written from one file, `tokens/grounds.json`, for CSS, Dart and the contrast gate.
- `Cover` is new: one picture for a space, a project, a collection or a product (an image, a drawing, or a ground of its hue), as a 4:3 tile or a band across a card. `AgentCard`'s band is now a `Cover`.
- `HeroPanel` takes `art` (a strip along the bottom edge) and `searching` (the strip fades and the ground holds still).
- Nine sketches: projects, products, lost, closed, broken, offline, invite, morning and done.
- The phone chrome has one token set: `glass-blur`, `glass-saturate`, `glass-edge-width` and `glass-solid` join the `glass-*` colours, in CSS (`surface-chrome`, worn by the shell's phone bottom bar) and in Dart (`DesignGlass`). The dark fill goes from 60% to 72%, so secondary text reads over white content; a gate now proves both inks over white, black, photo colours and every tag hue.
- `surface-mesh` is drawn by the new ground and now sets `hero-ink`.
- `ListPageHeader` is deprecated: `PageHeader` with `tabs` and `toolbar` draws the same head.

The page table is in Foundations › Page character and in the `vegastack-pages` skill.
