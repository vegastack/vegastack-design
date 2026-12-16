import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import {
  TaskList,
  type TaskListItem,
  type TaskListItemStatus,
} from "./task-list";
import "../../test/geometry.css";

const slot = (root: ParentNode, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const rows = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLElement>('[data-slot="task-list-item"]')].map(
    (row) => slot(row, "task-list-item-text")!.textContent,
  );

function list(count: number, live: number): TaskListItem[] {
  return Array.from({ length: count }, (_, index) => {
    const status: TaskListItemStatus =
      index < live ? "completed" : index === live ? "in_progress" : "pending";
    return {
      id: String(index),
      text: `Item ${index + 1}`,
      doing: `Doing item ${index + 1}`,
      status,
    };
  });
}

test("each fold opens in place on its own and keeps focus on its row", async () => {
  const onOpenFoldsChange = vi.fn();
  const screen = await render(
    <TaskList items={list(20, 4)} onOpenFoldsChange={onOpenFoldsChange} />,
  );
  const more = page.getByRole("button", { name: "+4 more" });
  await more.click();
  expect(rows(screen.container)).toHaveLength(16);
  await expect.element(more).toHaveAttribute("aria-expanded", "true");
  await expect.element(more).toHaveFocus();
  expect(onOpenFoldsChange).toHaveBeenLastCalledWith(["more"]);
  const done = page.getByRole("button", { name: "4 done" });
  await expect.element(done).toHaveAttribute("aria-expanded", "false");
  await done.click();
  expect(rows(screen.container)).toHaveLength(20);
  await expect
    .element(page.getByRole("list", { name: "4 done" }))
    .toBeInTheDocument();
  expect(onOpenFoldsChange).toHaveBeenLastCalledWith(["done", "more"]);
  await more.click();
  await vi.waitFor(() => expect(rows(screen.container)).toHaveLength(16));
});

test("a finished list closes itself a second after it ends", async () => {
  const screen = await render(<TaskList items={list(3, 2)} />);
  const root = slot(screen.container, "task-list")!;
  expect(slot(root, "task-list-content")).not.toBeNull();
  await screen.rerender(
    <TaskList items={list(3, 3)} state="done" ms={31000} />,
  );
  expect(slot(root, "task-list-summary")!.textContent).toBe(
    "Done · 3 of 3 steps",
  );
  await vi.waitFor(
    () =>
      expect(
        root
          .querySelector('[data-slot="task-list-trigger"]')!
          .getAttribute("aria-expanded"),
      ).toBe("false"),
    { timeout: 2500 },
  );
});

test("announces a change of live item, never the first paint, at most once per 3s", async () => {
  const screen = await render(<TaskList items={list(4, 0)} />);
  const region = () => slot(screen.container, "announcer")!.textContent;
  expect(region()).toBe("");
  await screen.rerender(<TaskList items={list(4, 1)} />);
  await vi.waitFor(() => expect(region()).toBe("Step 2 of 4: Item 2"));
  await screen.rerender(<TaskList items={list(4, 2)} />);
  // Held back: the last announcement was under 3s ago.
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(region()).toBe("Step 2 of 4: Item 2");
  await vi.waitFor(() => expect(region()).toBe("Step 3 of 4: Item 3"), {
    timeout: 4000,
  });
});

test("the end is announced once, and the caller's ref still sees the root", async () => {
  const ref = { current: null as HTMLDivElement | null };
  const screen = await render(<TaskList ref={ref} items={list(3, 2)} />);
  expect(ref.current?.dataset.slot).toBe("task-list");
  const region = () => slot(screen.container, "announcer")!;
  await screen.rerender(<TaskList ref={ref} items={list(3, 2)} state="done" />);
  await vi.waitFor(() =>
    expect(region().textContent).toBe("Done · 3 of 3 steps"),
  );
  const spoken = region().firstElementChild;
  await screen.rerender(<TaskList ref={ref} items={list(3, 3)} state="done" />);
  await new Promise((resolve) => setTimeout(resolve, 300));
  // Same node: the identical message was not spoken again.
  expect(region().firstElementChild).toBe(spoken);
});

