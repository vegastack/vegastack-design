import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { Checkbox } from "./checkbox";

/*
 * Base UI renders this control as a `<span role="…">`, and this lane compiles no Tailwind, so the
 * element has a zero-size box and Playwright refuses to click it ("element is not visible"). A
 * NATIVE `.click()` exercises the same handler without a hit test — the convention this repository
 * has used for every span-rendered control since the Base UI migration. The RENDERED pointer target
 * is proven separately, on compiled CSS, by `test/geometry.browser.test.tsx`.
 */
test("clicking toggles the checked state (Checked State)", async () => {
  const screen = await render(<Checkbox aria-label="Accept" />);
  const checkbox = screen.getByRole("checkbox", { name: "Accept" });
  (checkbox.element() as HTMLElement).click();
  await expect.element(checkbox).toHaveAttribute("aria-checked", "true");
  await expect.element(checkbox).toHaveAttribute("data-checked", "");
  (checkbox.element() as HTMLElement).click();
  await expect.element(checkbox).toHaveAttribute("aria-checked", "false");
});

test("a controlled checkbox follows its prop (Checked State)", async () => {
  let checked = false;
  const screen = await render(
    <Checkbox
      aria-label="Accept"
      checked={checked}
      onCheckedChange={(next) => (checked = next)}
    />,
  );
  (
    screen.getByRole("checkbox", { name: "Accept" }).element() as HTMLElement
  ).click();
  expect(checked).toBe(true);
});

test("disabled blocks activation (Disabled)", async () => {
  let changes = 0;
  const screen = await render(
    <Checkbox
      aria-label="Accept"
      disabled
      onCheckedChange={() => (changes += 1)}
    />,
  );
  const checkbox = screen.getByRole("checkbox", { name: "Accept" });
  await expect.element(checkbox).toBeDisabled();
  (checkbox.element() as HTMLElement).click();
  expect(changes).toBe(0);
});
