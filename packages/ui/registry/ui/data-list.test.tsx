import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
// Real layout for the phone-width test: compiled classes, not jsdom-style guesses.
import geometryCss from "../../test/geometry.css?inline";
import { ActionBarButton } from "./action-bar";
import { useFileDrop } from "./use-file-drop";
import {
  DataList,
  DataListSecondary,
  rowActionsColumn,
  type DataListColumn,
} from "./data-list";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { FileChip } from "./file-chip";
import { PersonAvatar } from "./person-avatar";

interface Row {
  id: string;
  name: string;
  role: string;
}

const columns: DataListColumn<Row>[] = [
  { key: "name", header: "Name", sortable: true },
  { key: "role", header: "Role" },
];

const data: Row[] = [
  { id: "a", name: "Ada", role: "Engineer" },
  { id: "b", name: "Bea", role: "Designer" },
  { id: "c", name: "Cole", role: "Manager" },
];

test("clicking a sortable header fires onSortChange and cycles asc → desc → null", async () => {
  const onSortChange = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      onSortChange={onSortChange}
    />,
  );
  const button = screen.getByRole("button", { name: "Sort by Name" });
  const nameHead = () =>
    screen.container.querySelector<HTMLElement>(
      '[data-slot="data-list-head"][data-sortable]',
    )!;

  // Await the data-sorted reflection between clicks so React commits the internal
  // sort state (which the next click's handler closes over) before clicking again.
  (button.element() as HTMLElement).click();
  expect(onSortChange).toHaveBeenLastCalledWith({
    key: "name",
    direction: "asc",
  });
  await vi.waitFor(() => expect(nameHead().dataset.sorted).toBe("asc"));

  (button.element() as HTMLElement).click();
  expect(onSortChange).toHaveBeenLastCalledWith({
    key: "name",
    direction: "desc",
  });
  await vi.waitFor(() => expect(nameHead().dataset.sorted).toBe("desc"));

  (button.element() as HTMLElement).click();
  expect(onSortChange).toHaveBeenLastCalledWith(null);
  expect(onSortChange).toHaveBeenCalledTimes(3);
});

test("selecting a row fires onSelectionChange with the row id", async () => {
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      selectable
      onSelectionChange={onSelectionChange}
    />,
  );
  const rowCheckbox = screen.getByRole("checkbox", { name: "Select row 1" });
  (rowCheckbox.element() as HTMLElement).click();
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a"]));
});

test("select-all toggles every row, then clears", async () => {
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      selectable
      onSelectionChange={onSelectionChange}
    />,
  );
  const selectAll = screen.getByRole("checkbox", { name: "Select all rows" });

  (selectAll.element() as HTMLElement).click();
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a", "b", "c"]));

  (selectAll.element() as HTMLElement).click();
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set());
});

test("select-all preserves off-page selections (union), then clears only the current page", async () => {
  // Simulate host-owned pagination: `data` is just the current page, but the
  // controlled selection already includes an id from another page ("z").
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      selectable
      selectedIds={new Set(["z"])}
      onSelectionChange={onSelectionChange}
    />,
  );
  const selectAll = screen.getByRole("checkbox", { name: "Select all rows" });

  // Select-all UNIONS the current page onto the existing selection — the
  // off-page id "z" is preserved, never erased.
  (selectAll.element() as HTMLElement).click();
  expect(onSelectionChange).toHaveBeenLastCalledWith(
    new Set(["z", "a", "b", "c"]),
  );
});

test("clearing select-all removes only current-page ids and KEEPS the off-page id", async () => {
  // Every current-page row is selected AND an off-page id ("z") is selected.
  // Clicking select-all (to clear) must remove only a/b/c, keeping "z".
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      selectable
      selectedIds={new Set(["z", "a", "b", "c"])}
      onSelectionChange={onSelectionChange}
    />,
  );
  const selectAll = screen.getByRole("checkbox", { name: "Select all rows" });
  // All current-page rows are selected → header is checked.
  await expect.element(selectAll).toHaveAttribute("aria-checked", "true");

  (selectAll.element() as HTMLElement).click();
  // Only the current-page ids are removed; the off-page "z" survives.
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["z"]));
});

test("header checkbox checked/indeterminate reflects only the current view (off-page ids ignored)", async () => {
  // The header's checked/indeterminate state must derive from the CURRENT VIEW
  // (rowIds) only — an off-page id "z" in the selection must not skew it. Each
  // case is asserted on the rendered header's own aria-checked attribute. The
  // `key` forces a fresh mount per case so renders don't collide in the DOM.
  const renderHeader = async (selectedIds: Set<string>, key: string) => {
    const screen = await render(
      <DataList
        key={key}
        columns={columns}
        data={data}
        getRowId={(r) => r.id}
        selectable
        selectedIds={selectedIds}
      />,
    );
    return screen.container.querySelector<HTMLElement>(
      '[data-slot="checkbox"][aria-label="Select all rows"]',
    )!;
  };

  // Off-page id "z" + NO current-page ids → unchecked (not mixed): allSelected
  // and someSelected are computed against rowIds (current view) only.
  const offPageOnly = await renderHeader(new Set(["z"]), "off");
  expect(offPageOnly.getAttribute("aria-checked")).toBe("false");

  // Off-page id + ALL current-page ids → checked (the off-page id doesn't make
  // it indeterminate; the current view is fully selected).
  const fullPage = await renderHeader(new Set(["z", "a", "b", "c"]), "full");
  expect(fullPage.getAttribute("aria-checked")).toBe("true");

  // Off-page id + SOME current-page ids → indeterminate (mixed), driven by the
  // current view only.
  const partialPage = await renderHeader(new Set(["z", "a"]), "partial");
  expect(partialPage.getAttribute("aria-checked")).toBe("mixed");
});

test("onRowClick marks rows clickable (NO role=button / tabindex on the <tr>) and fires on row click", async () => {
  const onRowClick = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      onRowClick={onRowClick}
    />,
  );
  const rows = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="data-list-row"]',
  );
  expect(rows.length).toBe(3);
  // The <tr> keeps native row semantics: NO role="button" override, NO tabindex.
  expect(rows[0]!.hasAttribute("role")).toBe(false);
  expect(rows[0]!.hasAttribute("tabindex")).toBe(false);
  // It is still marked clickable for styling/data hooks.
  expect(rows[0]!.hasAttribute("data-clickable")).toBe(true);

  // Mouse: clicking the row (a cell, not an interactive descendant) activates it.
  rows[1]!.click();
  expect(onRowClick).toHaveBeenCalledTimes(1);
  expect(onRowClick).toHaveBeenLastCalledWith(data[1], 1);
});

test("the first-cell action button is keyboard-focusable and Enter/Space on IT fires onRowClick", async () => {
  const onRowClick = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      onRowClick={onRowClick}
    />,
  );
  // A real <button> is injected into the first cell as the accessible activation.
  const actions = screen.container.querySelectorAll<HTMLButtonElement>(
    '[data-slot="data-list-row-action"]',
  );
  expect(actions.length).toBe(3);
  const firstAction = actions[0]!;
  expect(firstAction.tagName).toBe("BUTTON");
  // The button wraps the first column's content (the row's name).
  expect(firstAction.textContent).toContain("Ada");

  // It is focusable, and Enter/Space activate it natively (real button), firing
  // onRowClick for that row — WITHOUT the <tr> being a button.
  firstAction.focus();
  expect(document.activeElement).toBe(firstAction);
  await userEvent.keyboard("{Enter}");
  expect(onRowClick).toHaveBeenLastCalledWith(data[0], 0);

  firstAction.focus();
  await userEvent.keyboard(" ");
  expect(onRowClick).toHaveBeenCalledTimes(2);
  expect(onRowClick).toHaveBeenLastCalledWith(data[0], 0);
});

test("clicking the first-cell action button fires onRowClick exactly once (no double-activation via the row)", async () => {
  const onRowClick = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      onRowClick={onRowClick}
    />,
  );
  const firstAction = screen.container.querySelector<HTMLButtonElement>(
    '[data-slot="data-list-row-action"]',
  )!;
  firstAction.click();
  // The row's onClick guard treats the action button as an interactive
  // descendant and skips it — so the button's handler is the only one to fire.
  expect(onRowClick).toHaveBeenCalledTimes(1);
  expect(onRowClick).toHaveBeenLastCalledWith(data[0], 0);
});

test("the first-cell action button is skipped when the first column is interactive", async () => {
  const onRowClick = vi.fn();
  const cols: DataListColumn<Row>[] = [
    {
      key: "name",
      header: "Name",
      interactive: true,
      render: (r) => <a href={`#${r.id}`}>{r.name}</a>,
    },
    { key: "role", header: "Role" },
  ];
  const screen = await render(
    <DataList
      columns={cols}
      data={data}
      getRowId={(r) => r.id}
      onRowClick={onRowClick}
    />,
  );
  // No injected button — the consumer's own in-cell control is the activation.
  expect(
    screen.container.querySelector('[data-slot="data-list-row-action"]'),
  ).toBeNull();
  // The row stays clickable for mouse users, with native semantics intact.
  const firstRow = screen.container.querySelector<HTMLElement>(
    '[data-slot="data-list-row"]',
  )!;
  expect(firstRow.hasAttribute("data-clickable")).toBe(true);
  expect(firstRow.hasAttribute("role")).toBe(false);
});

test("clicking the selection checkbox does NOT fire onRowClick", async () => {
  const onRowClick = vi.fn();
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      selectable
      onRowClick={onRowClick}
      onSelectionChange={onSelectionChange}
    />,
  );
  const rowCheckbox = screen.getByRole("checkbox", { name: "Select row 1" });
  (rowCheckbox.element() as HTMLElement).click();
  // Selection toggles, but the row-activate callback must not fire (propagation
  // is stopped at the checkbox cell).
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a"]));
  expect(onRowClick).not.toHaveBeenCalled();
});

test("Space/Enter on a row checkbox toggles selection but does NOT fire onRowClick", async () => {
  const onRowClick = vi.fn();
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      selectable
      onRowClick={onRowClick}
      onSelectionChange={onSelectionChange}
    />,
  );
  const rowCheckbox = screen.getByRole("checkbox", { name: "Select row 1" });

  // Keyboard-activate the checkbox itself (Space). The keydown bubbles up to the
  // clickable row, but the row's guard ignores events whose target is a
  // descendant — so selection toggles WITHOUT the row activating.
  rowCheckbox.element().focus();
  await userEvent.keyboard(" ");
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a"]));
  expect(onRowClick).not.toHaveBeenCalled();

  // Enter on the checkbox likewise must not bubble through to onRowClick.
  rowCheckbox.element().focus();
  await userEvent.keyboard("{Enter}");
  expect(onRowClick).not.toHaveBeenCalled();
});

