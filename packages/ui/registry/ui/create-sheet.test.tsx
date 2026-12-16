import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { afterEach, expect, test, vi } from "vitest";
import "../../test/stacking.css";
import { CreateSheet } from "./create-sheet";

afterEach(async () => {
  await page.viewport(414, 896);
});

test("filters the kinds, picks with the keyboard, and carries the typed words into the ask", async () => {
  await page.viewport(1280, 900);
  const onTask = vi.fn();
  const onAsk = vi.fn();
  const screen = await render(
    <CreateSheet
      defaultOpen
      onAsk={onAsk}
      kinds={[
        {
          id: "task",
          label: "Task",
          description: "Something to do",
          icon: <svg />,
          onSelect: onTask,
        },
        { id: "page", label: "Page", description: "A document", icon: <svg /> },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("dialog", { name: "Create" }))
    .toBeInTheDocument();
  await expect.element(page.getByRole("combobox")).toHaveFocus();
  await userEvent.keyboard("Task");
  await expect
    .element(screen.getByRole("option", { name: /Page/ }))
    .not.toBeInTheDocument();
  await userEvent.keyboard("{Enter}");
  expect(onTask).toHaveBeenCalledOnce();
});

test("the ask gets what was typed", async () => {
  await page.viewport(1280, 900);
  const onAsk = vi.fn();
  await render(
    <CreateSheet
      defaultOpen
      onAsk={onAsk}
      kinds={[{ id: "task", label: "Task", icon: <svg /> }]}
    />,
  );
  await expect.element(page.getByRole("combobox")).toHaveFocus();
  await userEvent.keyboard("quote for Bay 3");
  await page.getByRole("option", { name: /Ask an agent/ }).click();
  expect(onAsk).toHaveBeenCalledWith("quote for Bay 3");
});
