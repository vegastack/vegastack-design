import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { ConfirmDialog } from "./confirm-dialog";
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

const menu = () => document.querySelector("[role=menu]");

test.each(["the mouse", "the keyboard"])(
  "choosing a level with %s closes the menu and hands focus back to its trigger",
  async (by) => {
    function Access() {
      const [value, setValue] = React.useState("full");
      return (
        <PermissionMenu
          value={value}
          options={LEVELS}
          onValueChange={setValue}
          aria-label="Access"
        />
      );
    }
    const screen = await render(<Access />);
    const trigger = screen.getByRole("button", { name: "Access" });
    await userEvent.click(trigger);
    const level = screen.getByRole("menuitemradio", { name: "Can edit" });
    await expect.element(level).toBeVisible();
    if (by === "the mouse") await userEvent.click(level);
    else {
      (level.element() as HTMLElement).focus();
      await userEvent.keyboard("{Enter}");
    }
    await expect.poll(menu).toBeNull();
    await expect.poll(() => document.activeElement).toBe(trigger.element());
    await expect.element(trigger).toHaveTextContent("Can edit");
  },
);

test("a level that opens a question leaves no menu behind it, and the question has the focus", async () => {
  function Access() {
    const [asking, setAsking] = React.useState(false);
    return (
      <>
        <PermissionMenu
          value="full"
          options={LEVELS}
          onValueChange={() => setAsking(true)}
        />
        <ConfirmDialog open={asking} onOpenChange={setAsking} verb="Block" />
      </>
    );
  }
  const screen = await render(<Access />);
  await userEvent.click(screen.getByRole("button", { name: "Full access" }));
  await userEvent.click(
    screen.getByRole("menuitemradio", { name: "Can view" }),
  );
  await expect.poll(menu).toBeNull();
  await expect
    .poll(() => document.activeElement?.closest("[role=alertdialog]"))
    .not.toBeNull();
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
