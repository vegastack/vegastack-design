import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table";
import {
  ColumnResizeHandle,
  columnResizeKeyWidth,
  GridSummaryCell,
  RowActionsMenu,
  cycleSort,
  SelectAllHead,
  SelectionCell,
  useContainerWidth,
  useControlledState,
  useRowSelection,
  type SortDirection,
} from "./data-table-parts";

// ---- DS-32: row actions --------------------------------------------------------------------

test("RowActionsMenu names its trigger from the row and runs an action (DS-32)", async () => {
  const onEdit = vi.fn();
  const screen = await render(
    <RowActionsMenu
      label="Aria"
      actions={[
        { label: "Edit", onSelect: onEdit },
        { label: "Delete", destructive: true, onSelect: () => {} },
      ]}
    />,
  );
  await screen.getByRole("button", { name: "Actions for Aria" }).click();
  await expect
    .element(screen.getByRole("menuitem", { name: "Delete" }))
    .toHaveAttribute("data-variant", "destructive");
  await screen.getByRole("menuitem", { name: "Edit" }).click();
  expect(onEdit).toHaveBeenCalledOnce();
});

test("a disabled action stays reachable by arrow keys and does nothing (DS-32)", async () => {
  const onDelete = vi.fn();
  const screen = await render(
    <RowActionsMenu
      label="Aria"
      actions={[
        { label: "Edit", onSelect: () => {} },
        {
          label: "Delete",
          destructive: true,
          disabled: true,
          disabledReason: "In use by 3 products",
          onSelect: onDelete,
        },
      ]}
    />,
  );
  await screen.getByRole("button", { name: "Actions for Aria" }).click();
  // One key per settled focus: a second key sent while the first still moves focus into the
  // popup is dropped (macOS Chromium measured it).
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(screen.getByRole("menuitem", { name: "Edit" }))
    .toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  const item = screen.getByRole("menuitem", { name: /Delete/ });
  await expect.element(item).toHaveFocus();
  await expect.element(item).toHaveAttribute("aria-disabled", "true");
  expect(item.element().textContent).toContain("In use by 3 products");
  await expect
    .element(item)
    .toHaveAccessibleDescription("In use by 3 products");
  await userEvent.keyboard("{Enter}");
  expect(onDelete).not.toHaveBeenCalled();
});

/* ------------------------------------------------------------------ sort */

test("cycleSort runs asc → desc → cleared so a sort is always undoable", () => {
  const asc = cycleSort([], "name");
  expect(asc).toEqual([{ key: "name", direction: "asc" }]);
  const desc = cycleSort(asc, "name");
  expect(desc).toEqual([{ key: "name", direction: "desc" }]);
  expect(cycleSort(desc, "name")).toEqual([]);
});

test("cycleSort replaces by default and appends only when additive", () => {
  const first = cycleSort([], "name");
  expect(cycleSort(first, "amount")).toEqual([
    { key: "amount", direction: "asc" },
  ]);
  expect(cycleSort(first, "amount", { additive: true, maxKeys: 2 })).toEqual([
    { key: "name", direction: "asc" },
    { key: "amount", direction: "asc" },
  ]);
});

test("cycleSort caps at maxKeys by dropping the OLDEST key", () => {
  // Dropping the newest would make the click the user just made do nothing.
  const two = [
    { key: "a", direction: "asc" as SortDirection },
    { key: "b", direction: "asc" as SortDirection },
  ];
  expect(cycleSort(two, "c", { additive: true, maxKeys: 2 })).toEqual([
    { key: "b", direction: "asc" },
    { key: "c", direction: "asc" },
  ]);
});

/* ------------------------------------------------------------------ selection */

