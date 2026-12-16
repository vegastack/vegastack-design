import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { DropdownMenuItem } from "./dropdown-menu";
import {
  Inbox,
  InboxGroup,
  InboxList,
  InboxRow,
  InboxUpdateGroup,
} from "./inbox";

/** A touch held on `target` for `ms`, ending in the click a release may send. */
async function longPress(target: Element, ms = 600, drift = 0) {
  const at = target.getBoundingClientRect();
  const x = at.left + 10;
  const y = at.top + 10;
  const fire = (type: string, dx = 0) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerType: "touch",
        isPrimary: true,
        clientX: x + dx,
        clientY: y,
      }),
    );
  fire("pointerdown");
  if (drift) fire("pointermove", drift);
  await new Promise((resolve) => setTimeout(resolve, ms));
  fire("pointerup", drift);
  target.dispatchEvent(
    new MouseEvent("mousedown", { bubbles: true, detail: 1 }),
  );
  target.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }),
  );
}

test("on touch, a long press opens the row's menu and its trailing click neither opens the row nor closes the menu", async () => {
  const onOpen = vi.fn();
  const onArchive = vi.fn();
  const screen = await render(
    <Inbox onOpen={onOpen}>
      <InboxGroup label="Today">
        <InboxRow
          value="one"
          label="assigned"
          kindLine="Assigned · Asha"
          title="Asha assigned you a task"
          unread={false}
          menu={
            <DropdownMenuItem onClick={onArchive}>Archive</DropdownMenuItem>
          }
        />
      </InboxGroup>
    </Inbox>,
  );
  const row = screen.getByRole("button", { name: /Asha assigned you/ });
  await longPress(row.element());
  const archive = screen.getByRole("menuitem", { name: "Archive" });
  await expect.element(archive).toBeVisible();
  expect(onOpen).not.toHaveBeenCalled();
  // A keyboard's activation (a click with no pointer behind it) is never swallowed.
  archive
    .element()
    .dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, detail: 0 }),
    );
  expect(onArchive).toHaveBeenCalledOnce();
});

test("on touch, a press that moves is a scroll, not a long press", async () => {
  const screen = await render(
    <Inbox>
      <InboxGroup label="Today">
        <InboxRow
          value="one"
          label="assigned"
          kindLine="Assigned · Asha"
          title="Asha assigned you a task"
          unread={false}
          menu={<DropdownMenuItem>Archive</DropdownMenuItem>}
        />
      </InboxGroup>
    </Inbox>,
  );
  await longPress(
    screen.getByText("Asha assigned you a task").element(),
    600,
    40,
  );
  expect(screen.getByRole("menuitem", { name: "Archive" }).query()).toBeNull();
});

// --- InboxRow, InboxUpdateGroup, InboxUpdateLine (catch-up DS-5) --------------------------------

test("J / K walk InboxRows, inside a sheet that holds the Inbox too", async () => {
  const screen = await render(
    <div role="dialog" aria-label="Inbox panel">
      <Inbox onOpen={() => {}}>
        <InboxList>
          <InboxRow
            value="a"
            label="fyi"
            kindLine="FYI · Asha"
            title="First"
            unread={false}
          />
          <InboxRow
            value="b"
            label="fyi"
            kindLine="FYI · Asha"
            title="Second"
            unread={false}
          />
        </InboxList>
      </Inbox>
    </div>,
  );
  (
    screen
      .getByRole("button", { name: "FYI · Asha, First" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("j");
  await expect
    .element(screen.getByRole("button", { name: "FYI · Asha, First" }))
    .toHaveAttribute("aria-current", "true");
  await userEvent.keyboard("j");
  await expect
    .element(screen.getByRole("button", { name: "FYI · Asha, Second" }))
    .toHaveFocus();
});

test("an Updates group shows its newest line, how many more, and Undo", async () => {
  const onUndo = vi.fn();
  const onOpen = vi.fn();
  const screen = await render(
    <InboxList>
      <InboxUpdateGroup
        value="task:39"
        recordName="Quote for Northwind"
        icon={<svg aria-hidden />}
        unread
        more={3}
        onOpen={onOpen}
        latest={{
          line: "Scout set the due date",
          at: new Date(),
          undoLabel: "Undo",
          onUndo,
        }}
      />
    </InboxList>,
  );
  await expect.element(screen.getByText("3 more")).toBeInTheDocument();
  await screen.getByRole("button", { name: "Undo" }).click();
  expect(onUndo).toHaveBeenCalledOnce();
  expect(onOpen).not.toHaveBeenCalled();
});