test("activating a nested control inside a cell does NOT fire onRowClick", async () => {
  const onRowClick = vi.fn();
  const onAction = vi.fn();
  const cols: DataListColumn<Row>[] = [
    // First column is interactive so DataList does NOT inject its own first-cell
    // action button — the test exercises the nested control in a later column.
    { key: "name", header: "Name", interactive: true },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <button type="button" onClick={() => onAction(r.id)}>
          Open {r.name}
        </button>
      ),
    },
  ];
  const screen = await render(
    <DataList
      columns={cols}
      data={data}
      getRowId={(r) => r.id}
      onRowClick={onRowClick}
    />,
  );

  // Mouse-click the nested button: its own handler fires, the row's does not.
  const nestedButton = screen.getByRole("button", {
    name: "Open Ada",
    exact: true,
  });
  (nestedButton.element() as HTMLElement).click();
  expect(onAction).toHaveBeenLastCalledWith("a");
  expect(onRowClick).not.toHaveBeenCalled();

  // Keyboard-activate the nested button (Enter): the keydown bubbles to the row
  // but the row's guard (target !== row) keeps onRowClick from firing.
  nestedButton.element().focus();
  await userEvent.keyboard("{Enter}");
  expect(onRowClick).not.toHaveBeenCalled();
});

/* ---------------------------------------------------------------------------------------------
 * Touch-target remediation (WCAG 2.5.8) — VERIFY the bare `size="sm"` selection checkboxes in
 * this table context (audit 12 §d instruction: verify by rendering + measuring rather than
 * assuming checkbox.tsx's own fix "just works" here — the header/row checkboxes are aria-label-
 * only, so they have no accessible label to compensate a too-small target, AND they sit inside
 * `TableHead`/`TableCell` with `w-0` + a `pr-0` collapse (`[&:has([role=checkbox])]:pr-0` in
 * table.tsx) when a checkbox is present, which is exactly the kind of tight, padding-collapsed
 * spot where an invisible hit-area expansion could plausibly get clipped).
 *
 * Same rationale/technique as checkbox.test.tsx: this harness runs without compiled Tailwind, so
 * neither the checkbox's own `before:-inset-1.5` nor table.tsx's padding/`:has()` collapse resolve
 * to real CSS here. This mirror reproduces BOTH — the checkbox's real fix (from checkbox.tsx,
 * unmodified by this file) AND the surrounding cell's real padding (`h-8`/`py-2` +
 * `px-3` collapsed to `pr-0` on the checkbox side, per table.tsx) — so the measurement proves the
 * fix survives in the actual table layout, not just in isolation.
 *
 * Verdict: it survives unmodified. `table.tsx`'s cells have no `overflow-hidden` (confirmed by
 * reading the source) and the checkbox column's LEFT padding (`pl-3` = 12px) comfortably absorbs
 * the checkbox's 6px `before:-inset-1.5` expansion on every side, so no call-site fix to
 * data-list.tsx was needed.
 * ------------------------------------------------------------------------------------------- */

// ---- Fitting the width: responsive column revelation (shared with DataGrid) ----

test("loadMore renders the shared LoadMore tail above the footer slot and loads on scroll (DS-31)", async () => {
  const onLoadMore = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      loadMore={{ hasMore: true, onLoadMore }}
      footer={<p data-testid="host-footer">3 people</p>}
    />,
  );
  const loadMore = screen.container.querySelector('[data-slot="load-more"]');
  expect(loadMore).not.toBeNull();
  const footer = screen.container.querySelector(
    '[data-slot="data-list-footer"]',
  );
  // LoadMore sits between the table and the host footer.
  expect(
    loadMore!.compareDocumentPosition(footer!) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  // No button: the sentinel is in view, so the next page is requested once.
  expect(
    screen.container.querySelector("[data-slot=load-more] button"),
  ).toBeNull();
  await expect.poll(() => onLoadMore.mock.calls.length).toBe(1);
});

test("loadMore loading, error and done states (DS-31)", async () => {
  const onLoadMore = vi.fn();
  const props = {
    columns,
    data,
    getRowId: (r: Row) => r.id,
  };
  const screen = await render(
    <DataList
      {...props}
      loadMore={{ hasMore: true, loading: true, onLoadMore }}
    />,
  );
  // A next-page fetch keeps the loaded rows and appends skeleton rows to the table body.
  await expect.element(screen.getByText("Ada")).toBeInTheDocument();
  expect(
    screen.container.querySelectorAll(
      '[data-slot="data-list-more"] [data-slot="data-list-skeleton-row"]',
    ),
  ).toHaveLength(3);
  expect(
    screen.container.querySelector("[data-slot=load-more] button"),
  ).toBeNull();

  await screen.rerender(
    <DataList
      {...props}
      loadMore={{
        hasMore: true,
        onLoadMore,
        error: "Couldn't load more people.",
      }}
    />,
  );
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Couldn't load more people.");
  await screen.getByRole("button", { name: "Try again" }).click();
  expect(onLoadMore).toHaveBeenCalledOnce();

  await screen.rerender(
    <DataList
      {...props}
      loadMore={{ hasMore: false, onLoadMore, endLabel: "End of list" }}
    />,
  );
  expect(
    screen.container.querySelector('[data-slot="load-more"]')?.textContent,
  ).toBe("End of list");
});

/* DS-68 — clipped text and timestamps in a list are not tab stops */

test("DS-68: Tab from a row link skips the timestamp to the next row's link", async () => {
  const { RelativeTime } = await import("./relative-time");
  interface Item {
    id: string;
    title: string;
    at: number;
  }
  const NOW = Date.UTC(2026, 8, 24, 12);
  const screen = await render(
    <DataList<Item>
      columns={[
        {
          key: "title",
          header: "Title",
          render: (r) => <a href={`#${r.id}`}>{r.title}</a>,
        },
        {
          key: "at",
          header: "Updated",
          render: (r) => <RelativeTime date={r.at} now={NOW} />,
        },
      ]}
      data={[
        { id: "1", title: "Row 1", at: NOW - 3_600_000 },
        { id: "2", title: "Row 2", at: NOW - 7_200_000 },
      ]}
      getRowId={(r) => r.id}
    />,
  );
  (
    screen.getByRole("link", { name: "Row 1" }).element() as HTMLElement
  ).focus();
  await userEvent.tab();
  await expect
    .element(screen.getByRole("link", { name: "Row 2" }))
    .toHaveFocus();
  for (const time of screen.container.querySelectorAll("time")) {
    expect(time.getAttribute("tabindex")).toBeNull();
  }
});

// ---- DS-34: sections ------------------------------------------------------------------------

interface Task {
  id: string;
  name: string;
  due: "overdue" | "today" | "later";
}

const tasks: Task[] = [
  { id: "t1", name: "Send quote", due: "today" },
  { id: "t2", name: "Call back", due: "overdue" },
  { id: "t3", name: "Order samples", due: "today" },
  { id: "t4", name: "Chase invoice", due: "overdue" },
];

const taskCols: DataListColumn<Task>[] = [{ key: "name", header: "Task" }];

const sectionList = [
  { id: "overdue", label: "Overdue" },
  { id: "today", label: "Today" },
  { id: "later", label: "Later" },
];

test("collapsing a section hides its rows and flips aria-expanded (DS-34)", async () => {
  const onGroupStateChange = vi.fn();
  const screen = await render(
    <DataList
      data={tasks}
      columns={taskCols}
      getRowId={(r) => r.id}
      sections={sectionList}
      getRowSection={(r) => r.due}
      onGroupStateChange={onGroupStateChange}
    />,
  );
  const toggle = screen.getByRole("button", { name: /Overdue/ });
  await expect.element(toggle).toHaveAttribute("aria-expanded", "true");
  await toggle.click();
  await expect.element(toggle).toHaveAttribute("aria-expanded", "false");
  expect(screen.container.textContent).not.toContain("Call back");
  expect(screen.container.textContent).toContain("Send quote");
  expect(onGroupStateChange).toHaveBeenLastCalledWith({
    overdue: "collapsed",
  });
});

test("select-all covers loaded rows across sections, and loadMore appends into its section (DS-34)", async () => {
  const onSelectionChange = vi.fn();
  const props = {
    columns: taskCols,
    getRowId: (r: Task) => r.id,
    sections: sectionList,
    getRowSection: (r: Task) => r.due,
    selectable: true,
    onSelectionChange,
  };
  const screen = await render(
    <DataList
      {...props}
      data={tasks}
      loadMore={{ hasMore: true, onLoadMore: () => {} }}
    />,
  );
  (
    screen
      .getByRole("checkbox", { name: "Select all rows" })
      .element() as HTMLElement
  ).click();
  expect(onSelectionChange.mock.calls.at(-1)![0].size).toBe(4);
  await screen.rerender(
    <DataList
      {...props}
      data={[...tasks, { id: "t5", name: "Review drawings", due: "overdue" }]}
      loadMore={{ hasMore: false, onLoadMore: () => {} }}
    />,
  );
  const bodies = screen.container.querySelectorAll(
    'tbody[data-slot="data-list-section"]',
  );
  expect(bodies[0]!.textContent).toContain("Review drawings");
});

test("rowActionsColumn adds a named row menu that never activates the row (DS-32)", async () => {
  const onRowClick = vi.fn();
  const onEdit = vi.fn();
  const screen = await render(
    <DataList
      columns={[
        ...columns,
        rowActionsColumn<Row>({
          getRowLabel: (r) => r.name,
          actions: () => [{ label: "Edit", onSelect: onEdit }],
        }),
      ]}
      data={data}
      getRowId={(r) => r.id}
      onRowClick={onRowClick}
    />,
  );
  // The column header is named for assistive tech only.
  const header = [...screen.container.querySelectorAll("thead th")].at(-1)!;
  expect(header.textContent).toBe("Actions");
  expect(header.querySelector(".sr-only")).not.toBeNull();
  await screen.getByRole("button", { name: "Actions for Bea" }).click();
  await screen.getByRole("menuitem", { name: "Edit" }).click();
  expect(onEdit).toHaveBeenCalledOnce();
  expect(onRowClick).not.toHaveBeenCalled();
});

