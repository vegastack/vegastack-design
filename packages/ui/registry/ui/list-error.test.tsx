import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ListError } from "./list-error";

test("says what did not load, as an alert, with Try again", async () => {
  const onRetry = vi.fn();
  const screen = await render(
    <ListError things="the Inbox" onRetry={onRetry} />,
  );
  await expect
    .element(
      screen
        .getByRole("alert")
        .getByRole("heading", { name: "Couldn’t load the Inbox" }),
    )
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Try again" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
  await expectNoA11yViolations(screen.container);
});
