import { expect, test } from "vitest";
import type { ChartPayload } from "./chart-spec";
import { checkChartPayload } from "./chart-check";
import {
  buildChartScene,
  chartTable,
  renderChartSvg,
  wrapText,
} from "./chart-scene";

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

test("wrapText keeps to its line budget, cutting only the last line", () => {
  expect(wrapText("one two three four", 30, 10, 1)).toEqual(["one…"]);
  expect(wrapText("one two three four five", 60, 10, 2)).toEqual([
    "one two",
    "three fou…",
  ]);
  expect(wrapText("one two", 600, 10, 3)).toEqual(["one two"]);
  expect(wrapText("   ", 600, 10, 3)).toEqual([]);
});

test("the static frame wraps a long takeaway onto up to three lines instead of cutting it", () => {
  const summary =
    "Open has the most rows this month at 1,234 of 5,678, ahead of Done at 1,020 and In review at 870, while Blocked fell to 12 after the release on the fourth.";
  const short = renderChartSvg(bars, { width: "page" });
  const long = renderChartSvg(
    { ...bars, spec: { ...bars.spec, summary } },
    { width: "page" },
  );
  const lines = [
    ...long.svg.matchAll(
      /<text x="0" y="(?:38|54|70)" font-size="12"[^>]*>([^<]*)</gu,
    ),
  ].map((m) => m[1]!);
  expect(lines.length).toBeGreaterThan(1);
  expect(lines.join(" ")).toBe(summary);
  expect(long.height).toBe(short.height + 16 * (lines.length - 1));
});

test("an invalid payload exports its summary, never a blank image", () => {
  const out = renderChartSvg({ ...bars, spec: { ...bars.spec, y: "nope" } });
  expect(out.svg).toContain(bars.spec.summary.slice(0, 20));
});

test("bars are drawn from the numbers given, tallest for the largest", () => {
  const scene = buildChartScene(bars);
  const rects = scene.marks.filter(
    (m) => m.t === "rect" && m.series === "assigned",
  );
  expect(rects).toHaveLength(3);
  const h = rects.map((m) => (m.t === "rect" ? m.h : 0));
  expect(h[1]! / h[0]!).toBeCloseTo(3, 1);
  expect(scene.hits[1]!.rows[0]!.value).toBe("6");
});

test("a donut of more than six slices draws as ranked bars, not an Other slice", () => {
  const rows = Array.from({ length: 7 }, (_, i) => ({
    kind: `Kind ${i}`,
    bytes: (i + 1) * 1024,
  }));
  const scene = buildChartScene({
    spec: {
      version: 1,
      kind: "donut",
      title: "Storage",
      summary: "Seven kinds.",
      x: "kind",
      y: "bytes",
    },
    columns: [
      { field: "kind", label: "Kind", type: "string" },
      { field: "bytes", label: "Stored", type: "number", format: "bytes" },
    ],
    rows,
    meta: { basis: "measured" },
  });
  expect(scene.drawn).toBe("ranked");
  expect(scene.hits).toHaveLength(7);
});