test("a row click forwards to its link, modifiers kept; interactive cells don't navigate (DS-33)", async () => {
  const clicks: { href: string; meta: boolean }[] = [];
  const onButton = vi.fn();
  const screen = await render(
    <DataList
      columns={[
        ...columns,
        {
          key: "act",
          header: "Act",
          interactive: true,
          render: () => (
            <button type="button" onClick={onButton}>
              Ping
            </button>
          ),
        },
      ]}
      data={data}
      getRowId={(r) => r.id}
      getRowHref={(r) => `#person-${r.id}`}
    />,
  );
  for (const a of screen.container.querySelectorAll("a")) {
    a.addEventListener("click", (e) => {
      clicks.push({
        href: (e.currentTarget as HTMLAnchorElement).getAttribute("href")!,
        meta: (e as MouseEvent).metaKey,
      });
      e.preventDefault();
    });
  }
  const roleCell = screen.getByRole("cell", { name: "Designer" }).element();
  roleCell.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true }),
  );
  expect(clicks).toEqual([{ href: "#person-b", meta: true }]);
  await screen.getByRole("button", { name: "Ping" }).first().click();
  expect(onButton).toHaveBeenCalledOnce();
  expect(clicks).toHaveLength(1);
});

// ---- range selection, keyboard, the selection bar, drag into (plan 2026-09-30) ----------------

interface FileRow {
  id: string;
  name: string;
  kind: "folder" | "file";
}

const files: FileRow[] = [
  { id: "f1", name: "Clients", kind: "folder" },
  { id: "f2", name: "Projects", kind: "folder" },
  { id: "d1", name: "brief.pdf", kind: "file" },
  { id: "d2", name: "notes.md", kind: "file" },
  { id: "d3", name: "plan.xlsx", kind: "file" },
];
const fileColumns: DataListColumn<FileRow>[] = [
  { key: "name", header: "Name" },
  { key: "kind", header: "Kind" },
];

function Files(
  props: Partial<React.ComponentProps<typeof DataList<FileRow>>> & {
    initial?: string[];
  },
) {
  const { initial = [], ...rest } = props;
  const [selected, setSelected] = React.useState(() => new Set(initial));
  return (
    <DataList<FileRow>
      aria-label="Files"
      columns={fileColumns}
      data={files}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      getRowHref={(r) => `#${r.id}`}
      selectable
      selectedIds={selected}
      onSelectionChange={setSelected}
      {...rest}
    />
  );
}

const box = (name: string) =>
  document.querySelector<HTMLElement>(`[aria-label="Select ${name}"]`)!;
const isChecked = (name: string) =>
  box(name).getAttribute("aria-checked") === "true";
const checkedNames = () =>
  files.map((f) => f.name).filter((name) => isChecked(name));

/** Toggle a checkbox the way a pointer does, with or without Shift held. */
async function toggle(name: string, shiftKey = false) {
  box(name).dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, shiftKey }),
  );
  box(name).click();
  await new Promise((r) => setTimeout(r, 0));
}

test("shift-toggle selects the range from the last toggled row, and clears it the same way", async () => {
  await render(<Files />);
  await toggle("Projects");
  await toggle("notes.md", true);
  await expect
    .poll(checkedNames)
    .toEqual(["Projects", "brief.pdf", "notes.md"]);
  // Upward from the new anchor, and a range whose end is checked clears it.
  await toggle("Clients", true);
  await expect
    .poll(checkedNames)
    .toEqual(["Clients", "Projects", "brief.pdf", "notes.md"]);
  await toggle("brief.pdf");
  await toggle("Clients", true);
  await expect.poll(checkedNames).toEqual(["notes.md"]);
  // Without Shift it is a single toggle.
  await toggle("plan.xlsx");
  await expect.poll(checkedNames).toEqual(["notes.md", "plan.xlsx"]);
});

