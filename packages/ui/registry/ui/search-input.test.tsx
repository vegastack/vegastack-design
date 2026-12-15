import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { SearchInput } from "./search-input";

test("controlled pointer clear reports one empty value and restores focus", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <SearchInput
      value="northwind"
      onValueChange={onValueChange}
      aria-label="Search"
    />,
  );
  const input = screen.getByRole("searchbox", { name: "Search" });
  await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(onValueChange).toHaveBeenLastCalledWith("");
  expect(document.activeElement).toBe(input.element());
});

test.each(["Enter", " "])("keyboard clear via %s reports once", async (key) => {
  const onValueChange = vi.fn();
  const screen = await render(
    <SearchInput
      value="northwind"
      onValueChange={onValueChange}
      aria-label="Search"
    />,
  );
  const input = screen.getByRole("searchbox", { name: "Search" });
  const clear = screen.getByRole("button", { name: "Clear search" });
  (clear.element() as HTMLElement).focus();
  await userEvent.keyboard(key === "Enter" ? "{Enter}" : " ");
  expect(onValueChange).toHaveBeenCalledOnce();
  expect(onValueChange).toHaveBeenCalledWith("");
  expect(document.activeElement).toBe(input.element());
});

test("controlled typing and external updates follow the owner", async () => {
  const onValueChange = vi.fn();
  function Fixture() {
    const [value, setValue] = React.useState("northwind");
    return (
      <>
        <SearchInput
          value={value}
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next);
          }}
          aria-label="Search"
        />
        <button type="button" onClick={() => setValue("external")}>
          Set
        </button>
      </>
    );
  }
  const screen = await render(<Fixture />);
  const input = screen.getByRole("searchbox", { name: "Search" });
  await input.fill("design");
  expect(onValueChange).toHaveBeenCalledOnce();
  expect(onValueChange).toHaveBeenCalledWith("design");
  await screen.getByRole("button", { name: "Set" }).click();
  await expect.element(input).toHaveValue("external");
});

test("uncontrolled input follows typing, clear, and native form reset", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <form>
      <SearchInput
        defaultValue="northwind"
        name="query"
        aria-label="Search"
        onValueChange={onValueChange}
      />
      <button type="reset">Reset</button>
    </form>,
  );
  const input = screen.getByRole("searchbox", { name: "Search" });
  await input.fill("design");
  await screen.getByRole("button", { name: "Clear search" }).click();
  await expect.element(input).toHaveValue("");
  expect(onValueChange).toHaveBeenLastCalledWith("");
  await screen.getByRole("button", { name: "Reset" }).click();
  await expect.element(input).toHaveValue("northwind");
  await expect
    .element(screen.getByRole("button", { name: "Clear search" }))
    .toBeInTheDocument();
});

test("Escape clears a filled input once and is a no-op when empty", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <SearchInput
      defaultValue="northwind"
      onValueChange={onValueChange}
      aria-label="Search"
    />,
  );
  const input = screen.getByRole("searchbox", { name: "Search" });
  await input.click();
  await userEvent.keyboard("{Escape}");
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(onValueChange).toHaveBeenCalledWith("");
  await userEvent.keyboard("{Escape}");
  expect(onValueChange).toHaveBeenCalledTimes(1);
});

test.each([
  ["empty", { value: "" }],
  ["disabled", { value: "northwind", disabled: true }],
  ["read only", { value: "northwind", readOnly: true }],
] as const)("%s input exposes no clear action", async (_state, props) => {
  const screen = await render(<SearchInput aria-label="Search" {...props} />);
  expect(
    screen.container.querySelector('[data-slot="search-input-clear"]'),
  ).toBeNull();
});

test("Tab moves from the input to the clear action", async () => {
  const screen = await render(
    <SearchInput defaultValue="northwind" aria-label="Search" />,
  );
  await screen.getByRole("searchbox", { name: "Search" }).click();
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: "Clear search" }).element(),
  );
});

