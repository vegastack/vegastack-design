import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ChangeLine } from "./change-line";

test("the lead, each figure with its change in its tone, and the action", async () => {
  const screen = await render(
    <ChangeLine
      lead="This week"
      items={[
        {
          value: "9",
          label: "people active",
          change: { text: "↓ 2", tone: "negative" },
        },
        {
          value: "304",
          label: "views",
          change: { text: "↑ 17", tone: "warning" },
        },
        { value: "+64 MB", label: "stored" },
      ]}
      action={<button type="button">Ask AI</button>}
    />,
  );
  await expect.element(screen.getByText("This week")).toBeInTheDocument();
  const changes = screen.container.querySelectorAll("[data-tone]");
  expect([...changes].map((c) => c.className)).toEqual([
    expect.stringContaining("text-destructive-text"),
    expect.stringContaining("text-warning-text"),
  ]);
  await expect
    .element(screen.getByRole("button", { name: "Ask AI" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});
