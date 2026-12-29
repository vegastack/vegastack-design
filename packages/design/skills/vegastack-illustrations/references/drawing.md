# Drawing and reviewing an illustration

Start from the reference in your family and keep its structure:
[sketch-tasks.svg](svg/sketch-tasks.svg), [checkin-question.svg](svg/checkin-question.svg),
[thread-question.svg](svg/thread-question.svg). Two drawings of one idea in two families are two names
(`checkin-question`, `thread-question`).

| Family  | viewBox       | Shown at | Ink stroke | Accent                                                    |
| ------- | ------------- | -------- | ---------- | --------------------------------------------------------- |
| sketch  | `0 0 160 120` | 160      | 2.25       | a fill layer under the ink, `transform="translate(4 4)"`  |
| checkin | `0 0 64 44`   | 64 × 44  | 1.8        | a fill layer under the ink, no offset                     |
| thread  | `0 0 48 48`   | 40       | 1.6        | one stroke layer at 2 over the ink, in the agent's colour |

One `<svg aria-hidden="true">` with exactly two layers; the design system's illustration lint checks it:

- `<g data-layer="ink">`: `fill="none" stroke="currentColor"`, the family's width, round caps and joins.
- `<g data-layer="accent">`: painted only with `var(--illustration-accent)`. Its tone is `data-tone` on
  the root: the hue the subject has in the product, or `agent` for a thread drawing.
- The layer owns paint, width, opacity and transform; a shape sets only geometry and
  `stroke-dasharray`.
- At most 24 shapes, usually 6–14. No text, gradients, images, patterns, masks, `<use>`, styles, scripts
  or colour literals.
- **Sketch only:** both layers sit inside `<g filter="url(#vs-sketch)">`, the shared wobble. Draw clean
  geometry; the generator bakes the wobble into the paths for web and phone.

Leave a little air inside the viewBox. The accent covers about 15% of the drawing: one object, not the
scene.

**A sketch's movement.** Pick one object the words are about (the plane, the flag, the tick), never the
whole scene. Mark its shapes in both layers `data-move=""` (split a path if the object shares one), and
give the drawing an entry in `registry/illustrations/motion.json`: `at`, the pivot in the viewBox (a
hinge, a base, a centre); `dur`, one cycle in seconds (9 to 11); `keys`, `[share of the cycle, pose]`
from `[0, {}]` to `[1, {}]`, the gesture about two seconds in and under a second and a half long. A pose
moves by `x`, `y` (at most about 6), turns by `r` degrees (at most about 16), scales by `sx`, `sy`
(0.5 to 1.2) and fades by `o`. A hop, a nod, a lift, a pulse or a flicker; nothing that spins or
travels across the drawing.

Run the illustration lint, then capture the drawing light and dark, at its use size and at 48 px, beside
its family's reference, at rest and at the gesture's fullest pose. A new drawing ships only with those
captures.

## Review

A drawing that fails one of these is redrawn, not patched with a style:

- **Silhouette:** it reads at 48 px in one colour, with the accent off.
- **Family:** the name has the family's prefix; stroke weight, corner softness and density match the
  reference.
- **One accent:** one object carries colour, on the family's side of the ink.
- **Honest subject:** the module or moment the words name; no decorative sparkle, people or brand marks.
- **Both themes:** the ink holds contrast in light and dark, and the dark accent is quiet.
- **Quiet movement:** one object moves, it reads as the same object at its fullest pose, and the
  drawing at rest (reduced motion) is complete.
