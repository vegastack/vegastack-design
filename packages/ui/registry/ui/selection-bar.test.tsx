import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { ActionBarButton } from "./action-bar";
import { SelectionBar } from "./selection-bar";

const actions = <ActionBarButton>Move to…</ActionBarButton>;

test("Select all offers the matching rows until all are selected, then says so", async () => {
  const onSelectAllMatching = vi.fn();
  const screen = await render(
    <SelectionBar
      count={3}
      matchingCount={5}
      onSelectAllMatching={onSelectAllMatching}
      onClose={() => {}}
      actions={actions}
    />,
  );
  await screen.getByRole("button", { name: "Select all 5" }).click();
  expect(onSelectAllMatching).toHaveBeenCalledTimes(1);
  await screen.rerender(
    <SelectionBar
      count={5}
      matchingCount={5}
      allMatching
      filtered
      onSelectAllMatching={onSelectAllMatching}
      onClose={() => {}}
      actions={actions}
    />,
  );
  expect(
    screen.container.querySelector("[data-slot='selection-bar-select-all']"),
  ).toBeNull();
  await expect
    .element(screen.getByText("All matching selected"))
    .toBeInTheDocument();
});

test("× clears, and the bar is inert with nothing selected", async () => {
  const onClose = vi.fn();
  const screen = await render(
    <SelectionBar count={2} onClose={onClose} actions={actions} />,
  );
  await screen.getByRole("button", { name: "Clear selection" }).click();
  expect(onClose).toHaveBeenCalledTimes(1);
  await screen.rerender(
    <SelectionBar count={0} onClose={onClose} actions={actions} />,
  );
  expect(
    screen.container
      .querySelector("[data-slot='action-bar']")
      ?.hasAttribute("inert"),
  ).toBe(true);
});

test("Select all matching is held while a bulk action is pending", async () => {
  const screen = await render(
    <SelectionBar
      count={3}
      matchingCount={5}
      pending
      onSelectAllMatching={() => {}}
      onClose={() => {}}
      actions={actions}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Select all 5" }))
    .toBeDisabled();
});

test("every matching row, uncounted: the bar says so with no number", async () => {
  const screen = await render(
    <SelectionBar
      count={null}
      allMatching
      onSelectAllMatching={() => {}}
      onClose={() => {}}
      actions={actions}
    />,
  );
  expect(
    screen.container.querySelector("[data-slot='selection-bar-count']")
      ?.textContent,
  ).toBe("All matching selected");
  expect(
    screen.container.querySelector("[data-slot='selection-bar-select-all']"),
  ).toBeNull();
});