test("⌘/Ctrl+A selects every row from inside the list, Escape clears, Space toggles a focused row", async () => {
  const screen = await render(
    <Files toolbar={<input aria-label="Search files" />} />,
  );
  // Never from a text field: the field keeps its own select-all.
  (
    screen
      .getByRole("textbox", { name: "Search files" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Control>}a{/Control}");
  expect(checkedNames()).toEqual([]);

  (
    screen.getByRole("link", { name: "notes.md" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard(" ");
  await expect.poll(checkedNames).toEqual(["notes.md"]);
  await userEvent.keyboard("{Control>}a{/Control}");
  await expect.poll(checkedNames).toEqual(files.map((f) => f.name));
  await userEvent.keyboard("{Meta>}a{/Meta}"); // idempotent, either modifier
  await expect.poll(checkedNames).toEqual(files.map((f) => f.name));
  await userEvent.keyboard("{Escape}");
  await expect.poll(checkedNames).toEqual([]);
});

test("the keyboard shortcuts are off without `selectable`", async () => {
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataList<FileRow>
      columns={fileColumns}
      data={files}
      getRowId={(r) => r.id}
      getRowHref={(r) => `#${r.id}`}
      onSelectionChange={onSelectionChange}
    />,
  );
  (
    screen.getByRole("link", { name: "Clients" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Control>}a{/Control}");
  expect(onSelectionChange).not.toHaveBeenCalled();
});

test("selectionActions docks a bar with the count, the host's actions and Clear selection", async () => {
  const onTrash = vi.fn();
  const screen = await render(
    <Files
      initial={["d1", "d2"]}
      selectionActions={(ids, clear) => (
        <ActionBarButton
          onClick={() => {
            onTrash([...ids]);
            clear();
          }}
        >
          Move to Trash
        </ActionBarButton>
      )}
    />,
  );
  const bar = document.querySelector<HTMLElement>(
    '[data-slot="data-list-selection-bar"]',
  )!;
  expect(bar.getAttribute("data-active")).toBe("true");
  expect(
    bar.querySelector('[data-slot="action-bar-status"]')?.textContent,
  ).toBe("2 selected");
  // The bar stacks over a docked player, and the list keeps room under its last row for both.
  expect(bar.className).toContain("var(--dock-inset-bottom,0px)");
  const spacer = () =>
    document.querySelector('[data-slot="data-list-selection-spacer"]');
  expect(spacer()?.className).toContain("var(--dock-inset-bottom,0px)");

  await screen.getByRole("button", { name: "Move to Trash" }).click();
  expect(onTrash).toHaveBeenCalledWith(["d1", "d2"]);
  await expect.poll(() => bar.getAttribute("data-active")).toBe("false");
  expect(bar.hasAttribute("inert")).toBe(true);
  expect(spacer()).toBeNull();

  await toggle("Clients");
  await expect.poll(() => bar.getAttribute("data-active")).toBe("true");
  await screen.getByRole("button", { name: "Clear selection" }).click();
  await expect.poll(checkedNames).toEqual([]);
});

test("a selection the page empties (a new sort) forgets the shift anchor: no range reaches back to it", async () => {
  function Emptied() {
    const [selected, setSelected] = React.useState(() => new Set<string>());
    return (
      <>
        <button type="button" onClick={() => setSelected(new Set())}>
          Sort
        </button>
        <Files selectedIds={selected} onSelectionChange={setSelected} />
      </>
    );
  }
  const screen = await render(<Emptied />);
  await toggle("Projects");
  await expect.poll(checkedNames).toEqual(["Projects"]);
  await screen.getByRole("button", { name: "Sort" }).click();
  await expect.poll(checkedNames).toEqual([]);
  await toggle("notes.md", true);
  await expect.poll(checkedNames).toEqual(["notes.md"]);
  // A row let go is an anchor too, until the page changes the selection: then it is forgotten.
  await toggle("notes.md");
  await toggle("Projects");
  await toggle("brief.pdf");
  await toggle("Projects");
  await expect.poll(checkedNames).toEqual(["brief.pdf"]);
  await screen.getByRole("button", { name: "Sort" }).click();
  await expect.poll(checkedNames).toEqual([]);
  await toggle("notes.md", true);
  await expect.poll(checkedNames).toEqual(["notes.md"]);
});

test("the grid view carries the same checkboxes, ranges and selected state", async () => {
  await render(<Files view="grid" onViewChange={() => {}} initial={["f2"]} />);
  const items = document.querySelectorAll('[data-slot="data-list-grid-item"]');
  expect(items).toHaveLength(files.length);
  expect(
    document.querySelector('[data-row-id="f2"]')?.hasAttribute("data-selected"),
  ).toBe(true);
  // Once anything is selected every card's checkbox shows, not only on hover.
  for (const select of document.querySelectorAll(
    '[data-slot="data-list-card-select"]',
  ))
    expect(select.className).toContain("opacity-100");
  await toggle("Projects");
  await toggle("notes.md", true);
  await expect
    .poll(checkedNames)
    .toEqual(["Projects", "brief.pdf", "notes.md"]);
});

/** Drive a Pragmatic drag from `source` to `target`, `at` of the way down it (the middle). */
async function dragTo(source: HTMLElement, target: HTMLElement, y = 0.5) {
  const dt = new DataTransfer();
  const s = source.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const at = {
    bubbles: true,
    cancelable: true,
    dataTransfer: dt,
    clientX: t.left + t.width / 2,
    clientY: t.top + t.height * y,
  };
  source.dispatchEvent(
    new DragEvent("dragstart", {
      ...at,
      clientX: s.left + s.width / 2,
      clientY: s.top + s.height / 2,
    }),
  );
  await new Promise((r) => setTimeout(r, 60));
  for (const type of ["dragenter", "dragover"] as const) {
    target.dispatchEvent(new DragEvent(type, at));
    await new Promise((r) => setTimeout(r, 60));
  }
  target.dispatchEvent(new DragEvent("drop", at));
  source.dispatchEvent(new DragEvent("dragend", at));
  await new Promise((r) => setTimeout(r, 60));
}

const rowOf = (id: string) =>
  document.querySelector<HTMLElement>(
    `[data-slot="data-list-row"][data-row-id="${id}"]`,
  )!;

test("onDropInto: rows drag onto folder rows; a selected row carries the selection; refusals take nothing", async () => {
  const onDropInto = vi.fn();
  await render(
    <Files
      initial={["d2", "d3"]}
      onDropInto={onDropInto}
      canDropOnRow={(r) => r.kind === "folder"}
      canDropInto={({ ids, targetId }) =>
        !(targetId === "f2" && ids.includes("d1"))
      }
    />,
  );
  expect(rowOf("d1").getAttribute("draggable")).toBe("true");
  // The row's own link must not start a URL drag of its own.
  expect(
    rowOf("d1")
      .querySelector('[data-slot="data-list-row-link"]')
      ?.getAttribute("draggable"),
  ).toBe("false");

  await dragTo(rowOf("d1"), rowOf("f1"));
  expect(onDropInto).toHaveBeenLastCalledWith({ ids: ["d1"], targetId: "f1" });

  onDropInto.mockClear();
  await dragTo(rowOf("d3"), rowOf("f1"));
  expect(onDropInto).toHaveBeenLastCalledWith({
    ids: ["d2", "d3"],
    targetId: "f1",
  });

  onDropInto.mockClear();
  await dragTo(rowOf("d1"), rowOf("f2")); // canDropInto refuses
  await dragTo(rowOf("d1"), rowOf("d2")); // not a folder
  await dragTo(rowOf("f1"), rowOf("f1")); // onto itself
  // A folder row's top and bottom quarters are the gaps between rows: a drop there never nests.
  await dragTo(rowOf("d1"), rowOf("f1"), 0.1);
  await dragTo(rowOf("d1"), rowOf("f1"), 0.9);
  expect(onDropInto).not.toHaveBeenCalled();
});

test("canMoveItem locks a row: no drag source, left out of a dragged selection, still a link", async () => {
  const onDropInto = vi.fn();
  await render(
    <Files
      initial={["d2", "d3"]}
      onDropInto={onDropInto}
      canDropOnRow={(r) => r.kind === "folder"}
      canMoveItem={(r) => r.id !== "d2"}
    />,
  );
  expect(rowOf("d2").hasAttribute("draggable")).toBe(false);
  expect(rowOf("d2").hasAttribute("data-move-locked")).toBe(true);
  expect(rowOf("d3").getAttribute("draggable")).toBe("true");
  expect(rowOf("d3").hasAttribute("data-move-locked")).toBe(false);
  // The locked row still opens.
  expect(
    rowOf("d2")
      .querySelector('[data-slot="data-list-row-link"]')
      ?.getAttribute("href"),
  ).toBe("#d2");
  await dragTo(rowOf("d2"), rowOf("f1"));
  expect(onDropInto).not.toHaveBeenCalled();
  await dragTo(rowOf("d3"), rowOf("f1"));
  expect(onDropInto).toHaveBeenLastCalledWith({ ids: ["d3"], targetId: "f1" });
});

test("onReorderRow: a row's top or bottom edge places the drag before or after it; its middle still drops into a folder", async () => {
  const onReorderRow = vi.fn();
  const onDropInto = vi.fn();
  await render(
    <Files
      onReorderRow={onReorderRow}
      canReorderRow={({ targetId }) => targetId !== "d3"}
      onDropInto={onDropInto}
      canDropOnRow={(r) => r.kind === "folder"}
    />,
  );
  expect(rowOf("d1").getAttribute("draggable")).toBe("true");

  await dragTo(rowOf("d1"), rowOf("d2"), 0.1);
  expect(onReorderRow).toHaveBeenLastCalledWith({
    ids: ["d1"],
    targetId: "d2",
    edge: "before",
  });
  // A row that takes no drop inside splits in halves, the midpoint belonging to the bottom.
  await dragTo(rowOf("d1"), rowOf("d2"), 0.5);
  expect(onReorderRow).toHaveBeenLastCalledWith({
    ids: ["d1"],
    targetId: "d2",
    edge: "after",
  });
  // A folder keeps its middle half for a drop into it.
  await dragTo(rowOf("d1"), rowOf("f1"), 0.5);
  expect(onDropInto).toHaveBeenLastCalledWith({ ids: ["d1"], targetId: "f1" });
  await dragTo(rowOf("d1"), rowOf("f1"), 0.9);
  expect(onReorderRow).toHaveBeenLastCalledWith({
    ids: ["d1"],
    targetId: "f1",
    edge: "after",
  });

  onReorderRow.mockClear();
  await dragTo(rowOf("d1"), rowOf("d3"), 0.1); // canReorderRow refuses
  await dragTo(rowOf("d1"), rowOf("d1"), 0.1); // beside itself
  expect(onReorderRow).not.toHaveBeenCalled();
});

test("without onDropInto rows are not draggable", async () => {
  await render(<Files />);
  expect(rowOf("d1").hasAttribute("draggable")).toBe(false);
  expect(
    rowOf("d1")
      .querySelector('[data-slot="data-list-row-link"]')
      ?.hasAttribute("draggable"),
  ).toBe(false);
});

/** Drive a desktop file drag (Pragmatic's external adapter) onto the middle of `target`. */
async function dropFiles(target: HTMLElement, files: File[], y = 0.5) {
  const dt = new DataTransfer();
  for (const file of files) dt.items.add(file);
  const t = target.getBoundingClientRect();
  const at = {
    bubbles: true,
    cancelable: true,
    dataTransfer: dt,
    clientX: t.left + t.width / 2,
    clientY: t.top + t.height * y,
  };
  for (const type of ["dragenter", "dragover"] as const) {
    target.dispatchEvent(new DragEvent(type, at));
    await new Promise((r) => setTimeout(r, 60));
  }
  target.dispatchEvent(new DragEvent("drop", at));
  await new Promise((r) => setTimeout(r, 120));
}

test("onDropFilesOnRow: desktop files dropped on a folder row go to that row, not the outer file-drop surface", async () => {
  const onRow = vi.fn();
  const onOver = vi.fn();
  const onSurface = vi.fn();
  function Surface() {
    const drop = useFileDrop({ onFilesAccepted: onSurface });
    return (
      <div {...drop.dropProps}>
        <input {...drop.inputProps} />
        <DataList<FileRow>
          aria-label="Files"
          columns={fileColumns}
          data={files}
          getRowId={(r) => r.id}
          getRowLabel={(r) => r.name}
          canDropOnRow={(r) => r.kind === "folder"}
          onDropFilesOnRow={onRow}
          onFilesOverRow={onOver}
        />
      </div>
    );
  }
  await render(<Surface />);
  const report = new File(["q3"], "report.txt", { type: "text/plain" });
  await dropFiles(rowOf("f1"), [report]);
  await expect.poll(() => onRow.mock.calls.length).toBe(1);
  expect(onRow).toHaveBeenCalledWith("f1", [
    { file: expect.any(File), relativePath: "report.txt" },
  ]);
  expect(onOver.mock.calls).toEqual([["f1"], [null]]);
  expect(rowOf("f1").hasAttribute("data-drop-over")).toBe(false);
  expect(onSurface).not.toHaveBeenCalled();

  // A file row is no target: the surface takes that drop.
  await dropFiles(rowOf("d1"), [report]);
  await expect.poll(() => onSurface.mock.calls.length).toBe(1);
  expect(onRow).toHaveBeenCalledTimes(1);
});

test("onReorderRow without onDropInto: a folder that only takes uploads splits in halves for rows", async () => {
  const onReorderRow = vi.fn();
  await render(
    <Files
      onReorderRow={onReorderRow}
      canDropOnRow={(r) => r.kind === "folder"}
      onDropFilesOnRow={() => {}}
    />,
  );
  await dragTo(rowOf("d1"), rowOf("f1"), 0.4);
  expect(onReorderRow).toHaveBeenLastCalledWith({
    ids: ["d1"],
    targetId: "f1",
    edge: "before",
  });
  await dragTo(rowOf("d1"), rowOf("f1"), 0.6);
  expect(onReorderRow).toHaveBeenLastCalledWith({
    ids: ["d1"],
    targetId: "f1",
    edge: "after",
  });
});

test("with onReorderRow, desktop files still drop anywhere on a folder row (reorder edges are for rows)", async () => {
  const onRow = vi.fn();
  const onSurface = vi.fn();
  function Surface() {
    const drop = useFileDrop({ onFilesAccepted: onSurface });
    return (
      <div {...drop.dropProps}>
        <input {...drop.inputProps} />
        <DataList<FileRow>
          aria-label="Files"
          columns={fileColumns}
          data={files}
          getRowId={(r) => r.id}
          getRowLabel={(r) => r.name}
          canDropOnRow={(r) => r.kind === "folder"}
          onReorderRow={() => {}}
          onDropFilesOnRow={onRow}
        />
      </div>
    );
  }
  await render(<Surface />);
  const report = new File(["q3"], "report.txt", { type: "text/plain" });
  await dropFiles(rowOf("f1"), [report], 0.1);
  await expect.poll(() => onRow.mock.calls.length).toBe(1);
  expect(onRow).toHaveBeenCalledWith("f1", [
    { file: expect.any(File), relativePath: "report.txt" },
  ]);
  expect(onSurface).not.toHaveBeenCalled();
});

test("a press on a clickable grid card's text opens its row; its checkbox only selects", async () => {
  const onRowClick = vi.fn();
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataList<Row>
      aria-label="People"
      view="grid"
      columns={[{ key: "name", header: "Name" }]}
      data={data}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      onRowClick={onRowClick}
      selectable
      selectedIds={new Set()}
      onSelectionChange={onSelectionChange}
    />,
  );
  const title = await vi.waitUntil(() =>
    screen.container.querySelector<HTMLElement>(
      '[data-slot="data-list-grid-item"] [data-slot="media-card-title"]',
    ),
  );
  await userEvent.click(title);
  expect(onRowClick).toHaveBeenCalledTimes(1);
  expect(onRowClick).toHaveBeenLastCalledWith(data[0], 0);
  screen.container
    .querySelector<HTMLElement>(
      '[data-slot="data-list-card-select"] [role="checkbox"]',
    )!
    .click();
  expect(onSelectionChange).toHaveBeenCalledTimes(1);
  expect(onRowClick).toHaveBeenCalledTimes(1);
});

test("keyboardNavigation: J/K and arrows move the cursor, Enter opens, Escape clears", async () => {
  const onRowClick = vi.fn();
  const onCursorChange = vi.fn();
  await render(
    <DataList
      aria-label="People"
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      onRowClick={onRowClick}
      onCursorChange={onCursorChange}
      keyboardNavigation
    />,
  );
  const row = (id: string) =>
    document.querySelector(`[data-slot="data-list-row"][data-row-id="${id}"]`)!;
  await userEvent.keyboard("j");
  expect(row("a").hasAttribute("data-cursor")).toBe(true);
  await userEvent.keyboard("{ArrowDown}");
  expect(row("a").hasAttribute("data-cursor")).toBe(false);
  expect(row("b").hasAttribute("data-cursor")).toBe(true);
  await userEvent.keyboard("k");
  expect(row("a").hasAttribute("data-cursor")).toBe(true);
  await userEvent.keyboard("{Enter}");
  expect(onRowClick).toHaveBeenCalledWith(data[0], 0);
  await userEvent.keyboard("{Escape}");
  expect(document.querySelector("[data-cursor]")).toBeNull();
  expect(onCursorChange).toHaveBeenLastCalledWith(null);
});

test("keyboardNavigation: the cursor follows the pointer and ignores keys typed in a field", async () => {
  const screen = await render(
    <>
      <input aria-label="Search" />
      <DataList
        aria-label="People"
        columns={columns}
        data={data}
        getRowId={(r) => r.id}
        keyboardNavigation
      />
    </>,
  );
  await userEvent.hover(screen.getByText("Cole"));
  const cole = document.querySelector('[data-row-id="c"]')!;
  expect(cole.hasAttribute("data-cursor")).toBe(true);
  // The pointer's cursor is hover only: the focus tint belongs to the keys' cursor (POL-01).
  expect(cole.getAttribute("data-cursor")).toBe("pointer");
  expect(cole.className).not.toContain("data-cursor:");
  expect(cole.className).toContain(
    "data-[cursor=key]:[--row-fill-layer:linear-gradient(var(--state-focus),var(--state-focus))]",
  );
  await userEvent.keyboard("k");
  expect(
    document.querySelector('[data-row-id="b"]')!.hasAttribute("data-cursor"),
  ).toBe(true);
  expect(
    document.querySelector('[data-row-id="b"]')!.getAttribute("data-cursor"),
  ).toBe("key");
  await userEvent.click(screen.getByRole("textbox", { name: "Search" }));
  await userEvent.keyboard("j");
  expect(
    document.querySelector('[data-row-id="b"]')!.hasAttribute("data-cursor"),
  ).toBe(true);
});

/* ── W1-DS1: whole-row open, the open row, the order a peek walks ───────────────────────────── */

test("onRowOpen: a plain click anywhere on a link row opens it in place; a modified click stays the link's", async () => {
  const onRowOpen = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      getRowHref={(r) => `#person-${r.id}`}
      onRowOpen={onRowOpen}
    />,
  );
  // Read after React has handled the click (the document hears it last), then keep the page put.
  const followed: boolean[] = [];
  const record = (e: MouseEvent) => {
    if (!(e.target instanceof HTMLAnchorElement)) return;
    followed.push(!e.defaultPrevented);
    e.preventDefault();
  };
  document.addEventListener("click", record);
  onTestFinished(() => document.removeEventListener("click", record));
  // A plain click on another cell of the row: the row opens, the link does not navigate.
  screen
    .getByRole("cell", { name: "Designer" })
    .element()
    .dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true }),
    );
  expect(onRowOpen).toHaveBeenCalledWith(
    "b",
    expect.objectContaining({ index: 1 }),
  );
  expect(followed).toEqual([false]);
  // ⌘-click: the link's own (a new tab), never the peek.
  screen
    .getByRole("cell", { name: "Manager" })
    .element()
    .dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        metaKey: true,
      }),
    );
  expect(onRowOpen).toHaveBeenCalledTimes(1);
  expect(followed).toEqual([false, true]);
});

