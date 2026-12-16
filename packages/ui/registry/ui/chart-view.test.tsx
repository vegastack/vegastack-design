import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import type { ChartPayload } from "@/lib/chart-spec";
import { Chart } from "./chart-view";
import { metricSeriesColors } from "@/lib/chart-tones";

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
    group
      .element()
      .querySelectorAll(
        `path[fill="${metricSeriesColors([{ field: "meetings" }, { field: "clips" }])[1]}"]`,
      ).length;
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
  await expect.element(screen.getByText("< $0.01")).toBeInTheDocument();
  await expect.element(screen.getByText("$1.01")).toBeInTheDocument();
});
