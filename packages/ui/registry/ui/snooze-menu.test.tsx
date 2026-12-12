import { render } from "vitest-browser-react";
import { beforeEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { expectNoA11yViolations } from "../../test/a11y";
import { Button } from "./button";
import { SnoozeMenu } from "./snooze-menu";

// The web forms; phone width (below 640px) shows the sheets.
beforeEach(async () => {
  await page.viewport(1280, 800);
});

const CHOICES = [
  { key: "hour", label: "In 1 hour", until: "2026-12-11T10:30:00Z" },
  {
    key: "next_working_day",
    label: "Next working day",
    timeLabel: "Tomorrow, 9:30",
    until: "2026-12-12T04:00:00Z",
  },
];

test("lists the served choices with their times, then Pick a time; a choice snoozes until it", async () => {
  const onSnooze = vi.fn();
  const screen = await render(
    <SnoozeMenu
      choices={CHOICES}
      maxUntil="2027-03-01T00:00:00Z"
      onSnooze={onSnooze}
    >
      <Button variant="outline">Snooze</Button>
    </SnoozeMenu>,
  );
  await screen.getByRole("button", { name: "Snooze" }).click();
  await expect
    .element(screen.getByRole("menuitem", { name: /Next working day/ }))
    .toHaveTextContent("Next working dayTomorrow, 9:30");
  await expect
    .element(screen.getByRole("menuitem", { name: "Pick a time" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(document.body, ["color-contrast"]);
  await screen.getByRole("menuitem", { name: /In 1 hour/ }).click();
  expect(onSnooze).toHaveBeenCalledWith("2026-12-11T10:30:00Z");
});

test("Pick a time shows a calendar and a time field, and waits for a day", async () => {
  const screen = await render(
    <SnoozeMenu
      choices={CHOICES}
      maxUntil="2099-01-01T00:00:00Z"
      onSnooze={() => {}}
    >
      <Button variant="outline">Snooze</Button>
    </SnoozeMenu>,
  );
  await screen.getByRole("button", { name: "Snooze" }).click();
  await screen.getByRole("menuitem", { name: "Pick a time" }).click();
  await expect.element(screen.getByRole("grid")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Snooze" }).last())
    .toBeDisabled();
});
