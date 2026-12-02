import { describe, expect, test } from "vitest";
import {
  CHART_FIXTURES,
  CHART_LIMITS,
  chartPayloadBytes,
  ChartSpecSchema,
  chartJsonSchemas,
  parseChartSpec,
  validateChartPayload,
  type ChartPayload,
} from "./chart-spec";
import fixturesFile from "../../../../apps/docs/public/schemas/chart-fixtures.v1.json";
import payloadFile from "../../../../apps/docs/public/schemas/chart-payload.v1.json";
import specFile from "../../../../apps/docs/public/schemas/chart-spec.v1.json";

const columns: ChartPayload["columns"] = [
  { field: "day", label: "Day", type: "date" },
  { field: "assigned", label: "Assigned", type: "number" },
  { field: "previous", label: "Previous", type: "number" },
  { field: "cost", label: "Provider cost", type: "number", format: "usd" },
  { field: "person", label: "Person", type: "string" },
];

const ok = (): ChartPayload => ({
  spec: {
    version: 1,
    kind: "line",
    title: "Tasks assigned each day",
    summary: "39 tasks in January, 6 on the busiest day.",
    x: "day",
    xFormat: "date:day",
    y: "assigned",
    compare: { field: "previous", label: "Previous 31 days" },
  },
  columns,
  rows: [
    { day: "2027-01-01", assigned: 2, previous: 1 },
    { day: "2027-01-02", assigned: 0, previous: null },
  ],
  meta: {
    basis: "measured",
    source: "Tasks · Assigned to you",
    range: { from: "2027-01-01", to: "2027-01-31" },
  },
});

const paths = (input: unknown) => {
  const r = validateChartPayload(input);
  return r.ok ? [] : r.issues.map((i) => i.path);
};

describe("the spec carries presentation only", () => {
  test("rows, colours and styles are refused in the spec", () => {
    for (const extra of [
      { rows: [] },
      { color: "#f00" },
      { style: "x" },
      { html: "<b>" },
    ]) {
      const r = parseChartSpec({ ...ok().spec, ...extra });
      expect(r.ok).toBe(false);
    }
    expect(
      parseChartSpec({
        ...ok().spec,
        series: [{ field: "assigned", color: "red" }],
        y: undefined,
      }).ok,
    ).toBe(false);
  });

  test("a tone is a meaning, never a colour", () => {
    const spec = {
      ...ok().spec,
      y: undefined,
      series: [{ field: "assigned", tone: "danger" }],
    };
    expect(parseChartSpec(spec).ok).toBe(true);
    expect(
      parseChartSpec({
        ...spec,
        series: [{ field: "assigned", tone: "series-5" }],
      }).ok,
    ).toBe(false);
  });

  test("a summary is one line; an unknown kind is refused", () => {
    expect(parseChartSpec({ ...ok().spec, summary: "one\ntwo" }).ok).toBe(
      false,
    );
    expect(parseChartSpec({ ...ok().spec, kind: "pie" }).ok).toBe(false);
  });

  test("y or series, never both and never neither", () => {
    expect(
      paths({
        ...ok(),
        spec: { ...ok().spec, series: [{ field: "assigned" }] },
      }),
    ).toContain("spec");
    expect(
      paths({
        ...ok(),
        spec: { ...ok().spec, y: undefined, compare: undefined },
      }),
    ).toContain("spec");
  });
});