test("onRowOpen without an href: the whole row and its first-cell button open it", async () => {
  const onRowOpen = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      onRowOpen={onRowOpen}
    />,
  );
  screen
    .getByRole("cell", { name: "Engineer" })
    .element()
    .dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true }),
    );
  expect(onRowOpen).toHaveBeenLastCalledWith(
    "a",
    expect.objectContaining({ index: 0 }),
  );
  await screen.getByRole("button", { name: "Cole" }).click();
  expect(onRowOpen).toHaveBeenLastCalledWith(
    "c",
    expect.objectContaining({ index: 2 }),
  );
});

test("a double-click on a row opens nothing more than its click did", async () => {
  const onRowOpen = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      getRowHref={(r) => `#person-${r.id}`}
      onRowOpen={onRowOpen}
    />,
  );
  screen
    .getByRole("cell", { name: "Engineer" })
    .element()
    .dispatchEvent(
      new MouseEvent("dblclick", { bubbles: true, cancelable: true }),
    );
  expect(onRowOpen).not.toHaveBeenCalled();
});

test("getRowParentId nests a row under its parent, in the parent's section, and folds it", async () => {
  interface Task {
    id: string;
    name: string;
    group: "today" | "later";
    parent?: string;
  }
  const tasks: Task[] = [
    { id: "s1", name: "Sub one", group: "today", parent: "p" },
    { id: "x", name: "Other", group: "today" },
    { id: "p", name: "Parent", group: "later" },
    { id: "s2", name: "Sub two", group: "later", parent: "p" },
    { id: "o", name: "Orphan", group: "later", parent: "gone" },
  ];
  const actions = React.createRef<import("./data-list").DataListActions>();
  const screen = await render(
    <DataList<Task>
      columns={[
        {
          key: "name",
          header: "Task",
          interactive: true,
          render: (t, _i, ctx) =>
            ctx?.nesting && ctx.nesting.children > 0 ? (
              <button
                type="button"
                aria-expanded={ctx.nesting.expanded}
                onClick={() => ctx.nesting!.setExpanded(!ctx.nesting!.expanded)}
              >
                {t.name}
              </button>
            ) : (
              t.name
            ),
        },
      ]}
      data={tasks}
      getRowId={(t) => t.id}
      sections={[
        { id: "today", label: "Today" },
        { id: "later", label: "Later" },
      ]}
      getRowSection={(t) => t.group}
      getRowParentId={(t) => t.parent}
      actionsRef={actions}
    />,
  );
  const ids = () =>
    Array.from(
      screen.container.querySelectorAll<HTMLElement>(
        '[data-slot="data-list-row"]',
      ),
    ).map((row) => `${row.dataset.rowId}${row.dataset.depth ? ">" : ""}`);
  // s1 leaves Today for its parent in Later; the orphan stays top-level.
  expect(ids()).toEqual(["x", "p", "s1>", "s2>", "o"]);
  expect(actions.current!.getRowOrder()).toEqual(["x", "p", "s1", "s2", "o"]);
  const laterCount = () =>
    screen.container.querySelector(
      '[data-section="later"] [data-slot="section-row-count"]',
    )!.textContent;
  expect(laterCount()).toBe("4");
  await screen.getByRole("button", { name: "Parent" }).click();
  expect(ids()).toEqual(["x", "p", "o"]);
  // Folding hides rows, not what the section holds.
  expect(laterCount()).toBe("4");
  expect(actions.current!.getRowOrder()).toEqual(["x", "p", "o"]);
});

test("activeRowId marks the open row; actionsRef.getRowOrder walks the rows as they read", async () => {
  const actions = React.createRef<import("./data-list").DataListActions>();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      sections={[
        { id: "makers", label: "Makers" },
        { id: "others", label: "Others" },
      ]}
      getRowSection={(r) => (r.role === "Manager" ? "others" : "makers")}
      groupState={{ others: "collapsed" }}
      activeRowId="b"
      actionsRef={actions}
    />,
  );
  const active = screen.container.querySelectorAll("[data-peek-active]");
  expect(active).toHaveLength(1);
  expect(active[0]!.getAttribute("data-row-id")).toBe("b");
  // The collapsed section's row is not on screen, so a peek does not walk to it.
  expect(actions.current!.getRowOrder()).toEqual(["a", "b"]);
});

test("a row's ⋯ menu mounts on demand and opens on the first press", async () => {
  const onEdit = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      rowActions={() => [
        { label: "Edit", onSelect: onEdit },
        { label: "Delete", destructive: true, onSelect: () => {} },
      ]}
    />,
  );
  // Nothing of the menu's machinery exists until a trigger is reached.
  expect(
    document.querySelector('[data-slot="dropdown-menu-trigger"]'),
  ).toBeNull();
  const trigger = screen.getByRole("button", { name: "Actions for Ada" });
  await expect.element(trigger).toHaveAttribute("aria-haspopup", "menu");
  (trigger.element() as HTMLElement).click();
  await screen.getByRole("menuitem", { name: "Edit" }).click();
  expect(onEdit).toHaveBeenCalledOnce();
});

test("on a board, getRowOrder walks only the lanes shown; a grid card takes the open-row wash", async () => {
  const actions = React.createRef<import("./data-list").DataListActions>();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      view="board"
      // The Manager lane is hidden: its row stays in `data` but is not on the board.
      sections={[{ id: "makers", label: "Makers" }]}
      getRowSection={(r) => (r.role === "Manager" ? "others" : "makers")}
      actionsRef={actions}
    />,
  );
  await expect.poll(() => actions.current?.getRowOrder()).toEqual(["a", "b"]);
  await screen.rerender(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      view="grid"
      activeRowId="b"
    />,
  );
  const card =
    screen.container.querySelector<HTMLElement>("[data-peek-active]")!;
  expect(card.className).toContain("data-peek-active:layer-selected");
});

test("an untouched row menu opens from the keyboard on its first (↓, Enter) or last (↑) item", async () => {
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      rowActions={() => [
        { label: "Edit", onSelect: onEdit },
        { label: "Delete", onSelect: onDelete },
      ]}
    />,
  );
  const trigger = (name: string) =>
    screen.getByRole("button", { name }).element() as HTMLElement;
  // An earlier test's closing menu can hand focus back a frame late; settle before taking it.
  const settle = () =>
    new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
  await settle();
  trigger("Actions for Bea").focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .poll(() => document.activeElement?.textContent)
    .toContain("Edit");
  await userEvent.keyboard("{Enter}");
  expect(onEdit).toHaveBeenCalledOnce();
  await settle();
  trigger("Actions for Cole").focus();
  await userEvent.keyboard("{ArrowUp}");
  await expect
    .poll(() => document.activeElement?.textContent)
    .toContain("Delete");
  await userEvent.keyboard("{Enter}");
  expect(onDelete).toHaveBeenCalledOnce();
});

test("a board's getRowOrder skips a collapsed lane's cards", async () => {
  const actions = React.createRef<import("./data-list").DataListActions>();
  await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      view="board"
      sections={[
        { id: "makers", label: "Makers" },
        { id: "others", label: "Others", defaultCollapsed: true },
      ]}
      getRowSection={(r) => (r.role === "Manager" ? "others" : "makers")}
      actionsRef={actions}
    />,
  );
  await expect.poll(() => actions.current?.getRowOrder()).toEqual(["a", "b"]);
});

/** A touch on a row's title (its link) held for `ms`, then released with the click it may send. */
async function touchRow(name: string, ms: number) {
  const link = [
    ...document.querySelectorAll<HTMLElement>(
      '[data-slot="data-list-row-link"]',
    ),
  ].find((el) => el.textContent === name)!;
  const at = link.getBoundingClientRect();
  const init = {
    bubbles: true,
    pointerType: "touch",
    isPrimary: true,
    clientX: at.left + 4,
    clientY: at.top + 4,
  };
  link.dispatchEvent(new PointerEvent("pointerdown", init));
  await new Promise((r) => setTimeout(r, ms));
  link.dispatchEvent(new PointerEvent("pointerup", init));
  link.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }),
  );
  await new Promise((r) => setTimeout(r, 0));
}

