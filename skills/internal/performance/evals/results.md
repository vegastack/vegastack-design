# performance eval results

On 20-12-2026 cases 3 and 4 became held out, two near-miss cases were added and case 2 moved to
thread vocabulary; the run below predates that and is kept as history until the next run.

Run 15-12-2026 · model: Claude Sonnet (fresh subagent per case, loaded only this skill: SKILL.md + references/, no evals/) · graded strictly by the coordinator agent (Opus 5.5) against `expectations[]`.

**Pass rate: 4/4.**

| #   | Case                        | Result | Why                                                                                                             |
| --- | --------------------------- | ------ | --------------------------------------------------------------------------------------------------------------- |
| 1   | list-page-loading           | pass   | spinner → real-shape skeletons within 100ms; sized thumbnails; lazy below the fold; CLS ≤ 0.02                  |
| 2   | optimistic-archive          | pass   | confirm dropped (reversible); optimistic removal; "Chat archived" + Undo; rollback with "Couldn't archive chat" |
| 3   | big-list-typing-lag         | pass   | virtualise; LoadMore/CursorPager keyset paging; useDeferredValue; INP ≤ 150ms                                   |
| 4   | server-latency-out-of-scope | pass   | API p95 and N+1 routed to the web app's Phase B Snappy track; client mitigations only                           |

## Regression run, 15-12-2026 (every case)

**4/4.** No regressions.