test("a row holding focus stays in view when the window moves on", async () => {
  const withProgress = (live: number) =>
    list(12, live).map((item, index) =>
      index === 4
        ? {
            ...item,
            progress: "3 of 4 subagents done",
            onOpenProgress: () => {},
          }
        : item,
    );
  const screen = await render(<TaskList items={withProgress(4)} />);
  const button = page.getByRole("button", { name: "3 of 4 subagents done" });
  ((await button.element()) as HTMLElement).focus();
  await screen.rerender(<TaskList items={withProgress(5)} />);
  expect(rows(screen.container)).toContain("Item 5");
  await expect.element(button).toHaveFocus();
});

test("a row focused inside an open fold stays in it, with focus, as the list moves on", async () => {
  const withProgress = (live: number) =>
    list(20, live).map((item, index) =>
      index === 1
        ? {
            ...item,
            progress: "4 of 4 subagents done",
            onOpenProgress: () => {},
          }
        : item,
    );
  const screen = await render(
    <TaskList items={withProgress(4)} defaultOpenFolds={["done"]} />,
  );
  const button = page.getByRole("button", { name: "4 of 4 subagents done" });
  await button.click();
  await screen.rerender(
    <TaskList items={withProgress(5)} defaultOpenFolds={["done"]} />,
  );
  await expect.element(button).toHaveFocus();
  const fold = page.getByRole("list", { name: "5 done" });
  expect((await fold.element()).contains(await button.element())).toBe(true);
});

test("a focused fold row stays while anything is in it, and focus goes to the header when it goes", async () => {
  const screen = await render(<TaskList items={list(20, 4)} />);
  const more = page.getByRole("button", { name: "+4 more" });
  ((await more.element()) as HTMLElement).focus();
  // Live item 7: one row left behind the fold, which stays because it holds focus.
  await screen.rerender(<TaskList items={list(20, 7)} />);
  await expect
    .element(page.getByRole("button", { name: "+1 more" }))
    .toHaveFocus();
  await screen.rerender(<TaskList items={list(20, 20)} state="done" />);
  await vi.waitFor(() =>
    expect(document.activeElement?.getAttribute("data-slot")).toBe(
      "task-list-trigger",
    ),
  );
});

test("a row focused in a shrinking fold stays in it; when the list ends, focus goes to the header", async () => {
  const withProgress = (live: number) =>
    list(20, live).map((item, index) =>
      index === 19
        ? { ...item, progress: "Not started", onOpenProgress: () => {} }
        : item,
    );
  const screen = await render(
    <TaskList items={withProgress(4)} defaultOpenFolds={["more"]} />,
  );
  const button = page.getByRole("button", { name: "Not started" });
  ((await button.element()) as HTMLElement).focus();
  await screen.rerender(
    <TaskList items={withProgress(7)} defaultOpenFolds={["more"]} />,
  );
  await expect.element(button).toHaveFocus();
  const fold = page.getByRole("list", { name: "+1 more" });
  expect((await fold.element()).contains(await button.element())).toBe(true);
  await screen.rerender(
    <TaskList items={list(20, 20)} state="done" defaultOpenFolds={["more"]} />,
  );
  await vi.waitFor(() =>
    expect(document.activeElement?.getAttribute("data-slot")).toBe(
      "task-list-trigger",
    ),
  );
});

test("a fold row the reader left never takes focus back when it goes", async () => {
  const screen = await render(<TaskList items={list(20, 4)} />);
  const more = page.getByRole("button", { name: "+4 more" });
  const element = (await more.element()) as HTMLElement;
  element.focus();
  // A click on blank space: focus goes to nothing.
  element.blur();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await screen.rerender(<TaskList items={list(20, 20)} state="done" />);
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(document.activeElement).toBe(document.body);
});
