---
name: vegastack-setup
description: Set up a project on the VegaStack design system — install the npm layer, wire the Tailwind v4 CSS and the provider, configure registry access, add or update components through the fail-closed integrity flow, override tokens, pull the design system into the Flutter phone app, and install the agent skills. Use when starting a project on VegaStack, adding or updating a registry component, or fixing setup, registry-auth or integrity failures. Not for choosing parts or writing UI (vegastack-ui) or auditing an app (vegastack-audit).
---

# Set up VegaStack

In this order for a new project. Adding or updating a component is step 5.

## 1. Install the public layer

```bash
pnpm add @vegastack/design
```

No credentials needed. It brings `@vegastack/design-tokens`, `cn()`, the icon runtime, the Tailwind v4
preset and the `vegastack-design` CLI. Run the CLI with `pnpm exec vegastack-design <command>` so the
lockfile picks its version: a bare `npx vegastack-design` in a project without it fetches an unrelated
package from npm. `@vegastack/ui` is private and never installed downstream; components are copied in.

## 2. Tailwind v4 CSS

```css
@import "tailwindcss";
@import "@vegastack/design/theme.css"; /* :root, .dark and the @theme inline bridge */
@import "@vegastack/design/base.css"; /* page defaults, focus, reduced motion, body isolation */
```

Or `@import "@vegastack/design/preset.css";`, which bundles all of it with tw-animate. Don't add a
`@source` for the packages: the preset declares its own.

## 3. Registry access

Components come from a private registry behind Cloudflare Access service tokens. With no
`components.json` yet, create one with the **base** style (the components are Base UI, not Radix):

```bash
pnpm dlx shadcn@4.21.0 init --base base
```

Then add the registry to `components.json`:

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

Keep the two values in the secret manager or an ignored `.env.local`, never in git. The verifier reads
only those two from `.env` then `.env.local`, and a process value wins, so don't source the whole file.
They are for development only: the shipped app holds no VegaStack credentials.

Check access without writing: `pnpm dlx shadcn@4.21.0 add @vegastack/button --dry-run`.

## 4. The provider

Add `provider` with step 5, then wrap the app root once:

```tsx
import { VegaStackProvider } from "@/components/ui/provider";

// <html suppressHydrationWarning>: next-themes changes it
<body className="isolate">
  <VegaStackProvider>{children}</VegaStackProvider>
</body>;
```

It carries the theme, toasts, tooltips and direction. The overlays portal to `<body>` and need its
stacking context to render above the page: `isolate` (or `base.css`, which sets it) is required.

iOS Safari zooms into a focused field under 16px. `base.css` keeps fields at 16px on touch; also cap the
viewport's scale in the root layout, which leaves pinch-zoom working on iOS:

```tsx
import type { Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};
```

## 5. Add a component (fail-closed, three steps)

Use all three steps every time. A bare `shadcn add` fetches the item again after any check, so what it
writes may not be what was verified.

```bash
# A private directory and a NEW file path in it: the verifier refuses an existing path or a symlink.
DIR="$(mktemp -d "${TMPDIR:-/tmp}/vegastack-verify.XXXXXX")"; ITEM="$DIR/button.json"

# 1) PRE-WRITE: verify the signature and hash, and save the trusted bytes for step 3.
pnpm exec vegastack-design verify --save "$ITEM" button

# Keep the verified digest in the parent shell BEFORE shadcn or dependency code runs.
EXPECTED="$(node -e 'process.stdout.write(JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8")).meta.integrity)' "$ITEM")"

# 2) COPY-IN: shadcn writes the files, rewriting import aliases per components.json.
pnpm dlx shadcn@4.21.0 add @vegastack/button

# 3) POST-WRITE: prove the copied files match the SAVED item. Exits 1 on any difference.
pnpm exec vegastack-design verify \
  --post-write --item "$ITEM" --expected-integrity "$EXPECTED" --target-dir .
```

When a step fails, or to configure another registry or signer, read
[references/registry-integrity.md](references/registry-integrity.md).

## 6. Update components

```bash
pnpm exec vegastack-design check-updates    # ⬆ update · ≈ drift · ✓ up to date · ? not in registry
```

Per stale component: review with `pnpm dlx shadcn@4.21.0 add @vegastack/<name> --diff`, then run step 5
again with a new `verify --save` and `--overwrite` on the copy-in. An old saved item no longer matches.
In CI, `check-updates --fail-on-update` exits 1 on an update or drift. The Renovate preset
`github>VegaStack/renovate-config` brings token updates as PRs.

## 7. Override tokens

Set the runtime variable and every component repaints:

```css
:root {
  --primary: oklch(0.55 0.2 264);
}
```

Not a `--color-*` variable: that is the bridge, inlined at build time.

## 8. Phone (Flutter)

```bash
scripts/pull-design-system.sh                  # the version pinned in the script
scripts/pull-design-system.sh --from <build>   # an unreleased build, for local work only
```

The script reads the release's `phone-manifest.json`, which decides what is copied where: tokens
(`lib/theme/design_*.dart`), `lib/ds/contract.g.dart`, the illustrations, haptics and the
`vegastack-phone` skill. It then merges the retired names and runs the spec checks. Pulled files are
never edited by hand: change them in the design system and pull again.

## 9. Agent skills

```bash
pnpm exec vegastack-design skills install
```

Writes the VegaStack skills into `.claude/skills/` and `.agents/skills/` and removes the ones this
package shipped under older names (`vegastack-brand`, `vegastack-design-system`,
`vegastack-design-audit`, `vegastack-consume`). It doesn't touch the project's own skills. After each
design-system update run it with `--force`: without it the install stops at the first changed file. That
overwrites local edits to these skills, so keep project guidance in a skill of its own.
