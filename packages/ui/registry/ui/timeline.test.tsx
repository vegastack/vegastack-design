import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
// Real layout: the container query, sticky column and scroller need the compiled classes.
import geometryCss from "../../test/geometry.css?inline";
import { expect, test, vi } from "vitest";
import { HealthIndicator } from "./health-indicator";
import { Timeline, type TimelineRow } from "./timeline";

const sheet = document.createElement("style");
sheet.textContent = geometryCss;
document.head.append(sheet);

const ROWS: TimelineRow[] = [
  {
    id: "i1",
    label: "Self-serve onboarding",
    sublabel: "INI-1",
    start: "2026-10-01",
    end: "2027-01-31",
    status: "active",
    leading: <HealthIndicator health="at_risk" labelHidden />,
    leadingLabel: "At risk",
    markers: [
      { id: "m1", date: "2026-11-02", label: "Beta", state: "done" },
      { id: "m2", date: "2026-11-15", label: "Pricing", state: "late" },
    ],
  },
  {
    id: "i2",
    label: "Warehouse move",
    start: "2027-02-01",
    end: "2027-04-30",
    status: "planned",
  },
  { id: "i3", label: "Brand refresh", status: "planned" },
];

function bars() {
  return document.querySelector<HTMLElement>('[data-slot="timeline-bars"]')!;
}

test("rows are one Tab stop: ↓ moves, Enter opens", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <div style={{ width: 960 }}>
      <Timeline rows={ROWS} today="2026-11-21" onOpen={onOpen} />
    </div>,
  );
  const rows = [
    ...bars().querySelectorAll<HTMLElement>('[data-slot="timeline-row"]'),
  ];
  expect(rows.map((r) => r.tabIndex)).toEqual([0, -1, -1]);
  rows[0]!.focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(rows[1]);
  await userEvent.keyboard("{Enter}");
  expect(onOpen).toHaveBeenCalledWith("i2");
  await userEvent.keyboard("{End}");
  expect(document.activeElement).toBe(rows[2]);
  void screen;
});

test("zoom: Month and Quarter, uncontrolled or controlled", async () => {
  function Controlled({ onZoom }: { onZoom: (z: string) => void }) {
    const [zoom, setZoom] = React.useState<"month" | "quarter">("quarter");
    return (
      <div style={{ width: 960 }}>
        <Timeline
          rows={ROWS}
          today="2026-11-21"
          zoom={zoom}
          onZoomChange={(z) => {
            onZoom(z);
            setZoom(z);
          }}
        />
      </div>
    );
  }
  const onZoom = vi.fn();
  const screen = await render(<Controlled onZoom={onZoom} />);
  const root = document.querySelector<HTMLElement>('[data-slot="timeline"]')!;
  expect(root.dataset.zoom).toBe("quarter");
  await expect.element(screen.getByText("Q1 2027")).toBeVisible();
  await screen.getByRole("button", { name: "Month" }).click();
  expect(onZoom).toHaveBeenCalledWith("month");
  expect(root.dataset.zoom).toBe("month");
  await expect.element(screen.getByText("Dec")).toBeVisible();
});

test("loadMore asks for the next page when the end comes into view", async () => {
  const onLoadMore = vi.fn();
  await render(
    <div style={{ width: 960 }}>
      <Timeline
        rows={ROWS}
        today="2026-11-21"
        loadMore={{ hasMore: true, onLoadMore }}
      />
    </div>,
  );
  await vi.waitFor(() => expect(onLoadMore).toHaveBeenCalled());
});

test("opens on today in RTL too (a negative scroll offset)", async () => {
  await render(
    <div dir="rtl" style={{ width: 960 }}>
      <Timeline rows={ROWS} today="2026-11-21" onOpen={() => {}} />
    </div>,
  );
  const scroller = bars().querySelector<HTMLElement>(
    '[data-slot="timeline-scroller"]',
  )!;
  await vi.waitFor(() => expect(scroller.scrollLeft).toBeLessThan(0));
});
