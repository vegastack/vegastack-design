import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { StatusChip, StatusPicker, type StatusOption } from "./status-picker";

const OPTIONS: StatusOption[] = [
  { id: "todo", label: "Todo", group: "unstarted" },
  { id: "doing", label: "In progress", group: "started" },
  { id: "done", label: "Done", group: "completed" },
];

test("the chip and the picker show the glyph and the name; a digit picks while the search is empty", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <>
      <StatusChip status={OPTIONS[0]!} />
      <StatusPicker
        options={OPTIONS}
        groups={[
          { key: "unstarted", label: "Todo" },
          { key: "started", label: "In progress" },
          { key: "completed", label: "Done" },
        ]}
        value="todo"
        onValueChange={onValueChange}
      />
    </>,
  );
  await expectNoA11yViolations(screen.container);
  await screen.getByRole("button", { name: "Status: Todo" }).click();
  await expect.element(screen.getByRole("listbox")).toBeVisible();
  await expectNoA11yViolations(document.body);
  await userEvent.keyboard("3");
  expect(onValueChange).toHaveBeenCalledWith("done", OPTIONS[2]);
});
