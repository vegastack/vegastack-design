import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import type { ChartPayload } from "@/lib/chart-spec";
import { Chart } from "./chart-view";

const NO_CSS = ["color-contrast"];

const line: ChartPayload = {
  spec: {
    version: 1,
    kind: "line",
    title: "Active people",
    summary: "9 people were active this week, 2 fewer than last week.",
    x: "day",
    xFormat: "date:day",
    y: "active",
    compare: { field: "previous", label: "Last week" },
  },
  columns: [
    { field: "day", label: "Day", type: "date" },
    { field: "active", label: "This week", type: "number" },
    { field: "previous", label: "Last week", type: "number" },
  ],
  rows: [
    { day: "2026-11-30", active: 6, previous: 7 },
    { day: "2026-12-01", active: 5, previous: 8 },
    { day: "2026-12-02", active: 6, previous: 6 },
  ],
  meta: { basis: "measured" },
};

const stacked: ChartPayload = {
  spec: {
    version: 1,
    kind: "stacked-bar",
    title: "Recordings by kind",
    summary: "Meetings lead every week.",
    x: "week",
    series: [{ field: "meetings" }, { field: "clips" }],
  },
  columns: [
    { field: "week", label: "Week", type: "string" },
    { field: "meetings", label: "Meetings", type: "number" },
    { field: "clips", label: "Clips", type: "number" },
  ],
  rows: [
    { week: "W1", meetings: 6, clips: 1 },
    { week: "W2", meetings: 24, clips: 3 },
  ],
  meta: { basis: "measured" },
};

test("a line chart: named, described by its summary, with a comparison in the legend", async () => {
  const screen = await render(<Chart payload={line} />);
  const plot = screen.getByRole("group", { name: "Active people" });
  await expect.element(plot).toBeInTheDocument();
  const described = plot.element().getAttribute("aria-describedby")!;
  expect(document.getElementById(described)?.textContent).toBe(
    line.spec.summary,
  );
  // The comparison is a dashed line.
  expect(
    plot.element().querySelector('path[stroke-dasharray="4 4"]'),
  ).not.toBeNull();
  await expect
    .element(screen.getByRole("button", { name: "Last week" }))
    .toHaveAttribute("aria-pressed", "true");
  await expectNoA11yViolations(screen.container, NO_CSS);
});

test("the keyboard walks the points, announces each and opens one with Enter", async () => {
  const onSelect = vi.fn();
  const screen = await render(<Chart payload={line} onSelect={onSelect} />);
  const plot = screen.getByRole("group", { name: "Active people" });
  (plot.element() as SVGElement).focus();
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  const live = screen.container.querySelector('[aria-live="polite"]')!;
  expect(live.textContent).toContain("This week 5");
  expect(live.textContent).toContain("Last week 8");
  await userEvent.keyboard("{Enter}");
  expect(onSelect).toHaveBeenCalledWith(line.rows[1], 1);
  await userEvent.keyboard("{End}");
  expect(live.textContent).toContain("This week 6");
});

