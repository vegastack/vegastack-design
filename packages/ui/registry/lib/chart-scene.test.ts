import { expect, test } from "vitest";
import type { ChartPayload } from "./chart-spec";
import { buildChartScene, chartTable, renderChartSvg } from "./chart-scene";

const bars: ChartPayload = {
  spec: {
    version: 1,
    kind: "bar",
    title: "Tasks assigned each day",
    summary: "39 tasks in January; 6 on the busiest day.",
    x: "day",
    xFormat: "date:day",
    y: "assigned",
  },
  columns: [
    { field: "day", label: "Day", type: "date" },
    { field: "assigned", label: "Assigned", type: "number" },
  ],
  rows: [
    { day: "2027-01-18", assigned: 2 },
    { day: "2027-01-19", assigned: 6 },
    { day: "2027-01-20", assigned: 3 },
  ],
  meta: { basis: "measured", source: "Tasks · Assigned to you" },
};

test("the static SVG stands alone: fixed size, resolved colours, no scripts or references", () => {
  const a = renderChartSvg(bars, { width: "page" });
  expect(a.width).toBe(720);
  expect(a.svg.startsWith("<svg")).toBe(true);
  expect(a.svg).toContain(`width="720"`);
  expect(a.svg).not.toContain("var(--");
  expect(a.svg).not.toMatch(/<script|href=|oklch\(/u);
  expect(a.svg).toContain("Tasks assigned each day");
  expect(a.svg).toContain("From Tasks · Assigned to you");
  // Deterministic: the same payload and width give the same file.
  expect(renderChartSvg(bars, { width: "page" }).svg).toBe(a.svg);
  expect(renderChartSvg(bars, { width: "chat" }).width).toBe(560);
  expect(renderChartSvg(bars, { theme: "dark" }).svg).not.toBe(a.svg);
});

const twoSeries = (
  rows: Record<string, number | string | null>[],
  kind: "bar" | "area" = "bar",
  stacked = false,
): ChartPayload => ({
  spec: {
    version: 1,
    kind,
    title: "T",
    summary: "S.",
    x: "x",
    series: [{ field: "a" }, { field: "b" }],
    ...(kind === "area" ? { stacked } : {}),
  } as ChartPayload["spec"],
  columns: [
    { field: "x", label: "X", type: "string" },
    { field: "a", label: "A", type: "number" },
    { field: "b", label: "B", type: "number" },
  ],
  rows,
  meta: { basis: "measured" },
});

test("several lines are solid, told apart by hue; exports stay valid XML", () => {
  const scene = buildChartScene(
    twoSeries(
      [
        { x: "1", a: 1, b: 2 },
        { x: "2", a: 2, b: 1 },
      ],
      "area",
    ),
  );
  const lines = scene.marks.filter((m) => m.t === "path" && m.stroke);
  expect(lines.every((m) => m.t === "path" && !m.dash)).toBe(true);
  expect(new Set(lines.map((m) => (m.t === "path" ? m.stroke : ""))).size).toBe(
    2,
  );
  const svg = renderChartSvg(twoSeries([{ x: "a\u0000b", a: 1, b: 2 }])).svg;
  expect(svg).not.toContain("\u0000");
  expect(() =>
    new DOMParser().parseFromString(svg, "image/svg+xml"),
  ).not.toThrow();
  expect(
    new DOMParser()
      .parseFromString(svg, "image/svg+xml")
      .querySelector("parsererror"),
  ).toBeNull();
});

test("valueText words every tooltip and the table view by row index; undefined keeps the format", () => {
  const valueText = (field: string, _row: unknown, i: number) =>
    i === 1 ? `exact ${field}@${i}` : undefined;
  const scene = buildChartScene(bars, { valueText });
  expect(scene.hits[1]!.rows[0]!.value).toBe("exact assigned@1");
  expect(scene.hits[0]!.rows[0]!.value).toBe("2");
  const table = chartTable(bars, undefined, valueText);
  expect(table.rows[1]![1]).toBe("exact assigned@1");
  expect(table.rows[2]![1]).toBe("3");
  // Axis ticks and in-plot labels stay numeric.
  expect(
    scene.marks.some((m) => m.t === "text" && m.text.includes("exact")),
  ).toBe(false);

  // The same row object twice still reads by position.
  const row = { day: "2027-01-18", assigned: 2 };
  const twice = buildChartScene(
    { ...bars, rows: [row, row] },
    { valueText: (_f, _r, i) => `@${i}` },
  );
  expect(twice.hits.map((h) => h.rows[0]!.value)).toEqual(["@0", "@1"]);

  // Ranked with compare: both rows of the tooltip.
  const ranked = buildChartScene(
    {
      spec: {
        version: 1,
        kind: "ranked",
        title: "Cost by agent",
        summary: "Two agents.",
        x: "agent",
        y: "cost",
        compare: { field: "before" },
      },
      columns: [
        { field: "agent", label: "Agent", type: "string" },
        { field: "cost", label: "Cost", type: "number", format: "usd" },
        { field: "before", label: "Before", type: "number", format: "usd" },
      ],
      rows: [
        { agent: "A", cost: 10, before: 5 },
        { agent: "B", cost: 20, before: 7 },
      ],
      meta: { basis: "measured" },
    },
    { valueText },
  );
  const hit = ranked.hits.find((h) => h.row === 1)!;
  expect(hit.rows.map((r) => r.value)).toEqual([
    "exact cost@1",
    "exact before@1",
  ]);

  // Donut and heatmap.
  const donut = buildChartScene(
    {
      spec: {
        version: 1,
        kind: "donut",
        title: "Share",
        summary: "Two slices.",
        x: "name",
        y: "n",
      },
      columns: [
        { field: "name", label: "Name", type: "string" },
        { field: "n", label: "N", type: "number" },
      ],
      rows: [
        { name: "a", n: 1 },
        { name: "b", n: 3 },
      ],
      meta: { basis: "measured" },
    },
    { valueText },
  );
  expect(donut.hits.find((h) => h.row === 1)!.rows[0]!.value).toMatch(
    /^exact n@1 · /u,
  );
  const heat = buildChartScene(
    {
      spec: {
        version: 1,
        kind: "heatmap",
        title: "Busy hours",
        summary: "Two cells.",
        x: "hour",
        row: "day",
        y: "n",
      },
      columns: [
        { field: "hour", label: "Hour", type: "string" },
        { field: "day", label: "Day", type: "string" },
        { field: "n", label: "N", type: "number" },
      ],
      rows: [
        { hour: "9", day: "Mon", n: 1 },
        { hour: "10", day: "Mon", n: 4 },
      ],
      meta: { basis: "measured" },
    },
    { valueText },
  );
  expect(heat.hits.find((h) => h.row === 1)!.rows[0]!.value).toBe("exact n@1");
});
