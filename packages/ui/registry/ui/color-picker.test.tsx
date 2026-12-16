import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { ColorPicker, HUE_COLORS } from "./color-picker";

test("selecting a color fires onValueChange with the color name", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <ColorPicker value="blue" onValueChange={onValueChange} />,
  );
  await screen.getByRole("button", { name: "Pick a color" }).click();
  await screen.getByRole("button", { name: "Green" }).click();
  expect(onValueChange).toHaveBeenCalledOnce();
  expect(onValueChange).toHaveBeenCalledWith("green");
});

test("roving tabindex starts on the selected swatch", async () => {
  const screen = await render(<ColorPicker value="green" />);
  await screen.getByRole("button", { name: "Pick a color" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Green" }))
    .toHaveAttribute("tabindex", "0");
  await expect
    .element(screen.getByRole("button", { name: "Blue" }))
    .toHaveAttribute("tabindex", "-1");
});

test("ArrowRight moves the roving tabindex (and focus) to the next swatch", async () => {
  const screen = await render(<ColorPicker value="gray" />);
  await screen.getByRole("button", { name: "Pick a color" }).click();

  const gray = screen.getByRole("button", { name: "Gray" });
  const red = screen.getByRole("button", { name: "Red" });
  gray.element().focus();
  await userEvent.keyboard("{ArrowRight}");

  await expect.element(red).toHaveFocus();
  await expect.element(red).toHaveAttribute("tabindex", "0");
  await expect.element(gray).toHaveAttribute("tabindex", "-1");
});

test("ArrowLeft moves to the next visual swatch in RTL", async () => {
  const previousDir = document.documentElement.dir;
  document.documentElement.dir = "rtl";
  try {
    const screen = await render(<ColorPicker value="gray" />);
    await screen.getByRole("button", { name: "Pick a color" }).click();
    const gray = screen.getByRole("button", { name: "Gray" });
    const red = screen.getByRole("button", { name: "Red" });
    gray.element().focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(red).toHaveFocus();
  } finally {
    document.documentElement.dir = previousDir;
  }
});

test("inline hue palette with a separate clear action: no popover, None clears, a hue picks", async () => {
  const onValueChange = vi.fn();
  const onClear = vi.fn();
  const screen = await render(
    <ColorPicker
      variant="inline"
      colors={HUE_COLORS}
      columns={11}
      value="blue"
      onValueChange={onValueChange}
      onClear={onClear}
      aria-label="Space colour"
    />,
  );
  const group = screen.getByRole("group", { name: "Space colour" });
  await expect.element(group).toBeVisible();
  expect(group.element().querySelectorAll("button")).toHaveLength(
    HUE_COLORS.length,
  );
  await expect
    .element(screen.getByRole("button", { name: "Blue" }))
    .toHaveAttribute("aria-pressed", "true");
  await screen.getByRole("button", { name: "None" }).click();
  expect(onClear).toHaveBeenCalledTimes(1);
  await screen.getByRole("button", { name: "Purple" }).click();
  expect(onValueChange).toHaveBeenCalledWith("purple");
});
