import { describe, expect, test } from "vitest";
import { CHART_FIXTURES, validateChartPayload } from "./chart-spec";
import type { ChartPayload } from "./chart-spec";
import { CHART_LIMITS, checkChartPayload } from "./chart-check";

/** What a checker says about an input: its verdict, its issue paths, and the copy it returns. */
const verdict = (r: ReturnType<typeof checkChartPayload>) =>
  r.ok
    ? { ok: true, paths: [], value: JSON.stringify(r.value) }
    : { ok: false, paths: r.issues.map((i) => i.path) };

const both = (input: unknown) => ({
  zod: verdict(validateChartPayload(input)),
  check: verdict(checkChartPayload(input)),
});

const paths = (input: unknown) => verdict(checkChartPayload(input)).paths;

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const base = () => clone(CHART_FIXTURES[0]!.payload) as ChartPayload;

describe("checkChartPayload gives validateChartPayload's verdict", () => {
  test("every shared fixture: the same verdict, the same issue paths", () => {
    for (const f of CHART_FIXTURES) {
      const { zod, check } = both(f.payload);
      expect([f.name, check]).toEqual([f.name, zod]);
      expect([f.name, check.paths]).toEqual([f.name, f.issues]);
    }
  });

  test("every fixture, broken at every place it can break, still agrees", () => {
    // Each value in each fixture replaced by each wrong kind of value, each key dropped, and an
    // unknown key added to each object: the shapes Zod refuses, refused at the same paths.
    const replacements: unknown[] = [
      null,
      "",
      "  ",
      "x\ny",
      "x".repeat(CHART_LIMITS.cellChars + 1),
      "😀".repeat(CHART_LIMITS.cellChars),
      "2026-02-29",
      "2026-12-02T09:30:00+05:30",
      "__proto__x",
      "9lives",
      0,
      1.5,
      -1,
      CHART_LIMITS.maxNumber + 1,
      Number.NaN,
      true,
      [],
      [1, 2, 3],
      {},
      { length: 3 },
    ];
    let compared = 0;
    const visit = (root: unknown, at: (string | number)[]) => {
      const node = at.reduce<unknown>(
        (v, k) => (v as Record<string | number, unknown>)[k],
        root,
      );
      const mutate = (
        edit: (parent: Record<string | number, unknown>) => void,
      ) => {
        const copy = clone(root);
        const parent = at
          .slice(0, -1)
          .reduce<unknown>(
            (v, k) => (v as Record<string | number, unknown>)[k],
            copy,
          ) as Record<string | number, unknown>;
        edit(parent);
        const { zod, check } = both(copy);
        expect([at.join("."), check]).toEqual([at.join("."), zod]);
        compared++;
      };
      if (at.length) {
        const key = at[at.length - 1]!;
        for (const r of replacements) mutate((p) => void (p[key] = r));
        if (typeof key === "string") mutate((p) => void delete p[key]);
      }
      if (node && typeof node === "object") {
        for (const k of Array.isArray(node)
          ? node.map((_, i) => i)
          : Object.keys(node))
          visit(root, [...at, k]);
      }
    };
    for (const f of CHART_FIXTURES) {
      const root = clone(f.payload);
      visit(root, []);
      // An unknown key on every object, root included.
      const objects: (string | number)[][] = [];
      const collect = (v: unknown, at: (string | number)[]) => {
        if (v && typeof v === "object") {
          if (!Array.isArray(v)) objects.push(at);
          for (const [k, c] of Object.entries(v))
            collect(c, [...at, Array.isArray(v) ? Number(k) : k]);
        }
      };
      collect(root, []);
      for (const at of objects) {
        const copy = clone(root);
        const target = at.reduce<unknown>(
          (v, k) => (v as Record<string | number, unknown>)[k],
          copy,
        ) as Record<string, unknown>;
        target.extra = 1;
        const { zod, check } = both(copy);
        expect([at.join("."), check]).toEqual([at.join("."), zod]);
        compared++;
      }
    }
    expect(compared).toBeGreaterThan(1000);
  });
});

describe("the checker's own cases", () => {
  test("an unknown key in a spec is refused at the spec", () => {
    const p = base();
    expect(paths({ ...p, spec: { ...p.spec, color: "#f00" } })).toEqual([
      "spec",
    ]);
  });

  test("a kind it doesn't know is refused at spec.kind", () => {
    const p = base();
    expect(paths({ ...p, spec: { ...p.spec, kind: "pie" } })).toEqual([
      "spec.kind",
    ]);
  });

  test("501 rows are refused at rows", () => {
    const rows = Array.from({ length: CHART_LIMITS.rows + 1 }, () => ({
      day: "2027-01-01",
      assigned: 1,
    }));
    expect(paths({ ...base(), rows })).toEqual(["rows"]);
  });

  test("a number that isn't finite is refused at its cell", () => {
    for (const n of [Number.NaN, Number.POSITIVE_INFINITY])
      expect(
        paths({ ...base(), rows: [{ day: "2027-01-01", assigned: n }] }),
      ).toEqual(["rows[0].assigned"]);
  });

  test("a day that doesn't exist in meta.range is refused there", () => {
    const p = base();
    expect(
      paths({
        ...p,
        meta: { ...p.meta, range: { from: "2026-02-29", to: "2026-03-31" } },
      }),
    ).toEqual(["meta.range.from"]);
  });

  test("the title, summary and labels come back trimmed, as Zod returns them", () => {
    const p = base();
    const r = checkChartPayload({
      ...p,
      spec: {
        ...p.spec,
        title: "  Tasks each day  ",
        summary: " 39 tasks. ",
        compare: { field: "previous", label: " Before " },
      },
    });
    expect(r.ok && r.value.spec.title).toBe("Tasks each day");
    expect(r.ok && r.value.spec.summary).toBe("39 tasks.");
    expect(
      r.ok && "compare" in r.value.spec && r.value.spec.compare?.label,
    ).toBe("Before");
    // A title of spaces trims to nothing, which is refused.
    expect(paths({ ...p, spec: { ...p.spec, title: "   " } })).toEqual([
      "spec.title",
    ]);
  });
});

test("chart-check imports nothing at run time from Zod or chart-spec", () => {
  const source =
    Object.values(
      import.meta.glob<string>("./chart-check.ts", {
        query: "?raw",
        import: "default",
        eager: true,
        // The repo's ambient `ImportMeta.glob` (declared in test/import-meta-glob.d.ts) is narrower
        // than Vite's own signature; the assertion re-widens it without loosening the call.
      } as { eager: true }),
    )[0] ?? "";
  expect(source).toContain("export function checkChartPayload");
  const forbidden = /^(?:zod(?:\/.*)?|@\/lib\/chart-spec|\.\/chart-spec)$/;
  // Every static import or re-export, side-effect imports included.
  const statements = [
    ...source.matchAll(
      /^(import|export)\b([^;]*?)\bfrom\s*["']([^"']+)["']|^import\s*["']([^"']+)["']/gm,
    ),
  ];
  expect(statements.length).toBeGreaterThan(0);
  for (const [text, , clause, from, bare] of statements) {
    const specifier = from ?? bare ?? "";
    if (!forbidden.test(specifier)) continue;
    expect(bare, text).toBeUndefined();
    expect(clause?.trimStart().startsWith("type "), text).toBe(true);
  }
  // No dynamic import or require of either.
  expect(source).not.toMatch(
    /\b(?:import|require)\s*\(\s*["'](?:zod|@\/lib\/chart-spec|\.\/chart-spec)/,
  );
});
