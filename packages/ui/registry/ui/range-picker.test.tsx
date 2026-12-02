import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { todayIn, type AnalyticsRange } from "@/lib/analytics-range";
import { RangePicker } from "./range-picker";

test("a preset resolves to the workspace's days; Custom range is always offered; compare toggles", async () => {
  const zone = "UTC";
  const today = todayIn(zone);
  const onChange = vi.fn();
  const value: AnalyticsRange = {
    preset: "last-30-days",
    from: today,
    to: today,
    compare: true,
  };
  const screen = await render(
    <RangePicker value={value} onValueChange={onChange} timeZone={zone} />,
  );
  await expect.element(screen.getByText("Days in UTC")).toBeInTheDocument();
  await screen.getByRole("button", { name: "Range: Last 30 days" }).click();
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Custom range" }))
    .toBeInTheDocument();
  await screen.getByRole("menuitemradio", { name: "Last 7 days" }).click();
  expect(onChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ preset: "last-7-days", to: today }),
  );
  (
    screen
      .getByRole("switch", { name: "Compare to previous period" })
      .element() as HTMLElement
  ).click();
  expect(onChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ compare: false }),
  );
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});