function SelectionHarness({ ids }: { ids: string[] }) {
  const { selected, allSelected, indeterminate, toggleAll, toggleRow } =
    useRowSelection({ rowIds: ids });
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <SelectAllHead
            checked={allSelected}
            indeterminate={indeterminate}
            onToggle={toggleAll}
          />
        </TableRow>
      </TableHeader>
      <TableBody>
        {ids.map((id, index) => (
          <TableRow key={id}>
            <SelectionCell
              checked={selected.has(id)}
              onToggle={() => toggleRow(id)}
              label={`Select row ${index + 1}`}
            />
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

test("select-all toggles every row and clears back", async () => {
  const screen = await render(<SelectionHarness ids={["a", "b", "c"]} />);
  const all = screen.getByRole("checkbox", { name: "Select all rows" });
  (all.element() as HTMLElement).click();
  await expect
    .element(screen.getByRole("checkbox", { name: "Select row 2" }))
    .toHaveAttribute("aria-checked", "true");
  (all.element() as HTMLElement).click();
  await expect
    .element(screen.getByRole("checkbox", { name: "Select row 2" }))
    .toHaveAttribute("aria-checked", "false");
});

test("selection is preserved for rows OUTSIDE the current view", async () => {
  // With host-owned paging, `rowIds` is only ever a slice — selecting the visible
  // page must not wipe what the user selected on another one.
  const offView = new Set(["page2-row"]);
  let next: Set<string> | null = null;
  function Harness() {
    const { toggleAll } = useRowSelection({
      rowIds: ["a", "b"],
      selectedIds: offView,
      onSelectionChange: (value) => {
        next = value;
      },
    });
    return (
      <button type="button" onClick={toggleAll}>
        select all
      </button>
    );
  }
  const screen = await render(<Harness />);
  (screen.getByRole("button").element() as HTMLElement).click();
  expect([...(next as unknown as Set<string>)].sort()).toEqual([
    "a",
    "b",
    "page2-row",
  ]);
});

test("SelectionCell stops mouse propagation so selecting never activates the row", async () => {
  const onRowClick = vi.fn();
  const screen = await render(
    <Table>
      <TableBody>
        <TableRow onClick={onRowClick}>
          <SelectionCell
            checked={false}
            onToggle={() => {}}
            label="Select row 1"
          />
        </TableRow>
      </TableBody>
    </Table>,
  );
  (
    screen
      .getByRole("checkbox", { name: "Select row 1" })
      .element() as HTMLElement
  ).click();
  expect(onRowClick).not.toHaveBeenCalled();
});

/* ------------------------------------------------------------------ state */

function ControlledHarness({
  value,
  onChange,
}: {
  value: string | null | undefined;
  onChange: (next: string | null) => void;
}) {
  const [current, commit] = useControlledState<string | null>(
    value,
    "internal",
    onChange,
  );
  return (
    <button type="button" onClick={() => commit("next")}>
      {String(current)}
    </button>
  );
}

test("useControlledState defers to a controlled value, including null", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <ControlledHarness value={null} onChange={onChange} />,
  );
  await expect.element(screen.getByRole("button")).toHaveTextContent("null");
  (screen.getByRole("button").element() as HTMLElement).click();
  // Controlled: the host is told, and the value does not move on its own.
  expect(onChange).toHaveBeenCalledWith("next");
  await expect.element(screen.getByRole("button")).toHaveTextContent("null");
});

test("useControlledState keeps its own value when uncontrolled", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <ControlledHarness value={undefined} onChange={onChange} />,
  );
  await expect
    .element(screen.getByRole("button"))
    .toHaveTextContent("internal");
  (screen.getByRole("button").element() as HTMLElement).click();
  await expect.element(screen.getByRole("button")).toHaveTextContent("next");
  expect(onChange).toHaveBeenCalledWith("next");
});

