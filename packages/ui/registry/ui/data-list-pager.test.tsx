import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { DataListPager, type DataListPagerProps } from "./data-list-pager";

function Pager(props: Partial<DataListPagerProps>) {
  return (
    <DataListPager
      page={1}
      pageSize={15}
      total={40}
      onPageChange={vi.fn()}
      onPageSizeChange={vi.fn()}
      {...props}
    />
  );
}

/** Drive the open listbox to `name` by keyboard, then commit it (see select.test.tsx). */
async function chooseOption(
  screen: Awaited<ReturnType<typeof render>>,
  name: string,
  max: number,
) {
  const option = screen.getByRole("option", { name });
  for (let press = 0; press < max; press += 1) {
    if (option.query()?.hasAttribute("data-highlighted")) break;
    await userEvent.keyboard("{ArrowDown}");
  }
  await expect.element(option).toHaveAttribute("data-highlighted", "");
  await userEvent.keyboard("{Enter}");
}

/* ------------------------------------------------------------------ paging */

test("next, previous and a page number request the right page", async () => {
  const onPageChange = vi.fn();
  const screen = await render(<Pager page={2} onPageChange={onPageChange} />);
  await userEvent.click(
    screen.getByRole("button", { name: "Go to next page" }),
  );
  expect(onPageChange).toHaveBeenLastCalledWith(3);
  await userEvent.click(
    screen.getByRole("button", { name: "Go to previous page" }),
  );
  expect(onPageChange).toHaveBeenLastCalledWith(1);
  await userEvent.click(screen.getByRole("button", { name: "Go to page 3" }));
  expect(onPageChange).toHaveBeenLastCalledWith(3);
  expect(onPageChange).toHaveBeenCalledTimes(3);
});

test("the current page is marked and activating it requests nothing", async () => {
  const onPageChange = vi.fn();
  const screen = await render(<Pager page={2} onPageChange={onPageChange} />);
  const current = screen.getByRole("button", { name: "Go to page 2" });
  await expect.element(current).toHaveAttribute("aria-current", "page");
  await userEvent.click(current);
  expect(onPageChange).not.toHaveBeenCalled();
});

test("previous stays focusable but inert on the first page (aria-disabled, pointer events alive)", async () => {
  const onPageChange = vi.fn();
  const first = await render(<Pager page={1} onPageChange={onPageChange} />);
  const previous = first.getByRole("button", { name: "Go to previous page" });
  await expect.element(previous).toHaveAttribute("aria-disabled", "true");
  const el = previous.element() as HTMLElement;
  // The control itself keeps pointer events (Button's own `[&_svg]:pointer-events-none` only
  // reaches the icon), so a disabled end still shows its cursor and hover, and simply does nothing.
  expect(el.classList.contains("pointer-events-none")).toBe(false);
  el.focus();
  expect(document.activeElement).toBe(el);
  el.click();
  expect(onPageChange).not.toHaveBeenCalled();
  await expect
    .element(first.getByRole("button", { name: "Go to next page" }))
    .not.toHaveAttribute("aria-disabled", "true");
});

test("next is inert on the last page", async () => {
  const onPageChange = vi.fn();
  const last = await render(<Pager page={3} onPageChange={onPageChange} />);
  const next = last.getByRole("button", { name: "Go to next page" });
  await expect.element(next).toHaveAttribute("aria-disabled", "true");
  (next.element() as HTMLElement).click();
  expect(onPageChange).not.toHaveBeenCalled();
});

test("Enter on a focused page control requests that page", async () => {
  const onPageChange = vi.fn();
  const screen = await render(<Pager onPageChange={onPageChange} />);
  (
    screen
      .getByRole("button", { name: "Go to page 2" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  expect(onPageChange).toHaveBeenLastCalledWith(2);
});

/* ------------------------------------------------------------------ page size */

test("choosing a page size reports it (default sizes 15 / 30 / 50)", async () => {
  const onPageSizeChange = vi.fn();
  const screen = await render(<Pager onPageSizeChange={onPageSizeChange} />);
  const trigger = screen.getByRole("combobox", { name: "Rows per page" });
  await userEvent.click(trigger);
  expect(
    Array.from(document.querySelectorAll('[role="option"]')).map(
      (option) => option.textContent,
    ),
  ).toEqual(["15", "30", "50"]);
  await chooseOption(screen, "50", 3);
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
  expect(onPageSizeChange).toHaveBeenCalledWith(50);
});

/* ------------------------------------------------------------------ announcements */

test("a page change announces the new range politely; the initial range is not announced", async () => {
  const screen = await render(<Pager page={1} />);
  const region = () =>
    screen.container.querySelector<HTMLElement>('[role="status"]');
  expect(region()).not.toBeNull();
  expect(region()!.textContent).toBe("");
  await screen.rerender(<Pager page={2} />);
  await expect.poll(() => region()!.textContent).toBe("Showing 16–30 of 40");
});
