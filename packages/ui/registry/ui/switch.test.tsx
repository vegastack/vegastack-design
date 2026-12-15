import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { Switch } from "./switch";

test("disabled blocks activation (Disabled)", async () => {
  let changes = 0;
  const screen = await render(
    <Switch
      aria-label="Airplane mode"
      disabled
      onCheckedChange={() => (changes += 1)}
    />,
  );
  const control = screen.getByRole("switch", { name: "Airplane mode" });
  await expect.element(control).toHaveAttribute("data-disabled", "");
  (control.element() as HTMLElement).click();
  expect(changes).toBe(0);
});