test("days before the number existed are marked, not drawn as zero", () => {
  const scene = buildChartScene({
    ...bars,
    meta: { basis: "measured", countsFrom: "2027-01-19" },
  });
  expect(
    scene.marks.some((m) => m.t === "rect" && m.fill === "url(#chart-hatch)"),
  ).toBe(true);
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

test("dense side-by-side bars never get a negative width", () => {
  const rows = Array.from({ length: 500 }, (_, i) => ({
    x: `r${i}`,
    a: i,
    b: i + 1,
  }));
  const scene = buildChartScene(twoSeries(rows));
  for (const m of scene.marks)
    if (m.t === "rect") expect(m.w).toBeGreaterThan(0);
});

test("a missing value breaks an area's fill; negatives stack below zero", () => {
  const gap = buildChartScene(
    twoSeries(
      [
        { x: "1", a: 1, b: 1 },
        { x: "2", a: null, b: 1 },
        { x: "3", a: 2, b: 1 },
      ],
      "area",
    ),
  );
  const fill = gap.marks.find(
    (m) => m.t === "path" && m.fill && m.series === "a",
  );
  expect(fill).toBeUndefined();
  const neg = buildChartScene(
    twoSeries(
      [
        { x: "1", a: 10, b: -5 },
        { x: "2", a: 10, b: -5 },
      ],
      "area",
      true,
    ),
  );
  const zeroY = neg.plot.y + neg.plot.h * (10 / 15);
  const bLine = neg.marks.find(
    (m) => m.t === "path" && m.stroke && m.series === "b",
  );
  const y = Number(
    /M[\d.]+ ([\d.]+)/.exec(bLine && bLine.t === "path" ? bLine.d : "")?.[1],
  );
  expect(y).toBeGreaterThan(zeroY - 1);
});

test("negatives and sparse grids draw as the table; empty donuts don't claim zero", () => {
  const ranked = buildChartScene({
    spec: {
      version: 1,
      kind: "ranked",
      title: "T",
      summary: "S.",
      x: "x",
      y: "a",
    },
    columns: [
      { field: "x", label: "X", type: "string" },
      { field: "a", label: "A", type: "number" },
    ],
    rows: [
      { x: "One", a: -10 },
      { x: "Two", a: 5 },
    ],
    meta: { basis: "measured" },
  });
  expect(ranked.drawn).toBe("table");
  const donut = buildChartScene({
    spec: {
      version: 1,
      kind: "donut",
      title: "T",
      summary: "S.",
      x: "x",
      y: "a",
    },
    columns: [
      { field: "x", label: "X", type: "string" },
      { field: "a", label: "A", type: "number" },
    ],
    rows: [
      { x: "One", a: null },
      { x: "Two", a: null },
    ],
    meta: { basis: "measured" },
  });
  expect(donut.empty).toBe(true);
  expect(donut.legend.map((l) => l.detail)).toEqual(["—", "—"]);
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

test("narrow exports keep labels inside the image and slice values beside their names", () => {
  const donut: ChartPayload = {
    spec: {
      version: 1,
      kind: "donut",
      title: "T",
      summary: "S.",
      x: "x",
      y: "a",
    },
    columns: [
      { field: "x", label: "X", type: "string" },
      { field: "a", label: "A", type: "number" },
    ],
    rows: [
      { x: "A very long slice name that would never fit at phone width", a: 3 },
      { x: "B", a: 1 },
    ],
    meta: { basis: "measured" },
  };
  const { svg } = renderChartSvg(donut, { width: 320 });
  expect(svg).toContain("75%");
  const stats = buildChartScene(
    {
      spec: {
        version: 1,
        kind: "stats",
        title: "T",
        summary: "S.",
        x: "l",
        y: "v",
      },
      columns: [
        { field: "l", label: "L", type: "string" },
        { field: "v", label: "V", type: "number" },
      ],
      rows: [
        { l: "Tokens", v: 9_123_456_789_012 },
        { l: "Tokens", v: 8_123_456_789_012 },
      ],
      meta: { basis: "measured" },
    },
    { width: 320 },
  );
  for (const m of stats.marks)
    if (m.t === "rect") expect(m.x + m.w).toBeLessThanOrEqual(320);
  const rects = stats.marks.filter((m) => m.t === "rect");
  expect(new Set(rects.map((m) => (m.t === "rect" ? m.x : 0))).size).toBe(1);
});

test("a ranked change gets the room its text needs, or the table draws", () => {
  const scene = buildChartScene(
    {
      spec: {
        version: 1,
        kind: "ranked",
        title: "T",
        summary: "S.",
        x: "x",
        y: "a",
        compare: { field: "b" },
      },
      columns: [
        { field: "x", label: "X", type: "string" },
        { field: "a", label: "A", type: "number" },
        { field: "b", label: "B", type: "number" },
      ],
      rows: [{ x: "One", a: 10_000_000, b: 0 }],
      meta: { basis: "measured" },
    },
    { width: 320 },
  );
  const texts = scene.marks.filter((m) => m.t === "text");
  const value = texts.find((m) => m.t === "text" && m.text === "10,000,000");
  const change = texts.find((m) => m.t === "text" && m.text.startsWith("↑"));
  if (
    scene.drawn === "ranked" &&
    value &&
    change &&
    value.t === "text" &&
    change.t === "text"
  )
    // Both are set flush right: the value ends before the change starts.
    expect(value.x).toBeLessThan(change.x - change.text.length * 7);
  else expect(scene.drawn).toBe("table");
});

test("a ranked label takes the room the value and change columns don't need", () => {
  const scene = buildChartScene(
    {
      spec: {
        version: 1,
        kind: "ranked",
        title: "T",
        summary: "S.",
        x: "x",
        y: "a",
        compare: { field: "b" },
      },
      columns: [
        { field: "x", label: "X", type: "string" },
        { field: "a", label: "A", type: "number", format: "usd" },
        { field: "b", label: "B", type: "number", format: "usd" },
      ],
      rows: [
        {
          x: "Tower Fitout 2 — handover and snag lists",
          a: 16_120_000,
          b: 12_020_000,
        },
        { x: "Datasheet refresh", a: 8_400_000, b: 9_100_000 },
      ],
      meta: { basis: "measured" },
    },
    { width: 324 },
  );
  const label = scene.marks.find(
    (m) => m.t === "text" && m.text.startsWith("Tower"),
  );
  // Before, the label column was 30% of the width (12 characters at 324px).
  expect(label && label.t === "text" ? label.text.length : 0).toBeGreaterThan(
    14,
  );
  expect(
    scene.marks.some((m) => m.t === "text" && m.text === "Datasheet refresh"),
  ).toBe(true);
  // The bars keep at least a third of the room (no track: the longest bar spans it).
  const longest = Math.max(
    ...scene.marks.map((m) => (m.t === "rect" && m.series ? m.w : 0)),
  );
  expect(longest).toBeGreaterThanOrEqual(60);
  // The tooltip names the row in full.
  expect(scene.hits[0]!.title).toBe("Tower Fitout 2 — handover and snag lists");
});

test("a ranked row marked lock draws a lock before its name and a muted bar, in the order given", () => {
  const payload = {
    spec: {
      version: 1 as const,
      kind: "ranked" as const,
      title: "By space",
      summary: "Two spaces.",
      x: "space",
      y: "bytes",
      marker: "marker",
    },
    columns: [
      { field: "space", label: "Space", type: "string" as const },
      { field: "bytes", label: "Size", type: "number" as const },
      { field: "marker", label: "Marker", type: "string" as const },
    ],
    rows: [
      { space: "Private spaces", bytes: 10, marker: "lock" },
      { space: "Product", bytes: 40, marker: null },
    ],
    meta: { basis: "measured" as const },
  };
  expect(checkChartPayload(payload).ok).toBe(true);
  const scene = buildChartScene(payload);
  const bars = scene.marks.filter((m) => m.t === "rect" && m.series);
  expect(bars.map((m) => (m.t === "rect" ? m.fill : ""))).toEqual([
    "var(--chart-muted)",
    "var(--chart-1)",
  ]);
  const locks = scene.marks.filter(
    (m) => m.t === "path" && m.stroke === "var(--muted-foreground)",
  );
  expect(locks).toHaveLength(1);
  expect(
    checkChartPayload({
      ...payload,
      rows: [{ space: "A", bytes: 1, marker: "star" }],
    }).ok,
  ).toBe(false);
});

test("a month bucket that holds the first recorded day is not hatched, by the column's own format", () => {
  const scene = buildChartScene({
    spec: {
      version: 1,
      kind: "bar",
      title: "Monthly",
      summary: "Two months.",
      x: "month",
      y: "n",
    },
    columns: [
      { field: "month", label: "Month", type: "date", format: "date:month" },
      { field: "n", label: "N", type: "number" },
    ],
    rows: [
      { month: "2026-11-01", n: 0 },
      { month: "2026-12-01", n: 4 },
    ],
    meta: { basis: "measured", countsFrom: "2026-12-15" },
  });
  const hatch = scene.marks.filter(
    (m) => m.t === "rect" && m.fill === "url(#chart-hatch)",
  );
  expect(hatch).toHaveLength(1);
  expect(hatch[0]!.t === "rect" && hatch[0]!.w).toBeLessThan(
    scene.plot.w / 2 + 1,
  );
});

test("a range wholly before the first recorded day is hatched; a huge donut total fits its hole", () => {
  const before = buildChartScene({
    ...bars,
    meta: { basis: "measured", countsFrom: "2027-02-01" },
  });
  expect(
    before.marks.some((m) => m.t === "rect" && m.fill === "url(#chart-hatch)"),
  ).toBe(true);
  const donut = buildChartScene({
    spec: {
      version: 1,
      kind: "donut",
      title: "T",
      summary: "S.",
      x: "x",
      y: "a",
    },
    columns: [
      { field: "x", label: "X", type: "string" },
      { field: "a", label: "A", type: "number" },
    ],
    rows: [
      { x: "One", a: 600_000_000_000 },
      { x: "Two", a: 400_000_000_000 },
    ],
    meta: { basis: "measured" },
  });
  const centre = donut.marks.find((m) => m.t === "text" && m.size === 20);
  expect(centre && centre.t === "text" ? centre.text : "").toBe("1T");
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

const days = (n: number, value: (i: number) => number | null) =>
  Array.from({ length: n }, (_, i) => ({
    day: `2026-11-${String(i + 1).padStart(2, "0")}`,
    v: value(i),
  }));
const line = (
  rows: { day: string; v: number | null }[],
  format?: "duration",
): ChartPayload => ({
  spec: {
    version: 1,
    kind: "line",
    title: "Each day",
    summary: "A line.",
    x: "day",
    xFormat: "date:day",
    y: "v",
  },
  columns: [
    { field: "day", label: "Day", type: "date" },
    { field: "v", label: "Value", type: "number", format },
  ],
  rows,
  meta: { basis: "measured" },
});
const texts = (scene: ReturnType<typeof buildChartScene>, anchor: string) =>
  scene.marks.flatMap((m) =>
    m.t === "text" && m.anchor === anchor ? [m.text] : [],
  );

test("a duration axis steps in whole time units, never raw seconds", () => {
  const short = buildChartScene(
    line(
      days(5, (i) => [20, 150, 90, 60, 30][i]!),
      "duration",
    ),
  );
  expect(texts(short, "end")).toEqual(["0s", "1m", "2m", "3m"]);
  const long = buildChartScene(
    line(
      days(5, (i) => (i + 1) * 2_700),
      "duration",
    ),
  );
  expect(texts(long, "end")).toEqual(["0s", "1h", "2h", "3h", "4h"]);
});

test("a day axis that can't label every day labels them a week apart", () => {
  const scene = buildChartScene(line(days(30, (i) => i)), { width: "page" });
  const labels = texts(scene, "middle");
  expect(labels.length).toBeLessThan(30);
  expect(labels.slice(0, 3)).toEqual(["Nov 1", "Nov 8", "Nov 15"]);
});

test("one or two points shade no area; a lone point draws a dot", () => {
  const two = buildChartScene(line(days(10, (i) => (i >= 8 ? 4 : null))));
  expect(two.marks.some((m) => m.t === "path" && m.fill)).toBe(false);
  const lone = buildChartScene(line(days(10, (i) => (i === 3 ? 4 : null))));
  expect(lone.marks.some((m) => m.t === "circle" && m.series === "v")).toBe(
    true,
  );
  const trend = buildChartScene(line(days(10, (i) => i)));
  expect(trend.marks.some((m) => m.t === "path" && m.fill)).toBe(true);
});

test("a named series keeps its legend alone; a cost series takes cost's hue", () => {
  const p = line(days(5, (i) => i));
  const named: ChartPayload = {
    ...p,
    spec: {
      version: 1,
      kind: "line",
      title: "Each day",
      summary: "A line.",
      x: "day",
      xFormat: "date:day",
      series: [{ field: "v", label: "Clips", tone: "cost" }],
    },
  };
  expect(checkChartPayload(named).ok).toBe(true);
  const scene = buildChartScene(named);
  expect(scene.legend.map((l) => l.label)).toEqual(["Clips"]);
  expect(scene.legend[0]!.color).toBe("var(--chart-2)");
  expect(buildChartScene(p).legend).toEqual([]);
});
