---
name: vegastack-setup
description: Set up a project on the VegaStack design system — install the public npm layer, wire the Tailwind v4 CSS and the provider, configure registry access, add or update components through the fail-closed integrity flow, override tokens, pull the design system into the Flutter phone app, and install the agent skills. Use when starting a project on VegaStack, adding or updating a registry component, fixing setup, registry-auth or integrity failures, wiring the provider, or running the phone pull. Not for choosing parts or writing UI (vegastack-ui) or auditing an app (vegastack-audit).
---

# Set up VegaStack

Once setup is done, use the `vegastack-ui` skill for day-to-day UI work.

## 1. Install the public layer

```bash
npm i @vegastack/design
```

No credentials needed. It pulls in `@vegastack/design-tokens` as a dependency and provides `cn()`,
the icon runtime, the Tailwind v4 preset, and the `vegastack-design` CLI.

**Invoking the CLI.** The bin is `vegastack-design` but the package is `@vegastack/design`, so a
bare `npx vegastack-design …` in a project that does not already have it installed would try to
fetch an unrelated, unscoped package from npm. Use the installed CLI so the project's lockfile
selects its approved version:

```bash
pnpm exec vegastack-design <command>
```

A standalone invocation must explicitly pin an approved `@vegastack/design` version; do not
resolve a different verifier version during the preflight/install/post-write sequence.

`@vegastack/ui` is private and is never installed downstream — components arrive by copy-in.

## 2. Tailwind v4 CSS

You must be on Tailwind v4.

```css
@import "tailwindcss";
@import "@vegastack/design/theme.css"; /* :root + .dark + the @theme inline bridge */
@import "@vegastack/design/base.css"; /* border-border, body bg, :focus-visible, pointer cursor
                                            on interactive controls, reduced-motion, and
                                            body { isolation: isolate } — see step 3 */
```

Or one import that bundles all of it plus tw-animate:

```css
@import "@vegastack/design/preset.css";
```

**No manual `@source` is required.** The preset already declares `@source` for the classes that live
inside the published builds — the icon runtime, and the compiled Toaster (its surface, stacking
and status-tint classes live in `@vegastack/ui/dist`, and Tailwind has to be told to generate them).
Your own application and component source is scanned by Tailwind as usual.

## 3. Configure registry access

Components come from a private registry behind Cloudflare Access service tokens.

If the project has no `components.json` yet, create one first — pick the **base** style, never
`radix`, because VegaStack components are Base UI:

```bash
pnpm dlx shadcn@4.21.0 init --base base
```

Then add the registry block to `components.json`:

```json
{
  "registries": {
    "@vegastack": {
      "url": "https://design.vegastack.com/r/{name}.json",
      "headers": {
        "CF-Access-Client-Id": "${CF_ACCESS_CLIENT_ID}",
        "CF-Access-Client-Secret": "${CF_ACCESS_CLIENT_SECRET}"
      }
    }
  }
}
```

Store credentials in your secret manager or ignored `.env.local`. The installed verifier loads
only `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET` from `.env` then `.env.local`; an existing
process value wins. Registry origin and signer overrides are accepted only from the operator's
process environment, never a checkout-local dotenv file. Do not source the whole dotenv file.

Configure this registry before the first provider/component add. Inspect before writing anything:

```bash
pnpm dlx shadcn@4.21.0 add @vegastack/button --dry-run
```

External and client projects are **tokenless** — components are copied in during development, and
the shipped application holds zero VegaStack credentials.

## 4. Wrap the app root in the provider

Install `provider` using the complete fail-closed procedure in step 5 before adding this wrapper.

This copies `VegaStackProvider` and `useVegaStackTheme` into your project, composing the `toast`
Toaster item.

```tsx
import { VegaStackProvider } from "@/components/ui/provider";

// <html suppressHydrationWarning>  — next-themes mutates it
<body className="isolate">
  <VegaStackProvider>{children}</VegaStackProvider>
</body>;
```

It bundles theme (next-themes, class-based dark), the Base UI toast stack, and the tooltip and
direction providers.

**The `isolate` is required, not cosmetic.** Overlay components (Dialog, Drawer, Popover, Tooltip,
Select, menus) portal to `<body>` and depend on a root stacking context to render above page
content. Get it from `@vegastack/design/base.css` (which sets `body { isolation: isolate }`) or by
putting `className="isolate"` on your `<body>` yourself. Without it, popups can render _under_ app
chrome or mis-position in stacking-context-heavy layouts.

