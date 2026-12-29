---
name: vegastack-illustrations
description: Choose, place, draw and review VegaStack's hand-drawn illustrations — the sketch, check-in and thread families, their drawing spec, accent and motion, and how web and phone render them. Use when an empty state, sheet, signed-out page, email or agent message needs a drawing, or when adding, changing or reviewing one. Not for building the screen around one, icons, logos, hero gradients or card patterns (vegastack-ui), or reviewing a whole screen (vegastack-screen-review).
---

# VegaStack illustrations

Design-system drawings, rendered by one part on each platform: `Illustration` on web,
`AppIllustration` on phone. Don't paste an SVG into a screen, draw one in a component, or put an icon
where the design draws an illustration (ICO-3). The part's `name` type lists the whole set.

To draw, change or review a drawing, read [references/drawing.md](references/drawing.md).

## The families

| Family  | Names                                               | Where                                              |
| ------- | --------------------------------------------------- | -------------------------------------------------- |
| sketch  | `sketch-<subject>`                                  | empty states, sheets, permission and connect asks  |
| checkin | `checkin-morning`, `-evening`, `-done`, `-question` | check-in moments inside its thread                 |
| thread  | `thread-brief`, `thread-result`, `thread-question`  | the opener of an agent's brief, result or question |

## Placing one

- `<Illustration name="sketch-tasks" />`. The size follows the family; pass `accent` only to override
  the drawing's own tone (`"file:<kind>"`, `"primary"`, `"none"`).
- **Empty states:** `<Empty art="sketch-…">` at the page or hero tier. `sketch-done` is a list someone
  has finished, not one that was always empty.
- **Page headers:** `PageHeader art`; which page takes which is in vegastack-pages.
- **Signed out:** `sketch-door` (sign in), `sketch-key` (password), `sketch-phone` (second step), through
  `SignedOutFrame`. **Status pages:** `sketch-lost` (missing), `sketch-closed` (no access),
  `sketch-broken` (error), `sketch-offline`. **Email:** only `sketch-invite` and `sketch-morning`.
- **Sheets:** the sketch, the serif title, the body, then the primary and secondary.
- **Agent messages:** the kind comes from the message's metadata, never guessed from its text; any other
  message has no drawing. All three kinds take the agent's own colour, not a hue per kind.
- One per view, and it stays `aria-hidden`: the words beside it carry the meaning.
- A drawing grows past its use size with the same line weight. If CSS shrinks one, set
  `--illustration-scale` with it. A moving background is `HeroSurface`, not an illustration.

## Motion

Every sketch moves one object now and then: a moment after it appears and twice more about ten seconds
apart, then it rests (the plane over the inbox bobs, a flag lifts, steam rises). Small, quiet, never a
loop that pulls the eye; still under reduced motion. Pass `still` where several drawings share a view (a
picker's tiles). Check-in and thread drawings don't move. A new sketch ships with its movement: how to
draw one is in [references/drawing.md](references/drawing.md).

`animate="draw"` draws it on once and `animate="erase"` runs it back (remove it in `onAnimateEnd`), for an
empty state's first view or an end state such as expired or cancelled. Not on a re-render, a tab switch
back or a hover. Under reduced motion the finished drawing shows or goes at once.

## On the phone

The assets and `illustrations.g.dart` come from the design-system pull, not a hand copy.
`AppIllustration(name:, size:, accent:)` tints two layers separately: the ink with the foreground, the
accent with the tone or, in a thread, the agent's colour. A sketch's `motion` plays the web's keys: the
rest assets, then the move assets under one transform about the pivot, eased by the standard curve
between keys, three cycles, then the whole drawing at rest; reduced motion draws the whole drawing
only. A phone sketch with ruler-straight strokes beside a wobbly web one is a defect. Compare light and
dark with the web preview.
