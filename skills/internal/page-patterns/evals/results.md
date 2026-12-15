# page-patterns eval results

Run 15-12-2026 · model: Claude Sonnet (fresh subagent per case, loaded only this skill: SKILL.md + references/, no evals/) · graded strictly by the coordinator agent (Opus 5.5) against `expectations[]`.

**Pass rate: 5/5 after one skill fix (first run 4/5).**

| #   | Case                      | Result          | Why                                                                                                                                                                                                                                                                                                   |
| --- | ------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | company-record-cluttered  | pass            | brief + ≤2 chips; boxes, counter strip and touchpoints merged; ≤4 tabs; essentials + More details, "—" hidden; faces + one meter; deals as PreviewCards; DS parts named                                                                                                                               |
| 2   | add-connection-form       | pass            | Drawer; paste URL/OpenAPI first with auto-detect; ChoiceCard tiles; live preview; sticky footer with next-step text                                                                                                                                                                                   |
| 3   | inbox-empty-and-detail    | **fail → pass** | Run 1 used "Create task" as the primary and hid Dismiss in ⋯ (expectation: canonical Confirm · Dismiss). Fix: added a "Proposed change" pattern (SKILL.md table + references/patterns.md) and a "Words in patterns" section. Re-run: Confirm primary, Dismiss ghost, item shown, ListError on failure |
| 4   | project-actions-placement | pass            | one primary (Post an update); Rename/Move/Copy link/Delete in ⋯; Share beside Watch and ☆; section-header actions                                                                                                                                                                                     |
| 5   | recent-list-reorders      | pass            | order held while visible, applied next visit or out of view, pinned fixed, current item visible, state persists                                                                                                                                                                                       |

Also fixed from run 1 of case 1 (not an expectation): it named a record tab "Files"; the canonical name is Library — now stated in "Words in patterns".
