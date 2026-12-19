---
name: ds-release
description: Release the VegaStack design system — merge a reviewed green PR, which releases by itself (version commit, npm OIDC publish, signed registry and docs deploy, production probe), recover a failed stage, and hand the release to the web, desktop and phone apps. Use when asked to release, publish or deploy the design system, write a changeset, or recover a failed release in the vegastack-design repo. Not for shipping a consuming app (the app's own workflow), reviewing the change first (ds-review) or setting up a consumer (vegastack-setup).
---

# Release the design system

The procedure is [`docs/RUNBOOK.md`](../../../docs/RUNBOOK.md); follow §§ 3–8 there and do not restate it
here. This skill only adds the release checklist:

1. The PR carries a changeset that bumps `@vegastack/ui` (the registry version; a release without it is
   refused) and every public package whose source changed, with one section marker
   ([references/changelog-format.md](references/changelog-format.md)).
2. UI changes were inspected in light/dark, narrow/wide, with their states
   ([references/visual-review.md](references/visual-review.md)).
3. CI is green and the review (Codex per policy) is resolved; merge the PR.
4. Watch `release.yml` and the deploy to a terminal state (`gh run watch`); a successful dispatch is not
   completion.
5. Read back `npm view @vegastack/design version`, `npm view @vegastack/design-tokens version` and the deploy
   probe; report the merged SHA, versions and probe result.
6. Hand the release to the apps: the web and desktop bot pull PRs (`pnpm ds:pull`), and the phone's
   `scripts/pull-design-system.sh` with the new version pinned. On the phone the release's
   `phone-manifest.json` (in `@vegastack/design-tokens`) decides which artifacts are copied and
   where; the script merges the retired names and runs the spec checks. In every app a pulled copy
   is never edited by hand: a fix goes into the design system and ships in the next release.

Never publish by hand: npm publication is CI-only, token-free OIDC. Recovery and its three-strike stop are in
RUNBOOK § 8.
