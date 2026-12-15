import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { DropdownMenuItem } from "./dropdown-menu";
import {
  Inbox,
  InboxGroup,
  InboxItem,
  InboxList,
  InboxRow,
  InboxUpdateGroup,
} from "./inbox";

test("an event with its own href is a link above the row that opens that record, not the row", async () => {
  const openedRow: string[] = [];
  const openedEvent: string[] = [];
  const screen = await render(
    <Inbox onOpen={(key) => openedRow.push(key)}>
      <InboxGroup label="Today">
        <InboxItem
          value="batch"
          title="Neha completed 2 tasks you follow"
          count={2}
          countLabel={(n) => `${n} tasks`}
          events={[
            {
              id: "a",
              text: "Fix driver",
              href: "/tasks/a",
              onOpen: () => openedEvent.push("a"),
            },
            { id: "b", text: "Order samples", href: "/tasks/b" },
          ]}
        />
      </InboxGroup>
    </Inbox>,
  );
  await screen.getByRole("button", { name: "2 tasks" }).click();
  const link = screen.getByRole("link", { name: "Fix driver" });
  await expect.element(link).toHaveAttribute("href", "/tasks/a");
  await link.click();
  expect(openedEvent).toEqual(["a"]);
  expect(openedRow).toEqual([]);
  await expect
    .element(screen.getByRole("link", { name: "Order samples" }))
    .toHaveAttribute("data-slot", "inbox-item-event-link");
});

function Triage({
  onOpen,
  onActiveChange,
}: {
  onOpen?: (value: string) => void;
  onActiveChange?: (value: string) => void;
}) {
  return (
    <Inbox onOpen={onOpen} onActiveChange={onActiveChange}>
      <InboxGroup label="Today">
        <InboxItem value="a" title="First" href="#first" />
        <InboxItem value="b" title="Second" href="#second" />
        <InboxItem value="c" title="Third, no link" />
        <InboxItem title="Untracked" href="#untracked" />
      </InboxGroup>
    </Inbox>
  );
}

test("J / K walk the rows: focus follows, the active row is marked and scrolled into view", async () => {
  const onActiveChange = vi.fn();
  const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
  const screen = await render(<Triage onActiveChange={onActiveChange} />);
  const first = screen.getByRole("link", { name: "First" });
  (first.element() as HTMLElement).focus();

  await userEvent.keyboard("j");
  expect(onActiveChange).toHaveBeenLastCalledWith("a");
  await expect.element(first).toHaveAttribute("aria-current", "true");
  expect(document.activeElement).toBe(first.element());
  const rowA = first.element().closest('[data-slot="inbox-item"]')!;
  expect(rowA).toHaveAttribute("data-active");
  await expect.poll(() => scroll.mock.contexts.includes(rowA)).toBe(true);

  await userEvent.keyboard("j");
  expect(onActiveChange).toHaveBeenLastCalledWith("b");
  await expect
    .element(screen.getByRole("link", { name: "Second" }))
    .toHaveAttribute("aria-current", "true");
  await expect.element(first).not.toHaveAttribute("aria-current");
  expect(rowA).not.toHaveAttribute("data-active");

  // A row with no link takes focus itself; the untracked row is skipped.
  await userEvent.keyboard("{ArrowDown}");
  expect(onActiveChange).toHaveBeenLastCalledWith("c");
  const rowC = screen.container.querySelector('[data-value="c"]')!;
  expect(document.activeElement).toBe(rowC);
  expect(rowC).toHaveAttribute("aria-current", "true");
  await userEvent.keyboard("j");
  expect(onActiveChange).toHaveBeenLastCalledWith("c");

  await userEvent.keyboard("k");
  expect(onActiveChange).toHaveBeenLastCalledWith("b");
  scroll.mockRestore();
});

test("Enter and a plain click open the row in place; a modified click keeps the link", async () => {
  const onOpen = vi.fn();
  const screen = await render(<Triage onOpen={onOpen} />);
  const before = window.location.hash;
  const first = screen.getByRole("link", { name: "First" });
  (first.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  expect(onOpen).toHaveBeenLastCalledWith("a");
  expect(window.location.hash).toBe(before);

  (
    screen.getByRole("link", { name: "Second" }).element() as HTMLElement
  ).click();
  expect(onOpen).toHaveBeenLastCalledWith("b");
  expect(window.location.hash).toBe(before);
  await expect
    .element(screen.getByRole("link", { name: "Second" }))
    .toHaveAttribute("aria-current", "true");

  // A row with no link opens through its title, a button, on Enter and on a click.
  const third = screen.getByRole("button", { name: "Third, no link" });
  (third.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  expect(onOpen).toHaveBeenLastCalledWith("c");
  await expect.element(third).toHaveAttribute("aria-current", "true");
  onOpen.mockClear();
  screen.container.querySelector<HTMLElement>('[data-value="c"]')!.click();
  expect(onOpen).toHaveBeenCalledWith("c");

  // A modified click is the browser's (a new tab): no open.
  onOpen.mockClear();
  const link = screen.getByRole("link", { name: "First" }).element();
  const event = new MouseEvent("click", {
    bubbles: true,
    cancelable: true,
    metaKey: true,
  });
  link.addEventListener("click", (e) => e.preventDefault(), { once: true });
  link.dispatchEvent(event);
  expect(onOpen).not.toHaveBeenCalled();
});

test("J / K work inside a sheet that holds the Inbox; a linkless row that opens is a button", async () => {
  const onActiveChange = vi.fn();
  const screen = await render(
    <div role="dialog" aria-label="Inbox panel">
      <Triage onOpen={() => {}} onActiveChange={onActiveChange} />
    </div>,
  );
  (
    screen.getByRole("link", { name: "First" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("j");
  expect(onActiveChange).toHaveBeenLastCalledWith("a");
  await userEvent.keyboard("jj");
  expect(onActiveChange).toHaveBeenLastCalledWith("c");
  const third = screen.getByRole("button", { name: "Third, no link" });
  expect(document.activeElement).toBe(third.element());
  await expect.element(third).toHaveAttribute("tabindex", "0");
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
        <InboxItem
          value="one"
          title="Asha assigned you a task"
          href="/tasks/1"
          menu={
            <DropdownMenuItem onClick={onArchive}>Archive</DropdownMenuItem>
          }
        />
      </InboxGroup>
    </Inbox>,
  );
  const link = screen.getByRole("link", { name: /Asha assigned you/ });
  await longPress(link.element());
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
        <InboxItem
          value="one"
          title="Asha assigned you a task"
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

test("J / K walk InboxRows", async () => {
  const screen = await render(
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
    </Inbox>,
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
