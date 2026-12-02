import { expect, test } from "vitest";
import type { ChartPayload } from "./chart-spec";
import { buildChartScene, renderChartSvg } from "./chart-scene";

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
