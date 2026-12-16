import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { Calendar } from "./calendar";

/**
 * Every fixture pins its month. A calendar that starts on "today" is a different DOM every day,
 * which is a test that fails on the first of a month rather than on a defect.
 */
const YEAR = 2026;
const JANUARY = new Date(YEAR, 0, 1);

const dayButtons = (screen: { container: HTMLElement }) =>
  screen.container.querySelectorAll<HTMLButtonElement>("button[data-day]");

test("disabled days are blocked and marked (Booked dates)", async () => {
  const booked = [new Date(YEAR, 0, 5), new Date(YEAR, 0, 6)];
  let picked: Date | undefined;
  const screen = await render(
    <Calendar
      mode="single"
      defaultMonth={JANUARY}
      disabled={booked}
      modifiers={{ booked }}
      modifiersClassNames={{ booked: "[&>button]:line-through" }}
      onSelect={(date) => (picked = date as Date | undefined)}
    />,
  );
  // Our Button renders `aria-disabled` + `data-disabled` rather than the native attribute
  // (FRM-4), and react-day-picker marks the CELL `data-disabled="true"`.
  const disabled = [...dayButtons(screen)].find((button) =>
    button.hasAttribute("data-disabled"),
  );
  expect(disabled).toBeDefined();
  disabled!.click();
  expect(picked).toBeUndefined();
  // The dim is paired with a non-colour marker, so unavailability is never colour alone (A11Y-8).
  expect(disabled!.parentElement?.className).toContain("line-through");
});