test("on touch, a long press selects a row without opening it, and a tap toggles rows while selecting", async () => {
  const onRowOpen = vi.fn();
  await render(<Files onRowOpen={onRowOpen} />);
  await touchRow("Projects", 600);
  await expect.poll(checkedNames).toEqual(["Projects"]);
  await touchRow("notes.md", 50);
  await expect.poll(checkedNames).toEqual(["Projects", "notes.md"]);
  await touchRow("Projects", 50);
  await touchRow("notes.md", 50);
  await expect.poll(checkedNames).toEqual([]);
  expect(onRowOpen).not.toHaveBeenCalled();
  // Nothing selected: a tap is the row's own again.
  await touchRow("Clients", 50);
  expect(onRowOpen).toHaveBeenCalledOnce();
});

test("after a touch selection, a keyboard's Enter on a row opens it instead of toggling it", async () => {
  const onRowOpen = vi.fn();
  await render(<Files onRowOpen={onRowOpen} />);
  await touchRow("Projects", 600);
  await expect.poll(checkedNames).toEqual(["Projects"]);
  const link = [
    ...document.querySelectorAll<HTMLElement>(
      '[data-slot="data-list-row-link"]',
    ),
  ].find((el) => el.textContent === "notes.md")!;
  link.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, detail: 0 }),
  );
  await new Promise((r) => setTimeout(r, 0));
  expect(checkedNames()).toEqual(["Projects"]);
  expect(onRowOpen).toHaveBeenCalledOnce();
});

/* Real layout: the compiled classes decide what a phone-width list shows. */
test("a phone-width `line` list keeps its rows on the edge and the ⋯ in view under a long file name", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const files = [
    { id: "a", name: "sample.png", thread: "Plan" },
    {
      id: "b",
      name: "Hyatt installs and commissioning — December summary.csv",
      thread: "How are the Hyatt installs tracking this month?",
    },
  ];
  const screen = await render(
    <div style={{ width: 358 }}>
      <DataList
        aria-label="Files"
        mergedLayout="line"
        columns={[
          {
            key: "file",
            header: "File",
            minWidth: 220,
            mobile: "visible",
            interactive: true,
            render: (f) => <FileChip name={f.name} size={105_472} href="/f" />,
          },
          {
            key: "thread",
            header: "Thread",
            minWidth: 160,
            render: (f) => f.thread,
          },
          {
            key: "when",
            header: "Date",
            minWidth: 140,
            render: () => "15 Dec",
          },
        ]}
        data={files}
        getRowId={(f) => f.id}
        getRowLabel={(f) => f.name}
        rowActions={() => [{ label: "Download", onSelect: () => {} }]}
      />
    </div>,
  );
  const root = screen.container.querySelector('[data-slot="data-list-root"]')!;
  const scroller = root.querySelector("table")!.parentElement!;
  // The columns fold once the list has measured itself.
  await expect
    .poll(() => root.querySelectorAll('[data-slot="data-list-merged"]').length)
    .toBe(2);
  await expect
    .poll(() => scroller.scrollWidth - scroller.clientWidth)
    .toBeLessThanOrEqual(0);
  const rows = root.querySelectorAll('[data-slot="data-list-row"]');
  expect(rows).toHaveLength(2);
  // Read once the fold has settled: the first cell's inset leaves with the last folded column.
  const edge = () => root.getBoundingClientRect();
  await expect
    .poll(
      () =>
        rows[1]!
          .querySelector('[data-slot="file-chip"]')!
          .getBoundingClientRect().left - edge().left,
    )
    .toBeCloseTo(0, 0);
  for (const row of rows) {
    const chip = row.querySelector('[data-slot="file-chip"]')!;
    const menu = row.querySelector("td:last-child button")!;
    expect(chip.getBoundingClientRect().left).toBeCloseTo(edge().left, 0);
    expect(menu.getBoundingClientRect().right).toBeCloseTo(edge().right, 0);
    // Short of room the size goes first, then the name shortens before its extension.
    const box = chip.getBoundingClientRect();
    const size = chip.querySelector('[data-slot="file-chip-size"]')!;
    const shown = size.getBoundingClientRect().top < box.bottom - 4;
    expect(shown).toBe(row === rows[0]);
    const extension = chip.querySelector(
      '[data-slot="file-chip-name"]',
    )!.lastElementChild!;
    expect(extension.getBoundingClientRect().right).toBeLessThan(box.right);
    expect(chip.getAttribute("aria-label")).toContain("103 KB");
  }
});

test("at 200% text a phone-width list of files never scrolls sideways, with the checkboxes shown", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = `${geometryCss}\nhtml{font-size:32px}`;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const files = [
    { id: "a", name: "sample.png" },
    { id: "b", name: "Hyatt installs and commissioning summary.pptx" },
  ];
  for (const width of [326, 312]) {
    const screen = await render(
      <div style={{ width }}>
        <DataList
          aria-label="Files"
          mergedLayout="line"
          selectable
          selectedIds={new Set(["b"])}
          onSelectionChange={() => {}}
          columns={[
            {
              key: "file",
              header: "File",
              minWidth: 220,
              mobile: "visible",
              interactive: true,
              render: (f) => (
                <FileChip name={f.name} size={105_472} href="/f" />
              ),
            },
            {
              key: "when",
              header: "Date",
              minWidth: 140,
              render: () => "15 Dec",
            },
          ]}
          data={files}
          getRowId={(f) => f.id}
          getRowLabel={(f) => f.name}
          rowActions={() => [{ label: "Download", onSelect: () => {} }]}
        />
      </div>,
    );
    const root = screen.container.querySelector(
      '[data-slot="data-list-root"]',
    )!;
    const scroller = root.querySelector("table")!.parentElement!;
    await expect
      .poll(
        () => root.querySelectorAll('[data-slot="data-list-merged"]').length,
      )
      .toBe(2);
    await expect
      .poll(() => scroller.scrollWidth - scroller.clientWidth)
      .toBe(0);
    // The file still says what it is, and stays inside its cell.
    const cell = root.querySelector('[data-slot="file-chip"]')!;
    expect(cell.getBoundingClientRect().right).toBeLessThanOrEqual(
      cell.closest("td")!.getBoundingClientRect().right,
    );
    await screen.unmount();
  }
});

const leadColumns = (
  leading: DataListColumn<Row>["leading"],
): DataListColumn<Row>[] => [
  { key: "name", header: "Name", leading },
  { key: "role", header: "Role" },
];

/** A press on a box, with Shift for a range (no stylesheet here, so no pointer target). */
const press = (box: Element, shiftKey = false) => {
  box.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, shiftKey }),
  );
  (box as HTMLElement).click();
};

test("lead boxes: named, reached by Tab with nothing selected, Space and Shift+click select, Select all follows", async () => {
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataList
      columns={leadColumns(() => (
        <svg aria-hidden />
      ))}
      data={data}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      getRowHref={(r) => `#${r.id}`}
      selectable
      selectionPlacement="lead"
      onSelectionChange={onSelectionChange}
    />,
  );
  expect(
    screen.container.querySelector("[data-slot=data-table-selection-cell]"),
  ).toBeNull();
  const box = (name: string) =>
    screen.getByRole("checkbox", { name: `Select ${name}` }).element();
  await userEvent.tab();
  expect(document.activeElement?.getAttribute("aria-label")).toBe(
    "Select all rows",
  );
  await userEvent.tab();
  expect(document.activeElement).toBe(box("Ada"));
  await userEvent.keyboard(" ");
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a"]));
  press(box("Cole"), true);
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a", "b", "c"]));
  press(screen.getByRole("checkbox", { name: "Select all rows" }).element());
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set());
});

test("a lead that is a control stays the control under the pointer until `selecting`", async () => {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  onTestFinished(() => style.remove());
  const change = vi.fn();
  const onSelectionChange = vi.fn();
  const onSelectingChange = vi.fn();
  const list = (selecting: boolean) => (
    <DataList
      columns={leadColumns((r) => (
        <button type="button" onClick={() => change(r.id)}>
          {`Status of ${r.name}`}
        </button>
      ))}
      data={data}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      selectable
      selectionPlacement="lead"
      selecting={selecting}
      onSelectingChange={onSelectingChange}
      onSelectionChange={onSelectionChange}
    />
  );
  const screen = await render(list(false));
  await screen.getByRole("button", { name: "Status of Ada" }).click();
  expect(change).toHaveBeenCalledExactlyOnceWith("a");
  expect(onSelectionChange).not.toHaveBeenCalled();

  await screen.rerender(list(true));
  const box = screen.getByRole("checkbox", { name: "Select Ada" });
  await box.click();
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a"]));
  expect(change).toHaveBeenCalledTimes(1);
  await userEvent.keyboard("{Escape}");
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set());
  expect(onSelectingChange).toHaveBeenLastCalledWith(false);
});

test("canSelectRow: a row that can't be selected has no box and is never selected; quiet groups keep every row", async () => {
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      getRowHref={(r) => `#${r.id}`}
      selectable
      canSelectRow={(r) => r.id !== "b"}
      onSelectionChange={onSelectionChange}
      sections={[
        {
          id: "all",
          label: "People",
          groups: [
            { id: "late", label: "Overdue" },
            { id: "none", label: "Nobody" },
            { id: "week", label: "This week" },
          ],
        },
      ]}
      getRowSection={() => "all"}
      getRowGroup={(r) => ({ a: "week", b: "late" })[r.id]}
    />,
  );
  const lines = () =>
    [
      ...screen.container.querySelectorAll(
        "[data-slot=data-list-group-label], [data-slot=data-list-row]",
      ),
    ].map((row) => row.textContent);
  expect(lines()).toEqual([
    "ColeManager",
    "Overdue",
    "BeaDesigner",
    "This week",
    "AdaEngineer",
  ]);
  const box = (name: string) =>
    screen.getByRole("checkbox", { name: `Select ${name}` });
  expect(box("Bea").query()).toBeNull();

  const all = () =>
    screen.getByRole("checkbox", { name: "Select all rows" }).element();
  press(all());
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a", "c"]));
  await expect.poll(() => all().getAttribute("aria-checked")).toBe("true");
  press(all());
  await expect.poll(() => all().getAttribute("aria-checked")).toBe("false");

  // A range from the first row to the last steps over it.
  press(box("Cole").element());
  await expect
    .poll(() => box("Cole").element().getAttribute("aria-checked"))
    .toBe("true");
  press(box("Ada").element(), true);
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["c", "a"]));

  await userEvent.keyboard("{Escape}");
  (screen.getByRole("link", { name: "Bea" }).element() as HTMLElement).focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}");
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a", "c"]));
});