**Stop iOS focus zoom.** iOS Safari zooms into any focused field under 16px. `base.css` renders
text-entry controls at 16px at least on touch pointers and keeps a larger size (give it with a
`text-*` step, not a number); also cap the viewport's scale, which stops focus zoom
while pinch-zoom keeps working on iOS. In Next.js, in the root layout:

```tsx
import type { Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};
```

## 5. Add a component (fail-closed, three steps)

This is the only safe way to add a component. Do not collapse it to a bare `shadcn add`: that leaves
a time-of-check/time-of-use gap, because `shadcn add` re-fetches the item after any preflight.

```bash
# Create a private directory and choose a NEW file path inside it. The verifier refuses an
# existing path or a symlink rather than overwriting or following it.
DIR="$(mktemp -d "${TMPDIR:-/tmp}/vegastack-verify.XXXXXX")"; ITEM="$DIR/button.json"

# 1) PRE-WRITE — verify signature + hash, and save the trusted bytes for step 3.
pnpm exec vegastack-design verify --save "$ITEM" button

# Retain the verified digest in the parent shell BEFORE shadcn or dependency code runs.
EXPECTED="$(node -e 'process.stdout.write(JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8")).meta.integrity)' "$ITEM")"

# 2) COPY-IN — shadcn writes the files, rewriting import aliases per your components.json.
pnpm dlx shadcn@4.21.0 add @vegastack/button

# 3) POST-WRITE — prove the copied files match the SAVED item. Exits 1 on any tampering.
pnpm exec vegastack-design verify \
  --post-write --item "$ITEM" --expected-integrity "$EXPECTED" --target-dir .
```

Add `--hash-only` to step 1 only for local development or before the signed manifest is deployed —
it skips `cosign` and therefore does **not** prove provenance.

What each step guarantees, what it deliberately does not, and every flag and environment variable:
[references/registry-integrity.md](references/registry-integrity.md).

## 6. Override tokens

One file, one variable, and every component repaints in both themes:

```css
:root {
  --primary: oklch(0.55 0.2 264);
}
```

Never override a `--color-*` variable — that is the build-inlined bridge, not the runtime contract.

## 7. Stay current

Copy-in means no automatic updates.

```bash
pnpm exec vegastack-design check-updates    # ⬆ update · ≈ drift · ✓ up to date
```

Then per stale component: `pnpm exec shadcn add @vegastack/<name> --diff` to review, and apply it with
the full step 1 → 3 flow again (a fresh pre-write `verify --save`, the `--overwrite` copy-in, the
post-write verification against that new payload). An old saved payload no longer matches. Details and CI wiring:
[references/registry-integrity.md](references/registry-integrity.md).

Add the Renovate preset `github>VegaStack/renovate-config` so additive token bumps arrive as PRs.

## 8. Phone (Flutter)

The phone app takes the design system as a contract, not as code: tokens, illustrations, haptics,
the component contract and the `vegastack-phone` skill arrive as generated files. One script pulls
them all:

```bash
scripts/pull-design-system.sh                  # the version pinned in the script
scripts/pull-design-system.sh --from <build>   # an unreleased design-system build, for local work only
```

It pins one release, reads that release's `phone-manifest.json` from `@vegastack/design-tokens`
(every artifact with its package, version and destination), copies each listed file into place
(`lib/theme/design_*.dart`, `lib/ds/contract.g.dart`, the illustrations), merges the retired names
into `scripts/retired_names.json`, then runs the chart-spec and face-spec checks. Never edit a
pulled file by hand; change it in the design system and pull again. Widgets live in `lib/ds`, named
`App` + the web name; the `vegastack-phone` skill covers them.

## 9. Install the agent skills

```bash
pnpm exec vegastack-design skills install
```

Writes the public VegaStack skills into `.claude/skills/` and `.agents/skills/`, and removes the
skill directories this package used to ship under older names (`vegastack-brand`,
`vegastack-design-system`, `vegastack-design-audit`, `vegastack-consume`). It never touches a skill
it did not ship. Re-run it after each design-system update so the skills match the components.
