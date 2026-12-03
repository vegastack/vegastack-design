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
  await screen.getByRole("button", { name: "Last 30 days" }).click();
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

test("an unfinished custom range is dropped when the calendar closes", async () => {
  const today = todayIn("UTC");
  const from = new Date(Date.parse(`${today}T00:00:00Z`) - 9 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const value: AnalyticsRange = {
    preset: "custom",
    from,
    to: today,
    compare: false,
  };
  const screen = await render(
    <RangePicker
      value={value}
      onValueChange={() => undefined}
      timeZone="UTC"
    />,
  );
  const trigger = screen.container.querySelector<HTMLElement>(
    '[data-slot="date-range-picker-trigger"]',
  )!;
  const before = trigger.textContent;
  trigger.click();
  const day = await vi.waitFor(() => {
    const b = document.querySelector<HTMLButtonElement>(
      '[data-slot="date-range-picker-content"] button[data-day]:not([disabled])',
    );
    if (!b) throw new Error("calendar not drawn");
    return b;
  });
  day.click();
  await vi.waitFor(() => expect(trigger.textContent).not.toBe(before));
  document.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  (document.activeElement as HTMLElement | null)?.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  await vi.waitFor(() => expect(trigger.textContent).toBe(before));
});

test("Custom range closes the menu and opens the calendar at once", async () => {
  const today = todayIn("UTC");
  function Controlled() {
    const [value, setValue] = React.useState<AnalyticsRange>({
      preset: "last-30-days",
      from: today,
      to: today,
      compare: false,
    });
    return (
      <RangePicker value={value} onValueChange={setValue} timeZone="UTC" />
    );
  }
  const screen = await render(<Controlled />);
  await screen.getByRole("button", { name: "Last 30 days" }).click();
  await screen.getByRole("menuitemradio", { name: "Custom range" }).click();
  await vi.waitFor(() =>
    expect(document.querySelector('[role="menu"]')).toBeNull(),
  );
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="date-range-picker-content"]'),
    ).not.toBeNull(),
  );
});
