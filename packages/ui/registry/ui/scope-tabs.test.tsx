import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ScopeTabs } from "./scope-tabs";

test("state mode is a named tablist; link mode is a nav marking the current page", async () => {
  const screen = await render(
    <>
      <ScopeTabs
        defaultValue="team"
        items={[
          { value: "mine", label: "My tasks", count: 12 },
          { value: "team", label: "Team" },
        ]}
      />
      <ScopeTabs
        label="Project tabs"
        currentHref="/p/tasks"
        items={[
          { value: "overview", label: "Overview", href: "/p" },
          { value: "tasks", label: "Tasks", href: "/p/tasks" },
        ]}
      />
    </>,
  );
  await expect
    .element(screen.getByRole("tab", { name: "Team" }))
    .toHaveAttribute("aria-selected", "true");
  await expect
    .element(screen.getByRole("link", { name: "Tasks" }))
    .toHaveAttribute("aria-current", "page");
  await expectNoA11yViolations(screen.container);
});
