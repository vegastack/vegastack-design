import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { StreakCount, StreakDays, type StreakDay } from "./streak-count";

test("inline shows the days, nothing when off or 0; a cell shows — when off; a row nothing when off", async () => {
  const screen = await render(
    <div>
      <div data-testid="inline">
        <StreakCount count={12} />
      </div>
      <div data-testid="one">
        <StreakCount count={1} />
      </div>
      <div data-testid="inline-off">
        <StreakCount count={null} />
      </div>
      <div data-testid="inline-zero">
        <StreakCount count={0} />
      </div>
      <div data-testid="cell-off">
        <StreakCount variant="cell" count={null} />
      </div>
      <div data-testid="cell">
        <StreakCount variant="cell" count={25} />
      </div>
      <div data-testid="row">
        <StreakCount variant="row" count={25} />
      </div>
      <div data-testid="row-off">
        <StreakCount variant="row" count={null} />
      </div>
    </div>,
  );
  const text = (id: string) => screen.getByTestId(id).element().textContent;
  expect(text("inline")).toBe("12 days");
  expect(
    screen
      .getByTestId("inline")
      .element()
      .querySelector("[title]")
      ?.getAttribute("title"),
  ).toBe("Check-in streak");
  expect(text("one")).toBe("1 day");
  expect(text("inline-off")).toBe("");
  expect(text("inline-zero")).toBe("");
  expect(text("cell-off")).toBe("—");
  expect(text("cell")).toBe("25");
  expect(text("row")).toBe("Check-in streak25 working days");
  expect(text("row-off")).toBe("");
  await expectNoA11yViolations(screen.container);
});

const DAYS: StreakDay[] = [
  { day: "2026-12-01", countedBy: "check_in", workDay: true },
  { day: "2026-12-02", countedBy: "forgiven", workDay: true },
  { day: "2026-12-03", countedBy: null, workDay: true },
  { day: "2026-12-05", countedBy: null, workDay: false },
  { day: "2026-12-07", countedBy: "log", workDay: true },
  { day: "2026-12-08", countedBy: "moment", workDay: true },
];

test("StreakDays lays days in Monday-to-Sunday weeks and tells kept, forgiven, missed and off apart", async () => {
  const screen = await render(<StreakDays count={12} days={DAYS} />);
  const grid = screen.container.querySelector<HTMLElement>(
    '[data-slot="streak-days-grid"]',
  )!;
  const cells = [...grid.children] as HTMLElement[];
  // Two calendar weeks: Tue 1 Dec starts in column 2; Mon 7 Dec starts the second row.
  expect(cells).toHaveLength(14);
  expect(cells[1]!.dataset.state).toBe("kept");
  expect(cells[2]!.dataset.state).toBe("forgiven");
  expect(cells[3]!.dataset.state).toBe("missed");
  expect(cells[5]!.dataset.state).toBe("off");
  expect(cells[7]!.dataset.state).toBe("kept");
  expect(cells[8]!.dataset.state).toBe("kept");
  expect(cells[2]!.getAttribute("aria-label")).toBe("Dec 2, 2026: forgiven");
  const forgiven = screen.container.querySelector(
    '[data-slot="streak-days-forgiven"]',
  )!;
  expect(forgiven.textContent).toBe("Dec 2, 2026 · forgiven");
  expect(screen.container.querySelector("button")).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("an inline count with onClick opens the days", async () => {
  const onClick = vi.fn();
  const screen = await render(
    <StreakCount count={12} onClick={onClick} days={DAYS} />,
  );
  await screen
    .getByRole("button", { name: "Check-in streak: 12 days" })
    .click();
  expect(onClick).toHaveBeenCalledOnce();
  await expect
    .element(screen.getByText("working days in a row"))
    .toBeInTheDocument();
  await expectNoA11yViolations(document.body, ["color-contrast"]);
});