describe("the payload is checked against its declared columns", () => {
  test("a valid payload passes", () => {
    expect(validateChartPayload(ok())).toEqual({ ok: true, value: ok() });
  });

  test("a field that isn't a column, or of the wrong type, is named", () => {
    expect(paths({ ...ok(), spec: { ...ok().spec, y: "nope" } })).toEqual([
      "spec.y",
    ]);
    expect(paths({ ...ok(), spec: { ...ok().spec, y: "person" } })).toEqual([
      "spec.y",
    ]);
    expect(
      paths({
        ...ok(),
        spec: { ...ok().spec, x: "assigned", xFormat: undefined },
      }),
    ).toEqual(["spec.x"]);
  });

  test("a chart never mixes units, and format must match the data's unit", () => {
    const columns = [
      ...ok().columns,
      {
        field: "stored",
        label: "Stored",
        type: "number" as const,
        format: "bytes" as const,
      },
    ];
    const mixed = {
      ...ok(),
      columns,
      spec: { ...ok().spec, y: "cost", compare: { field: "stored" } },
    };
    expect(paths(mixed)).toEqual(["spec"]);
    const usd = {
      ...ok(),
      spec: { ...ok().spec, y: "cost", compare: undefined, format: "bytes" },
    };
    expect(paths(usd)).toEqual(["spec.format"]);
  });

  test("money is whole micro-USD; numbers are finite; cells are typed", () => {
    const base = ok();
    const withCost = (cost: unknown) => ({
      ...base,
      rows: [{ day: "2027-01-01", assigned: 1, cost }],
    });
    expect(paths(withCost(1_250_000))).toEqual([]);
    expect(paths(withCost(1.25))).toEqual(["rows[0].cost"]);
    expect(
      paths({ ...base, rows: [{ day: "2027-01-01", assigned: Number.NaN }] })
        .length,
    ).toBeGreaterThan(0);
    expect(paths({ ...base, rows: [{ day: "1 Jan", assigned: 1 }] })).toEqual([
      "rows[0].day",
    ]);
    expect(paths({ ...base, rows: [{ day: "2027-01-01", extra: 1 }] })).toEqual(
      ["rows[0].extra"],
    );
    expect(
      paths({ ...base, rows: [{ day: "2027-01-01", assigned: { n: 1 } }] })
        .length,
    ).toBeGreaterThan(0);
  });

  test("every limit holds", () => {
    const base = ok();
    const many = Array.from({ length: CHART_LIMITS.rows + 1 }, () => ({
      day: "2027-01-01",
      assigned: 1,
    }));
    expect(paths({ ...base, rows: many })).toEqual(["rows"]);
    const wide = Array.from({ length: CHART_LIMITS.columns + 1 }, (_, i) => ({
      field: `c${i}`,
      label: `C${i}`,
      type: "number" as const,
    }));
    expect(paths({ ...base, columns: wide })).toContain("columns");
    const nine = Array.from({ length: CHART_LIMITS.series + 1 }, () => ({
      field: "assigned",
    }));
    expect(
      paths({
        ...base,
        spec: { ...base.spec, y: undefined, compare: undefined, series: nine },
      }),
    ).toContain("spec.series");
    const long = "x".repeat(CHART_LIMITS.cellChars + 1);
    expect(
      paths({ ...base, rows: [{ day: "2027-01-01", person: long }] }),
    ).toEqual(["rows[0].person"]);
    // 500 rows of three full text cells: every cell within limits, the whole over 256 KB.
    const text = "y".repeat(CHART_LIMITS.cellChars);
    const huge = Array.from({ length: CHART_LIMITS.rows }, () => ({
      person: text,
      a: text,
      b: text,
    }));
    const extra = ["a", "b"].map((f) => ({
      field: f,
      label: f,
      type: "string" as const,
    }));
    expect(
      paths({ ...base, columns: [...base.columns, ...extra], rows: huge }),
    ).toEqual(["(root)"]);
    expect(paths({ ...base, rows: [...huge, ...huge] })).toEqual(["rows"]);
  });

  test("provenance is the server's: a basis is required and must be known", () => {
    expect(paths({ ...ok(), meta: {} })).toEqual(["meta.basis"]);
    expect(paths({ ...ok(), meta: { basis: "guessed" } })).toEqual([
      "meta.basis",
    ]);
    expect(paths({ ...ok(), meta: { basis: "agent" } })).toEqual([]);
  });
});

