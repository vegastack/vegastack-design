# Skills

Agent skills for the VegaStack design system, split by **audience**. This file is maintainer
documentation, not a skill — it is deliberately not a `SKILL.md`.

```
skills/internal/          consumed WHILE developing this repo. Never published.
packages/design/skills/   OUTPUT of this repo. Authored here and shipped inside @vegastack/design.
```

## Internal — maintainers of this repo

| Skill                                          | Use when                                                                                               |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [`component`](internal/component/SKILL.md)     | Adding a new component/hook/block, or changing or renaming an existing one                             |
| [`motion`](internal/motion/SKILL.md)           | Any transition, animation, loop or route change: tokens, springs, never-animate list, reduced motion   |
| [`performance`](internal/performance/SKILL.md) | Client-side snappiness: budgets, skeletons, optimistic updates, virtualisation, media sizing, prefetch |
| [`ds-review`](internal/ds-review/SKILL.md)     | Reviewing or auditing this repo: gates, rule triage, adversarial hunting, visual review discipline     |
| [`ds-release`](internal/ds-release/SKILL.md)   | Releasing: merge, watch the automatic release, recover, hand off to the apps                           |

## Public — downstream consumers

| Skill                                                                                   | Use when                                                                 |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [`vegastack-ui`](../packages/design/skills/vegastack-ui/SKILL.md)                       | Building product UI on VegaStack: parts, tokens, the quality bar         |
| [`vegastack-pages`](../packages/design/skills/vegastack-pages/SKILL.md)                 | Laying out a page: records, lists, forms, empty states, action placement |
| [`vegastack-words`](../packages/design/skills/vegastack-words/SKILL.md)                 | Writing or reviewing any string a person sees                            |
| [`vegastack-illustrations`](../packages/design/skills/vegastack-illustrations/SKILL.md) | Drawing, reviewing or placing an illustration                            |
| [`vegastack-phone`](../packages/design/skills/vegastack-phone/SKILL.md)                 | Building phone screens on the `lib/ds` widgets and `Design*` tokens      |
| [`vegastack-screen-review`](../packages/design/skills/vegastack-screen-review/SKILL.md) | Comparing captures of a screen with its design                           |
| [`vegastack-audit`](../packages/design/skills/vegastack-audit/SKILL.md)                 | Auditing a consumer app for alignment and drift                          |
| [`vegastack-setup`](../packages/design/skills/vegastack-setup/SKILL.md)                 | Setting up a project, adding components, registry auth, the phone pull   |

## How discovery works

Neither Claude Code nor Codex reads a bare `skills/` directory. Each reads its own surface, so every
skill is symlinked into both:

```
.claude/skills/<name>  →  ../../skills/internal/<name> or ../../packages/design/skills/<name>   # Claude Code
.agents/skills/<name>  →  ../../skills/internal/<name> or ../../packages/design/skills/<name>   # Codex
```

Both vendors document this, and both follow symlink targets — verified against primary sources, not
inferred:

| Agent       | Reads                                                                                                                                                | Symlinks                                                          |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Claude Code | `.claude/skills/<name>/SKILL.md`, plus `~/.claude/skills/` and nested `.claude/skills/` in subdirectories                                            | Follows the target; loads once even if reachable from two places  |
| Codex       | `.agents/skills/` at the repo root, the CWD, and parent dirs, plus `~/.agents/skills/` and `/etc/codex/skills` — explicitly **not** `.claude/skills` | "Supports symlinked skill folders and follows the symlink target" |

That is why one canonical skill plus two symlinks serves both, and why neither surface may be
dropped: removing `.agents/skills` makes every skill invisible to Codex, and removing
`.claude/skills` makes them invisible to Claude Code.

The invoked command name comes from the **directory name**, not the frontmatter — so `/component`,
`/ds-review`, `/ds-release`, `/vegastack-ui`.

Windows checkouts with `core.symlinks=false` will not get working symlinks. Consumers are unaffected:
the published path copies files rather than linking them.

## How public skills reach consumers

The public skills live in `packages/design/skills/**`, the one copy: they are authored there, and that
directory is listed in the package's `files`, so it ships inside the public `@vegastack/design` npm
package (`packages/design/test/skills-install.test.mjs` proves it with `npm pack --dry-run`). Consumers run:

```bash
npx --package=@vegastack/design vegastack-design skills install
```

They are committed source, not a build artifact, so they are present at `npm pack` time regardless
of build order.

## Rules

- **Edit internal skills under `skills/internal/` and public skills under `packages/design/skills/`.**
  There is no mirror; `.claude/skills/` and `.agents/skills/` are symlinks to both.
- **Public skills must not reference repo-internal paths** (`packages/`, `tooling/`, `apps/`,
  `docs/`, `.changeset/`). A consumer has none of those directories. `tooling/skill-lint.mjs`
  enforces this.
- **Public skill directories are `vegastack-`-prefixed**, so they cannot collide with a consumer's
  own skills. Internal ones are not, so they stay short to type.
- **Frontmatter follows the [Agent Skills spec](https://agentskills.io/specification)**: `name` and
  `description` are required, `license`/`compatibility`/`metadata`/`allowed-tools` are optional, and
  nothing else is valid — an agent silently ignores an unknown key, so lint has to catch it. `name`
  must equal the directory name, be ≤64 chars, and use single hyphens only. `description` is capped
  at 1024 chars.
- **The description carries every trigger.** Only the description is in context until the skill
  fires, so a "when to use this skill" section in the body is dead weight — put it in the
  description.
- **A change under `packages/design/skills/` needs a changeset** for `@vegastack/design`; it is
  consumer-visible.
- **The audit rule reference is gated against the linter** — the ids documented in
  `internal/ds-review/references/lint-rules.md` and the ids `tooling/design-lint.mjs` actually
  reports must match exactly, in both directions, and its "deleted" table may name no live rule.
- **Every skill ships evals.** `evals/evals.json` holds at least 4 cases: at least 2 held out
  (`"split": "holdout"`, never used while editing the skill) and at least 2 near-miss trigger cases
  (`"kind": "near-miss"`, prompts that must not load it). `skill_name` equals the directory.
- **One home per rule.** The rule register (`docs/plans/2026-09-18-shadcn-reset/decisions.md`) holds
  every design rule; a skill cites the row's ID. A skill line matching a row's text over 80% fails.
- **Retired skill names stay retired.** `packages/design/bin/skills.mjs` lists every public skill
  this package used to ship under another name (`RETIRED_SKILLS`); an install removes those copies
  from a consumer and nothing else. Add a name there when a public skill is renamed or deleted.
- **SKILL.md stays under 300 lines** in this repo (the spec allows 500); depth goes to `references/`,
  and a reference over 300 lines opens with a `## Contents` table. `skill-lint` enforces both.
