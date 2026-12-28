/**
 * `task-inline.test.tsx` — a task in running text (one box, the title that opens it, avatar, due
 * chip, ↗) and the popover that makes one from a checklist line.
 */

import "../../test/geometry.css"; // compiled Tailwind + @vegastack token theme
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { MakeTaskPopover, TaskInline } from "./task-inline";

test("the title opens on Enter, and a press on it never reaches what is around it", async () => {
  const onOpen = vi.fn();
  const outer = vi.fn();
  const screen = await render(
    <div onMouseDown={outer}>
      <TaskInline title="Order glass" onOpen={onOpen} />
    </div>,
  );
  const title = screen.getByRole("button", { name: "Order glass" });
  await title.click();
  expect(outer).not.toHaveBeenCalled();
  (title.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  expect(onOpen).toHaveBeenCalledTimes(2);
});

test("MakeTaskPopover: the line's text is the title; Enter creates and closes", async () => {
  const onCreate = vi.fn();
  function Harness() {
    const [open, setOpen] = React.useState(true);
    const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
    return (
      <>
        <p ref={setAnchor}>Order glass</p>
        <MakeTaskPopover
          open={open}
          onOpenChange={setOpen}
          anchor={anchor}
          lines={[{ key: "b1", text: "  Order glass " }]}
          onCreate={onCreate}
          assignee={<button type="button">Assignee</button>}
        />
      </>
    );
  }
  const screen = await render(<Harness />);
  const title = await vi.waitFor(() => {
    const found = document.querySelector<HTMLInputElement>(
      '[data-slot="make-task-popover-title"]',
    );
    expect(found).not.toBeNull();
    return found!;
  });
  expect(title.value).toBe("Order glass");
  expect(
    document.querySelector('[data-slot="make-task-popover-fields"]')
      ?.textContent,
  ).toBe("Assignee");
  title.focus();
  await userEvent.keyboard(" today{Enter}");
  expect(onCreate).toHaveBeenCalledWith([
    { key: "b1", title: "Order glass today" },
  ]);
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="make-task-popover"]'),
    ).toBeNull(),
  );
  expect(screen.container.textContent).toContain("Order glass");
});

test("MakeTaskPopover with several lines: a keep box per line, Create counts the kept ones, a rejection keeps it open", async () => {
  let fail = true;
  const onCreate = vi.fn(async () => {
    if (fail) throw new Error("nope");
  });
  function Harness() {
    const [open, setOpen] = React.useState(true);
    return (
      <MakeTaskPopover
        open={open}
        onOpenChange={setOpen}
        anchor={null}
        lines={[
          { key: "a", text: "Measure" },
          { key: "b", text: "Order" },
          { key: "c", text: "Book" },
        ]}
        onCreate={onCreate}
      />
    );
  }
  await render(<Harness />);
  const create = () =>
    [...document.querySelectorAll<HTMLButtonElement>("button")].find((each) =>
      each.textContent?.startsWith("Create"),
    )!;
  await vi.waitFor(() => expect(create().textContent).toBe("Create 3 tasks"));
  const keep = document.querySelector<HTMLElement>(
    '[aria-label="Create a task from line 2"]',
  )!;
  await userEvent.click(keep);
  await vi.waitFor(() => expect(create().textContent).toBe("Create 2 tasks"));
  await userEvent.click(create());
  await vi.waitFor(() => expect(onCreate).toHaveBeenCalledOnce());
  expect(onCreate).toHaveBeenCalledWith([
    { key: "a", title: "Measure" },
    { key: "c", title: "Book" },
  ]);
  // Rejected: still open, Create can be tried again.
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="make-task-popover"]'),
    ).not.toBeNull(),
  );
  fail = false;
  await userEvent.click(create());
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="make-task-popover"]'),
    ).toBeNull(),
  );
});

test("MakeTaskPopover keeps the titles being edited when the host re-renders with equal lines", async () => {
  function Harness() {
    const [, setTick] = React.useState(0);
    return (
      <>
        <MakeTaskPopover
          open
          onOpenChange={() => {}}
          anchor={null}
          // A new array each render, as a host's picker change makes.
          lines={[{ key: "b1", text: "Order glass" }]}
          onCreate={() => {}}
          assignee={
            <button type="button" onClick={() => setTick((n) => n + 1)}>
              Pick
            </button>
          }
        />
      </>
    );
  }
  await render(<Harness />);
  const title = await vi.waitFor(() => {
    const found = document.querySelector<HTMLInputElement>(
      '[data-slot="make-task-popover-title"]',
    );
    expect(found).not.toBeNull();
    return found!;
  });
  title.focus();
  await userEvent.keyboard(" now");
  await userEvent.click(
    [...document.querySelectorAll("button")].find(
      (each) => each.textContent === "Pick",
    )!,
  );
  expect(
    document.querySelector<HTMLInputElement>(
      '[data-slot="make-task-popover-title"]',
    )!.value,
  ).toBe("Order glass now");
});

test("↗ is a tab stop even with no box and no title button, and shows once focused", async () => {
  const screen = await render(
    <p>
      <TaskInline title="Order glass" checkbox={false} href="/tasks/t1" />
    </p>,
  );
  const link = screen.getByRole("link", { name: "Open task page" }).element();
  expect(link.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  await userEvent.tab();
  expect(document.activeElement).toBe(link);
  await vi.waitFor(() => expect(link.getBoundingClientRect().width).toBe(24));
});

test("MakeTaskPopover with 50 lines fits the window: the lines scroll, the heading and actions stay in view, titles stop at titleMaxLength", async () => {
  const lines = Array.from({ length: 50 }, (_, index) => ({
    key: `l${index}`,
    text: `Line ${index + 1}`,
  }));
  await render(
    <MakeTaskPopover
      open
      onOpenChange={() => {}}
      anchor={null}
      lines={lines}
      onCreate={() => {}}
      titleMaxLength={12}
    />,
  );
  const popup = await vi.waitFor(() => {
    const el = document.querySelector<HTMLElement>(
      '[data-slot="make-task-popover"]',
    );
    expect(el).not.toBeNull();
    return el!;
  });
  const list = popup.querySelector<HTMLElement>(
    '[data-slot="make-task-popover-lines"]',
  )!;
  await vi.waitFor(() => {
    expect(popup.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight,
    );
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
  });
  const actions = popup.querySelector<HTMLElement>(
    '[data-slot="make-task-popover-actions"]',
  )!;
  const heading = popup.querySelector<HTMLElement>(
    '[data-slot="popover-title"]',
  );
  expect(actions.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    window.innerHeight,
  );
  expect(actions.getBoundingClientRect().height).toBeGreaterThan(0);
  if (heading)
    expect(heading.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
  const first = popup.querySelector<HTMLInputElement>(
    '[aria-label="Title of task 1"]',
  )!;
  expect(first.maxLength).toBe(12);
  await userEvent.clear(first);
  await userEvent.type(first, "abcdefghijklmnopq");
  expect(first.value).toBe("abcdefghijkl");
});
