---
name: vegastack-illustrations
description: Draw, port, review and place VegaStack's hand-drawn illustrations — the three families (sketch, check-in line art, thread line art), their drawing spec, names, accent layer, review rubric and how web and phone render them. Use when adding or changing an illustration, choosing one for an empty state, sheet or agent message, reviewing a drawing, or wiring the Illustration part or its phone twin. Not for icons (lucide, vegastack-ui), logos (Logo), hero gradients or card patterns (vegastack-ui), or screenshot review of a whole screen (vegastack-screen-review).
---

# VegaStack illustrations

Hand-drawn monoline drawings give empty states, sheets, asks and some agent messages their
character. They are design-system assets, drawn once and rendered by one part on each
platform: `Illustration` on web, `AppIllustration` on phone. Never paste an SVG into a screen, draw
one in a component, or use an icon where the design draws an illustration (ICO-3).

The three reference drawings, one per family, are in `references/svg/`:
[sketch-tasks.svg](references/svg/sketch-tasks.svg),
[checkin-question.svg](references/svg/checkin-question.svg),
[thread-question.svg](references/svg/thread-question.svg). Copy the structure of the one in your
family; don't invent a new one.

## The families

| Family  | Where                                              | viewBox       | Shown at              | Ink stroke | Accent                                        |
| ------- | -------------------------------------------------- | ------------- | --------------------- | ---------- | --------------------------------------------- |
| sketch  | empty states, sheets, permission and connect asks  | `0 0 160 120` | 160 (`Empty` art 150) | 2.25       | a soft fill layer, offset 4 px down-right     |
| checkin | check-in moments inside its thread                 | `0 0 64 44`   | 64 × 44               | 1.8        | a soft fill layer, no offset, tone per moment |
| thread  | the opener of an agent's brief, result or question | `0 0 48 48`   | 40                    | 1.6        | one stroke layer at 2, in the agent's colour  |

**Names are namespaced by family**: `sketch-<subject>`, `checkin-<moment>`, `thread-<kind>`. Two
drawings of one idea in two families are two names (`checkin-question`, `thread-question`).

The set (35): `sketch-tasks`, `sketch-inbox`, `sketch-library`, `sketch-recordings`, `sketch-agent`,
`sketch-search`, `sketch-permission`, `sketch-connect`, `sketch-sales`, `sketch-spaces`,
`sketch-people`, `sketch-disconnected`, `sketch-expired`, `sketch-cancelled`,
`sketch-projects`, `sketch-products`, `sketch-lost`, `sketch-closed`, `sketch-broken`,
`sketch-offline`, `sketch-invite`, `sketch-morning`, `sketch-done`,
`sketch-key`, `sketch-phone`, `sketch-door`, `sketch-space-home`, `sketch-trash`;
`checkin-morning`, `checkin-evening`, `checkin-done`, `checkin-question`; `thread-brief`,
`thread-result`, `thread-question`.

**Tones** (`data-tone` on the root, one tag hue): tasks green · inbox blue · library orange ·
recordings pink · agent purple · search cyan · permission blue · connect lime · sales orange ·
spaces magenta · people orange · disconnected red · expired yellow · cancelled purple · projects purple ·
products cyan · lost blue · closed orange · broken red · offline cyan · invite pink · morning yellow ·
done green · key orange · phone green · door yellow · space home pink · trash gray; check-in morning orange · evening purple · done green · question blue. Thread
drawings carry `data-tone="agent"`: their accent is the agent's own colour, so a thread has one
colour, not three.

## The drawing spec

Every asset is one `<svg>` with `aria-hidden="true"` and exactly two layers:

- `<g data-layer="ink">` — `fill="none" stroke="currentColor"`, the family's stroke width, round caps
  and joins. Light and dark come from `currentColor` (the foreground; 80% foreground for thread art).
- `<g data-layer="accent">` — the one place colour enters, painted with
  `var(--illustration-accent)` only. Sketch and check-in: a fill layer (`stroke="none"`; sketch adds
  `transform="translate(4 4)"`), drawn **before** the ink so the strokes sit on top. Thread: a
  stroke layer (`fill="none"`, width 2), drawn **after** the ink.
- Shapes never set their own paint, stroke width, opacity or transform: the layer owns them. A shape
  may set geometry and `stroke-dasharray` (the dotted ground lines).
- At most 24 shapes. No text, gradients, images, patterns, masks, `<use>`, styles, scripts or colour
  literals.
- **Sketch only:** both layers sit inside `<g filter="url(#vs-sketch)">`, the one shared wobble
  (`feTurbulence` fractal noise, `baseFrequency` 0.035, 2 octaves; `feDisplacementMap` scale 2.6).
  The drawing is clean geometry; the filter makes the source read hand-made, and the generator bakes
  the same wobble into the shipped paths, so every sketch wobbles the same way, web and phone, and
  stays crisp at any size. Check-in and thread art have no filter.

