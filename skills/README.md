# Skills

Agent skills for the VegaStack design system, split by **audience**. This file is maintainer
documentation, not a skill — it is deliberately not a `SKILL.md`.

```
skills/internal/          consumed WHILE developing this repo. Never published.
packages/design/skills/   OUTPUT of this repo. Authored here and shipped inside @vegastack/design.
```

## Internal — maintainers of this repo

| Skill                                              | Use when                                                                                                     |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [`component`](internal/component/SKILL.md)         | Adding a new component/hook/block, or changing an existing one                                               |
| [`review`](internal/review/SKILL.md)               | Reviewing or auditing this repo — gates, rule triage, adversarial hunting, visual review discipline          |
| [`ship`](internal/ship/SKILL.md)                   | Releasing: merge, watch the automatic release, recover, hand off to apps                                     |
| [`ui-copy`](internal/ui-copy/SKILL.md)             | Writing or reviewing any string a person sees: voice, words, templates, the Never list                       |
| [`craft-review`](internal/craft-review/SKILL.md)   | Judging UI captures: the design language L1–L31, the micro-craft checklist, capture method, report           |
| [`page-patterns`](internal/page-patterns/SKILL.md) | Laying out a page: records, lists, forms, empty tiers, densities, action placement, stable navigation        |
| [`motion-craft`](internal/motion-craft/SKILL.md)   | Any transition or animation: MOT-16 tokens per interaction, never-animate list, reduced motion, choreography |
| [`performance`](internal/performance/SKILL.md)     | Client-side snappiness: budgets, skeletons, optimistic updates, virtualisation, media sizing, prefetch       |

## Public — downstream consumers

| Skill                                                                                   | Use when                                               |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| [`vegastack-design-system`](../packages/design/skills/vegastack-design-system/SKILL.md) | Building product UI on VegaStack                       |
| [`vegastack-consume`](../packages/design/skills/vegastack-consume/SKILL.md)             | Setting up a project, adding components, registry auth |
| [`vegastack-design-audit`](../packages/design/skills/vegastack-design-audit/SKILL.md)   | Auditing a consumer app for alignment and drift        |
| [`vegastack-brand`](../packages/design/skills/vegastack-brand/SKILL.md)                 | Marketing identity — a stub until assets land          |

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
`/review`, `/ship`, `/vegastack-design-system`.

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
  at 1024 chars, and `SKILL.md` should stay under 500 lines with detail in `references/`.
- **The description carries every trigger.** Only the description is in context until the skill
  fires, so a "when to use this skill" section in the body is dead weight — put it in the
  description.
- **A change under `packages/design/skills/` needs a changeset** for `@vegastack/design`; it is
  consumer-visible.
- **The audit rule reference is gated against the linter** — the ids documented in
  `internal/review/references/lint-rules.md` and the ids `tooling/design-lint.mjs` actually
  reports must match exactly, in both directions.
