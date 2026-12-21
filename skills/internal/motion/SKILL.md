---
name: motion
description: How VegaStack moves — which motion token, spring or utility fits which interaction, what never animates, what may loop, reduced motion, and the choreography from page load to use (MOT-16, MOT-8, MOT-13). Covers springs for sheets and the drawer, hero-surface loops, stagger once, route changes with View Transitions, tooltip groups, list insert and remove, optimistic saves, skeleton swaps, number changes and the phone's motion tokens. Use when adding or reviewing any transition, animation, enter or exit, loop or route change; when a component hard-codes a duration, easing or transition-all; when something feels janky, slow, bouncy or lifeless; or when asked "how should this animate". Not for load speed or Web Vitals (performance) or for judging captures (vegastack-screen-review).
---

# Motion

**Motion happens where work happens**: a message leaves the composer, an agent's step settles, a row
is done, a sheet arrives. Everything else is still. The register rows are the authority (MOT-16 for
timings, MOT-8 for loops, MOT-13 for what may morph, MOT-5 for reduced motion, MOT-19 for live agent
states); the [motion foundation page](https://design.vegastack.com/docs/foundations/motion) shows
them running. This skill is the decision guide.

## Three laws

1. **Tokens only.** Durations, easings and springs come from motion tokens; `polish-raw-motion` and
   `chat-motion-tokens` in design-lint catch the rest. The old `duration-fast|base|slow` are gone.
2. **Transform and opacity.** Never tween width, height, top, left or margin. Size changes go through
   a View Transition (FLIP) or `interpolate-size`, never a hand-tweened height.
3. **Exits are faster than entries.** Every `X` has a shorter `X-exit`.

## Pick the token

| Interaction                        | Token or utility                                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Hover and press fills, icon colour | `duration-instant` (100 ms), `ease-standard`; a pressable surface wears `press` (scale .97)                        |
| Switch knob                        | knob `translate` on `instant`                                                                                      |
| Check glyph appearing              | `motion-check`                                                                                                     |
| Menu, popover, dialog              | `quick` (180) in on `enter`, `quick-exit` (120) out; scale .98→1                                                   |
| Tooltip                            | `quick`; in a group the first waits, its neighbours show at once (Base UI `data-instant` → `duration-0`)           |
| Sheet                              | `spring-sheet`                                                                                                     |
| Drawer (phone)                     | `spring-drawer`: the page behind scales to 0.92 with a 28 corner, the push-and-scale MOT-13 allows                 |
| Record side panel, peek            | `panel` in, `quick-exit` out; translate or snap, never tween width; mounts with `starting:` + `allow-discrete`     |
| Fold, chevron, Show more           | `state` (220) / `state-exit` (160)                                                                                 |
| Copy → check, Send ↔ Stop          | `motion-swap` (2 px blur and crossfade)                                                                            |
| Tabs, segmented controls           | `motion-indicator` (reads `--active-tab-*`)                                                                        |
| Row inserted or removed            | `motion-list-insert` / `motion-list-remove`; Undo reinserts with the same motion                                   |
| Optimistic save                    | no motion on success; `motion-pop-in` on the status glyph; rollback `motion-shake` and an error toast              |
| Skeleton → content                 | crossfade in place on the one skeleton clock; never a height jump                                                  |
| Toast                              | `layout` (280) in on `enter`, `quick-exit` out; swipe follows the finger                                           |
| Drag                               | lift on `instant`; settle on `spring`                                                                              |
| Changed number                     | `motion-number`, `tabular-nums`, remount with a `key`; no odometers                                                |
| Sent message                       | `motion-send`                                                                                                      |
| Streamed prose word                | `--duration-stream-word` fade, prose only                                                                          |
| Agent working or thinking          | `TextSpinner` (Strike for work, Pulse for thinking); a working line wears `text-working`                           |
| Route change                       | `<ViewTransition>` on the shell's main area only: `page` (200 ms) with a 4 px lift; the shell never moves or fades |
| Row actions                        | the ⋯ swaps in over the row's trailing fact on hover or focus (`ItemTrailing swap`); no box is reserved for it     |

## Loops (MOT-8)

Only loaders, live agent states (MOT-19) and hero surfaces loop. Periods are tokens:
`working-shimmer-period` 2.4 s, `skeleton-period` 1.6 s, `spin-period`, `breath-period`,
`hero-period` 18 s and `hero-conic-period` 14 s. A hero surface (`surface-aurora`,
`surface-conic`, `surface-grain-soft`) pauses off-screen (`data-offscreen`), under reduced motion and
in print; its moving parts are layers moved by `transform` only, over a solid tinted base, never an
animated gradient, filter or blend. A skeleton band is a layer moved by `transform`: no clock on the root and no fixed background, which repaint the whole page.

## Never animate

Page and history load, focus rings, selection, sort and filter results, scrolling, typing, streaming
code, tables and maths, polled refreshes, celebrations (confetti, bounces on completion), and the
exclusions MOT-13 lists. Completion is a state change. One moving thing per thread turn.

## Reduced motion (MOT-5)

`prefers-reduced-motion: reduce` keeps opacity fades and drops movement, globally in `base.css`.
Springs become fades, a route change becomes a crossfade, loops stop on a resting frame. Never
restate it per component (`restated-motion-reduce`); a JS-driven animation reads the token or
`usePrefersReducedMotion`.

A part that enters and leaves by a CSS transition (Base UI's starting and ending styles: `Sheet`,
`Drawer`, stacked toasts) marks its element `data-reduced-motion="fade"`. Under reduced motion it then
keeps only its opacity transition at its own duration and its travel goes to zero; without the
marker such a part snaps. Any new part that animates with CSS transitions carries it.

## Choreography from load to use

- **First visit**: lists stagger once, `stagger-step` 20 ms, at most 8 items (`motion-stagger` on
  `sibling-index()`, marked done with `data-stagger-done`). Revisits, back-navigation and refreshes are
  **instant**, no replay.
- **Data arriving later** crossfades into space reserved for it; nothing shifts.
- **Pending**: a spinner shows only after ~300 ms and then stays at least 500 ms
  (`useDelayedPending`), so fast actions never flash.
- **Using**: press gives `press`; completion strikes then collapses; Undo reverses with the same
  motion; an AI brief streams on first generation only.
- **Phone** mirrors with `DesignMotion` (re-exported by `AppMotion`): the same durations, the springs
  as `SpringDescription`, and haptics from the haptics table on commit moments only.

Mechanisms and worked decisions: [references/decisions.md](references/decisions.md).
Evals: [evals/evals.json](evals/evals.json).
