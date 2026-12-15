import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { Chip } from "./chip";

test("onRemove mounts a labelled remove control and fires on activation", async () => {
  const onRemove = vi.fn();
  const screen = await render(
    <Chip onRemove={onRemove} removeLabel="Remove API">
      API
    </Chip>,
  );
  const remove = screen.getByRole("button", { name: "Remove API" });
  await userEvent.click(remove);
  expect(onRemove).toHaveBeenCalledOnce();
});
