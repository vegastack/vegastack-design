import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { MemberList, type MemberListRow } from "./member-list";

const ROLES = [
  { value: "full", label: "Full access" },
  { value: "view", label: "Can view" },
];

const rows: MemberListRow[] = [
  { type: "space", space: { name: "Sales" }, memberCount: 5 },
  {
    type: "person",
    id: "u1",
    person: { name: "Asha Rao" },
    role: "full",
    locked: true,
    lockedReason: "Set by role: Creator",
    group: "also",
  },
  {
    type: "person",
    id: "u2",
    person: { name: "Dev Shah" },
    role: "view",
    group: "also",
  },
  {
    type: "person",
    id: "u3",
    person: { name: "Manoj Kumar" },
    role: "view",
    you: true,
    group: "also",
  },
];

test("rows keep a member's role, lock, Remove and Leave", async () => {
  const onRemove = vi.fn();
  const onRoleChange = vi.fn();
  const screen = await render(
    <MemberList
      rows={rows}
      roles={ROLES}
      onRoleChange={onRoleChange}
      onRemove={onRemove}
      onLeave={() => {}}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "More for Asha Rao" }))
    .not.toBeInTheDocument();
  await screen
    .getByRole("button", { name: "Dev Shah's role: Can view" })
    .click();
  await screen.getByRole("menuitemradio", { name: /Full access/ }).click();
  expect(onRoleChange).toHaveBeenCalledWith("u2", "full");
  // The role menu stays open after a pick, so its result shows in place.
  await userEvent.keyboard("{Escape}");
  await screen.getByRole("button", { name: "More for Dev Shah" }).click();
  await screen.getByRole("menuitem", { name: "Remove" }).click();
  expect(onRemove).toHaveBeenCalledWith("u2");
});

test("someone who cannot manage the rows can only leave", async () => {
  const onLeave = vi.fn();
  const screen = await render(
    <MemberList
      rows={rows}
      roles={ROLES}
      onRoleChange={() => {}}
      onRemove={() => {}}
      onLeave={onLeave}
      canManage={false}
    />,
  );
  expect(
    screen.getByRole("button", { name: /^More for/ }).elements(),
  ).toHaveLength(1);
  await expect
    .element(screen.getByRole("button", { name: /role:/ }))
    .not.toBeInTheDocument();
  await screen.getByRole("button", { name: "More for Manoj Kumar" }).click();
  await screen.getByRole("menuitem", { name: "Leave" }).click();
  expect(onLeave).toHaveBeenCalledOnce();
});
