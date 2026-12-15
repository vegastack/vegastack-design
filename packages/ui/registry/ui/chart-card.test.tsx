import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import type { ChartPayload } from "@/lib/chart-spec";
import { ChartCard, ChartFullScreen } from "./chart-card";

const payload: ChartPayload = {
  spec: {
    version: 1,
    kind: "bar",
    title: "Tasks assigned each day",
    summary: "6 on the busiest day.",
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
  ],
  meta: {
    basis: "agent",
    source: "Tasks · Assigned to you",
    countsFrom: "2027-01-18",
  },
};

test("Ask AI hands over the chart; full screen shows it large with its numbers", async () => {
  const ask = vi.fn();
  const screen = await render(<ChartCard payload={payload} onAskAi={ask} />);
  await screen.getByRole("button", { name: "Ask AI" }).click();
  expect(ask).toHaveBeenCalledWith(
    expect.objectContaining({ spec: payload.spec }),
  );
  await screen.getByRole("button", { name: "Full screen" }).click();
  const dialog = screen.getByRole("dialog", {
    name: "Tasks assigned each day",
  });
  await expect.element(dialog).toBeInTheDocument();
  // Data: the newest row first.
  const data = dialog.getByRole("region", { name: "Data · 2 rows" });
  await expect.element(data).toBeInTheDocument();
  expect(data.element().textContent?.indexOf("Jan 19")).toBeLessThan(
    data.element().textContent?.indexOf("Jan 18") ?? 0,
  );
});

test("full screen's Data lists the newest rows first whatever order they came in", async () => {
  const screen = await render(
    <ChartFullScreen
      open
      onOpenChange={() => undefined}
      payload={{
        ...payload,
        rows: [
          { day: "2027-01-19", assigned: 6 },
          { day: "2027-01-17", assigned: 1 },
          { day: "2027-01-18", assigned: 2 },
        ],
      }}
    />,
  );
  const text =
    screen.getByRole("region", { name: "Data · 3 rows" }).element()
      .textContent ?? "";
  expect(text.indexOf("Jan 19")).toBeLessThan(text.indexOf("Jan 18"));
  expect(text.indexOf("Jan 18")).toBeLessThan(text.indexOf("Jan 17"));
});

test("Data orders timestamps by instant, whatever offset each carries", async () => {
  const screen = await render(
    <ChartFullScreen
      open
      onOpenChange={() => undefined}
      payload={{
        ...payload,
        columns: [
          { field: "day", label: "At", type: "date" },
          { field: "assigned", label: "Assigned", type: "number" },
        ],
        rows: [
          { day: "2027-01-19T00:30:00+05:30", assigned: 1 },
          { day: "2027-01-18T23:00:00Z", assigned: 7 },
        ],
      }}
    />,
  );
  // 23:00 UTC on the 18th is the later instant, though the other row's string reads later.
  const data = screen.getByRole("region", { name: "Data · 2 rows" }).element();
  const values = [
    ...data.querySelectorAll('[data-slot="chart-table-list"] li'),
  ].map((row) => row.textContent?.trim().slice(-1));
  expect(values).toEqual(["7", "1"]);
});

test("a card with custom content offers its own CSV, called without a payload", async () => {
  const csv = vi.fn();
  const screen = await render(
    <ChartCard title="Rows" expandable={false} onDownloadCsv={csv}>
      <p>Rows</p>
    </ChartCard>,
  );
  await screen.getByRole("button", { name: "More chart actions" }).click();
  await screen.getByRole("menuitem", { name: "Download CSV" }).click();
  expect(csv).toHaveBeenCalledWith(undefined);
});

test("full screen stays open while the chart reloads", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <ChartCard payload={payload} fullScreen onFullScreenChange={onChange} />,
  );
  await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
  await screen.rerender(
    <ChartCard
      payload={payload}
      state="loading"
      fullScreen
      onFullScreenChange={onChange}
    />,
  );
  await expect.element(screen.getByRole("dialog")).toBeInTheDocument();
  expect(onChange).not.toHaveBeenCalled();
});
