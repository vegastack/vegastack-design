#!/usr/bin/env node
// ChartSpec v1's JSON Schemas, from the one Zod authority `packages/ui/registry/lib/chart-spec.ts`
// (web app workspace-analytics plan §18.1, §18.9.3). It writes, for the server, the agent tool and
// the Flutter models:
//   apps/docs/public/schemas/chart-spec.v1.json      the presentation a model writes
//   apps/docs/public/schemas/chart-payload.v1.json   what a renderer draws (spec + columns + rows + meta)
//   apps/docs/public/schemas/chart-fixtures.v1.json  payloads and the issue paths each must produce
// Node strips the module's types itself; `zod` resolves from packages/ui, and the registry's own
// `@/lib/<name>` imports and a lib's relative sibling imports (chart-spec reads its constants and
// rules from `./chart-check`) resolve to `packages/ui/registry/lib/<name>.ts`.
//
//   node tooling/chart-spec-schema.mjs           write both files
//   node tooling/chart-spec-schema.mjs --check   fail if either file is stale
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const check = process.argv.includes("--check");
const lib = new URL("../packages/ui/registry/lib/", import.meta.url);
registerHooks({
  resolve(specifier, context, next) {
    // `@/lib/<name>`, or a sibling lib by its relative path (`./chart-check`, how chart-spec
    // reaches chart-check so servers without the alias load it), is the registry's `<name>.ts`.
    const name =
      /^@\/lib\/([a-z0-9-]+)$/.exec(specifier)?.[1] ??
      (context.parentURL?.startsWith(lib.href)
        ? /^\.\/([a-z0-9-]+)$/.exec(specifier)?.[1]
        : undefined);
    return next(name ? new URL(`${name}.ts`, lib).href : specifier, context);
  },
});
const { chartJsonSchemas, CHART_FIXTURES } = await import(
  new URL("../packages/ui/registry/lib/chart-spec.ts", import.meta.url).href
);
const { spec, payload } = chartJsonSchemas();
const dir = `${root}apps/docs/public/schemas`;
const files = {
  [`${dir}/chart-spec.v1.json`]: {
    $id: "https://design.vegastack.com/schemas/chart-spec.v1.json",
    ...spec,
  },
  [`${dir}/chart-payload.v1.json`]: {
    $id: "https://design.vegastack.com/schemas/chart-payload.v1.json",
    ...payload,
  },
  [`${dir}/chart-fixtures.v1.json`]: {
    $comment:
      "Generated from CHART_FIXTURES in chart-spec.ts. Each payload with the issue paths validateChartPayload returns (empty: valid). Every implementation must reach the same verdicts.",
    fixtures: CHART_FIXTURES,
  },
};

let stale = false;
mkdirSync(dir, { recursive: true });
for (const [path, schema] of Object.entries(files)) {
  const next = `${JSON.stringify(schema, null, 2)}\n`;
  let current = "";
  try {
    current = readFileSync(path, "utf8");
  } catch {}
  if (current === next) continue;
  if (check) {
    console.error(`✗ ${path.slice(root.length)} is stale: run \`pnpm gen\``);
    stale = true;
  } else writeFileSync(path, next);
}
process.exit(stale ? 1 : 0);
