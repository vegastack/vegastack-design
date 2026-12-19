/**
 * Build-time link validation (fumadocs "Validate Links" integration, `next-validate-link`).
 *
 * Bootstrap: registers the fumadocs-mdx Node loader FIRST (the collections in `lib/collections.ts`
 * import `.mdx` files through the Macro API, which plain Node/tsx can't parse), then dynamically
 * imports the real check so the loader hook is active for every transitive import.
 *
 * Run: `pnpm --filter @vegastack/docs lint:links` (fail-closed; wired into the package lint).
 */
import { register } from "fumadocs-mdx/node";

register({ macro: { include: ["lib/collections.ts"] } });

await import("./lint-links-impl");
