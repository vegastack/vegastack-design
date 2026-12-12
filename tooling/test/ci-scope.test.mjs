// `tooling/ci-scope.mjs` decides whether a pull request runs the ~4.5 min real `shadcn add` proof.
// A false "unchanged" ships an unconsumable registry (releases deploy it before anything else checks
// it); a false "changed" only costs minutes. These cases pin which side each registry edit falls on.

import { describe, expect, it } from "vitest";

import {
  AFFECTS_CONSUME,
  AFFECTS_DOCS,
  AFFECTS_TOOLING,
  registryShapeChanged,
} from "../ci-scope.mjs";

const item = (overrides = {}) => ({
  name: "button",
  type: "registry:ui",
  title: "Button",
  description: "A button.",
  categories: ["actions"],
  dependencies: ["@vegastack/design"],
  registryDependencies: [],
  files: [
    {
      path: "registry/ui/button.tsx",
      type: "registry:ui",
      target: "components/ui/button.tsx",
    },
  ],
  meta: { version: "0.1.0" },
  ...overrides,
});
const registry = (...items) => ({
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "vegastack",
  homepage: "https://design.vegastack.com",
  items,
});

describe("registryShapeChanged", () => {
  it("ignores title, description, categories and meta", () => {
    expect(
      registryShapeChanged(
        registry(item()),
        registry(
          item({
            title: "Btn",
            description: "Other.",
            categories: [],
            meta: { version: "0.2.0" },
          }),
        ),
      ),
    ).toBe(false);
  });

  it("ignores key order", () => {
    const { name, ...rest } = item();
    expect(
      registryShapeChanged(registry(item()), registry({ ...rest, name })),
    ).toBe(false);
  });

  it.each([
    ["an added item", registry(item(), item({ name: "chip" }))],
    ["a removed item", registry()],
    [
      "a dependency",
      registry(item({ dependencies: ["@vegastack/design", "clsx"] })),
    ],
    [
      "a registryDependency",
      registry(item({ registryDependencies: ["chip"] })),
    ],
    ["a type", registry(item({ type: "registry:block" }))],
    [
      "a file target",
      registry(
        item({
          files: [
            {
              path: "registry/ui/button.tsx",
              type: "registry:ui",
              target: "components/button.tsx",
            },
          ],
        }),
      ),
    ],
    ["an unknown install key", registry(item({ cssVars: { light: {} } }))],
    ["the registry name", { ...registry(item()), name: "other" }],
  ])("counts %s as a shape change", (_, after) => {
    expect(registryShapeChanged(registry(item()), after)).toBe(true);
  });
});

describe("path rules", () => {
  it.each([
    ["packages/design/bin/vegastack-design.mjs", true],
    ["packages/design/src/cn.ts", true],
    ["packages/design-tokens/src/theme.css", true],
    ["pnpm-lock.yaml", true],
    ["tooling/verify-shadcn-consume.mjs", true],
    ["packages/ui/registry/ui/button.tsx", false],
    ["apps/docs/content/docs/components/button.mdx", false],
  ])("consume: %s → %s", (file, expected) => {
    expect(AFFECTS_CONSUME.test(file)).toBe(expected);
  });

  it.each([
    ["apps/docs/content/docs/components/button.mdx", true],
    ["packages/ui/registry/ui/button.tsx", true],
    ["tooling/design-lint.mjs", true],
    ["tooling/test/ci-scope.test.mjs", false],
    [".github/workflows/ci.yml", false],
    ["docs/RUNBOOK.md", false],
  ])("docs: %s → %s", (file, expected) => {
    expect(AFFECTS_DOCS.test(file)).toBe(expected);
  });

  it.each([
    ["tooling/verify-docs-shell.mjs", true],
    ["apps/docs/scripts/verify-og-glyphs.mjs", true],
    ["packages/ui/registry/ui/button.tsx", false],
  ])("tooling: %s → %s", (file, expected) => {
    expect(AFFECTS_TOOLING.test(file)).toBe(expected);
  });
});
