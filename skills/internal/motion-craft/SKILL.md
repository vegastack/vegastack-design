---
name: motion-craft
description: How VegaStack moves (decision MOT-16, design language L6 and L23) as a decision guide — which motion token and utility for which interaction, what never animates, reduced motion, and the choreography from page load to use. Use when adding or reviewing any transition, animation, enter or exit, sliding indicator, list insert or remove, optimistic save, skeleton swap, toast, drag, route change or number change; when a component hard-codes a duration, easing or transition-all; when something feels janky, slow, bouncy or lifeless; or when asked "how should this animate".
---

# Motion craft

**Motion happens where work happens** (L6): a message leaves the composer, an agent's step settles, a
row is done, a drawer arrives. Everything else is still. The authority is MOT-16 and the
[motion foundation page](https://design.vegastack.com/docs/foundations/motion); this skill is the
decision guide.

## Three laws

1. **Tokens only.** Every duration and easing reads a motion token. No `duration-[…]`, no numeric
   `duration-150`, no literal `cubic-bezier`, no `transition-all` (design-lint enforces it).
2. **Transform and opacity only.** Never tween width, height, top, left or margin. The one exception
   is a collapse via `grid-template-rows` inside `motion-list-remove`.
3. **Exits are faster than entries.** Every `X` has an `X-exit` that is shorter.

## Pick the token

| Interaction                         | Token / utility                                                                                                                                      |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hover and press fills, icon colour  | `duration-instant` (100ms), `ease-standard`; press = 1px nudge, no scale, no lift                                                                    |
| Switch knob                         | `duration-instant`                                                                                                                                   |
| Check glyph appearing               | `motion-check` (scale .9→1 + opacity on `quick`/`enter`)                                                                                             |
| Menu, popover, tooltip              | `quick` (160) in on `enter`, `quick-exit` (120) out; scale .98→1, 4px from trigger                                                                   |
| Dialog and its backdrop             | `quick` / `quick-exit`, scale .98→1                                                                                                                  |
| Drawer, sheet                       | `layout` (280) in on `enter`, `state-exit` (160) out; phone bottom drawer rises                                                                      |
| Record side panel, peek             | `panel` (120) in, `quick-exit` out; translate or snap, never tween width                                                                             |
| Fold, chevron, Send↔Stop, Show more | `state` (220) / `state-exit` (160)                                                                                                                   |
| Tabs, segmented controls            | one sliding indicator, `motion-indicator` on Base UI's `--active-tab-*`                                                                              |
| Row inserted / removed              | `motion-list-insert` / `motion-list-remove`; Undo reinserts with the same motion                                                                     |
| Optimistic save                     | no motion on success; `motion-pop-in` on the status glyph; rollback `motion-shake` + error toast                                                     |
| Skeleton → content                  | `motion-stagger` crossfade in place, never a height jump                                                                                             |
| Toast                               | `layout` in on `enter`, `quick-exit` out; swipe follows the finger                                                                                   |
| Drag                                | lift with shadow on `instant`; settle on `spring` (the only sanctioned spring)                                                                       |
| Changed number                      | `motion-number` (fade + 4px rise on `quick`), `tabular-nums`, remount with a `key`; no odometers                                                     |
| Sent message                        | `motion-send` (8px rise on `state`)                                                                                                                  |
| Streamed prose word                 | `--duration-stream-word` (180) fade, prose only                                                                                                      |
| Agent working / thinking            | `TextSpinner` bolt (Strike for work, Pulse for thinking) on its loader tokens                                                                        |
| Route change                        | React `<ViewTransition>` + Link `transitionTypes`; crossfade on `quick`; record title morphs from its list row; no directional slides on desktop web |
| Row actions reveal                  | opacity on `instant`; always visible on a coarse pointer; the box never collapses                                                                    |

## Never animate

Page and history load, focus rings, selection, sort and filter results, scrolling, typing, streaming
code, tables and maths, layout properties, polled refreshes, celebrations (confetti, bounces on
completion). Completion is a state change, not a party. One moving thing per chat turn.

## Reduced motion

`prefers-reduced-motion: reduce` collapses every duration globally (base.css); fades are what
remains meaningful. Route transitions keep only the crossfade. Never re-implement motion in JS that
ignores the media query; a JS-driven animation reads the token (which is 0 under reduced motion) or
checks `matchMedia`.

## Choreography from load to use (L23)

- **First visit**: sections settle in once — stagger ≤ 5 items, `enter-up` on `quick`. Revisits and
  back-navigation: **instant**, no replay.
- **Data arriving later** crossfades in place; reserved space means nothing shifts.
- **Using**: hover reveals row actions; press gives the 1px nudge; completion strikes then collapses;
  Undo reverses with the same motion; the AI brief streams on first generation only.
- **Phone** mirrors with implicit animations on `AppMotion` tokens and haptics on commit actions only.

Details, mechanisms and worked decisions: [references/decisions.md](references/decisions.md).
Evals: [evals/evals.json](evals/evals.json).