test("a ticked row that can no longer be selected keeps its box until it is cleared, and is never added again", async () => {
  const onSelectionChange = vi.fn();
  const list = (locked: string | null) => (
    <DataList
      columns={columns}
      data={data}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      getRowHref={(r) => `#${r.id}`}
      selectable
      canSelectRow={(r) => r.id !== locked}
      onSelectionChange={onSelectionChange}
    />
  );
  const screen = await render(list(null));
  const box = (name: string) =>
    screen.getByRole("checkbox", { name: `Select ${name}` });
  const all = () =>
    screen.getByRole("checkbox", { name: "Select all rows" }).element();
  const last = (...ids: string[]) =>
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(ids));

  press(box("Bea").element());
  await screen.rerender(list("b"));
  await expect.element(box("Bea")).toHaveAttribute("aria-checked", "true");
  expect(all().getAttribute("aria-checked")).toBe("mixed");
  // Select all, then clear all, takes the locked row's tick with it.
  press(all());
  last("b", "a", "c");
  await expect.poll(() => all().getAttribute("aria-checked")).toBe("true");
  press(all());
  last();
  expect(box("Bea").query()).toBeNull();
  press(all());
  last("a", "c");

  // Its own box clears it, and focus stays in the row.
  await screen.rerender(list(null));
  press(box("Bea").element());
  await screen.rerender(list("b"));
  (box("Bea").element() as HTMLElement).focus();
  await userEvent.keyboard(" ");
  last("a", "c");
  await expect.poll(() => box("Bea").query()).toBeNull();
  expect(document.activeElement?.textContent).toBe("Bea");
});

test("`selecting` started from a menu outside the list moves focus to the first box; never out of a field", async () => {
  const onSelectingChange = vi.fn();
  function Page() {
    const [selecting, setSelecting] = React.useState(false);
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger>More</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setSelecting(true)}>
              Select people
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <input
          aria-label="Search"
          onChange={(event) => setSelecting(event.target.value !== "")}
        />
        <DataList
          columns={leadColumns(() => (
            <svg aria-hidden />
          ))}
          data={data}
          getRowId={(r) => r.id}
          getRowLabel={(r) => r.name}
          selectable
          selectionPlacement="lead"
          selecting={selecting}
          onSelectingChange={(next) => {
            onSelectingChange(next);
            setSelecting(next);
          }}
        />
      </>
    );
  }
  const screen = await render(<Page />);
  const more = screen.getByRole("button", { name: "More" });
  (more.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("menuitem", { name: "Select people" }))
    .toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => document.querySelector("[role=menu]")).toBeNull();
  await expect
    .element(screen.getByRole("checkbox", { name: "Select Ada" }))
    .toHaveFocus();
  await userEvent.keyboard("{Escape}");
  expect(onSelectingChange).toHaveBeenLastCalledWith(false);

  const search = screen.getByRole("textbox", { name: "Search" });
  (search.element() as HTMLElement).focus();
  await userEvent.keyboard("ab");
  await expect.element(search).toHaveFocus();
  await expect.element(search).toHaveValue("ab");
});

test("`selecting` begins on the first row in sight, not one behind the bar over the list's scroller", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const many = Array.from({ length: 40 }, (_, n) => ({
    id: `${n}`,
    name: `Person ${n}`,
  }));
  const list = (selecting: boolean) => (
    <div style={{ paddingTop: 60 }}>
      <div
        data-testid="scroller"
        style={{ height: 300, overflowY: "auto", width: 500 }}
      >
        <div
          data-testid="bar"
          style={{ position: "sticky", top: 0, height: 48, zIndex: 5 }}
        />
        <DataList
          columns={[
            { key: "name", header: "Name", leading: () => <svg aria-hidden /> },
          ]}
          data={many}
          getRowId={(r) => r.id}
          getRowLabel={(r) => r.name}
          selectable
          selectionPlacement="lead"
          selecting={selecting}
        />
      </div>
    </div>
  );
  const screen = await render(list(false));
  screen.getByTestId("scroller").element().scrollTop = 500;
  await screen.rerender(list(true));
  await expect
    .poll(() => document.activeElement?.getAttribute("role"))
    .toBe("checkbox");
  const box = document.activeElement!.getBoundingClientRect();
  const bar = screen.getByTestId("bar").element().getBoundingClientRect();
  expect(box.top).toBeGreaterThanOrEqual(bar.bottom - 1);
  // The first one, so less than a row below the bar.
  expect(box.top - bar.bottom).toBeLessThan(60);
});

test.each([
  ["with rows", false],
  ["after a first load", true],
])("`headerHidden` keeps every column that fits, %s", async (_, loads) => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const list = (rows: Row[], width = 900) => (
    <div style={{ width }}>
      <DataList
        headerHidden
        columns={[
          { key: "name", header: "Name", minWidth: 200 },
          { key: "role", header: "Role", minWidth: 80 },
          {
            key: "place",
            header: "Place",
            minWidth: 80,
            render: () => "Everyone-in-the-workspace",
          },
          { key: "due", header: "Due", minWidth: 80, render: () => "Today" },
        ]}
        data={rows}
        loading={rows.length === 0}
        getRowId={(r) => r.id}
      />
    </div>
  );
  const screen = await render(list(loads ? [] : data));
  if (loads) await screen.rerender(list(data));
  const head = screen.container.querySelector("thead")!;
  expect(head.getBoundingClientRect().width).toBeLessThan(2);
  const cells = () =>
    screen.container.querySelector('[data-slot="data-list-row"]')?.children
      .length;
  await expect.poll(cells).toBe(4);
  // Too narrow for them all, it folds what it must and no more.
  await screen.rerender(list(data, 450));
  await expect.poll(cells).toBeLessThan(4);
  expect(cells()).toBeGreaterThan(1);
});

test("a loading row holds the room its real row takes: the lead, the folded values and the ⋯", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const data = [{ id: "a", name: "Ada", role: "Engineer", due: "Today" }];
  type Row = (typeof data)[number];
  const list = (rows: Row[], media: "leading" | "thumbnail", width: number) => (
    <div style={{ width }}>
      <DataList<Row>
        aria-label="People"
        selectable
        headerHidden
        columns={[
          {
            key: "name",
            header: "Name",
            ...(media === "leading"
              ? { leading: () => <svg className="size-4" /> }
              : { thumbnail: () => null }),
          },
          { key: "role", header: "Role", minWidth: 240 },
          { key: "due", header: "Due", minWidth: 240 },
          rowActionsColumn<Row>({
            getRowLabel: (r) => r.name,
            actions: () => [{ label: "Rename", onSelect: () => {} }],
          }),
        ]}
        data={rows}
        loading={rows.length === 0}
        loadingRows={1}
        getRowId={(r) => r.id}
      />
    </div>
  );
  // The lane shortens every transition to an instant, not to none: a new class lands a frame or more
  // later, so wait until none runs.
  const settled = async () => {
    await new Promise(requestAnimationFrame);
    await expect
      .poll(
        () =>
          document
            .getAnimations()
            .filter((animation) => animation instanceof CSSTransition).length,
      )
      .toBe(0);
  };
  for (const width of [360, 900])
    for (const media of ["leading", "thumbnail"] as const) {
      const screen = await render(list([], media, width));
      const row = (slot: string) =>
        screen.container.querySelector(`[data-slot="${slot}"]`)!;
      // Folded, the row is its box, its title and its ⋯.
      await expect
        .poll(() => row("data-list-skeleton-row").children.length)
        .toBe(width === 360 ? 3 : 5);
      await settled();
      const loading = row("data-list-skeleton-row");
      const { height } = loading.getBoundingClientRect();
      const [lead, title] = Array.from(
        loading.children[1]!.querySelectorAll('[data-slot="skeleton"]'),
        (el) => el.getBoundingClientRect(),
      );
      await screen.rerender(list(data, media, width));
      await settled();
      expect(row("data-list-row").getBoundingClientRect().height).toBeCloseTo(
        height,
        1,
      );
      const mark = row(
        "data-list-media-cell",
      ).firstElementChild!.getBoundingClientRect();
      expect(lead!.left + lead!.width / 2).toBeCloseTo(
        mark.left + mark.width / 2,
        0,
      );
      const name = document.createRange();
      name.selectNodeContents(screen.getByText("Ada").element());
      expect(title!.left).toBeCloseTo(name.getBoundingClientRect().left, 0);
      await screen.unmount();
    }
});

/* The fit is measured, and each step of it is a second render before paint. */
test("columns and rows written inline keep the fit: re-rendering the host fits nothing again", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const people = [
    { id: "a", name: "Ada", code: "REGENT-DOWNLIGHT-2700K-TRIAC-WHITE-0001" },
    { id: "b", name: "Bea", code: "REGENT-DOWNLIGHT-4000K-DALI2-BLACK-0002" },
  ];
  let fits = 0;
  let renders = 0;
  let codeWidth = 80;
  const Host = () => (
    <React.Profiler
      id="list"
      onRender={(_, phase) => {
        renders += 1;
        if (phase === "nested-update") fits += 1;
      }}
    >
      <div style={{ width: 420 }}>
        <DataList
          columns={[
            { key: "name", header: "Name", minWidth: 200 },
            { key: "code", header: "Code", minWidth: codeWidth },
            { key: "note", header: "Note", minWidth: 80, render: () => "Ok" },
          ]}
          data={people.filter(() => true)}
          getRowId={(person) => person.id}
          groupState={{}}
        />
      </div>
    </React.Profiler>
  );
  const screen = await render(<Host />);
  const merged = () =>
    screen.container.querySelectorAll('[data-slot="data-list-merged"]').length;
  // The codes outgrow their 80px, so the measured fit folds columns away.
  await expect.poll(merged).toBeGreaterThan(0);
  const settled = merged();
  fits = 0;
  renders = 0;
  for (let i = 0; i < 10; i++) await screen.rerender(<Host />);
  expect(renders).toBeGreaterThanOrEqual(10);
  expect(fits).toBe(0);
  expect(merged()).toBe(settled);
  // A column that asks for a different width is a different layout, and fits again.
  codeWidth = 90;
  await screen.rerender(<Host />);
  expect(fits).toBeGreaterThan(0);
});

/* A cell drawn from the host's own state can get wider and narrower with the same rows and columns.
   Nothing the host passes says so, and the list once stayed folded until its width changed. */
