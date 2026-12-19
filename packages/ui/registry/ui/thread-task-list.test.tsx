import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { ThreadTaskList, type TaskListData } from "./thread-task-list";

const WORKING: TaskListData = {
  id: "t1",
  state: "working",
  startedAt: new Date(Date.now() - 80_000).toISOString(),
  items: [
    {
      id: "a",
      text: "Find Indian makers similar to Regent",
      status: "completed",
    },
    {
      id: "b",
      text: "Research them with 4 Subagents",
      status: "in_progress",
      running: 3,
    },
    { id: "c", text: "Check sources", status: "pending" },
    {
      id: "d",
      text: "Write the findings into a Google Doc",
      status: "pending",
    },
    {
      id: "e",
      text: "Create 11 prospect tasks",
      status: "skipped",
      reason: "you weren't asked",
    },
  ],
};

const header = (root: ParentNode) =>
  root.querySelector<HTMLElement>('[data-slot="thread-task-list-header"]')!;

test("a running list folds once when it settles, and stays as the person leaves it after", async () => {
  const screen = await render(<ThreadTaskList data={WORKING} />);
  expect(header(screen.container).getAttribute("aria-expanded")).toBe("true");
  await screen.rerender(
    <ThreadTaskList data={{ ...WORKING, state: "done" }} />,
  );
  expect(header(screen.container).getAttribute("aria-expanded")).toBe("false");
  await userEvent.click(header(screen.container));
  await screen.rerender(
    <ThreadTaskList data={{ ...WORKING, state: "done", elapsedMs: 9_000 }} />,
  );
  expect(header(screen.container).getAttribute("aria-expanded")).toBe("true");
});

const long = (count: number, live: number): TaskListData => ({
  id: "long",
  state: "working",
  items: Array.from({ length: count }, (_, i) => ({
    id: String(i),
    text: `Task ${i + 1}`,
    status: i < live ? "completed" : i === live ? "in_progress" : "pending",
  })),
});

test("a focused fold row stays while anything is in it, then hands focus to the header", async () => {
  const screen = await render(<ThreadTaskList data={long(20, 4)} />);
  const more = screen.getByRole("button", { name: "+4 more" });
  ((await more.element()) as HTMLElement).focus();
  await screen.rerender(<ThreadTaskList data={long(20, 7)} />);
  await expect
    .element(screen.getByRole("button", { name: "+1 more" }))
    .toHaveFocus();
  await screen.rerender(
    <ThreadTaskList data={{ ...long(20, 20), state: "done" }} />,
  );
  await vi.waitFor(() =>
    expect(document.activeElement).toBe(header(screen.container)),
  );
});

test("settling never folds a list the reader is inside; a control that goes hands focus to the header", async () => {
  const screen = await render(
    <ThreadTaskList data={WORKING} onOpenItem={() => {}} />,
  );
  const running = screen.getByRole("button", { name: "3 running ›" });
  ((await running.element()) as HTMLElement).focus();
  await screen.rerender(
    <ThreadTaskList
      data={{ ...WORKING, state: "done" }}
      onOpenItem={() => {}}
    />,
  );
  expect(header(screen.container).getAttribute("aria-expanded")).toBe("true");
  await expect.element(running).toHaveFocus();
  await screen.rerender(
    <ThreadTaskList
      data={{
        ...WORKING,
        items: WORKING.items.map((item) =>
          item.id === "b" ? { ...item, status: "completed" } : item,
        ),
      }}
      onOpenItem={() => {}}
    />,
  );
  await vi.waitFor(() =>
    expect(document.activeElement).toBe(header(screen.container)),
  );
});

test("one update that settles the list and removes the focused control keeps it open, focus on the header", async () => {
  const screen = await render(
    <ThreadTaskList data={WORKING} onOpenItem={() => {}} />,
  );
  const running = screen.getByRole("button", { name: "3 running ›" });
  ((await running.element()) as HTMLElement).focus();
  await screen.rerender(
    <ThreadTaskList
      data={{
        ...WORKING,
        state: "done",
        items: WORKING.items.map((item) =>
          item.id === "b" ? { ...item, status: "completed" } : item,
        ),
      }}
      onOpenItem={() => {}}
    />,
  );
  await vi.waitFor(() =>
    expect(document.activeElement).toBe(header(screen.container)),
  );
  expect(header(screen.container).getAttribute("aria-expanded")).toBe("true");
});
