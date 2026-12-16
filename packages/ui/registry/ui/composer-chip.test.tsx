import { useState } from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { ComposerChip } from "./composer-chip";
import "../../test/geometry.css";

function Plan() {
  const [on, setOn] = useState(false);
  return (
    <ComposerChip pressed={on} onPressedChange={setOn}>
      Plan
    </ComposerChip>
  );
}

test("a toggle flips aria-pressed by click and by keyboard", async () => {
  const screen = await render(<Plan />);
  const chip = page.getByRole("button", { name: "Plan" });
  await expect.element(chip).toHaveAttribute("aria-pressed", "false");
  await chip.click();
  await expect.element(chip).toHaveAttribute("aria-pressed", "true");
  await userEvent.keyboard(" ");
  await expect.element(chip).toHaveAttribute("aria-pressed", "false");
  expect(
    screen.container.querySelector<HTMLElement>('[data-slot="composer-chip"]')!
      .dataset.kind,
  ).toBe("toggle");
});
