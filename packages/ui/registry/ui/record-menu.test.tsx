import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { RecordMenu } from "./record-menu";

const item = (id: string) => ({ id, label: id, onSelect: () => {} });

test("the ⋯ needs two actions: none renders nothing, one is its own button", async () => {
  const screen = await render(
    <>
      <div data-testid="none">
        <RecordMenu items={[]} />
      </div>
      <RecordMenu reveal="always" items={[item("Rename")]} />
      <RecordMenu
        reveal="always"
        name="Q3 plan"
        items={[item("Rename"), "separator", item("Delete")]}
      />
    </>,
  );
  expect(screen.getByTestId("none").element().childElementCount).toBe(0);
  await expect
    .element(screen.getByRole("button", { name: "Rename" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Q3 plan actions" }))
    .toHaveAttribute("aria-haspopup", "menu");
  await expectNoA11yViolations(screen.container);
});
