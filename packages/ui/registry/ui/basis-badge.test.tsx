import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { BasisBadge } from "./basis-badge";

test("a basis reads as its label with its meaning; measured shows only when asked", async () => {
  const screen = await render(
    <div>
      <BasisBadge basis="estimated" />
      <BasisBadge basis="missing" />
      <BasisBadge basis="measured" />
      <BasisBadge basis="measured" showMeasured />
    </div>,
  );
  await expect
    .element(screen.getByText("Estimated", { exact: true }))
    .toHaveAttribute(
      "title",
      "Worked out: tokens × price, or a sampled share.",
    );
  await expect
    .element(screen.getByText("Estimated, price missing"))
    .toBeInTheDocument();
  expect(
    screen.container.querySelectorAll('[data-basis="measured"]'),
  ).toHaveLength(1);
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});
