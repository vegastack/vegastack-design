import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { Toggle } from "./toggle";

test("pressing flips the pressed state and aria-pressed with it (Usage)", async () => {
  const screen = await render(<Toggle>Italic</Toggle>);
  const toggle = screen.getByRole("button", { name: "Italic" });
  await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
  await userEvent.click(toggle);
  await expect.element(toggle).toHaveAttribute("aria-pressed", "true");
  await expect.element(toggle).toHaveAttribute("data-pressed", "");
  await userEvent.click(toggle);
  await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
});

test("API-5: loading announces busy, marks the control, and blocks activation", async () => {
  let clicks = 0;
  const screen = await render(
    <Toggle loading onClick={() => (clicks += 1)}>
      Bookmark
    </Toggle>,
  );
  const toggle = screen.getByRole("button", { name: "Bookmark" });
  await expect.element(toggle).toHaveAttribute("aria-busy", "true");
  await expect.element(toggle).toHaveAttribute("data-loading", "");
  (toggle.element() as HTMLButtonElement).click();
  expect(clicks).toBe(0);
});
