import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { NewButton } from "./new-button";

test("reads New {thing}; a split names its menu half", async () => {
  const screen = await render(
    <>
      <NewButton thing="task" onClick={() => {}} />
      <NewButton
        thing="page"
        onClick={() => {}}
        kinds={[
          { value: "page", label: "Page", onSelect: () => {} },
          { value: "table", label: "Table", onSelect: () => {} },
        ]}
      />
    </>,
  );
  await expect
    .element(screen.getByRole("button", { name: "New task" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "New page" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "More to create" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});
