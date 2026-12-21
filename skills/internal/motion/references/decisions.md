# Mechanisms and worked decisions

## Which mechanism

| Need                                            | Mechanism                                                                                                             |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| An overlay or disclosure opens and closes       | Base UI lifecycle: CSS `transition-*` on `data-[starting-style]` / `data-[ending-style]`; reversible mid-flight       |
| An icon or label swaps (copied ✓, saved)        | Keyed presence: a React `key` tied to the state remounts it, its `motion-*` plays once                                |
| An effect must replay on demand (shake, draw)   | A class toggle with `animationend` cleanup; focused input keeps focus and caret                                       |
| A docked control appears at an edge (ActionBar) | `motion-dock-in` / `motion-dock-out`, a transition, no scale                                                          |
| A route changes                                 | `Shell routeKey`: `ShellMain` alone fades in (`page`, 4 px lift), no view transition; shared `name` for a title morph |

## Worked decisions (from the polish audit)

| Found                                                      | Decision                                                          |
| ---------------------------------------------------------- | ----------------------------------------------------------------- |
| Dialog and dropdown on `duration-100 zoom-95` (tw-animate) | `quick` / `quick-exit`, scale .98→1                               |
| Sheet on `150/200 ease-in-out`                             | `spring-sheet`                                                    |
| Toast on a 500ms literal `cubic-bezier`                    | `layout` in, `quick-exit` out                                     |
| Switch with `transition-all`                               | knob `translate` on `instant`; colour on `instant`                |
| Checkbox with `transition-none`                            | `motion-check` on the glyph                                       |
| Tabs indicator fades instead of sliding                    | `motion-indicator` on `--active-tab-*`                            |
| Task list animates entry only                              | `motion-list-insert` / `motion-list-remove`; Undo reinserts       |
| A count jumps                                              | `motion-number` with a `key`                                      |
| 500ms fades on docs Ask, specs step, notes section         | the matching token (`state` for a fold, `quick` for a popup)      |
| Side panel tweening `width`                                | translate an overlay or snap docked; `panel` in, `quick-exit` out |
| Hover lift (translateY -2px + shadow) on cards             | none; hover is a background fill only (MOT-20)                    |
| Celebration confetti when a task is done                   | strike then collapse; no celebration                              |
| List re-sorts animate after a filter change                | none: sort and filter results never animate                       |
| A spinner with a "…" text loop                             | `TextSpinner` (Strike/Pulse); under reduced motion a still `…`    |

## Phone

Flutter widgets use `AppMotion`, which re-exports the generated `DesignMotion` (durations, the
`spring-sheet` and `spring-drawer` springs as `SpringDescription`, loop periods; plus `flight` 420 for
Hero); no raw `Duration` literals (`scripts/check-motion.sh`); Hero for row → detail titles;
`AnimatedSwitcher` for counts; haptics only through `Haptics.*`, by moment from the haptics table.

## Review checklist

- Every duration and easing is a token; no `transition-all`.
- Only transform and opacity change.
- Exit shorter than enter.
- Nothing in the Never list moves.
- First visit staggers at most 8 at 20 ms, once; revisit and refresh are instant.
- Loops only where MOT-8 allows, paused off-screen.
- Reduced motion: only fades remain; nothing essential depends on motion.