test("the published JSON Schemas are current (run `pnpm gen` after a change)", () => {
  const { spec, payload } = chartJsonSchemas();
  const read = (file: { $id?: string }, name: string) => {
    const { $id, ...schema } = file;
    expect($id).toBe(`https://design.vegastack.com/schemas/${name}`);
    return schema;
  };
  expect(read(specFile, "chart-spec.v1.json")).toEqual(spec);
  expect(read(payloadFile, "chart-payload.v1.json")).toEqual(payload);
  expect(ChartSpecSchema.options).toHaveLength(9);
  // The portable rules ride in the exported schema, not only in validateChartPayload.
  const line = (
    spec as {
      oneOf: { properties: { kind: { const: string } }; oneOf?: unknown[] }[];
    }
  ).oneOf.find((v) => v.properties.kind.const === "line");
  expect(line?.oneOf).toHaveLength(2);
  expect((payload as { then?: unknown }).then).toBeDefined();
  const text = JSON.stringify(spec);
  expect(text).toContain(
    '"not":{"enum":["__proto__","constructor","prototype"]}',
  );
  expect(text).toContain('"uniqueItems":true');
  expect(line).toMatchObject({
    then: { properties: { series: { maxItems: 1 } } },
  });
});

describe("untrusted input is bounded and exact", () => {
  test("deep nesting, cycles, BigInt and class instances return issues, never throw", () => {
    let deep: unknown = 1;
    for (let i = 0; i < 10_000; i++) deep = { a: deep };
    expect(paths({ ...ok(), extra: deep })).toHaveLength(1);
    const cyclic: Record<string, unknown> = { ...ok() };
    cyclic.self = cyclic;
    expect(paths(cyclic)).toHaveLength(1);
    expect(paths({ ...ok(), rows: [{ assigned: BigInt(1) }] })).toHaveLength(1);
    expect(paths({ ...ok(), rows: [{ day: new Date() }] })).toHaveLength(1);
    expect(paths("x".repeat(CHART_LIMITS.payloadBytes + 1))).toEqual([
      "(root)",
    ]);
  });

  test("a reserved name can't be a field or a row key", () => {
    const parsed = JSON.parse(
      JSON.stringify({ ...ok(), rows: [{ day: "2027-01-01" }] }).replace(
        '"day":',
        '"__proto__":1,"day":',
      ),
    );
    expect(paths(parsed)).toEqual(["rows[0].__proto__"]);
    expect(parseChartSpec({ ...ok().spec, y: "__proto__" }).ok).toBe(false);
  });

  test("numbers stay exact: whole money within 2^53, real calendar days", () => {
    const withCost = (cost: unknown) => ({
      ...ok(),
      rows: [{ day: "2027-01-01", assigned: 1, cost }],
    });
    expect(paths(withCost(Number.MAX_SAFE_INTEGER))).toEqual([]);
    expect(paths(withCost(1e100)).length).toBeGreaterThan(0);
    const day = (d: string) => ({ ...ok(), rows: [{ day: d, assigned: 1 }] });
    expect(paths(day("2028-02-29"))).toEqual([]);
    expect(paths(day("2026-02-29"))).toEqual(["rows[0].day"]);
    expect(paths(day("2026-99-99"))).toEqual(["rows[0].day"]);
    expect(paths(day("2026-12-02T25:00Z"))).toEqual(["rows[0].day"]);
    expect(paths(day("2026-12-02T09:30:00+05:30"))).toEqual([]);
    expect(
      paths({ ...ok(), meta: { basis: "measured", countsFrom: "2026-13-01" } }),
    ).toEqual(["meta.countsFrom"]);
  });
});

test("every shared fixture reaches its published verdict", () => {
  for (const f of CHART_FIXTURES)
    expect([f.name, paths(f.payload)]).toEqual([f.name, f.issues]);
  expect(fixturesFile.fixtures).toHaveLength(CHART_FIXTURES.length);
});

test("size is counted exactly, shared references are not cycles, early years are real", () => {
  // Just under the limit passes; the exact size decides, not an estimate.
  const cell = "y".repeat(CHART_LIMITS.cellChars);
  const cols = [
    ...ok().columns,
    ...["a", "b"].map((f) => ({ field: f, label: f, type: "string" as const })),
  ];
  const rowsFor = (n: number) =>
    Array.from({ length: n }, () => ({ person: cell, a: cell, b: "" }));
  const near = { ...ok(), columns: cols, rows: rowsFor(CHART_LIMITS.rows) };
  near.rows = near.rows.map((r, i) => (i < 120 ? r : { ...r, a: "" }));
  const size = chartPayloadBytes(near)!;
  expect(size).toBe(new TextEncoder().encode(JSON.stringify(near)).length);
  expect(size).toBeLessThan(CHART_LIMITS.payloadBytes);
  expect(paths(near)).toEqual([]);
  const shared = { day: "2027-01-01", assigned: 1 };
  expect(paths({ ...ok(), rows: [shared, shared] })).toEqual([]);
  class Rows extends Array {}
  expect(paths({ ...ok(), rows: Rows.from([]) })).toHaveLength(1);
  const day = (d: string) => ({ ...ok(), rows: [{ day: d, assigned: 1 }] });
  expect(paths(day("0099-01-01"))).toEqual([]);
  expect(chartPayloadBytes({ s: "é\n\u0001😀" })).toBe(
    new TextEncoder().encode(JSON.stringify({ s: "é\n\u0001😀" })).length,
  );
});

