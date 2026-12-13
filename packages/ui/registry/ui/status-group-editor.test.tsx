import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/geometry.css"; // compiled Tailwind + token theme: the dialog lays out as shipped
import {
  StatusDeleteDialog,
  StatusGroupEditor,
  type StatusGroupEditorGroup,
} from "./status-group-editor";

const GROUPS: StatusGroupEditorGroup[] = [
  {
    key: "triage",
    label: "Triage",
    single: true,
    statuses: [{ id: "triage", label: "Triage" }],
  },
  {
    key: "unstarted",
    label: "Unstarted",
    statuses: [{ id: "todo", label: "Todo" }],
  },
  {
    key: "started",
    label: "Started",
    statuses: [
      { id: "progress", label: "In progress", locked: true },
      { id: "waiting", label: "Waiting" },
    ],
  },
];

function Editor(
  props: Partial<React.ComponentProps<typeof StatusGroupEditor>>,
) {
  return (
    <StatusGroupEditor
      groups={GROUPS}
      onAdd={() => {}}
      onChange={() => {}}
      onCommit={() => {}}
      onStatusDelete={() => {}}
      {...props}
    />
  );
}

async function menuItem(
  screen: Awaited<ReturnType<typeof render>>,
  name: string,
) {
  await screen.getByRole("button", { name: `Actions for ${name}` }).click();
  return screen.getByRole("menuitem", { name: "Delete" });
}

/** Escape closes the open menu; wait out its exit so the next trigger is not covered. */
async function closeMenu() {
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull();
}

// Each group keeps at least one status, and Triage exactly one (req:L236-L237).
test("a group's last status cannot be deleted; a single group has no Add and no Delete", async () => {
  const onStatusDelete = vi.fn();
  const screen = await render(<Editor onStatusDelete={onStatusDelete} />);

  // The last status of a group: Delete is there but disabled.
  const lastDelete = await menuItem(screen, "Todo");
  await expect.element(lastDelete).toHaveAttribute("aria-disabled", "true");
  await closeMenu();

  // A single group: no Add, and its menu has no Delete.
  const triage = screen.getByRole("region", { name: "Triage" });
  expect(
    triage.getByRole("button", { name: /Add status/ }).elements(),
  ).toHaveLength(0);
  await screen.getByRole("button", { name: "Actions for Triage" }).click();
  expect(
    screen.getByRole("menuitem", { name: "Delete" }).elements(),
  ).toHaveLength(0);
  await closeMenu();

  // A locked status has no Delete; the other status of a two-status group can be deleted.
  await screen.getByRole("button", { name: "Actions for In progress" }).click();
  expect(
    screen.getByRole("menuitem", { name: "Delete" }).elements(),
  ).toHaveLength(0);
  await closeMenu();
  const waitingDelete = await menuItem(screen, "Waiting");
  await waitingDelete.click();
  expect(onStatusDelete).toHaveBeenCalledWith("waiting");
});

test("Add status hands the group to the host; bindings pick a status", async () => {
  const onAdd = vi.fn();
  const onBindingChange = vi.fn();
  const screen = await render(
    <Editor
      onAdd={onAdd}
      onBindingChange={onBindingChange}
      bindings={[
        {
          key: "create",
          label: "On create",
          value: "todo",
          options: [
            { id: "todo", label: "Todo" },
            { id: "triage", label: "Triage" },
          ],
        },
      ]}
    />,
  );
  await screen.getByRole("button", { name: "Add status · Started" }).click();
  expect(onAdd).toHaveBeenCalledWith("started");
  await screen.getByRole("combobox", { name: "On create" }).click();
  await screen.getByRole("option", { name: "Triage" }).click();
  expect(onBindingChange).toHaveBeenCalledWith("create", "triage");
  await closeMenu();
  await expectNoA11yViolations(screen.container);
});

test("loading shows skeletons; disabled shows names with no Add or menus", async () => {
  const screen = await render(
    <>
      <Editor groups={[]} loading />
      <Editor disabled />
    </>,
  );
  expect(
    document.querySelector(
      '[data-slot="status-group-editor"][aria-busy="true"]',
    ),
  ).not.toBeNull();
  await expect.element(screen.getByText("Waiting")).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Add status/ }).elements(),
  ).toHaveLength(0);
  expect(
    screen.getByRole("button", { name: /Actions for/ }).elements(),
  ).toHaveLength(0);
});

test("delete dialog: confirm waits for the move target and every rebind", async () => {
  // The desktop dialog: at the default phone width it is a sheet still sliding in.
  await page.viewport(1280, 900);
  const onDelete = vi.fn();
  function Host() {
    const [open, setOpen] = React.useState(true);
    return (
      <StatusDeleteDialog
        open={open}
        onOpenChange={setOpen}
        status={{ label: "Waiting", group: "started" }}
        count={3}
        targets={[{ id: "progress", label: "In progress" }]}
        rebind={[
          {
            key: "start",
            label: "On start",
            options: [{ id: "progress", label: "In progress" }],
          },
        ]}
        onDelete={onDelete}
      />
    );
  }
  const screen = await render(<Host />);
  const submit = screen.getByRole("button", { name: "Delete and move 3" });
  await expect.element(submit).toBeDisabled();
  await screen.getByRole("combobox", { name: "Move to" }).click();
  await screen.getByRole("option", { name: "In progress" }).click();
  await expect.element(submit).toBeDisabled();
  await screen.getByRole("combobox", { name: "On start" }).click();
  await screen.getByRole("option", { name: "In progress" }).click();
  await expect.element(submit).toBeEnabled();
  await submit.click();
  expect(onDelete).toHaveBeenCalledWith({
    moveTo: "progress",
    rebind: { start: "progress" },
  });
  await expectNoA11yViolations(document.body);
});

test("delete dialog with no records asks no target and says Delete", async () => {
  const screen = await render(
    <StatusDeleteDialog
      open
      onOpenChange={() => {}}
      status={{ label: "Waiting", group: "started" }}
      count={0}
      targets={[]}
      onDelete={() => {}}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Delete", exact: true }))
    .toBeEnabled();
  expect(screen.getByRole("combobox").elements()).toHaveLength(0);
});

test("every group's glyphs line up: a group that cannot reorder keeps the grip's column", async () => {
  await page.viewport(1024, 800);
  const screen = await render(<Editor />);
  const starts = Array.from(
    screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="option-list-editor-marker"]',
    ),
    (marker) => Math.round(marker.getBoundingClientRect().left),
  );
  // Triage (single), Unstarted (one status) and Started (two) — four rows, one column.
  expect(starts).toHaveLength(4);
  expect(new Set(starts).size).toBe(1);
  // Only the rows that can move have a grip; the rest hold its place with a spacer.
  expect(
    screen.container.querySelectorAll('[data-slot="sortable-list-handle"]'),
  ).toHaveLength(2);
  expect(
    screen.container.querySelectorAll(
      '[data-slot="sortable-list-handle-spacer"]',
    ),
  ).toHaveLength(2);
  await expectNoA11yViolations(screen.container);
});
