// `tooling/ci-scope.mjs` decides whether a pull request runs the ~4.5 min real `shadcn add` proof.
// A false "unchanged" ships an unconsumable registry (releases deploy it before anything else checks
// it); a false "changed" only costs minutes. These cases pin which side each registry edit falls on.

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

import {
  AFFECTS_CONSUME,
  AFFECTS_DOCS,
  AFFECTS_TOOLING,
  registryShapeChanged,
  scopeFor,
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

// The rules above are only as good as the path list git hands them: these run `scopeFor` against a
// scratch repository, so a rename or a non-ASCII name cannot quietly match nothing.

describe("scopeFor on a real repository", () => {
  const dir = mkdtempSync(join(tmpdir(), "ci-scope-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
  const write = (path, content) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  };
  git("init", "-q", "-b", "main");
  git("config", "user.email", "ci@example.invalid");
  git("config", "user.name", "ci");
  write("apps/docs/public/brand/mark.png", "png");
  write("packages/ui/registry.json", JSON.stringify(registry(item())));
  write("README.md", "readme");
  git("add", "-A");
  git("commit", "-qm", "base");
  const base = git("rev-parse", "HEAD");
  const branch = (name, change) => {
    git("checkout", "-q", "-b", name, base);
    change();
    git("add", "-A");
    git("commit", "-qm", name);
    return git("rev-parse", "HEAD");
  };

  it("counts a file moved out of the docs app by its old path", () => {
    const head = branch("move", () => {
      mkdirSync(join(dir, "docs/brand"), { recursive: true });
      git("mv", "apps/docs/public/brand/mark.png", "docs/brand/mark.png");
    });
    expect(scopeFor({ base, head, cwd: dir }).docs).toBe(true);
  });

  it("matches a non-ASCII path", () => {
    const head = branch("accent", () =>
      write("apps/docs/content/docs/café.mdx", "# Café"),
    );
    expect(scopeFor({ base, head, cwd: dir }).docs).toBe(true);
  });

  it("skips consume on a description-only registry edit and runs it on a new item", () => {
    const meta = branch("meta", () =>
      write(
        "packages/ui/registry.json",
        JSON.stringify(registry(item({ description: "Changed." }))),
      ),
    );
    expect(scopeFor({ base, head: meta, cwd: dir }).consume).toBe(false);
    const added = branch("added", () =>
      write(
        "packages/ui/registry.json",
        JSON.stringify(registry(item(), item({ name: "chip" }))),
      ),
    );
    expect(scopeFor({ base, head: added, cwd: dir }).consume).toBe(true);
  });

  it("leaves every lane off for a README edit", () => {
    const head = branch("readme", () => write("README.md", "changed"));
    expect(scopeFor({ base, head, cwd: dir })).toMatchObject({
      docs: false,
      consume: false,
      tooling: false,
    });
  });
});