test("onValueCommitted fires after the debounce and at once on Enter (DS-37)", async () => {
  vi.useFakeTimers();
  try {
    const committed = vi.fn();
    const onValueChange = vi.fn();
    const screen = await render(
      <SearchInput
        aria-label="Search"
        debounceMs={300}
        onValueChange={onValueChange}
        onValueCommitted={committed}
      />,
    );
    const input = screen.getByRole("searchbox", { name: "Search" });
    await input.fill("ab");
    // The input itself stays instant.
    expect(onValueChange).toHaveBeenLastCalledWith("ab");
    expect(committed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(299);
    expect(committed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(committed).toHaveBeenCalledOnce();
    expect(committed).toHaveBeenLastCalledWith("ab");

    await input.fill("abc");
    await userEvent.keyboard("{Enter}");
    expect(committed).toHaveBeenCalledTimes(2);
    expect(committed).toHaveBeenLastCalledWith("abc");
    // Enter flushed the pending commit: nothing fires again when the delay runs out.
    await vi.advanceTimersByTimeAsync(300);
    expect(committed).toHaveBeenCalledTimes(2);
  } finally {
    vi.useRealTimers();
  }
});

test("clearing commits the empty value at once (DS-37)", async () => {
  vi.useFakeTimers();
  try {
    const committed = vi.fn();
    const screen = await render(
      <SearchInput
        aria-label="Search"
        defaultValue="northwind"
        onValueCommitted={committed}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(committed).toHaveBeenCalledOnce();
    expect(committed).toHaveBeenLastCalledWith("");
    await vi.advanceTimersByTimeAsync(1000);
    expect(committed).toHaveBeenCalledOnce();
  } finally {
    vi.useRealTimers();
  }
});

test("a value reset from outside drops the typed value's pending commit (DS-37)", async () => {
  vi.useFakeTimers();
  try {
    const committed = vi.fn();
    const screen = await render(
      <SearchInput aria-label="Search" value="" onValueCommitted={committed} />,
    );
    await screen.getByRole("searchbox", { name: "Search" }).fill("ab");
    // The host puts "ab" in, then resets it (its "Clear filters") before the debounce ends.
    await screen.rerender(
      <SearchInput
        aria-label="Search"
        value="ab"
        onValueCommitted={committed}
      />,
    );
    await screen.rerender(
      <SearchInput aria-label="Search" value="" onValueCommitted={committed} />,
    );
    await vi.advanceTimersByTimeAsync(1000);
    expect(committed).not.toHaveBeenCalled();
  } finally {
    vi.useRealTimers();
  }
});

test("debounceMs defaults to TIMINGS.searchDebounceMs (DS-37)", async () => {
  vi.useFakeTimers();
  try {
    const committed = vi.fn();
    const screen = await render(
      <SearchInput aria-label="Search" onValueCommitted={committed} />,
    );
    await screen.getByRole("searchbox", { name: "Search" }).fill("a");
    await vi.advanceTimersByTimeAsync(299);
    expect(committed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(committed).toHaveBeenCalledWith("a");
  } finally {
    vi.useRealTimers();
  }
});

test("collapsible: an icon until pressed, open while it holds a query, folds on Escape when empty", async () => {
  const onExpandedChange = vi.fn();
  function Harness() {
    const [value, setValue] = React.useState("");
    return (
      <SearchInput
        collapsible
        aria-label="Search rows"
        value={value}
        onValueChange={setValue}
        onExpandedChange={onExpandedChange}
      />
    );
  }
  const screen = await render(<Harness />);
  await screen.getByRole("button", { name: "Search rows" }).click();
  const field = screen.getByRole("searchbox", { name: "Search rows" });
  await expect.element(field).toHaveFocus();
  expect(onExpandedChange).toHaveBeenLastCalledWith(true);
  await userEvent.keyboard("{Escape}");
  await expect
    .element(screen.getByRole("button", { name: "Search rows" }))
    .toHaveFocus();
  expect(onExpandedChange).toHaveBeenLastCalledWith(false);
});
