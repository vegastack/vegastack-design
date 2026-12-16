import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { NumberField } from "./number-field";

test("stepper buttons increment and decrement the value", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <NumberField
      aria-label="Quantity"
      defaultValue={2}
      onValueChange={onValueChange}
    />,
  );
  await screen.getByRole("button", { name: "Increase" }).click();
  expect(onValueChange).toHaveBeenLastCalledWith(3, expect.anything());
  await screen.getByRole("button", { name: "Decrease" }).click();
  expect(onValueChange).toHaveBeenLastCalledWith(2, expect.anything());
});

test("keyboard arrows step the focused input; min/max clamp", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <NumberField
      aria-label="Quantity"
      defaultValue={9}
      min={0}
      max={10}
      onValueChange={onValueChange}
    />,
  );
  const input = screen
    .getByRole("textbox", { name: "Quantity" })
    .element() as HTMLInputElement;
  input.focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(onValueChange).toHaveBeenLastCalledWith(10, expect.anything());
  await userEvent.keyboard("{ArrowUp}");
  // Clamped at max.
  expect(onValueChange).toHaveBeenLastCalledWith(10, expect.anything());
});

test("hideControls removes the steppers but keeps keyboard stepping", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <NumberField
      aria-label="Quantity"
      defaultValue={5}
      hideControls
      onValueChange={onValueChange}
    />,
  );
  expect(
    document.querySelector('[data-slot="number-field-increment"]'),
  ).toBeNull();
  expect(
    document.querySelector('[data-slot="number-field-decrement"]'),
  ).toBeNull();
  const input = screen
    .getByRole("textbox", { name: "Quantity" })
    .element() as HTMLInputElement;
  input.focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(onValueChange).toHaveBeenLastCalledWith(6, expect.anything());
});

test("disabled dims the whole group and blocks the steppers", async () => {
  const onValueChange = vi.fn();
  await render(
    <NumberField
      aria-label="Quantity"
      defaultValue={2}
      disabled
      onValueChange={onValueChange}
    />,
  );
  const input = document.querySelector(
    '[data-slot="input-group-control"]',
  ) as HTMLInputElement;
  expect(input.disabled).toBe(true);
  const inc = document.querySelector(
    '[data-slot="number-field-increment"]',
  ) as HTMLButtonElement;
  expect(inc.hasAttribute("data-disabled") || inc.disabled).toBe(true);
});
