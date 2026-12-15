import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { RecordCard } from "./record-card";

test("a card is one link named by its title; a record without a title is unavailable, never nothing", async () => {
  const screen = await render(
    <>
      <RecordCard
        kind="Task"
        title="Send the Q3 pricing"
        status={{ group: "unstarted", label: "Todo" }}
        href="/tasks/1"
      />
      <RecordCard kind="Google Doc" title={null} />
    </>,
  );
  await expect
    .element(screen.getByRole("link", { name: "Send the Q3 pricing" }))
    .toHaveAttribute("href", "/tasks/1");
  await expect.element(screen.getByText("No longer available")).toBeVisible();
  expect(screen.getByRole("link").elements()).toHaveLength(1);
  await expectNoA11yViolations(screen.container);
});
