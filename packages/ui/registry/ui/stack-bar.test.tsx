import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { StackBar, stackBarColors } from "./stack-bar";

test("each part reads with its count and share; empty parts are left out", async () => {
  const screen = await render(
    <StackBar
      total="304 open"
      label="Open tasks by status"
      segments={[
        { key: "backlog", label: "Backlog", value: 18, tone: "neutral" },
        { key: "todo", label: "Todo", value: 251 },
        { key: "progress", label: "In progress", value: 25 },
        { key: "review", label: "In review", value: 10 },
        { key: "declined", label: "Declined", value: 0 },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("list", { name: "Open tasks by status" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("listitem", { name: "Todo: 251, 83%" }))
    .toBeInTheDocument();
  expect(
    screen.container.querySelectorAll('[data-slot="stack-bar-row"]'),
  ).toHaveLength(4);
  expect(screen.container.querySelector('[data-key="declined"]')).toBeNull();
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});

test("colour follows meaning, never order: toned parts don't shift the categories' hues", () => {
  expect(
    stackBarColors([{ tone: "success" }, {}, { tone: "danger" }, {}]),
  ).toEqual([
    "var(--success)",
    "var(--chart-1)",
    "var(--destructive)",
    "var(--chart-2)",
  ]);
});
