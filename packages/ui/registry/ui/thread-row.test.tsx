import type * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ThreadListEmpty, ThreadRow, automationLine } from "./thread-row";

test("shows one status, the highest by priority, and the origin mark", async () => {
  const screen = await render(
    <ThreadRow
      title="Marriott lobby quote"
      summary="Sent the quote to Priya"
      time="2m"
      href="/threads/t1"
      status={[{ kind: "unread" }, { kind: "working" }, { kind: "needs-you" }]}
      origin={{ kind: "slack" }}
      produced={{ files: 3, records: 1 }}
    />,
  );
  const statuses = screen.container.querySelectorAll(
    '[data-slot="thread-row-status"]',
  );
  expect(statuses).toHaveLength(1);
  expect(statuses[0]).toHaveTextContent("Needs you");
  await expect
    .element(screen.getByText("3 files · 1 record changed"))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Slack")).toBeInTheDocument();
  await expect
    .element(screen.getByRole("link", { name: "Marriott lobby quote" }))
    .toHaveAttribute("href", "/threads/t1");
  await expectNoA11yViolations(screen.container);
});

test("an automation's row reads Last run · Next, or what is missing", () => {
  const base = { kind: "automation" as const, name: "Daily digest" };
  const opts = { timeZone: "UTC", now: "2026-12-12T12:00:00Z" };
  expect(
    automationLine(
      {
        ...base,
        lastRunAt: "2026-12-12T09:00:00Z",
        nextRunAt: "2026-12-13T09:00:00Z",
      },
      opts,
    ),
  ).toMatch(/^Last run Today.+ · Next Tomorrow.+$/);
  expect(
    automationLine(
      { ...base, lastRunAt: null, nextRunAt: "2026-12-13T09:00:00Z" },
      opts,
    ),
  ).toMatch(/^Not run yet · Next Tomorrow/);
  expect(
    automationLine(
      { ...base, lastRunAt: "2026-12-12T09:00:00Z", nextRunAt: null },
      opts,
    ),
  ).toMatch(/^Last run Today.+ · Not scheduled$/);
  expect(
    automationLine(
      {
        ...base,
        lastRunAt: "2026-12-12T09:00:00Z",
        nextRunAt: "2026-12-13T09:00:00Z",
        paused: true,
      },
      opts,
    ),
  ).toMatch(/^Last run Today.+ · Paused$/);
});

test("the menu lists its actions in the fixed order, whatever order they come in", async () => {
  const pin = vi.fn();
  const screen = await render(
    <ThreadRow
      title="Quote"
      time="2m"
      href="/threads/t1"
      pinned
      actions={[
        { id: "delete", onSelect: () => {} },
        { id: "mark-unread", onSelect: () => {} },
        { id: "pin", onSelect: pin },
        { id: "rename", onSelect: () => {} },
      ]}
    />,
  );
  await screen.getByRole("button", { name: "Actions for Quote" }).click();
  const items = screen.getByRole("menuitem").all();
  expect(items.map((item) => item.element().textContent)).toEqual([
    "UnpinP",
    "RenameR",
    "Mark unreadU",
    "Delete⌫",
  ]);
  await items[0]!.click();
  expect(pin).toHaveBeenCalledOnce();
});

test("read: Mark read on an unread row, Mark unread on a read one, calling the same onSelect", async () => {
  const toggle = vi.fn();
  const row = (status?: React.ComponentProps<typeof ThreadRow>["status"]) => (
    <ThreadRow
      title="Quote"
      time="2m"
      href="/threads/t1"
      status={status}
      actions={[{ id: "read", onSelect: toggle }]}
    />
  );
  // Unread, even under a higher status that the row shows instead of the dot.
  const screen = await render(row([{ kind: "unread" }, { kind: "needs-you" }]));
  const open = () =>
    screen.getByRole("button", { name: "Actions for Quote" }).click();
  await open();
  const item = screen.getByRole("menuitem");
  await expect.element(item).toHaveTextContent("Mark readU");
  await expect.element(item).toHaveAttribute("aria-keyshortcuts", "U");
  await expectNoA11yViolations(screen.container);
  await item.click();
  expect(toggle).toHaveBeenCalledOnce();
  await screen.rerender(row({ kind: "working" }));
  await open();
  await expect
    .element(screen.getByRole("menuitem"))
    .toHaveTextContent("Mark unreadU");
  await screen.rerender(row());
  await open();
  await expect
    .element(screen.getByRole("menuitem"))
    .toHaveTextContent("Mark unreadU");
});

test("the empty list says so", async () => {
  const screen = await render(<ThreadListEmpty />);
  await expect.element(screen.getByText("No threads yet")).toBeInTheDocument();
});
