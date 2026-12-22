import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { HealthPicker } from "./health-picker";

test("one of three is picked, and pressing it again keeps it", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <HealthPicker value="at_risk" onValueChange={onValueChange} />,
  );
  await expect
    .element(screen.getByRole("group", { name: "How is it going?" }))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: /At risk/ }).click();
  expect(onValueChange).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: /Off track/ }).click();
  expect(onValueChange).toHaveBeenLastCalledWith("off_track");
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{Enter}");
  expect(onValueChange).toHaveBeenLastCalledWith("on_track");
});