test("ColumnResizeHandle: a named vertical separator that steps 8px, 32px with Shift, and clamps", async () => {
  const onResize = vi.fn();
  const onResizeEnd = vi.fn();
  function Harness() {
    const [width, setWidth] = React.useState(160);
    return (
      <div style={{ position: "relative", width: "200px", height: "40px" }}>
        Qty
        <ColumnResizeHandle
          label="Qty"
          width={width}
          min={64}
          max={200}
          onResize={(next) => {
            onResize(next);
            setWidth(next);
          }}
          onResizeEnd={onResizeEnd}
        />
      </div>
    );
  }
  const screen = await render(<Harness />);
  const handle = screen.getByRole("separator", { name: "Resize Qty" });
  const el = handle.element() as HTMLElement;
  expect(el.getAttribute("aria-orientation")).toBe("vertical");
  expect(el.getAttribute("aria-valuenow")).toBe("160");
  expect(el.getAttribute("aria-valuemin")).toBe("64");
  expect(el.getAttribute("aria-valuemax")).toBe("200");
  el.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(onResize).toHaveBeenLastCalledWith(168);
  expect(onResizeEnd).toHaveBeenLastCalledWith(168);
  await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
  expect(onResize).toHaveBeenLastCalledWith(136);
  await userEvent.keyboard("{End}");
  expect(el.getAttribute("aria-valuenow")).toBe("200");
  await userEvent.keyboard("{Home}");
  expect(el.getAttribute("aria-valuenow")).toBe("64");
  // The hit area is 24px wide, whatever the visible line is.
  expect(el.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
});

test("ColumnResizeHandle: dragging resizes live and commits once on release; double-click fits", async () => {
  const onResize = vi.fn();
  const onResizeEnd = vi.fn();
  const onAutoFit = vi.fn();
  const screen = await render(
    <div style={{ position: "relative", width: "200px", height: "40px" }}>
      <ColumnResizeHandle
        label="Qty"
        width={160}
        onResize={onResize}
        onResizeEnd={onResizeEnd}
        onAutoFit={onAutoFit}
      />
    </div>,
  );
  const el = screen.getByRole("separator").element() as HTMLElement;
  const rect = el.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  el.dispatchEvent(
    new PointerEvent("pointerdown", {
      bubbles: true,
      button: 0,
      clientX: x,
      clientY: y,
      pointerId: 1,
    }),
  );
  el.dispatchEvent(
    new PointerEvent("pointermove", {
      bubbles: true,
      clientX: x + 20,
      clientY: y,
      pointerId: 1,
    }),
  );
  el.dispatchEvent(
    new PointerEvent("pointermove", {
      bubbles: true,
      clientX: x + 30,
      clientY: y,
      pointerId: 1,
    }),
  );
  el.dispatchEvent(
    new PointerEvent("pointerup", {
      bubbles: true,
      clientX: x + 30,
      clientY: y,
      pointerId: 1,
    }),
  );
  expect(onResize.mock.calls.map((call) => call[0])).toEqual([180, 190]);
  expect(onResizeEnd).toHaveBeenCalledTimes(1);
  expect(onResizeEnd).toHaveBeenCalledWith(190);
  el.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  expect(onAutoFit).toHaveBeenCalledTimes(1);
});

test("columnResizeKeyWidth: arrows step, Shift quadruples, Home/End jump, RTL mirrors, others are null", () => {
  expect(columnResizeKeyWidth("ArrowRight", false, 100)).toBe(108);
  expect(columnResizeKeyWidth("ArrowLeft", true, 100)).toBe(68);
  expect(columnResizeKeyWidth("ArrowLeft", true, 80)).toBe(64);
  expect(columnResizeKeyWidth("Home", false, 300, { min: 90 })).toBe(90);
  expect(columnResizeKeyWidth("End", false, 300, { max: 500 })).toBe(500);
  expect(columnResizeKeyWidth("ArrowLeft", false, 100, { rtl: true })).toBe(
    108,
  );
  expect(columnResizeKeyWidth("Enter", false, 100)).toBeNull();
});

/** Move the harness pointer to the far bottom-right, clear of anything a test renders. */
async function parkPointer() {
  const corner = document.createElement("div");
  corner.style.cssText =
    "position:fixed;right:0;bottom:0;width:8px;height:8px;z-index:2147483647;";
  document.body.append(corner);
  try {
    await userEvent.hover(corner);
  } finally {
    corner.remove();
  }
}

test("GridSummaryCell: the trigger names the function and column, a change reports it, the result shows", async () => {
  const onValueChange = vi.fn();
  function Harness({
    value,
    loading,
  }: {
    value: string | null;
    loading?: boolean;
  }) {
    return (
      <Table>
        <tfoot>
          <TableRow>
            <GridSummaryCell
              // As a roving grid renders it: the cell takes focus, so the picker mounts lazily.
              tabIndex={-1}
              columnLabel="Qty"
              options={[
                { value: "sum", label: "Sum" },
                { value: "avg", label: "Average" },
              ]}
              value={value}
              onValueChange={onValueChange}
              result="830"
              loading={loading}
            />
          </TableRow>
        </tfoot>
      </Table>
    );
  }
  // A pointer resting where the footer renders is a real hover and arms the picker (Chromium
  // sends the enter once the cell lays out under it), so park it in a far corner first: an
  // earlier test's click must not decide this one.
  await parkPointer();
  const screen = await render(<Harness value={null} />);
  // Unsummarised in a grid, the picker mounts on first hover or focus (a wide footer stays light).
  expect(screen.container.querySelector('[role="combobox"]')).toBeNull();
  // Its stand-in is the trigger's height (32px, inside the cell's 2px inset: the row's 36px), so
  // nothing moves when the picker mounts, and it holds the same Σ (shown on touch only).
  const stand = screen.container.querySelector(
    '[data-slot="grid-summary-placeholder"]',
  );
  expect(stand?.className).toContain("h-8");
  expect(
    screen.container.querySelector('[data-slot="grid-summary-cell"]')
      ?.className,
  ).toContain("p-0.5");
  expect(
    stand?.querySelector('[data-slot="grid-summary-sigma"]'),
  ).not.toBeNull();
  (
    screen.container.querySelector(
      '[data-slot="grid-summary-cell"]',
    ) as HTMLElement
  ).dispatchEvent(
    new PointerEvent("pointerover", { pointerType: "mouse", bubbles: true }),
  );
  const empty = screen.getByRole("combobox", { name: "Summarize Qty" });
  await expect.element(empty).toBeInTheDocument();
  await empty.click();
  await screen.getByRole("option", { name: "Sum" }).click();
  expect(onValueChange).toHaveBeenCalledWith("sum");

  await screen.rerender(<Harness value="sum" />);
  const chosen = screen.getByRole("combobox", { name: "Sum of Qty" });
  await expect.poll(() => chosen.element().textContent).toContain("Sum830");
  await chosen.click();
  await screen.getByRole("option", { name: "None" }).click();
  expect(onValueChange).toHaveBeenLastCalledWith(null);

  await screen.rerender(<Harness value="sum" loading />);
  expect(
    screen.container.querySelector('[data-slot="grid-summary-loading"]'),
  ).not.toBeNull();
});

test("GridSummaryCell standalone keeps its picker mounted, so Tab reaches it", async () => {
  const screen = await render(
    <Table>
      <tfoot>
        <TableRow>
          <GridSummaryCell
            columnLabel="Qty"
            options={[{ value: "sum", label: "Sum" }]}
            value={null}
            onValueChange={() => {}}
          />
        </TableRow>
      </tfoot>
    </Table>,
  );
  await expect
    .element(screen.getByRole("combobox", { name: "Summarize Qty" }))
    .toBeInTheDocument();
});

test("measuring a server's page keeps a part whose code is still on its way", async () => {
  type Code = Promise<string>;
  const Part = ({ code }: { code: Code }) => <p>{React.use(code)}</p>;
  function Page({ code }: { code: Code }) {
    const [measureRef, width] = useContainerWidth();
    return (
      <div ref={measureRef} data-width={width ?? undefined}>
        <React.Suspense fallback="Loading">
          <Part code={code} />
        </React.Suspense>
      </div>
    );
  }
  // The server has the part: a promise React reads at once.
  const ready: Code = Object.assign(Promise.resolve("Cards"), {
    status: "fulfilled",
    value: "Cards",
  });
  const host = document.createElement("div");
  host.innerHTML = renderToString(<Page code={ready} />);
  document.body.append(host);
  let arrive = (_: string) => {};
  const code: Code = new Promise((done) => {
    arrive = done;
  });
  const root = hydrateRoot(host, <Page code={code} />);
  onTestFinished(() => {
    root.unmount();
    host.remove();
  });
  await new Promise((done) => setTimeout(done, 200));
  expect(host.textContent).toBe("Cards");
  arrive("Cards");
  await expect
    .poll(() => host.firstElementChild!.getAttribute("data-width"))
    .toBe(String(host.firstElementChild!.clientWidth));
  expect(host.textContent).toBe("Cards");
});