The design system's illustration lint enforces all of the above on every asset in the registry and
on the references here; a drawing that fails it does not ship.

## What the accent resolves to

The asset only names `--illustration-accent`; the part sets it.

| Family  | Light                                                 | Dark                      |
| ------- | ----------------------------------------------------- | ------------------------- |
| sketch  | the tone's `-subtle`                                  | the tone's `-text` at 30% |
| checkin | the tone's `-subtle`                                  | the tone's `-subtle`      |
| thread  | the agent's colour (`--agent`), else `--color-unread` | the same                  |

Keep the accent to about 15% of the drawing's area: one object, not the scene.

## Using them

- `<Illustration name="sketch-tasks" />`; `size` follows the family's use size. Pass `accent` only to
  override the tone (`"file:<kind>"`, `"primary"`, `"none"`).
- **Empty states:** `<Empty art="sketch-…">` for a page or hero tier (its module's sketch);
  `section` and `inline` tiers carry no art. Never ASCII, dot-matrix or an icon tile standing in
  for a sketch. A moving background behind a hero moment is not an illustration: it is
  `HeroSurface variant="aurora"` (no edge, still under reduced motion), with the sketch on top.
- **Page headers:** the page's sketch through `PageHeader art`; on a tag hue it takes the ground's
  colour. Which page: vegastack-pages › Page character.
- **Size:** any. Past its use size a drawing grows and its line keeps its weight; if your CSS shrinks
  one, set `--illustration-scale` with it. Never draw a second, larger version.
- **Signed-out pages:** door (sign in), key (a password), phone (a second step) through
  `SignedOutFrame`; one drawing, drawn on once.
- **Status pages and emails:** lost (page missing), closed (no access), broken (an error), offline (no
  connection); invite and morning (the brief) are the only drawings in email. `sketch-done` is a list
  someone has finished, not one that was always empty.
- **Sheets:** the sketch above the serif title (TYP-22), body, then the primary and secondary pills.
- **Agent messages:** a thread drawing opens a brief, a result or a question. The kind comes from the
  message's metadata, never guessed from its text; any other message has none. All three kinds share
  one spec (viewBox `0 0 48 48`, ink 1.6, one accent stroke at 2) and one colour, the agent's: never
  a hue per kind.
- An illustration is decoration: the words beside it carry the meaning, so it stays
  `aria-hidden`. One illustration per view.

## Motion

Still by default. `animate="draw"` uncovers a drawing once, from its start edge (`duration-draw`,
800ms); `animate="erase"` runs it back as it leaves (`duration-draw-exit`, 400ms); take it out in
`onAnimateEnd`. The phone's `AppIllustration` takes the same `animate` and `onAnimateEnd`.

- **When:** an empty state's first view, an end state (expired, cancelled). **Never** on a list's
  re-render, a tab switch back, a hover, or two drawings at once in one view.
- **Rules:** once, never looping; no bounce or scale; no layout shift; the drawing stays
  `aria-hidden`. Only the two transforms move: never animate a stroke's dash, the paths or
  a delay per drawing.
- **Reduced motion:** the finished drawing shows, or goes, at once.

## Adding or changing one

1. Start from the reference in its family: same viewBox, layers, stroke width.
2. Draw with simple geometry (rects with `rx`, arcs, short strokes); 6–14 shapes is typical. Leave a
   little air inside the viewBox; nothing touches the edge.
3. One accent object. Pick the tone from the subject's colour in the product (a file kind's colour,
   the module's hue), not by taste per drawing.
4. Run the illustration lint, then capture it light and dark, at its use size and at 48 px, next to
   its family's reference.
5. A new illustration ships only with those light and dark captures, and its name is added to the
   set above.

## Review rubric

Pass every line; a drawing that fails one is redrawn, not patched with a style.

- **Silhouette:** it reads at 48 px and in one colour, with the accent off.
- **Family:** stroke weight, corner softness and density match the reference beside it; no
  drawing looks heavier or busier than its neighbours.
- **One accent:** a single object carries colour; the accent sits under (sketch, check-in) or on top
  of (thread) the ink, never both.
- **Honest subject:** it shows the module or moment the words name; no decorative sparkle without a
  job, no faces or people, no brand marks.
- **Both themes:** the ink holds contrast on the page in light and dark; the dark accent is quiet.
- **Calm:** nothing animates by default; a draw-on runs once, and under reduced motion nothing moves.

## On the phone

The phone gets the assets and a generated `illustrations.g.dart` from the design-system pull, never
a hand copy. `AppIllustration(name:, size:, accent:)` draws each asset as **two layers**: the ink
layer tinted with the foreground, and the accent layer tinted separately, so the accent can take the
tone's colour or, inside a thread, the agent's colour. Same names, sizes and tones as the web.

The wobble is in the paths of both; a phone sketch with ruler-straight strokes next to the web's is a
defect to report, not an accepted difference. Compare the phone capture with the web preview, light and dark,
before a drawing ships.
