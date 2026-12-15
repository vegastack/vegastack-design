import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { DropdownMenuItem } from "./dropdown-menu";
import {
  INBOX_TABS,
  Inbox,
  InboxFilters,
  InboxGroup,
  InboxList,
  InboxRow,
  InboxUpdateGroup,
  InboxUpdateLine,
} from "./inbox";

test("InboxFilters: For you · Updates · Done tabs, and no Unread toggle (T31)", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <InboxFilters value="for-you" onValueChange={onValueChange} />,
  );
  const tabs = screen.getByRole("tablist", { name: "Show" });
  const names = Array.from(
    tabs.element().querySelectorAll('[role="tab"]'),
    (tab) => tab.textContent,
  );
  expect(names).toEqual(["For you", "Updates", "Done"]);
  await expect
    .element(tabs.getByRole("tab", { name: "For you" }))
    .toHaveAttribute("aria-selected", "true");
  await tabs.getByRole("tab", { name: "Done" }).click();
  expect(onValueChange).toHaveBeenCalledWith("done");
  expect(
    screen.container.querySelectorAll("button[aria-pressed]"),
  ).toHaveLength(0);
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});

test("InboxFilters: app tabs carry counts", async () => {
  const screen = await render(
    <InboxFilters
      value="mentions"
      onValueChange={() => {}}
      tabs={[
        { value: "for-you", label: "For you", count: 4 },
        { value: "mentions", label: "Mentions", count: 2 },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("tab", { name: "Mentions 2" }))
    .toHaveAttribute("aria-selected", "true");
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});

test("a page Inbox has no visible header, is named by its hidden title and pages from the viewport", async () => {
  const onLoadMore = vi.fn();
  const screen = await render(
    <Inbox
      layout="page"
      title={<span>Mentions</span>}
      onLoadMore={onLoadMore}
      hasMore
    >
      <InboxGroup label="Today">
        <InboxRow
          value="one"
          label="mention"
          kindLine="Mention · Asha"
          title="Asha mentioned you"
          unread={false}
        />
      </InboxGroup>
    </Inbox>,
  );
  await expect
    .element(screen.getByRole("region", { name: "Mentions" }))
    .toBeInTheDocument();
  expect(screen.container.querySelector("header")).toBeNull();
  await expect
    .element(screen.getByRole("heading", { name: "Mentions" }))
    .toHaveClass("sr-only");
  await vi.waitFor(() => expect(onLoadMore).toHaveBeenCalled());
});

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

test("the default tabs read For you · Updates · Done", () => {
  expect(INBOX_TABS.map((tab) => tab.label)).toEqual([
    "For you",
    "Updates",
    "Done",
  ]);
});

test("an InboxRow is named by its kind line then its title, opens, and has no button at rest", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <Inbox>
      <InboxList>
        <InboxRow
          value="a"
          label="approve"
          kindLine="Approve · Priya"
          title="Discount for Northwind"
          why="Above the 10% limit"
          unread
          onOpen={onOpen}
        />
      </InboxList>
    </Inbox>,
  );
  const open = screen.getByRole("button", {
    name: "Unread: Approve · Priya, Discount for Northwind",
  });
  await expect.element(open).toBeInTheDocument();
  expect(screen.container.querySelectorAll("button")).toHaveLength(0);
  // The row's button is an empty overlay; the test page loads no CSS, so it has no box to click.
  (open.element() as HTMLElement).click();
  expect(onOpen).toHaveBeenCalledOnce();
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});

test("a snoozed row says when it returns and offers Unsnooze; a Done row shows its result", async () => {
  const onUnsnooze = vi.fn();
  const screen = await render(
    <InboxList>
      <InboxRow
        value="s"
        label="reminder"
        kindLine="Reminder · VegaStack"
        title="Send the quote"
        unread={false}
        returns={{ text: "Tomorrow, 9:30", onUnsnooze }}
      />
      <InboxRow
        value="d"
        label="approve"
        kindLine="Approve · Priya"
        title="Discount for Northwind"
        unread={false}
        result="Approved"
        settledBy="Ravi"
      />
    </InboxList>,
  );
  await expect
    .element(screen.getByText("Returns Tomorrow, 9:30"))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Unsnooze" }).click();
  expect(onUnsnooze).toHaveBeenCalledOnce();
  await expect
    .element(screen.getByText("Approved · Settled by Ravi"))
    .toBeInTheDocument();
});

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
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});

test("an opened group's line carries Undo, which spins while undoing", async () => {
  const screen = await render(
    <InboxList>
      <InboxUpdateLine
        line="Scout moved it to Review"
        why="The checklist was done"
        at={new Date()}
        agent={{ name: "Scout" }}
        undoLabel="Undo"
        onUndo={() => {}}
        undoing
      />
    </InboxList>,
  );
  await expect
    .element(screen.getByRole("button", { name: /Undo/ }))
    .toHaveAttribute("aria-busy", "true");
});