test.for(["merge", "hidden"] as const)(
  "a folded list (mobile: %s) unfolds when the host's own state makes its cells short again, and only then",
  async (mobile) => {
    const sheet = document.createElement("style");
    sheet.textContent = geometryCss;
    document.head.append(sheet);
    onTestFinished(() => sheet.remove());
    const people = [
      { id: "a", name: "Ada" },
      { id: "b", name: "Bea" },
    ];
    let fits = 0;
    const Host = ({ wide, tick = 0 }: { wide: boolean; tick?: number }) => (
      <React.Profiler
        id="list"
        onRender={(_, phase) => {
          if (phase === "nested-update") fits += 1;
        }}
      >
        <div style={{ width: 420 }}>
          <DataList
            columns={[
              {
                key: "name",
                header: "Name",
                minWidth: 200,
                render: (person) => `${person.name} ${tick}s`,
              },
              {
                key: "code",
                header: <span>Code</span>,
                minWidth: 80,
                mobile,
                render: () => (
                  <span>
                    {wide ? "REGENT-DOWNLIGHT-2700K-TRIAC-WHITE-0001" : "Ok"}
                  </span>
                ),
              },
              { key: "note", header: "Note", minWidth: 80, render: () => "Ok" },
            ]}
            data={people}
            getRowId={(person) => person.id}
          />
        </div>
      </React.Profiler>
    );
    const screen = await render(<Host wide={false} />);
    const heads = () =>
      screen.container.querySelectorAll('[data-slot="data-list-head"]').length;
    await expect.poll(heads).toBe(3);
    for (let round = 0; round < 2; round++) {
      await screen.rerender(<Host wide />);
      expect(heads()).toBeLessThan(3);
      fits = 0;
      for (let tick = 0; tick < 10; tick++)
        await screen.rerender(<Host wide tick={tick} />);
      expect(fits).toBe(0);
      await screen.rerender(<Host wide={false} />);
      expect(heads()).toBe(3);
      expect(
        screen.container.querySelector("[data-squeezed], [data-strained]"),
      ).toBeNull();
      fits = 0;
      await screen.rerender(<Host wide={false} />);
      expect(fits).toBe(0);
    }
  },
);

/* A folded value moves to a cell of its own by being mounted again, and loses what it holds. So only
   a narrower value may move it, and never while someone is in the table. */
const PHOTO =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8'><rect width='8' height='8'/></svg>";

interface Fold {
  id: string;
  name: string;
}

/**
 * A 420px list whose last column, 80px by its budget, folds because `cell` is wide. With `lead` its
 * boxes stand in the rows' lead, so no column of boxes comes before the first.
 */
async function foldedList(
  cell: (row: Fold, words: string) => React.ReactNode,
  lead = false,
) {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const people = () => [
    { id: "a", name: "Ada" },
    { id: "b", name: "Bea" },
  ];
  const same = people();
  const Host = ({ words, fresh }: { words: string; fresh?: boolean }) => (
    <div style={{ width: 420 }}>
      <DataList<Fold>
        columns={[
          {
            key: "name",
            header: "Name",
            minWidth: 200,
            leading: lead ? () => <svg aria-hidden /> : undefined,
          },
          {
            key: "more",
            header: "More",
            minWidth: 80,
            render: (row) => cell(row, words),
          },
        ]}
        data={fresh ? people() : same}
        getRowId={(row) => row.id}
        selectable={lead}
        selectionPlacement={lead ? "lead" : undefined}
      />
    </div>
  );
  const LONG = "Orchid Hotels lobby downlights, second floor";
  const screen = await render(<Host words={LONG} />);
  const heads = () =>
    screen.container.querySelectorAll('[data-slot="data-list-head"]').length;
  await expect.poll(heads).toBe(1);
  return {
    heads,
    long: LONG,
    set: (words: string, fresh?: boolean) =>
      screen.rerender(<Host words={words} fresh={fresh} />),
    find: <E extends Element>(selector: string) =>
      screen.container.querySelector<E>(selector)!,
  };
}

test("a field in a folded cell keeps its half-typed words, whatever the host renders, until it is left", async () => {
  const list = await foldedList((row, words) => (
    <span>
      {row.id === "b" ? words : "Ok"}{" "}
      {row.id === "a" ? <input aria-label="Reply" size={4} /> : null}
    </span>
  ));
  const field = list.find<HTMLInputElement>("input");
  await userEvent.click(field);
  await userEvent.keyboard("half");
  await list.set(`${list.long} and the stairs`);
  await list.set(`${list.long} again`, true);
  // Short enough for a column of its own again, but not under the person typing.
  await list.set("Ok");
  await userEvent.keyboard(" typed");
  expect(list.find("input")).toBe(field);
  expect(field.value).toBe("half typed");
  expect(document.activeElement).toBe(field);
  expect(list.heads()).toBe(1);
  field.blur();
  await expect.poll(list.heads).toBe(2);
});

test.for([false, true])(
  "a field in a cell of its own is not folded away while its row grows (boxes in the lead: %s)",
  async (lead) => {
    const list = await foldedList(
      (row, words) => (
        <span>
          {words}{" "}
          {row.id === "a" ? <input aria-label="Reply" size={4} /> : null}
        </span>
      ),
      lead,
    );
    await list.set("Ok");
    await expect.poll(list.heads).toBe(2);
    const field = list.find<HTMLInputElement>("[aria-label=Reply]");
    await userEvent.click(field);
    await userEvent.keyboard("half");
    await list.set(list.long);
    expect(list.find("[aria-label=Reply]")).toBe(field);
    expect(field.value).toBe("half");
    field.blur();
    await expect.poll(list.heads).toBe(1);
  },
);

test("a photo in a folded cell is mounted once, however often the host renders", async () => {
  const list = await foldedList((row, words) => (
    <span className="flex items-center gap-2">
      <PersonAvatar person={{ name: row.name, hue: "blue", image: PHOTO }} />
      {words}
    </span>
  ));
  const avatar = list.find('[data-slot="data-list-merged"] img');
  await expect
    .poll(() => (avatar as HTMLImageElement).naturalWidth)
    .toBeGreaterThan(0);
  for (let i = 0; i < 10; i++) await list.set(list.long, i % 2 === 1);
  expect(list.find('[data-slot="data-list-merged"] img')).toBe(avatar);
});

test("a menu open in a folded cell stays open while another row's words change", async () => {
  const list = await foldedList((row, words) =>
    row.id === "a" ? (
      <DropdownMenu>
        <DropdownMenuTrigger>Assign</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Priya</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ) : (
      words
    ),
  );
  const trigger = list.find<HTMLElement>('[data-slot="dropdown-menu-trigger"]');
  await userEvent.click(trigger);
  const item = () => document.querySelector('[role="menuitem"]');
  await expect.poll(item).not.toBeNull();
  await list.set(`${list.long} and the stairs`);
  await list.set("Ok");
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(item()).not.toBeNull();
  expect(trigger.isConnected).toBe(true);
  expect(list.heads()).toBe(1);
  await userEvent.keyboard("{Escape}");
  await expect.poll(item).toBeNull();
  (document.activeElement as HTMLElement).blur();
  await expect.poll(list.heads).toBe(2);
});

test("in a phone's folded row the ⋯ stands on the title's line, level with the chevron", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const screen = await render(
    <div style={{ width: 358 }}>
      <DataList
        aria-label="Agents"
        columns={[
          { key: "name", header: "Name" },
          { key: "owner", header: "Maintained by", minWidth: 160 },
          { key: "last", header: "Last active", minWidth: 160 },
          rowActionsColumn<{ id: string; name: string }>({
            getRowLabel: (row) => row.name,
            actions: () => [
              { label: "Settings", onSelect: () => {} },
              { label: "Delete", onSelect: () => {} },
            ],
          }),
          {
            key: "open",
            header: "",
            minWidth: 32,
            mobile: "visible",
            render: () => (
              <svg data-testid="chevron" className="block size-4" />
            ),
          },
        ]}
        data={[{ id: "a", name: "BOQ intake", owner: "Asha", last: "15 Dec" }]}
        getRowId={(row) => row.id}
      />
    </div>,
  );
  await expect
    .poll(() =>
      screen.container.querySelector('[data-slot="data-list-merged"]'),
    )
    .not.toBeNull();
  const middle = (selector: string) => {
    const box = screen.container
      .querySelector(selector)!
      .getBoundingClientRect();
    return box.top + box.height / 2;
  };
  await expect
    .poll(() =>
      Math.abs(
        middle('[data-slot="row-actions-menu-trigger"]') -
          middle('[data-testid="chevron"]'),
      ),
    )
    .toBeLessThan(1);
});

test("a column with a width keeps its edges as the rows arrive, and a long value there never cuts the name", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  type Person = { id: string; name: string; company: string; owner: string };
  const people: Person[] = [
    { id: "a", name: "Ada Nair", company: "Halo", owner: "You" },
    {
      id: "b",
      name: "Venkatanarasimharajuvaripeta Rao",
      company:
        "Meridian Towers and Institutional Property Holdings of South India",
      owner: "You",
    },
  ];
  const list = (rows: Person[]) => (
    <div style={{ width: 900 }}>
      <DataList<Person>
        aria-label="People"
        columns={[
          {
            key: "name",
            header: "Name",
            leading: () => (
              <span
                data-slot="avatar"
                className="block size-8 shrink-0 rounded-full"
              />
            ),
            render: (person) => (
              <span className="flex flex-col">
                <span>{person.name}</span>
                <DataListSecondary className="text-xs">Buyer</DataListSecondary>
              </span>
            ),
          },
          { key: "company", header: "Company", width: 200 },
          { key: "owner", header: "Owner", width: 120, className: "text-end" },
        ]}
        data={rows}
        loading={rows.length === 0}
        loadingRows={2}
        loadingRow={{ mark: "round", size: 32, lines: 2 }}
        getRowId={(person) => person.id}
      />
    </div>
  );
  const screen = await render(list([]));
  const shape = (slot: string) => {
    const head = screen.container.querySelectorAll(
      '[data-slot="data-list-head"]',
    );
    const row = screen.container.querySelector(`[data-slot="${slot}"]`)!;
    // From the list's own first column: where the list stands on the page isn't measured.
    const start = head[0]!.getBoundingClientRect().left;
    return {
      edges: [...head, ...row.children].map(
        (cell) => cell.getBoundingClientRect().left - start,
      ),
      height: row.getBoundingClientRect().height,
    };
  };
  const loading = shape("data-list-skeleton-row");
  const bars = Array.from(
    screen.container.querySelectorAll(
      '[data-slot="data-list-skeleton-row"] > :nth-child(2) [data-slot="skeleton"]',
    ),
    (bar) => bar.getBoundingClientRect().width,
  );
  expect(bars[0]).not.toBe(bars[1]);
  await screen.rerender(list(people));
  const loaded = shape("data-list-row");
  expect(loaded.edges).toEqual(loading.edges);
  expect(loaded.height).toBeCloseTo(loading.height, 0);
  // The name is whole on its line; the long company ends in "…".
  const name = screen.getByText(/Venkata/).element();
  expect(name.getClientRects()).toHaveLength(1);
  expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth);
  const company = screen.getByText(/Meridian/).element();
  expect(company.scrollWidth).toBeGreaterThan(company.clientWidth);
  expect(getComputedStyle(company).textOverflow).toBe("ellipsis");
});
