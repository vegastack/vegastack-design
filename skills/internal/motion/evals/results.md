# motion eval results

The cases were rewritten on 20-12-2026 for the refresh (springs, loops, stagger once, route changes,
tooltip groups) and gained held-out and near-miss cases; the run below predates them and is kept as
history until the next run.

Run 15-12-2026 · model: Claude Sonnet (fresh subagent per case, loaded only this skill: SKILL.md + references/, no evals/) · graded strictly by the coordinator agent (Opus 5.5) against `expectations[]`.

**Pass rate: 4/4.**

| #   | Case                             | Result | Why                                                                                                                       |
| --- | -------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------- |
| 1   | fix-hard-coded-overlays          | pass   | quick/quick-exit .98→1; layout in, state-exit out; layout/quick-exit for toast; switch knob on instant, no transition-all |
| 2   | task-complete-and-undo           | pass   | motion-check; strike then motion-list-remove; Undo with motion-list-insert; confetti declined                             |
| 3   | never-animate-and-reduced-motion | pass   | 1, 2, 4, 5 still; indicator via motion-indicator; count via motion-number + key; reduced motion collapses globally        |
| 4   | page-load-choreography           | pass   | stagger ≤5 enter-up/quick once; deals crossfade into reserved space; brief streams first time only; Back is instant       |

## Regression run, 15-12-2026 (every case)

**4/4.** No regressions.
