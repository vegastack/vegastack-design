import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { EmptyHero } from "./empty-hero";

test("a headed section with a decorative mark and named starters", async () => {
  const screen = await render(
    <EmptyHero
      mark="tasks"
      title="No tasks yet"
      description="Tasks you create land here."
      starters={[{ id: "week", label: "Plan my week", onSelect: () => {} }]}
    />,
  );
  await expect
    .element(screen.getByRole("heading", { name: "No tasks yet" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("group", { name: "Start with" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});