test("a legend item hides and shows its series; stacks draw the numbers given", async () => {
  const screen = await render(<Chart payload={stacked} />);
  const group = screen.getByRole("group", { name: "Recordings by kind" });
  const bars = () =>
    group.element().querySelectorAll('path[fill="var(--chart-2)"]').length;
  expect(bars()).toBe(2);
  await screen.getByRole("button", { name: "Clips" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Clips" }))
    .toHaveAttribute("aria-pressed", "false");
  expect(bars()).toBe(0);
  await screen.getByRole("button", { name: "Clips" }).click();
  expect(bars()).toBe(2);
});

test("the table view shows the same numbers, formatted once", async () => {
  const money: ChartPayload = {
    spec: {
      version: 1,
      kind: "line",
      title: "Cost",
      summary: "Cost rose on the second day.",
      x: "day",
      xFormat: "date:day",
      y: "cost",
    },
    columns: [
      { field: "day", label: "Day", type: "date" },
      { field: "cost", label: "Provider cost", type: "number", format: "usd" },
    ],
    rows: [
      { day: "2026-12-01", cost: 4_200 },
      { day: "2026-12-02", cost: 1_005_000 },
    ],
    meta: { basis: "estimated" },
  };
  const screen = await render(<Chart payload={money} view="table" />);
  await expect.element(screen.getByText("Provider cost")).toBeInTheDocument();
  await expect.element(screen.getByText("$0.0042")).toBeInTheDocument();
  await expect.element(screen.getByText("$1.01")).toBeInTheDocument();
  await expectNoA11yViolations(screen.container, NO_CSS);
});

test("stats draw stat cards with change and basis", async () => {
  const stats: ChartPayload = {
    spec: {
      version: 1,
      kind: "stats",
      title: "This week",
      summary: "15 active people; cost up.",
      x: "label",
      y: "value",
      compare: { field: "previous" },
      unit: "unit",
      basis: "basis",
    },
    columns: [
      { field: "label", label: "Measure", type: "string" },
      { field: "value", label: "Value", type: "number" },
      { field: "previous", label: "Previous", type: "number" },
      { field: "unit", label: "Unit", type: "string" },
      { field: "basis", label: "Basis", type: "string" },
    ],
    rows: [
      {
        label: "Active people",
        value: 15,
        previous: 13,
        unit: "number",
        basis: "measured",
      },
      {
        label: "Provider cost",
        value: 45_820_000,
        previous: 38_100_000,
        unit: "usd",
        basis: "estimated",
      },
    ],
    meta: { basis: "measured" },
  };
  const screen = await render(<Chart payload={stats} />);
  await expect
    .element(screen.getByRole("group", { name: /Active people: 15/ }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("$45.82")).toBeInTheDocument();
  await expect.element(screen.getByText("Estimated")).toBeInTheDocument();
  await expect.element(screen.getByText("↑ 2")).toBeInTheDocument();
  await expectNoA11yViolations(screen.container, NO_CSS);
});

test("an invalid payload shows its summary, never a blank chart", async () => {
  const screen = await render(
    <Chart payload={{ ...line, spec: { ...line.spec, y: "nope" } }} />,
  );
  await expect.element(screen.getByText(line.spec.summary)).toBeInTheDocument();
  expect(screen.container.querySelector("svg")).toBeNull();
});

const shares: ChartPayload = {
  spec: {
    version: 1,
    kind: "donut",
    title: "Open by status",
    summary: "Todo holds the most open tasks.",
    x: "status",
    y: "tasks",
  },
  columns: [
    { field: "status", label: "Status", type: "string" },
    { field: "tasks", label: "Open tasks", type: "number" },
  ],
  rows: [
    { status: "Backlog", tasks: 8 },
    { status: "Todo", tasks: 21 },
    { status: "In progress", tasks: 16 },
    { status: "In review", tasks: 7 },
  ],
  meta: { basis: "measured" },
};

test("a server render keeps the plot's space and legend, and draws nothing at a guessed width", async () => {
  const { renderToString } = await import("react-dom/server");
  const html = renderToString(<Chart payload={line} />);
  expect(html).toContain("data-measuring");
  expect(html).not.toContain(`aria-roledescription="chart"`);
  expect(html).toContain("Last week");
});

test("a chart mounted with no width draws once revealed, at the width it then has", async () => {
  const screen = await render(
    <div data-testid="box" style={{ display: "none", width: 320 }}>
      <Chart payload={shares} />
    </div>,
  );
  const box = screen.getByTestId("box").element() as HTMLElement;
  expect(box.querySelector('svg[aria-roledescription="chart"]')).toBeNull();
  box.style.display = "block";
  const plot = screen.getByRole("group", { name: "Open by status" });
  await expect.element(plot).toBeInTheDocument();
  const el = plot.element().closest('[data-slot="chart-plot"]') as HTMLElement;
  expect(getComputedStyle(el).flexDirection).toBe("column");
});

test("drawn at the width it has: a narrow donut's legend goes under it, unscaled", async () => {
  const screen = await render(
    <div style={{ width: 320 }}>
      <Chart payload={shares} />
    </div>,
  );
  const plot = screen.getByRole("group", { name: "Open by status" });
  await expect.element(plot).toBeInTheDocument();
  const el = plot.element().closest('[data-slot="chart-plot"]') as HTMLElement;
  expect(el.dataset.drawn).toBe("donut");
  // Under the donut (a column), every legend item inside the plot.
  expect(getComputedStyle(el).flexDirection).toBe("column");
  const right = el.getBoundingClientRect().right;
  for (const item of el.querySelectorAll("li"))
    expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(right + 1);
});

test("before it measures, a wide donut's footprint is the drawn one: legend beside, same height", async () => {
  const { renderToString } = await import("react-dom/server");
  const html = renderToString(<Chart payload={shares} />);
  const host = document.createElement("div");
  host.style.width = "720px";
  host.innerHTML = html;
  document.body.append(host);
  const before = host.getBoundingClientRect().height;
  host.remove();
  const screen = await render(
    <div style={{ width: 720 }}>
      <Chart payload={shares} />
    </div>,
  );
  const plot = screen.getByRole("group", { name: "Open by status" });
  await expect.element(plot).toBeInTheDocument();
  const el = plot.element().closest('[data-slot="chart-view"]') as HTMLElement;
  expect(
    Math.abs(el.getBoundingClientRect().height - before),
  ).toBeLessThanOrEqual(1);
});

test("a chart in a content-sized flex row still measures and draws", async () => {
  const screen = await render(
    <div style={{ display: "flex", width: 600 }}>
      <Chart payload={line} />
    </div>,
  );
  await expect
    .element(screen.getByRole("group", { name: "Active people" }))
    .toBeInTheDocument();
});

test("a donut's legend side switches at 30rem, the placeholder's container query", async () => {
  const rem =
    parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  for (const [width, side] of [
    [30 * rem - 10, "column"],
    [30 * rem + 10, "row"],
  ] as const) {
    const screen = await render(
      <div style={{ width }}>
        <Chart payload={shares} />
      </div>,
    );
    const plot = screen.getByRole("group", { name: "Open by status" });
    await expect.element(plot).toBeInTheDocument();
    const el = plot
      .element()
      .closest('[data-slot="chart-plot"]') as HTMLElement;
    expect(getComputedStyle(el).flexDirection).toBe(side);
    screen.unmount();
  }
});
