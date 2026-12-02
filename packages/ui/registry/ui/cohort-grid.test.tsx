import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { CohortGrid } from "./cohort-grid";

test("a captioned table; a period not reached is empty, never 0%", async () => {
  const screen = await render(
    <CohortGrid
      caption="Still active"
      periods={["Week 1", "Week 2"]}
      rows={[
        { label: "October", size: 7, values: [1, 0.857] },
        { label: "December", size: 4, values: [0.75, null] },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("table", { name: "Still active" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("rowheader", { name: "December" }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("86%")).toBeInTheDocument();
  await expect.element(screen.getByText("Not reached")).toBeInTheDocument();
  expect(screen.container.textContent).not.toContain("0%Not");
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});
