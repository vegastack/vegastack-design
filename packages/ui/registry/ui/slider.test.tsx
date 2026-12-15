import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { Slider } from "./slider";

/*
 * Base UI keeps the real control in a visually hidden `<input type="range">` inside the thumb, so
 * `role="slider"` resolves to THAT input, not to the thumb span. The reset forwards the root's
 * `aria-label` to it through `getAriaLabel` (A11Y-16) — these helpers read the input directly so a
 * naming regression fails on the assertion rather than on a locator timeout.
 */
const inputs = (screen: { container: HTMLElement }) => [
  ...screen.container.querySelectorAll<HTMLInputElement>('input[type="range"]'),
];

const firstInput = (screen: { container: HTMLElement }) => {
  const [input] = inputs(screen);
  if (!input) throw new Error("slider rendered no range input");
  return input;
};

test("keyboard moves the value (Usage, Accessibility)", async () => {
  const screen = await render(
    <Slider
      defaultValue={[50]}
      min={0}
      max={100}
      step={1}
      aria-label="Value"
    />,
  );
  const input = firstInput(screen);
  input.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(input.getAttribute("aria-valuenow")).toBe("51");
  await userEvent.keyboard("{Home}");
  expect(input.getAttribute("aria-valuenow")).toBe("0");
});

test("disabled marks the control and blocks keyboard changes (Disabled)", async () => {
  const screen = await render(
    <Slider defaultValue={[50]} disabled aria-label="Value" />,
  );
  const root = screen.container.querySelector(
    '[data-slot="slider"]',
  ) as HTMLElement;
  expect(root.hasAttribute("data-disabled")).toBe(true);
  const input = firstInput(screen);
  input.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(input.getAttribute("aria-valuenow")).toBe("50");
});

