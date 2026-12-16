import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { SpacePicker, type SpacePickerItem } from "./space-picker";

const SPACES: SpacePickerItem[] = [
  { id: "general", space: { name: "General", access: "open", hue: "blue" } },
  { id: "mine", space: { name: "My space", access: "personal" } },
  {
    id: "sales",
    space: { name: "Sales", access: "private", hue: "green" },
    disabled: "You can view, not add, here",
  },
];

test("SpacePicker lists My space first, checks the current one, explains a disabled row, and picks", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <SpacePicker
      spaces={SPACES}
      value="general"
      onValueChange={onValueChange}
    />,
  );
  const trigger = screen.getByRole("button", { name: "Space: General" });
  await trigger.click();
  const options = document.querySelectorAll('[data-slot="space-picker-item"]');
  expect(options[0]!.textContent).toContain("My space");
  expect(
    document.querySelector(
      '[data-slot="space-picker-item"][data-checked="true"]',
    )?.textContent,
  ).toContain("General");
  await expect
    .element(screen.getByText("You can view, not add, here"))
    .toBeVisible();
  await userEvent.keyboard("My");
  await userEvent.keyboard("{Enter}");
  expect(onValueChange).toHaveBeenCalledWith("mine");
});
