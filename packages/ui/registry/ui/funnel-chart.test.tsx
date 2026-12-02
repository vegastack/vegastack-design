import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { FunnelChart } from "./funnel-chart";

test("each step reads with its count and the share from the step before", async () => {
  const screen = await render(
    <FunnelChart
      aria-label="Invite to use"
      steps={[
        { label: "Invited", value: 26 },
        { label: "Joined", value: 24 },
        { label: "Active", value: 0 },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("listitem", { name: "Invited: 26" }))
    .toBeInTheDocument();
  await expect
    .element(
      screen.getByRole("listitem", { name: "Joined: 24, 92% of Invited" }),
    )
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("listitem", { name: "Active: 0, 0% of Joined" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});