test("one unit resolution: an unformatted comparison reads in its value's unit", () => {
  const cost = {
    ...ok(),
    spec: { ...ok().spec, y: "cost", compare: { field: "previous" } },
  };
  expect(paths(cost)).toEqual([]);
  const clash = {
    ...ok(),
    columns: ok().columns.map((c) =>
      c.field === "assigned" ? { ...c, format: "number" as const } : c,
    ),
    spec: { ...ok().spec, format: "usd" as const },
  };
  expect(paths(clash)).toContain("spec");
});

test("accessors and toJSON hooks are refused; what was checked is what is returned", () => {
  const hooked = { ...ok(), rows: [...ok().rows] };
  Object.defineProperty(hooked.rows, "toJSON", {
    value: () => "x".repeat(300_000),
    enumerable: false,
  });
  expect(paths(hooked)).toHaveLength(1);
  let reads = 0;
  const getter = { ...ok() } as Record<string, unknown>;
  Object.defineProperty(getter, "rows", {
    enumerable: true,
    get: () => (reads++ ? [] : ok().rows),
  });
  expect(paths(getter)).toHaveLength(1);
  const throwing = new Proxy(ok(), {
    ownKeys() {
      throw new Error("no");
    },
  });
  expect(paths(throwing)).toEqual(["(root)"]);
  const r = validateChartPayload(ok());
  expect(r.ok && r.value).not.toBe(ok());
});

test("an array is its dense indices only, copied in order", () => {
  const sparse: unknown[] = [...ok().rows];
  sparse.length = 3;
  (sparse as unknown as Record<string, unknown>).extra = ok().rows[0];
  expect(paths({ ...ok(), rows: sparse })).toHaveLength(1);
  const holes: unknown[] = [];
  holes[1] = ok().rows[0];
  expect(paths({ ...ok(), rows: holes })).toHaveLength(1);
  const reversed = new Proxy([...ok().rows], {
    ownKeys: (t) => Reflect.ownKeys(t).reverse(),
  });
  const r = validateChartPayload({ ...ok(), rows: reversed });
  expect(r.ok && r.value.rows).toEqual(ok().rows);
});

test("a table carries no format; a stat card's direction is up or down", () => {
  expect(
    parseChartSpec({
      version: 1,
      kind: "table",
      title: "T",
      summary: "S",
      format: "usd",
    }).ok,
  ).toBe(false);
  const stats = {
    spec: {
      version: 1,
      kind: "stats",
      title: "T",
      summary: "S",
      x: "label",
      y: "value",
      better: "better",
    },
    columns: [
      { field: "label", label: "Measure", type: "string" },
      { field: "value", label: "Value", type: "number" },
      { field: "better", label: "Better", type: "string" },
    ],
    rows: [
      { label: "Errors", value: 3, better: "down" },
      { label: "Runs", value: 9, better: "sideways" },
    ],
    meta: { basis: "measured" },
  };
  expect(paths(stats)).toEqual(["rows[1].better"]);
});

test("an oversized array is refused by its length, before its items are read", () => {
  const rows = new Array(500_000).fill(null);
  expect(paths({ ...ok(), rows })).toEqual(["rows"]);
});

test("a short array with many named properties is refused before they are read", () => {
  const rows: unknown[] = [];
  for (let i = 0; i < 1000; i++)
    (rows as unknown as Record<string, unknown>)[`k${i}`] = i;
  expect(paths({ ...ok(), rows })).toHaveLength(1);
});
