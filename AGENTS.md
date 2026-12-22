# AGENTS.md — vegastack-design

VegaStack's design system: shadcn `base-nova` (Base UI + Tailwind v4) with OKLCH semantic tokens, shipped as two public npm packages (`@vegastack/design`, `@vegastack/design-tokens`) and a private, Sigstore-signed shadcn registry at `design.vegastack.com/r/*`. This file holds the always-on rules and the map; `node tooling/agent-docs.mjs` (lint) holds its budget.

- **[`docs/RUNBOOK.md`](docs/RUNBOOK.md)**: how to change, check, review, release, deploy, recover and pull into an app. The one procedure document.
- **[`docs/decisions.md`](docs/decisions.md)**: locked decisions, sanctioned dependency exceptions, the build rules with their rationale. Read the sections an area covers before touching it.
- **Skills:** maintainer skills in `skills/internal/`, public ones authored in `packages/design/skills/`; each linked into `.claude/skills/` and `.agents/skills/` (`tooling/skill-lint.mjs` checks). A new top-level skills directory needs a Claude Code restart.

Versions: ask, don't recall: `npm view @vegastack/design version` (consumers) and `node -p "require('./packages/design/package.json').version"` (this tree).

For a new app or a refreshed mark, follow the [connection logo checklist](docs/connection-logos.md).

## Operator review policy

<!-- operator-review-policy: codex-reviews -->

Independent reviews use Codex (cross-agent) in this project. Dispatch `codex exec -s read-only … < /dev/null`. If Codex is unavailable, say so and use a Claude subagent review instead; never skip the review.

## Authorization

- **Operator, 8 October 2026:** reviewed PRs (CI green, review per policy) merge into `main` without a per-change ask, and a merge releases (npm publish, registry and docs deploy) so consuming apps can pull it.
- **Always stop for MK:** secrets, Cloudflare Access or auth policy, workflow permission expansion, runner trust, destructive data, version reversal, a new sanctioned dependency, a new row on the shadcn-reset decision register (never invent an ID; `A11Y-14`/`A11Y-15` are burned, and lint refuses them), and a shadcn CLI version move.
- A rule here that conflicts with a skill or the code: the enforcing script wins over prose, then the more specific skill. Fix the loser in the same PR.

## Truth hierarchy

1. The source and the scripts that enforce it (`vendor/shadcn/4.21.0/`, `packages/ui/registry/**`, `packages/ui/upstream/**`, `tooling/*`). Prose that disagrees with a gate is a bug in the prose.
2. Machine authorities: `packages/ui/registry.json`, `packages/ui/component-contracts.json`, `packages/ui/upstream/decisions.json` (+ `packages/ui/upstream/exception-map.json`, `packages/ui/upstream/ours.json`, `packages/ui/upstream/excluded.json`). Never quote a count from prose; run the command.
3. Official docs for the installed versions; then `design.md` (the doctrine, `pnpm design:sync:check`); then this file and skills. `docs/plans/`, `docs/audits/`, `docs/ledger/`, `docs/research/`, `docs/archive/` are point-in-time records, never current behaviour.

## The five non-negotiables

1. **Edit the canonical source only.** A component shadcn ships is `vendor/shadcn/4.21.0/ui/<name>.tsx` verbatim plus an approved patch naming an **ours** decision ID; a difference with no decision row is a stop-and-ask.
2. **Semantic tokens only** in component source; status ink per A11Y-13 (`tooling/contrast-check.mjs`).
3. **Server-safe by default:** `'use client'` only at the lowest interactive leaf.
4. **Never hand-edit a generated file:** change its authority and run `pnpm gen` (the pre-commit hook does; CI fails if it would still change the tree). Authorities and outputs: `docs/RUNBOOK.md` § 3a.
5. **One edit point per change:** source, preview, MDX page and changeset travel together; `design.md`, skills and docs move in the same PR as the behaviour they describe.

Build rules, enforced by `design-lint` and the verify scripts, with detail in `docs/decisions.md` § Build rules: no focus rings (FOC-13, FOC-14); corners are roles (BRD-12); stock type sizes, no arbitrary sizes or uppercase (TYP-7, TYP-15); `z-50` overlays (OVL-15); motion tokens only, no `transition-all` (MOT-16); CVA, `cn()`, `data-*` state, ref-as-prop, Base UI `render`; `min-w-0` on truncating flex children, targets ≥24px; WCAG 2.2 AA (one `a11y-sweep` over the previews); tests hold invariants only (DOC-13); JSDoc plus `@example` on our components; only sanctioned dependencies.

## Task router

| You are about to…                          | Do this                                                                                                                            |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Add or change a component, hook or block   | `component` skill (first question: does upstream ship it?)                                                                         |
| Review or audit                            | `ds-review` skill (a consumer app: `vegastack-audit`; captures: `vegastack-screen-review`)                                         |
| Release, deploy, recover, pull into an app | `docs/RUNBOOK.md` (the `ds-release` skill points there)                                                                            |
| A red CI run                               | the named failing stage; `docs/RUNBOOK.md` § What CI runs                                                                          |
| Runners, schedules, cross-repo CI          | [web's `docs/ci-architecture.md`](https://github.com/vegastack/vegastack-ai-platform-web-app/blob/develop/docs/ci-architecture.md) |
| Write a docs page                          | `design.md` § Docs canon, `docs/decisions.md` § Docs authoring                                                                     |
| "Why does this differ from shadcn?"        | `packages/ui/upstream/decisions.json`                                                                                              |

Repo map: `docs/RUNBOOK.md` § 3a. Commits use a conventional prefix (`commit-msg` hook). Never `git stash` here; use a worktree.
