import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { PermissionMenu } from "./permission-menu";

const LEVELS = [
  {
    value: "full",
    label: "Full access",
    description: "Edit, share and delete",
  },
  { value: "edit", label: "Can edit", description: "Edit and comment" },
  { value: "view", label: "Can view", description: "View and comment" },
];

test("keyboard: Enter opens on the first level, ArrowDown moves, Enter picks", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <PermissionMenu
      value="full"
      options={LEVELS}
      onValueChange={onValueChange}
    />,
  );
  (
    screen.getByRole("button", { name: "Full access" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(screen.getByRole("menu")).toBeVisible();
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(onValueChange).toHaveBeenCalledWith("edit");
});

const LEVEL_OPTIONS = [
  {
    value: "full",
    label: "Full access",
    description: "Edit, share and delete, and change who else has access to it",
  },
  { value: "edit", label: "Can edit", description: "Edit and comment" },
];

test("locked shows a lock and the level, stays a tab stop, names the reason and opens no menu", async () => {
  const screen = await render(
    <PermissionMenu
      variant="chip"
      value="full"
      options={LEVEL_OPTIONS}
      locked
      lockedReason="Set by role: Creator"
      aria-label="Asha's access: Full access"
    />,
  );
  const locked = screen.getByRole("button", {
    name: "Asha's access: Full access, Set by role: Creator",
  });
  await expect.element(locked).toBeVisible();
  expect(
    locked.element().querySelector('[data-slot="permission-menu-lock"]'),
  ).not.toBeNull();
  await userEvent.tab();
  expect(document.activeElement).toBe(locked.element());
  await expect.element(screen.getByText("Set by role: Creator")).toBeVisible();
  await userEvent.keyboard("{Enter}");
  expect(document.querySelector('[role="menu"]')).toBeNull();
});
