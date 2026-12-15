import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { VegaStackMark } from "./vegastack-mark";

test("decorative by default, an image when labelled", async () => {
  const screen = await render(
    <>
      <VegaStackMark data-testid="decorative" />
      <VegaStackMark variant="wordmark" label="VegaStack" />
    </>,
  );
  await expect
    .element(screen.getByTestId("decorative"))
    .toHaveAttribute("aria-hidden", "true");
  await expect
    .element(screen.getByRole("img", { name: "VegaStack" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});
