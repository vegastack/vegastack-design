import { describe, expect, test } from "vitest";
import {
  CHART_LIMITS,
  ChartSpecSchema,
  chartJsonSchemas,
  parseChartSpec,
  validateChartPayload,
  type ChartPayload,
} from "./chart-spec";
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
    const mixed = { ...ok(), spec: { ...ok().spec, y: "cost" } };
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
    const huge = Array.from({ length: CHART_LIMITS.rows }, () => ({
      person: "y".repeat(CHART_LIMITS.cellChars),
    }));
    expect(paths({ ...base, rows: [...huge, ...huge, ...huge] })).toEqual([
      "(root)",
    ]);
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
});
