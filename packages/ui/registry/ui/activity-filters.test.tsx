import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ActivityFilters, type ActivityFiltersValue } from "./activity-filters";

const TYPES = [
  { id: "t-call", name: "Call" },
  { id: "t-wa", name: "WhatsApp" },
  { id: "t-visit", name: "Site visit" },
  { id: "t-demo", name: "Showroom demo" },
];

const VALUE: ActivityFiltersValue = {
  type: "all",
  teammates: [],
  range: null,
  rollup: false,
};

test("the chips: All, the workspace's types in its order, then Tasks and Changes", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <ActivityFilters
      types={TYPES}
      value={VALUE}
      onChange={onChange}
      rollupLabel="Include contacts, leads and deals"
    />,
  );
  const chips = [
    ...screen.container.querySelectorAll('[data-slot="activity-filters-type"]'),
  ].map((chip) => chip.textContent);
  expect(chips).toEqual([
    "All",
    "Call",
    "WhatsApp",
    "Site visit",
    "Showroom demo",
    "Tasks",
    "Changes",
  ]);
  await expect
    .element(screen.getByRole("button", { name: "All" }))
    .toHaveAttribute("aria-pressed", "true");
  await screen.getByRole("button", { name: "Showroom demo" }).click();
  expect(onChange).toHaveBeenLastCalledWith({ ...VALUE, type: "t-demo" });
  await screen
    .getByRole("switch", { name: "Include contacts, leads and deals" })
    .click();
  expect(onChange).toHaveBeenLastCalledWith({ ...VALUE, rollup: true });
  await expectNoA11yViolations(screen.container);
});

test("no roll-up switch unless offered; disabled turns the chips off", async () => {
  const screen = await render(
    <ActivityFilters
      types={TYPES}
      value={VALUE}
      onChange={() => {}}
      disabled
    />,
  );
  expect(screen.container.querySelector('[role="switch"]')).toBeNull();
  await expect
    .element(screen.getByRole("button", { name: "Tasks" }))
    .toBeDisabled();
});

test("the date reads Any date while unset and Date: once a range is chosen", async () => {
  const screen = await render(
    <ActivityFilters types={TYPES} value={VALUE} onChange={() => {}} />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Any date" }))
    .toBeVisible();
  await screen.rerender(
    <ActivityFilters
      types={TYPES}
      value={{
        ...VALUE,
        range: {
          from: new Date(2026, 11, 7),
          to: new Date(2026, 11, 13),
          preset: "thisWeek",
        },
      }}
      onChange={() => {}}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Date: This week" }))
    .toBeVisible();
});
