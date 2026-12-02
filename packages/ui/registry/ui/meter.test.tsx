import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { Meter } from "./meter";

test("a named meter that says its value and, past the limit, says so in words", async () => {
  const screen = await render(
    <div>
      <Meter
        label="Monthly allowance"
        value="$45.82"
        of="of $100.00"
        percent={46}
      />
      <Meter label="Storage" value="$104.20" of="of $100.00" percent={104} />
    </div>,
  );
  const a = screen.getByRole("meter", { name: "Monthly allowance" });
  await expect.element(a).toHaveAttribute("aria-valuenow", "46");
  await expect
    .element(a)
    .toHaveAttribute("aria-valuetext", "$45.82, of $100.00, 46% used");
  await expect.element(screen.getByText("Over the limit")).toBeInTheDocument();
  const b = screen.getByRole("meter", { name: "Storage" });
  await expect.element(b).toHaveAttribute("aria-valuenow", "100");
  expect(
    screen.container.querySelectorAll('[data-tone="danger"]'),
  ).toHaveLength(1);
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});
