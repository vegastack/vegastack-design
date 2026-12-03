import { expect, test } from "vitest";
import type { ChartPayload } from "./chart-spec";
import { buildChartScene, renderChartSvg, wrapText } from "./chart-scene";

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

test("several lines differ in pattern, not only colour; exports stay valid XML", () => {
  const scene = buildChartScene(
    twoSeries(
      [
        { x: "1", a: 1, b: 2 },
        { x: "2", a: 2, b: 1 },
      ],
      "area",
    ),
  );
  const dashes = scene.marks
    .filter((m) => m.t === "path" && m.stroke)
    .map((m) => (m.t === "path" ? m.dash : ""));
  expect(new Set(dashes).size).toBe(2);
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
  // The bars keep at least a third of the room.
  const well = scene.marks.find(
    (m) => m.t === "rect" && m.fill === "var(--muted)",
  );
  expect(well && well.t === "rect" ? well.w : 0).toBeGreaterThanOrEqual(60);
  // The tooltip names the row in full.
  expect(scene.hits[0]!.title).toBe("Tower Fitout 2 — handover and snag lists");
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
