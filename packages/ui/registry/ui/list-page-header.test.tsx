import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ListPageHeader } from "./list-page-header";
import { ScopeTabs } from "./scope-tabs";

test("title, then tabs, then the toolbar", async () => {
  const screen = await render(
    <ListPageHeader
      title="Tasks"
      tabs={
        <ScopeTabs
          items={[
            { value: "mine", label: "My tasks" },
            { value: "team", label: "Team" },
          ]}
        />
      }
      toolbar={{
        search: {
          value: "",
          onValueChange: () => {},
          placeholder: "Search tasks",
        },
      }}
    />,
  );
  const heading = screen
    .getByRole("heading", { level: 1, name: "Tasks" })
    .element();
  const tabs = screen.getByRole("tablist").element();
  const toolbar = screen.getByRole("toolbar").element();
  expect(
    heading.compareDocumentPosition(tabs) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(
    tabs.compareDocumentPosition(toolbar) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  await expectNoA11yViolations(screen.container);
});
