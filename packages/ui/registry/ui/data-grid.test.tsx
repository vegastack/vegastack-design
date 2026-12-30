import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { Button } from "./button";
import { ContextMenuItem } from "./context-menu";
import { DataGrid, gridCellKey, type DataGridColumn } from "./data-grid";
import { DropdownMenuItem } from "./dropdown-menu";
import { FieldCellDisplay } from "./field-cell";
import { TruncatedText } from "./truncated-text";

interface Deal {
  id: string;
  name: string;
  stage: string;
  amount: number;
}

const DEALS: Deal[] = [
  { id: "d1", name: "Acme", stage: "Open", amount: 300 },
  { id: "d2", name: "Globex", stage: "Won", amount: 100 },
  { id: "d3", name: "Initech", stage: "Open", amount: 200 },
];

function columns(
  overrides: Partial<DataGridColumn<Deal>> = {},
): DataGridColumn<Deal>[] {
  return [
    { key: "name", header: "Name", sortable: true, minWidth: 10 },
    { key: "stage", header: "Stage", sortable: true, minWidth: 10 },
    {
      key: "amount",
      header: "Amount",
      sortable: true,
      align: "end",
      minWidth: 10,
      ...overrides,
    },
  ];
}

/**
 * Minimal style mirror: the unstyled harness renders Base UI's unchecked
 * checkbox span at 0x0 (no compiled CSS), which Playwright treats as
 * invisible. Mirror only the sizes the click paths need (the data-list
 * precedent).
 */
function injectGridMirror(): () => void {
  const style = document.createElement("style");
  style.textContent = `
    [data-slot="checkbox"] { position: relative; display: inline-flex; box-sizing: border-box; }
    [data-slot="checkbox"][data-size="sm"] { width: 14px; height: 14px; }
  `;
  document.head.appendChild(style);
  return () => document.head.removeChild(style);
}

function bodyCellTexts(columnIndex: number): string[] {
  return Array.from(
    document.querySelectorAll('[data-slot="data-grid-row"]'),
  ).map(
    (row) =>
      row.querySelectorAll('[data-slot="data-grid-cell"]')[columnIndex]
        ?.textContent ?? "",
  );
}

test("the grid sorts its own data; shift-click adds a second key with ordinals", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
    />,
  );
  await screen.getByRole("button", { name: /Stage/ }).click();
  expect(bodyCellTexts(1)).toEqual(["Open", "Open", "Won"]);
  // Shift-click Amount → secondary key: within Open, 200 before 300.
  const amount = screen.getByRole("button", { name: /Amount/ });
  await amount.click({ modifiers: ["Shift"] });
  expect(bodyCellTexts(0)).toEqual(["Initech", "Acme", "Globex"]);
  // Ordinal badges render when more than one key is active.
  const heads = document.querySelectorAll('[data-slot="data-grid-head"]');
  const texts = Array.from(heads).map((h) => h.textContent);
  expect(texts.join(" ")).toContain("1");
  expect(texts.join(" ")).toContain("2");
  // aria-sort reflects the primary key.
  const stageHead = Array.from(heads).find((h) =>
    h.textContent?.includes("Stage"),
  )!;
  expect(stageHead.getAttribute("aria-sort")).toBe("ascending");
});

test("sort cycles asc → desc → removed per key", async () => {
  const onSortChange = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      onSortChange={onSortChange}
    />,
  );
  const name = screen.getByRole("button", { name: /Name/ });
  await name.click();
  await name.click();
  expect(bodyCellTexts(0)).toEqual(["Initech", "Globex", "Acme"]);
  await name.click();
  expect(onSortChange).toHaveBeenLastCalledWith([]);
  expect(bodyCellTexts(0)).toEqual(["Acme", "Globex", "Initech"]);
});

test("the column picker hides and restores columns", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
    />,
  );
  await screen.getByRole("button", { name: "Columns" }).click();
  await screen.getByRole("menuitemcheckbox", { name: "Stage" }).click();
  await expect
    .poll(() => document.querySelectorAll('[role="columnheader"]').length)
    .toBe(2);
  // Checkbox items keep the menu OPEN (Base UI's checkbox-item semantics) —
  // toggle the same item again without re-clicking the trigger.
  await screen.getByRole("menuitemcheckbox", { name: "Stage" }).click();
  await expect
    .poll(() => document.querySelectorAll('[role="columnheader"]').length)
    .toBe(3);
});

test("grouping flattens into the one body: a group row per value, then its rows", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        { key: "name", header: "Name", minWidth: 10 },
        { key: "stage", header: "Stage", minWidth: 10, group: true },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
    />,
  );
  // One body for every group (the row virtualiser's list), not a tbody per section.
  expect(document.querySelectorAll("tbody")).toHaveLength(1);
  const groupRows = document.querySelectorAll(
    '[data-slot="data-grid-group-row"]',
  );
  expect(groupRows).toHaveLength(2);
  expect(
    Array.from(document.querySelectorAll("tbody > tr")).map((row) =>
      row.getAttribute("data-slot") === "data-grid-group-row"
        ? `group:${row.getAttribute("data-group")}`
        : row.textContent,
    ),
  ).toEqual([
    "group:Open",
    "AcmeOpen",
    "InitechOpen",
    "group:Won",
    "GlobexWon",
  ]);
  // Collapse "Open" (2 rows) — its rows disappear, the other section stays.
  await screen.getByRole("button", { name: /Open.*2/s }).click();
  await expect
    .poll(() => document.querySelectorAll('[data-slot="data-grid-row"]').length)
    .toBe(1);
  const openSection = document.querySelector('[data-group="Open"]')!;
  expect(openSection.hasAttribute("data-collapsed")).toBe(true);
});

test("selection: header tri-state and per-row toggling", async () => {
  const cleanup = injectGridMirror();
  const onSelectionChange = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      selectable
      onSelectionChange={onSelectionChange}
    />,
  );
  // Native `.click()`: Base UI renders a checkbox as a `<span role="checkbox">`, and this lane
  // compiles no Tailwind, so the element has no box for Playwright's visibility check. The handler
  // is the same one a real pointer reaches, and the RENDERED target is proven on compiled CSS by
  // `test/geometry.browser.test.tsx`.
  (
    screen
      .getByRole("checkbox", { name: "Select row 1" })
      .element() as HTMLElement
  ).click();
  expect([...onSelectionChange.mock.calls.at(-1)![0]]).toEqual(["d1"]);
  (
    screen
      .getByRole("checkbox", { name: "Select all rows" })
      .element() as HTMLElement
  ).click();
  expect([...onSelectionChange.mock.calls.at(-1)![0]].sort()).toEqual([
    "d1",
    "d2",
    "d3",
  ]);
  // Shift takes every row from the last one ticked, both ways.
  const box = (row: number) =>
    screen
      .getByRole("checkbox", { name: `Select row ${row}` })
      .element() as HTMLElement;
  box(1).click();
  box(3).dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, shiftKey: true }),
  );
  box(3).click();
  expect([...onSelectionChange.mock.calls.at(-1)![0]]).toEqual([]);
  box(1).dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, shiftKey: true }),
  );
  box(1).click();
  expect([...onSelectionChange.mock.calls.at(-1)![0]].sort()).toEqual([
    "d1",
    "d2",
    "d3",
  ]);
  cleanup();
});

test("APG navigation: roving gridcell tabindex, arrows, Home/End, Ctrl+Home", async () => {
  await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
    />,
  );
  const firstCell = document.querySelector(
    '[data-slot="data-grid-cell"]',
  ) as HTMLElement;
  expect(firstCell.tabIndex).toBe(0);
  firstCell.focus();
  await userEvent.keyboard("{ArrowRight}");
  // Position assertions via aria-colindex.
  expect(
    (document.activeElement as HTMLElement).getAttribute("aria-colindex"),
  ).toBe("2");
  await userEvent.keyboard("{ArrowDown}");
  expect(
    (document.activeElement as HTMLElement)
      .closest("tr")
      ?.getAttribute("aria-rowindex"),
  ).toBe("3");
  await userEvent.keyboard("{End}");
  expect(
    (document.activeElement as HTMLElement).getAttribute("aria-colindex"),
  ).toBe("3");
  await userEvent.keyboard("{Home}");
  expect(
    (document.activeElement as HTMLElement).getAttribute("aria-colindex"),
  ).toBe("1");
  await userEvent.keyboard("{Control>}{Home}{/Control}");
  expect(
    (document.activeElement as HTMLElement)
      .closest("tr")
      ?.getAttribute("aria-rowindex"),
  ).toBe("2");
});

test("Enter opens the managed cell editor (grid nav suspends); Escape restores grid focus", async () => {
  const onCellCommit = vi.fn();
  await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        { key: "name", header: "Name", minWidth: 10 },
        {
          key: "stage",
          header: "Stage",
          minWidth: 10,
          editable: { type: "text" },
        },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      onCellCommit={onCellCommit}
    />,
  );
  const firstCell = document.querySelector(
    '[data-slot="data-grid-cell"]',
  ) as HTMLElement;
  firstCell.focus();
  await userEvent.keyboard("{ArrowRight}");
  await userEvent.keyboard("{Enter}");
  // The managed EditableCell editor opened.
  const input = document.querySelector(
    '[data-slot="data-grid-cell"] input',
  ) as HTMLInputElement;
  expect(input).not.toBeNull();
  // Grid nav is suspended while editing: typing arrows edits text, not cells.
  await userEvent.keyboard("{Escape}");
  // Escape closes and grid focus returns to the cell.
  await expect
    .poll(() =>
      (document.activeElement as HTMLElement)?.getAttribute("aria-colindex"),
    )
    .toBe("2");
  expect(onCellCommit).not.toHaveBeenCalled();
});

test("an editable column keeps its render as the display; a custom editor gets the row", async () => {
  const seen = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        { key: "name", header: "Name", minWidth: 10 },
        {
          key: "stage",
          header: "Stage",
          minWidth: 10,
          render: (row) => <span data-testid="stage-tag">{row.stage} tag</span>,
          editable: {
            type: "custom",
            render: ({ row, cancel }) => {
              seen(row.id);
              return (
                <button type="button" onClick={cancel}>
                  Editing {row.name}
                </button>
              );
            },
          },
        },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      onCellCommit={() => {}}
    />,
  );
  expect(screen.getByTestId("stage-tag").first().element().textContent).toBe(
    "Open tag",
  );
  const firstCell = document.querySelector(
    '[data-slot="data-grid-cell"]',
  ) as HTMLElement;
  firstCell.focus();
  await userEvent.keyboard("{ArrowRight}");
  await userEvent.keyboard("{Enter}");
  await expect.element(screen.getByText("Editing Acme")).toBeVisible();
  expect(seen).toHaveBeenLastCalledWith("d1");
});

test("a pending commit on a rendered editable column shows the pending value", async () => {
  await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        { key: "name", header: "Name", minWidth: 10 },
        {
          key: "stage",
          header: "Stage",
          minWidth: 10,
          render: (row) => <span>{row.stage} tag</span>,
          editable: { type: "text" },
        },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      onCellCommit={() => new Promise<void>(() => {})}
    />,
  );
  const firstCell = document.querySelector(
    '[data-slot="data-grid-cell"]',
  ) as HTMLElement;
  firstCell.focus();
  await userEvent.keyboard("{ArrowRight}");
  await userEvent.keyboard("{Enter}");
  const input = document.querySelector(
    '[data-slot="data-grid-cell"] input',
  ) as HTMLInputElement;
  await userEvent.fill(input, "Won");
  await userEvent.keyboard("{Enter}");
  const stage = () =>
    document.querySelector('[data-grid-row="d1"][data-grid-key="stage"]')!
      .textContent;
  await expect.poll(stage).toContain("Won");
  expect(stage()).not.toContain("Open tag");
});

test("committing an edit calls onCellCommit(row, key, value)", async () => {
  const onCellCommit = vi.fn();
  await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        {
          key: "name",
          header: "Name",
          minWidth: 10,
          editable: { type: "text" },
        },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      onCellCommit={onCellCommit}
    />,
  );
  const firstCell = document.querySelector(
    '[data-slot="data-grid-cell"]',
  ) as HTMLElement;
  firstCell.focus();
  await userEvent.keyboard("{F2}");
  await expect
    .poll(
      () =>
        (
          document.querySelector(
            '[data-slot="data-grid-cell"] input',
          ) as HTMLInputElement
        )?.selectionEnd,
    )
    .toBe(4);
  // F2 opens with the caret at the end (never a select-all); replace the draft explicitly.
  const field = document.querySelector<HTMLInputElement>(
    '[data-slot="data-grid-cell"] input',
  )!;
  expect(field.selectionStart).toBe(4);
  field.select();
  await userEvent.keyboard("Acme Corp{Enter}");
  expect(onCellCommit).toHaveBeenCalledWith(
    expect.objectContaining({ id: "d1" }),
    "name",
    "Acme Corp",
  );
});

test("ArrowDown past the last row and the scroll sentinel request a page once", async () => {
  const onLoadMore = vi.fn();
  await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      loadMore={{ hasMore: true, onLoadMore }}
    />,
  );
  const firstCell = document.querySelector(
    '[data-slot="data-grid-cell"]',
  ) as HTMLElement;
  firstCell.focus();
  await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
  // The scroll sentinel and the keyboard share one guard: one request for the page.
  expect(onLoadMore).toHaveBeenCalledTimes(1);
  const live = document.querySelector('[role="status"]')!;
  await expect.poll(() => live.textContent).toContain("Loading more rows…");
});

test("keyboard reachability survives hiding the active column and shrinking data", async () => {
  function Host() {
    const [data, setData] = React.useState(DEALS);
    return (
      <div>
        <button type="button" onClick={() => setData(DEALS.slice(0, 1))}>
          shrink
        </button>
        <DataGrid
          aria-label="Deals"
          columns={columns()}
          data={data}
          getRowId={(d) => d.id}
        />
      </div>
    );
  }
  const screen = await render(<Host />);
  // Put the roving cell on the LAST row, then shrink the data under it.
  const cells = Array.from(
    document.querySelectorAll('[data-slot="data-grid-cell"]'),
  ) as HTMLElement[];
  cells[cells.length - 1]!.focus();
  await screen.getByRole("button", { name: "shrink" }).click();
  // Exactly one body cell must still hold the tab stop.
  const stops = Array.from(
    document.querySelectorAll('[data-slot="data-grid-cell"]'),
  ).filter((el) => (el as HTMLElement).tabIndex === 0);
  expect(stops.length).toBe(1);
});

test("header keystrokes stay in the header: Enter on a sort button sorts without opening an editor", async () => {
  await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        {
          key: "name",
          header: "Name",
          sortable: true,
          minWidth: 10,
          editable: { type: "text" },
        },
        { key: "stage", header: "Stage", minWidth: 10 },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      onCellCommit={() => {}}
    />,
  );
  const sortButton = document.querySelector(
    "th [data-slot] button, th button",
  ) as HTMLElement;
  sortButton.focus();
  await userEvent.keyboard("{Enter}");
  // Sorting happened…
  await vi.waitFor(() => {
    const th = sortButton.closest("th")!;
    if (th.getAttribute("aria-sort") === "none")
      throw new Error("did not sort");
  });
  // …and no cell editor opened, and focus stayed on the header button.
  expect(document.querySelector("td input")).toBeNull();
  expect(document.activeElement).toBe(sortButton);
});

test("grouped grids count EVERY DOM row in aria geometry (group rows included)", async () => {
  await render(
    <DataGrid
      aria-label="Grouped"
      columns={[
        { key: "name", header: "Name", minWidth: 10 },
        { key: "stage", header: "Stage", minWidth: 10, group: true },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
    />,
  );
  const grid = document.querySelector('[role="grid"]')!;
  const domRows = Array.from(grid.querySelectorAll("tr"));
  // aria-rowcount must equal the real DOM row total (header + group rows +
  // data rows), and every row must carry a continuous aria-rowindex.
  expect(grid.getAttribute("aria-rowcount")).toBe(String(domRows.length));
  const indices = domRows.map((row) => row.getAttribute("aria-rowindex"));
  expect(indices).not.toContain(null);
  expect(indices.map(Number)).toEqual(
    Array.from({ length: domRows.length }, (_, i) => i + 1),
  );
  const groupRows = Array.from(
    grid.querySelectorAll('[data-slot="data-grid-group-row"]'),
  );
  expect(groupRows.length).toBeGreaterThan(0);
  for (const row of groupRows) {
    expect(row.getAttribute("aria-rowindex")).not.toBeNull();
  }
});

test("keyboard load-more fires once per page even when the host omits `loading`", async () => {
  const onLoadMore = vi.fn();
  function Host() {
    const [rows, setRows] = React.useState(DEALS.slice(0, 2));
    return (
      <div>
        <button type="button" onClick={() => setRows(DEALS)}>
          arrive
        </button>
        <DataGrid
          aria-label="Paged"
          columns={columns()}
          data={rows}
          getRowId={(d) => d.id}
          loadMore={{ hasMore: true, onLoadMore }}
        />
      </div>
    );
  }
  const screen = await render(<Host />);
  const cells = Array.from(
    document.querySelectorAll('[data-slot="data-grid-cell"]'),
  ) as HTMLElement[];
  // Focus a cell in the LAST row, then walk past it repeatedly.
  cells[cells.length - 1]!.focus();
  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard("{ArrowDown}");
  expect(onLoadMore).toHaveBeenCalledTimes(1);
  // New rows arriving reset the guard — the NEXT page is reachable.
  await screen.getByRole("button", { name: "arrive" }).click();
  const grown = Array.from(
    document.querySelectorAll('[data-slot="data-grid-cell"]'),
  ) as HTMLElement[];
  grown[grown.length - 1]!.focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(onLoadMore).toHaveBeenCalledTimes(2);
});

test("clicking Columns while a cell editor is open opens the menu on the FIRST click", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        {
          key: "name",
          header: "Name",
          minWidth: 10,
          editable: { type: "text" },
        },
        { key: "stage", header: "Stage", minWidth: 10 },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      onCellCommit={() => {}}
    />,
  );
  const cell = document.querySelector(
    '[data-slot="data-grid-cell"]',
  ) as HTMLElement;
  cell.focus();
  await userEvent.keyboard("{F2}");
  await vi.waitFor(() => {
    if (!document.querySelector("td input")) throw new Error("editor not open");
  });
  // The editor's blur-close schedules a rAF focus restore — it must NOT
  // steal focus back from the control the user just clicked.
  await screen.getByRole("button", { name: "Columns" }).click();
  await expect
    .poll(() => document.querySelectorAll('[role="menuitemcheckbox"]').length)
    .toBeGreaterThan(0);
  // Survive a couple of frames: the stale rAF firing late is the bug.
  await new Promise((r) =>
    requestAnimationFrame(() => requestAnimationFrame(r)),
  );
  expect(
    document.querySelectorAll('[role="menuitemcheckbox"]').length,
  ).toBeGreaterThan(0);
  expect(document.querySelector("td input")).toBeNull();
});

test("columnOrder applies a host-owned order coherently: headers, cells, picker; unknown keys drop, missing keys append", async () => {
  await render(
    <DataGrid
      aria-label="Ordered"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      columnOrder={["nope", "amount", "ghost"]}
    />,
  );
  // Unknown keys are ignored; declared-but-unlisted columns append in
  // declaration order after the listed ones.
  const headers = () =>
    Array.from(document.querySelectorAll('[role="columnheader"]')).map(
      (th) => th.textContent,
    );
  expect(headers()).toEqual(["Amount", "Name", "Stage"]);
  const firstRowCells = Array.from(
    document.querySelectorAll('[data-slot="data-grid-row"]'),
  )[0]!.querySelectorAll('[data-slot="data-grid-cell"]');
  // Amount leads the row too, not just the header.
  expect(firstRowCells[0]!.textContent).toBe(
    String((DEALS[0] as { amount: number }).amount),
  );
  // The picker lists the REORDERED set.
  await userEvent.click(
    document.querySelector(
      '[data-slot="data-grid-toolbar"] button',
    ) as HTMLElement,
  );
  await expect
    .poll(() =>
      Array.from(document.querySelectorAll('[role="menuitemcheckbox"]')).map(
        (item) => item.textContent,
      ),
    )
    .toEqual(["Amount", "Name", "Stage"]);
});

/* ---------------------------------------------------------------------------------------------
 * Honest narrow rendering (B5-04) and the opt-out column picker (B5-09).
 * ------------------------------------------------------------------------------------------- */

test("a dropped column is COUNTED and reported in the toolbar", async () => {
  // Data is never silently lost when a viewport narrows. `mobile: "hidden"` is
  // the only posture that actually removes a value, so it has to say so.
  await render(
    <div style={{ width: "300px" }}>
      <DataGrid
        aria-label="Deals"
        columns={[
          { key: "name", header: "Name", minWidth: 10, mobile: "visible" },
          { key: "stage", header: "Stage", minWidth: 10_000, mobile: "hidden" },
          {
            key: "amount",
            header: "Amount",
            minWidth: 10_000,
            mobile: "hidden",
          },
        ]}
        data={DEALS}
        getRowId={(d) => d.id}
      />
    </div>,
  );
  await expect
    .poll(
      () =>
        document.querySelector('[data-slot="data-grid-hidden-hint"]')
          ?.textContent,
    )
    .toBe("2 columns hidden");
  expect(document.querySelector('[data-slot="data-grid-merged"]')).toBeNull();
});

test("the load-more tail is the shared LoadMore and loads on scroll (DS-30)", async () => {
  const onLoadMore = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      loadMore={{ hasMore: true, onLoadMore }}
    />,
  );
  const footer = screen.container.querySelector('[data-slot="load-more"]');
  expect(footer).not.toBeNull();
  // Inside the grid's scroll viewport, after the table.
  expect(footer!.closest('[data-slot="grid-viewport"]')).not.toBeNull();
  expect(footer!.querySelector("button")).toBeNull();
  await expect.poll(() => onLoadMore.mock.calls.length).toBe(1);
  expect(
    screen.container.querySelector("table")?.getAttribute("aria-rowcount"),
  ).toBe("-1");

  await screen.rerender(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      loadMore={{ hasMore: false, onLoadMore }}
    />,
  );
  // No end caption was asked for: the list simply stops.
  expect(screen.container.querySelector('[data-slot="load-more"]')).toBeNull();

  await screen.rerender(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      loadMore={{ hasMore: false, onLoadMore, endLabel: "End of list" }}
    />,
  );
  expect(
    screen.container.querySelector('[data-slot="load-more"]')?.textContent,
  ).toBe("End of list");
});

test("a failed load keeps the rows and offers Retry (DS-30)", async () => {
  const onLoadMore = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      loadMore={{
        hasMore: true,
        onLoadMore,
        error: "Couldn't load more deals.",
      }}
    />,
  );
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Couldn't load more deals.");
  await screen.getByRole("button", { name: "Try again" }).click();
  expect(onLoadMore).toHaveBeenCalledOnce();
  expect(
    screen.container.querySelectorAll('[data-slot="data-grid-row"]').length,
  ).toBeGreaterThan(0);
});

test("DS-68: a timestamp in a grid cell is not a tab stop", async () => {
  const { RelativeTime } = await import("./relative-time");
  const NOW = Date.UTC(2026, 8, 24, 12);
  await render(
    <DataGrid
      aria-label="Deals"
      columns={columns({
        render: (d: Deal) => (
          <RelativeTime date={NOW - d.amount * 60_000} now={NOW} />
        ),
      })}
      data={DEALS}
      getRowId={(d) => d.id}
    />,
  );
  const times = document.querySelectorAll("time");
  expect(times.length).toBe(3);
  for (const time of times) expect(time.getAttribute("tabindex")).toBeNull();
});

test("virtualized keyboard edges mount and focus targets, retaining one tab stop after sort/filter", async () => {
  const many: Deal[] = Array.from({ length: 200 }, (_, index) => ({
    id: `v${index}`,
    name: `Row ${index}`,
    stage: "Open",
    amount: index,
  }));
  const style = document.createElement("style");
  style.textContent =
    '[data-slot="grid-viewport"] { max-height: 240px; overflow: auto; display: block; }';
  document.head.append(style);
  const grid = (data: Deal[]) => (
    <DataGrid
      aria-label="Virtual navigation"
      columns={columns()}
      data={data}
      getRowId={(row) => row.id}
      virtualize
      maxHeight="240px"
    />
  );
  try {
    const screen = await render(grid(many));
    screen.container
      .querySelector<HTMLElement>('[data-slot="data-grid-cell"][tabindex="0"]')!
      .focus();
    await userEvent.keyboard("{Control>}{End}{/Control}");
    await expect
      .poll(() =>
        document.activeElement
          ?.closest('[data-slot="data-grid-row"]')
          ?.getAttribute("aria-rowindex"),
      )
      .toBe("201");
    await userEvent.keyboard("{Control>}{Home}{/Control}");
    await expect
      .poll(() =>
        document.activeElement
          ?.closest('[data-slot="data-grid-row"]')
          ?.getAttribute("aria-rowindex"),
      )
      .toBe("2");
    // Sorting from the header moves the one tab stop to that header (the header row roves too).
    await screen.getByRole("button", { name: /Amount/ }).click();
    const stops = () =>
      screen.container.querySelectorAll('[role="grid"] [tabindex="0"]').length;
    expect(stops()).toBe(1);
    await screen.rerender(grid(many.slice(0, 3)));
    await expect.poll(stops).toBe(1);
  } finally {
    style.remove();
  }
});

test("Tab back into a grid returns to the cell that was active, after its row scrolled out of the window", async () => {
  const many: Deal[] = Array.from({ length: 200 }, (_, index) => ({
    id: `v${index}`,
    name: `Row ${index}`,
    stage: "Open",
    amount: index,
  }));
  const style = document.createElement("style");
  style.textContent =
    '[data-slot="grid-viewport"] { max-height: 240px; overflow: auto; display: block; }';
  document.head.append(style);
  try {
    const screen = await render(
      <>
        <DataGrid
          aria-label="Return"
          columns={columns()}
          data={many}
          getRowId={(row) => row.id}
          virtualize
          maxHeight="240px"
        />
        <button type="button">After</button>
      </>,
    );
    const cell = () =>
      document.activeElement?.closest<HTMLElement>("[data-grid-row]");
    screen.container
      .querySelector<HTMLElement>('[data-slot="data-grid-cell"][tabindex="0"]')!
      .focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
    await expect.poll(() => cell()?.dataset.gridRow).toBe("v2");
    const key = cell()!.dataset.gridKey;
    await userEvent.keyboard("{Tab}");
    await expect
      .element(screen.getByRole("button", { name: "After" }))
      .toHaveFocus();
    const viewport = screen.container.querySelector<HTMLElement>(
      '[data-slot="grid-viewport"]',
    )!;
    viewport.scrollTop = viewport.scrollHeight / 2;
    await expect
      .poll(() => screen.container.querySelector('[data-grid-row="v2"]'))
      .toBeNull();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await expect.poll(() => cell()?.dataset.gridRow).toBe("v2");
    expect(cell()?.dataset.gridKey).toBe(key);
  } finally {
    style.remove();
  }
});

// ── R2: the grid core at spreadsheet scale ─────────────────────────────────────────────────────

interface Wide {
  id: string;
  [key: string]: string;
}

function wideColumns(
  count: number,
  extra: Partial<DataGridColumn<Wide>> = {},
): DataGridColumn<Wide>[] {
  return Array.from({ length: count }, (_, index) => ({
    key: `c${index}`,
    header: `Col ${index}`,
    width: index === 0 ? 240 : 120,
    frozen: index === 0,
    ...extra,
  }));
}

function wideRows(rows: number, columns: number): Wide[] {
  return Array.from({ length: rows }, (_, r) => {
    const row: Wide = { id: `r${r}` };
    for (let c = 0; c < columns; c += 1) row[`c${c}`] = `R${r}C${c}`;
    return row;
  });
}

/** The grid's one viewport, given a real size (the harness has no compiled CSS). */
function sizeViewport(height = 300, width = 600): () => void {
  const style = document.createElement("style");
  style.textContent = `[data-slot="grid-viewport"] { max-height: ${height}px; max-width: ${width}px; overflow: auto; display: block; position: relative; }
  [data-slot="grid-viewport"] thead { position: sticky; top: 0; }
  .sticky { position: sticky; }
  .table-fixed { table-layout: fixed; }
  tr.h-8 { height: 32px; } tr.h-9 { height: 36px; } tr.h-10 { height: 40px; } tr.h-20 { height: 80px; }
  thead tr { height: 40px; }`;
  document.head.append(style);
  return () => style.remove();
}

const activeCell = () => document.activeElement as HTMLElement | null;
const activeRowIndex = () =>
  activeCell()?.closest("tr")?.getAttribute("aria-rowindex") ?? null;
const activeColIndex = () =>
  activeCell()?.closest("td, th")?.getAttribute("aria-colindex") ?? null;

test("sortMode manual: the header only signals; the rows keep the host's order", async () => {
  const onSortChange = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      sortMode="manual"
      onSortChange={onSortChange}
    />,
  );
  await screen.getByRole("button", { name: "Sort by Name" }).click();
  expect(onSortChange).toHaveBeenCalledWith([
    { key: "name", direction: "asc" },
  ]);
  await screen.getByRole("button", { name: "Sort by Amount" }).click();
  expect(bodyCellTexts(0)).toEqual(["Acme", "Globex", "Initech"]);
  expect(bodyCellTexts(2)).toEqual(["300", "100", "200"]);
});

test("the header row roves: ArrowUp from the body reaches it; Enter sorts; ArrowDown returns", async () => {
  const onSortChange = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      sortMode="manual"
      onSortChange={onSortChange}
    />,
  );
  (
    screen.container.querySelector(
      '[data-slot="data-grid-cell"][tabindex="0"]',
    ) as HTMLElement
  ).focus();
  await userEvent.keyboard("{ArrowRight}{ArrowUp}");
  expect(activeCell()?.getAttribute("role")).toBe("columnheader");
  expect(activeCell()?.textContent).toContain("Stage");
  // The sort buttons are not tab stops of their own: the grid is one stop.
  expect(
    screen.container.querySelectorAll('[role="grid"] [tabindex="0"]'),
  ).toHaveLength(1);
  await userEvent.keyboard("{Enter}");
  expect(onSortChange).toHaveBeenCalledWith([
    { key: "stage", direction: "asc" },
  ]);
  await userEvent.keyboard("{ArrowDown}");
  expect(activeRowIndex()).toBe("2");
  expect(activeColIndex()).toBe("2");
});

test("a header menu opens from Enter or Shift+F10 on the focused header and is axe-clean", async () => {
  const onPick = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns({
        headerMenu: (
          <>
            <DropdownMenuItem onClick={onPick}>Hide field</DropdownMenuItem>
            <DropdownMenuItem>Sort descending</DropdownMenuItem>
          </>
        ),
      })}
      data={DEALS}
      getRowId={(d) => d.id}
    />,
  );
  const header = screen.container.querySelector<HTMLElement>(
    '[data-grid-row][data-grid-key="amount"][role="columnheader"]',
  )!;
  header.focus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("menuitem", { name: "Hide field" }))
    .toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull();
  header.focus();
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await screen.getByRole("menuitem", { name: "Hide field" }).click();
  expect(onPick).toHaveBeenCalledTimes(1);
  // The chevron is a mouse affordance, not another tab stop.
  expect(
    screen.container
      .querySelector('[data-slot="data-grid-head-menu"]')
      ?.getAttribute("tabindex"),
  ).toBe("-1");
});

test("resize: the header's separator, Alt+arrows on the focused header, and the new width at once", async () => {
  const onColumnResize = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Requests"
      columns={[
        { key: "c0", header: "Name", width: 240 },
        { key: "c1", header: "Qty", width: 120 },
      ]}
      data={wideRows(2, 2)}
      getRowId={(row) => row.id}
      onColumnResize={onColumnResize}
      columnPicker={false}
    />,
  );
  const handles = screen.container.querySelectorAll('[role="separator"]');
  expect(handles).toHaveLength(2);
  expect(handles[1]!.getAttribute("aria-label")).toBe("Resize Qty");
  expect(handles[1]!.getAttribute("aria-valuenow")).toBe("120");
  const qty = screen.container.querySelector<HTMLElement>(
    'th[data-grid-key="c1"]',
  )!;
  qty.focus();
  await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
  expect(onColumnResize).toHaveBeenLastCalledWith("c1", 128);
  await userEvent.keyboard("{Alt>}{Shift>}{ArrowRight}{/Shift}{/Alt}");
  expect(onColumnResize).toHaveBeenLastCalledWith("c1", 160);
  const cols = screen.container.querySelectorAll("col");
  expect((cols[2] as HTMLElement).style.width).toBe("160px");
  // Alt+arrow resized; it did not move focus.
  expect(activeCell()).toBe(qty);
});

test("focus is kept by row id and column key: a refetch that moves the row keeps the tab stop on it", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      sortMode="manual"
    />,
  );
  const cell = screen.container.querySelector<HTMLElement>(
    '[data-grid-row="d3"][data-grid-key="stage"]',
  )!;
  cell.focus();
  await screen.rerender(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={[
        DEALS[2]!,
        { id: "d4", name: "Umbrella", stage: "Won", amount: 50 },
        DEALS[0]!,
        DEALS[1]!,
      ]}
      getRowId={(d) => d.id}
      sortMode="manual"
    />,
  );
  const stop = screen.container.querySelector<HTMLElement>(
    '[role="grid"] [tabindex="0"]',
  )!;
  expect(stop.dataset.gridRow).toBe("d3");
  expect(stop.dataset.gridKey).toBe("stage");
  expect(stop.closest("tr")?.getAttribute("aria-rowindex")).toBe("2");
});

test("Tab back into a grid returns to its active header column after it scrolled out; a host's focus stays put", async () => {
  const cleanup = sizeViewport(300, 600);
  try {
    const screen = await render(
      <>
        <DataGrid
          aria-label="Wide return"
          columns={wideColumns(60)}
          data={wideRows(200, 60)}
          getRowId={(row) => row.id}
          virtualize
          virtualizeColumns
          rowHeight="short"
          maxHeight="300px"
          columnPicker={false}
        />
        <button
          type="button"
          // A focus trap that wraps Tab back to the grid a few frames later (a dialog's guard).
          onKeyDown={(event) => {
            if (event.key !== "Tab" || event.shiftKey) return;
            event.preventDefault();
            window.setTimeout(
              () =>
                document
                  .querySelector<HTMLElement>('[role="grid"] [tabindex="0"]')
                  ?.focus(),
              50,
            );
          }}
        >
          After
        </button>
      </>,
    );
    const grid = screen.getByRole("grid").element() as HTMLElement;
    const viewport = grid.parentElement!;
    const at = () => {
      const cell =
        document.activeElement?.closest<HTMLElement>("[data-grid-row]");
      return cell ? `${cell.dataset.gridRow}:${cell.dataset.gridKey}` : null;
    };
    // A header column, then Tab out, scroll it away sideways and Shift+Tab back.
    (
      grid.querySelector(
        '[data-slot="data-grid-cell"][tabindex="0"]',
      ) as HTMLElement
    ).focus();
    await userEvent.keyboard("{ArrowUp}{ArrowRight}");
    await expect.poll(at).toMatch(/:c1$/);
    const header = at();
    await userEvent.keyboard("{Tab}");
    viewport.scrollLeft = 4000;
    await expect
      .poll(() => grid.querySelector('[data-grid-key="c1"]'))
      .toBeNull();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await expect.poll(at).toBe(header);
    // Wrapped back by a trap a few frames after the key: still the active column.
    await userEvent.keyboard("{Tab}");
    viewport.scrollLeft = 4000;
    await expect
      .poll(() => grid.querySelector('[data-grid-key="c1"]'))
      .toBeNull();
    await userEvent.keyboard("{Tab}");
    await expect.poll(at).toBe(header);
    // A host focusing another cell just after a Tab (a panel closing after its save) keeps it.
    await userEvent.click(screen.getByRole("button", { name: "After" }));
    viewport.scrollLeft = 4000;
    await expect
      .poll(() => grid.querySelector('[data-grid-key="c1"]'))
      .toBeNull();
    const other = [
      ...grid.querySelectorAll<HTMLElement>(
        'tbody [data-slot="data-grid-cell"]',
      ),
    ].find((node) => node.tabIndex === -1)!;
    const otherAt = `${other.dataset.gridRow}:${other.dataset.gridKey}`;
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true }),
    );
    other.focus();
    await new Promise((resolve) => window.setTimeout(resolve, 100));
    expect(at()).toBe(otherAt);
    // A host focusing the stand-in tab stop itself (after a press elsewhere) keeps focus there.
    await userEvent.click(screen.getByRole("button", { name: "After" }));
    viewport.scrollLeft = 4000;
    await expect
      .poll(() => grid.querySelector('[data-grid-key="c1"]'))
      .toBeNull();
    const standIn = grid.querySelector<HTMLElement>('[tabindex="0"]')!;
    const chosen = `${standIn.closest<HTMLElement>("[data-grid-row]")!.dataset.gridRow}:${standIn.closest<HTMLElement>("[data-grid-row]")!.dataset.gridKey}`;
    standIn.focus();
    await new Promise((resolve) => window.setTimeout(resolve, 100));
    expect(at()).toBe(chosen);
  } finally {
    cleanup();
  }
});

test("column virtualisation: 150 columns render a window, aria-colcount is the true total, End reaches the last", async () => {
  const cleanup = sizeViewport(300, 600);
  try {
    const screen = await render(
      <DataGrid
        aria-label="Wide"
        columns={wideColumns(150)}
        data={wideRows(30, 150)}
        getRowId={(row) => row.id}
        virtualize
        virtualizeColumns
        rowHeight="short"
        maxHeight="300px"
        columnPicker={false}
      />,
    );
    const grid = screen.getByRole("grid").element() as HTMLElement;
    expect(grid.getAttribute("aria-colcount")).toBe("150");
    await expect
      .poll(() => grid.querySelectorAll('thead [role="columnheader"]').length)
      .toBeLessThan(15);
    const firstRow = grid.querySelector('tbody tr[data-slot="data-grid-row"]')!;
    // Every row renders the frozen cells, two spacers and the window — never 150 cells.
    expect(firstRow.querySelectorAll("td").length).toBeLessThan(20);
    (
      grid.querySelector(
        '[data-slot="data-grid-cell"][tabindex="0"]',
      ) as HTMLElement
    ).focus();
    await userEvent.keyboard("{End}");
    await expect.poll(activeColIndex).toBe("150");
    expect(activeCell()?.textContent).toBe("R0C149");
    await userEvent.keyboard("{Home}");
    await expect.poll(activeColIndex).toBe("1");
    // A tab stop survives the window moving on: exactly one, always.
    const viewport = grid.parentElement!;
    viewport.scrollLeft = 6000;
    await expect
      .poll(() => grid.querySelectorAll('[tabindex="0"]').length)
      .toBe(1);
  } finally {
    cleanup();
  }
});

test("virtualised rows: PageDown moves a screen, Ctrl+ArrowDown reaches the data edge, rows are counted truly", async () => {
  const cleanup = sizeViewport(320, 800);
  try {
    const screen = await render(
      <DataGrid
        aria-label="Many"
        columns={wideColumns(3)}
        data={wideRows(500, 3)}
        getRowId={(row) => row.id}
        virtualize
        rowHeight="short"
        maxHeight="320px"
        ariaRowCount={50_001}
        columnPicker={false}
      />,
    );
    const grid = screen.getByRole("grid").element() as HTMLElement;
    expect(grid.getAttribute("aria-rowcount")).toBe("50001");
    expect(
      grid.querySelectorAll('[data-slot="data-grid-row"]').length,
    ).toBeLessThan(40);
    // Fixed heights: every row is exactly the preset.
    const row = grid.querySelector<HTMLElement>('[data-slot="data-grid-row"]')!;
    expect(row.className).toContain("h-9");
    (
      grid.querySelector(
        '[data-slot="data-grid-cell"][tabindex="0"]',
      ) as HTMLElement
    ).focus();
    await userEvent.keyboard("{PageDown}");
    const afterPage = Number(activeRowIndex());
    expect(afterPage).toBeGreaterThan(4);
    await userEvent.keyboard("{Control>}{ArrowDown}{/Control}");
    await expect.poll(activeRowIndex).toBe("501");
    await userEvent.keyboard("{Control>}{ArrowUp}{/Control}");
    await expect.poll(activeRowIndex).toBe("2");
  } finally {
    cleanup();
  }
});

test("host sections flatten into the row virtualiser: group rows, each group's own load-more, collapse", async () => {
  const cleanup = sizeViewport(300, 800);
  const rows = wideRows(300, 2);
  const onMoreB = vi.fn();
  function Harness({ collapsed }: { collapsed?: boolean }) {
    return (
      <DataGrid
        aria-label="Grouped"
        columns={wideColumns(2)}
        data={rows}
        getRowId={(row) => row.id}
        sortMode="manual"
        sections={[
          {
            id: "a",
            label: "Open",
            count: 100,
            rowIds: rows.slice(0, 100).map((r) => r.id),
          },
          {
            id: "b",
            label: "Won",
            count: 900,
            rowIds: rows.slice(100, 300).map((r) => r.id),
            loadMore: { hasMore: true, onLoadMore: onMoreB },
          },
        ]}
        groupState={collapsed ? { a: "collapsed" } : undefined}
        virtualize
        rowHeight="short"
        maxHeight="300px"
        columnPicker={false}
      />
    );
  }
  try {
    const screen = await render(<Harness />);
    const grid = screen.getByRole("grid").element() as HTMLElement;
    // Grouping no longer turns virtualisation off: a window of rows, not 300.
    expect(
      grid.querySelectorAll('[data-slot="data-grid-row"]').length,
    ).toBeLessThan(40);
    expect(grid.getAttribute("aria-rowcount")).toBe("-1");
    await expect
      .element(screen.getByRole("button", { name: /Open.*100 rows/s }))
      .toBeInTheDocument();
    // Scrolling to the end of group b mounts its load-more row, which requests b's next page.
    const viewport = grid.parentElement!;
    viewport.scrollTop = viewport.scrollHeight;
    await expect
      .poll(() => grid.querySelector('[data-slot="data-grid-group-more"]'))
      .not.toBeNull();
    await expect.poll(() => onMoreB.mock.calls.length).toBeGreaterThan(0);
    await screen.rerender(<Harness collapsed />);
    viewport.scrollTop = 0;
    await expect
      .poll(() =>
        grid
          .querySelector('[data-slot="data-grid-row"]')
          ?.getAttribute("aria-rowindex"),
      )
      .toBe("4");
    // Group rows are on the roving path: ArrowUp from the first row lands on its group header.
    // With nothing focused yet, the first item — the collapsed group's header — holds the tab stop.
    expect(
      grid.querySelector('[tabindex="0"]')?.getAttribute("data-slot"),
    ).toBe("section-toggle");
    (
      grid.querySelector(
        '[data-grid-row="r100"][data-grid-key="c0"]',
      ) as HTMLElement
    ).focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(activeCell()?.getAttribute("data-slot")).toBe("section-toggle");
    expect(activeCell()?.textContent).toContain("Won");
  } finally {
    cleanup();
  }
});

test("summary row: a sticky footer of host values; the footer is the last row on the roving path", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Requests"
      columns={[
        { key: "c0", header: "Name", width: 240 },
        {
          key: "c1",
          header: "Qty",
          width: 120,
          summaryOptions: [
            { value: "sum", label: "Sum" },
            { value: "avg", label: "Average" },
          ],
        },
      ]}
      data={wideRows(2, 2)}
      getRowId={(row) => row.id}
      columnPicker={false}
      summaryRow={{
        label: "2 rows",
        value: { c1: "sum" },
        onValueChange,
        results: { c1: "830" },
      }}
    />,
  );
  const grid = screen.getByRole("grid").element() as HTMLElement;
  const foot = grid.querySelector("tfoot")!;
  expect(foot.className).toContain("sticky");
  expect(foot.textContent).toContain("2 rows");
  await expect
    .poll(
      () =>
        screen.getByRole("combobox", { name: "Sum of Qty" }).element()
          .textContent,
    )
    .toContain("Sum830");
  // The row count counts the summary row.
  expect(grid.getAttribute("aria-rowcount")).toBe("4");
  (
    grid.querySelector(
      '[data-slot="data-grid-cell"][tabindex="0"]',
    ) as HTMLElement
  ).focus();
  await userEvent.keyboard("{ArrowRight}{ArrowDown}{ArrowDown}");
  // The footer CELL roves; the picker opens from it, so the arrows keep moving between rows.
  expect(activeCell()?.dataset.gridRow).toBe("\uE000footer");
  expect(activeCell()?.dataset.gridKey).toBe("c1");
  await userEvent.keyboard("{ArrowUp}");
  expect(activeCell()?.dataset.gridRow).toBe("r1");
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await screen.getByRole("option", { name: "Average" }).click();
  expect(onValueChange).toHaveBeenCalledWith("c1", "avg");
  await expect.poll(() => activeCell()?.dataset.gridKey).toBe("c1");
});

test("summary row: choosing a function from the footer leaves the rows where they were", async () => {
  const restore = sizeViewport(300, 600);
  const stick = document.createElement("style");
  stick.textContent = ".bottom-0 { bottom: 0; }";
  document.head.append(stick);
  function Held() {
    const [value, setValue] = React.useState<Record<string, string | null>>({});
    return (
      <DataGrid
        aria-label="Totals"
        columns={[
          { key: "c0", header: "Name", width: 240 },
          {
            key: "c1",
            header: "Qty",
            width: 120,
            summaryOptions: [{ value: "count", label: "Count" }],
          },
        ]}
        data={wideRows(200, 2)}
        getRowId={(row) => row.id}
        columnPicker={false}
        summaryRow={{
          label: "200 rows",
          value,
          onValueChange: (key, next) =>
            setValue((current) => ({ ...current, [key]: next })),
          results: { c1: "200" },
        }}
      />
    );
  }
  try {
    const screen = await render(<Held />);
    const viewport = screen.container.querySelector<HTMLElement>(
      '[data-slot="grid-viewport"]',
    )!;
    viewport.scrollTop = 800;
    await expect.poll(() => viewport.scrollTop).toBe(800);
    const cell = screen.container.querySelector<HTMLElement>(
      '[data-slot="grid-summary-cell"][data-grid-key="c1"]',
    )!;
    // Keyboard only: a pointer action would scroll its target into view first.
    cell.focus({ preventScroll: true });
    await userEvent.keyboard("{Enter}");
    await expect
      .element(screen.getByRole("option", { name: "Count" }))
      .toBeInTheDocument();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect
      .poll(() => screen.container.querySelector('[aria-label="Count of Qty"]'))
      .not.toBeNull();
    await expect.poll(() => activeCell()?.dataset.gridKey).toBe("c1");
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(viewport.scrollTop).toBe(800);
    // And back off again.
    await userEvent.keyboard("{Enter}");
    await expect
      .element(screen.getByRole("option", { name: "None" }))
      .toBeInTheDocument();
    await userEvent.keyboard("{ArrowUp}{Enter}");
    await expect
      .poll(() =>
        screen.container.querySelector('[aria-label="Summarize Qty"]'),
      )
      .not.toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(viewport.scrollTop).toBe(800);
  } finally {
    stick.remove();
    restore();
  }
});

test("type-to-edit replaces the value; Enter commits and moves down, Tab commits and moves right", async () => {
  const onCellCommit = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        { key: "name", header: "Name", editable: { type: "text" } },
        { key: "stage", header: "Stage", editable: { type: "text" } },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      sortMode="manual"
      selectionMode="cells"
      onCellCommit={onCellCommit}
    />,
  );
  (
    screen.container.querySelector(
      '[data-grid-row="d1"][data-grid-key="name"]',
    ) as HTMLElement
  ).focus();
  await userEvent.keyboard("Z");
  const field = screen.getByRole("textbox");
  await expect.element(field).toHaveValue("Z");
  expect(document.activeElement?.tagName).toBe("INPUT");
  await userEvent.keyboard("ed");
  await expect.element(field).toHaveValue("Zed");
  await userEvent.keyboard("{Enter}");
  expect(onCellCommit).toHaveBeenLastCalledWith(DEALS[0], "name", "Zed");
  await expect.poll(() => activeCell()?.dataset.gridRow).toBe("d2");
  expect(activeCell()?.dataset.gridKey).toBe("name");
  await userEvent.keyboard("{F2}{Tab}");
  await expect.poll(() => activeCell()?.dataset.gridKey).toBe("stage");
  expect(activeCell()?.dataset.gridRow).toBe("d2");
  // Working in the cells: the next Tab steps over a cell left as it is, on to the next row.
  await userEvent.keyboard("{Tab}");
  await expect.poll(() => activeCell()?.dataset.gridRow).toBe("d3");
  expect(activeCell()?.dataset.gridKey).toBe("name");
  // Escape gives Tab back: the grid is one tab stop again.
  await userEvent.keyboard("{Escape}{Tab}");
  expect(
    screen.container.querySelector("table")!.contains(document.activeElement),
  ).toBe(false);
});

test("IME: a composing keystroke never moves, commits or opens an editor", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns({ editable: { type: "text" } })}
      data={DEALS}
      getRowId={(d) => d.id}
    />,
  );
  const cell = screen.container.querySelector<HTMLElement>(
    '[data-slot="data-grid-cell"][tabindex="0"]',
  )!;
  cell.focus();
  for (const key of ["ArrowDown", "Enter", "a"])
    cell.dispatchEvent(
      new KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
        isComposing: true,
      }),
    );
  expect(activeCell()).toBe(cell);
  expect(screen.container.querySelector("input")).toBeNull();
});

test("a cell menu opens on Shift+F10 at the focused cell and returns focus when it closes", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      cellMenu={(rowId, key) =>
        key === "stage" ? (
          <ContextMenuItem>{`Copy ${rowId}`}</ContextMenuItem>
        ) : null
      }
    />,
  );
  const cell = screen.container.querySelector<HTMLElement>(
    '[data-grid-row="d2"][data-grid-key="stage"]',
  )!;
  cell.focus();
  await userEvent.keyboard("{Shift>}{F10}{/Shift}");
  await expect
    .element(screen.getByRole("menuitem", { name: "Copy d2" }))
    .toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull();
  await expect.poll(activeCell).toBe(cell);
});

test("paged mode: no row windowing, a CursorPager under the grid, true row indexes from the offset", async () => {
  const onNext = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Paged"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      virtualize
      maxHeight="200px"
      ariaRowIndexOffset={100}
      ariaRowCount={1001}
      pagedMode={{
        label: "Rows 101–103",
        hasPrevious: true,
        hasNext: true,
        onPrevious: () => {},
        onNext,
      }}
    />,
  );
  expect(
    screen.container.querySelector('[data-slot="data-grid-virtual-pad"]'),
  ).toBeNull();
  expect(
    screen.container
      .querySelector('[data-slot="data-grid-row"]')
      ?.getAttribute("aria-rowindex"),
  ).toBe("102");
  await screen.getByRole("button", { name: "Next" }).click();
  expect(onNext).toHaveBeenCalledTimes(1);
});

test("a refetch that moves the focused row out of the window brings focus back to it", async () => {
  const cleanup = sizeViewport(300, 800);
  const rows = wideRows(400, 2);
  const grid = (data: Wide[]) => (
    <DataGrid
      aria-label="Refetch"
      columns={wideColumns(2)}
      data={data}
      getRowId={(row) => row.id}
      sortMode="manual"
      virtualize
      rowHeight="short"
      maxHeight="300px"
      columnPicker={false}
    />
  );
  try {
    const screen = await render(grid(rows));
    (
      screen.container.querySelector(
        '[data-grid-row="r2"][data-grid-key="c1"]',
      ) as HTMLElement
    ).focus();
    // r2 moves to the end: its cell unmounts; focus follows the row, not the node.
    await screen.rerender(
      grid([...rows.filter((r) => r.id !== "r2"), rows[2]!]),
    );
    await expect.poll(() => activeCell()?.dataset.gridRow).toBe("r2");
    expect(activeCell()?.dataset.gridKey).toBe("c1");
    expect(activeRowIndex()).toBe("401");
  } finally {
    cleanup();
  }
});

test("a refetch that empties the grid hands focus to the header that is left", async () => {
  const grid = (data: Deal[]) => (
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={data}
      getRowId={(d) => d.id}
    />
  );
  const screen = await render(grid(DEALS));
  (
    screen.container.querySelector(
      '[data-grid-row="d2"][data-grid-key="stage"]',
    ) as HTMLElement
  ).focus();
  await screen.rerender(grid([]));
  await expect
    .poll(() => activeCell()?.getAttribute("role"))
    .toBe("columnheader");
  expect(activeCell()?.dataset.gridKey).toBe("stage");
});

// ── R3: cells mode — ranges, clipboard, fill, batch commit ─────────────────────────────────────

function cellsGrid(
  props: Partial<React.ComponentProps<typeof DataGrid<Deal>>> = {},
) {
  return (
    <DataGrid<Deal>
      aria-label="Deals"
      columns={[
        { key: "name", header: "Name", editable: { type: "text" } },
        { key: "stage", header: "Stage", editable: { type: "text" } },
        {
          key: "amount",
          header: "Amount",
          align: "end",
          parse: (cell) => cell.number ?? Number(cell.text.replace(/,/g, "")),
        },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      sortMode="manual"
      selectionMode="cells"
      {...props}
    />
  );
}

const statusText = (root: HTMLElement) =>
  [...root.querySelectorAll('[role="status"]')]
    .map((node) => node.textContent)
    .join(" | ");
const cellAt = (rowId: string, key: string) =>
  document.querySelector<HTMLElement>(
    `[data-grid-row="${rowId}"][data-grid-key="${key}"]`,
  )!;
// The range is what assistive technology hears (`aria-selected`): the tint (`data-in-range`) is
// on every range cell but the active one, which is outlined instead (UX-05).
const inRange = () =>
  [
    ...document.querySelectorAll<HTMLElement>(
      '[data-slot="data-grid-cell"][aria-selected="true"]',
    ),
  ].map((cell) => `${cell.dataset.gridRow}:${cell.dataset.gridKey}`);

function clipboardEvent(
  type: "copy" | "cut" | "paste",
  data: Record<string, string> = {},
) {
  const transfer = new DataTransfer();
  for (const [mime, value] of Object.entries(data))
    transfer.setData(mime, value);
  return new ClipboardEvent(type, {
    clipboardData: transfer,
    bubbles: true,
    cancelable: true,
  });
}

test("cells mode: Shift+arrows and Shift+click extend a range by id; a plain move collapses it", async () => {
  const screen = await render(cellsGrid());
  cellAt("d1", "name").focus();
  await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowRight}{/Shift}");
  expect(inRange()).toEqual(["d1:name", "d1:stage", "d2:name", "d2:stage"]);
  expect(cellAt("d2", "stage").getAttribute("aria-selected")).toBe("true");
  expect(cellAt("d3", "name").getAttribute("aria-selected")).toBe("false");
  await expect
    .poll(() => statusText(screen.container))
    .toContain("2 by 2 cells selected");
  await userEvent.keyboard("{ArrowDown}");
  expect(inRange()).toEqual(["d3:stage"]);
  await userEvent.click(cellAt("d1", "name"));
  await userEvent.click(cellAt("d3", "amount"), { modifiers: ["Shift"] });
  expect(inRange()).toHaveLength(9);
});

test("cells mode: after Shift+click on a value, Delete empties the range", async () => {
  const onCellsCommit = vi.fn(async () => []);
  // A value a click opens (`readOnlyHint` off) keeps the focus for itself, but not from Shift.
  await render(
    cellsGrid({
      onCellsCommit,
      columns: [
        { key: "name", header: "Name", editable: { type: "text" } },
        {
          key: "stage",
          header: "Stage",
          readOnlyHint: false,
          editable: { type: "text" },
        },
        {
          key: "amount",
          header: "Amount",
          editable: {
            type: "select",
            options: [{ value: "1", label: "One" }],
          },
        },
      ],
    }),
  );
  await userEvent.click(cellAt("d1", "name"));
  await userEvent.click(
    cellAt("d2", "stage").querySelector<HTMLElement>(
      '[data-slot="editable-cell-display"]',
    )!,
    { modifiers: ["Shift"] },
  );
  expect(document.activeElement).toBe(cellAt("d2", "stage"));
  await userEvent.keyboard("{Delete}");
  await expect.poll(() => onCellsCommit.mock.calls.length).toBe(1);
  // A choice's own list stays closed too, and a plain click still opens the value.
  await userEvent.click(
    cellAt("d2", "amount").querySelector<HTMLElement>(
      '[data-slot="select-trigger"]',
    )!,
    { modifiers: ["Shift"] },
  );
  expect(document.activeElement).toBe(cellAt("d2", "amount"));
  expect(document.querySelector('[role="listbox"]')).toBeNull();
  await userEvent.click(
    cellAt("d1", "stage").querySelector<HTMLElement>(
      '[data-slot="editable-cell-display"]',
    )!,
  );
  await expect
    .poll(() => cellAt("d1", "stage").querySelector("input"))
    .not.toBeNull();
});

test("cells mode: Shift+Space a row, Ctrl+Space a column, ⌘/Ctrl+A all, Escape back to one cell", async () => {
  await render(cellsGrid());
  cellAt("d2", "stage").focus();
  await userEvent.keyboard("{Shift>} {/Shift}");
  expect(inRange()).toEqual(["d2:name", "d2:stage", "d2:amount"]);
  await userEvent.keyboard("{Control>} {/Control}");
  expect(inRange()).toEqual(["d1:stage", "d2:stage", "d3:stage"]);
  await userEvent.keyboard("{Control>}a{/Control}");
  expect(inRange()).toHaveLength(9);
  await userEvent.keyboard("{Escape}");
  expect(inRange()).toEqual(["d2:stage"]);
});

test("copy writes the range as TSV and HTML; only the loaded rows", async () => {
  await render(cellsGrid());
  cellAt("d1", "name").focus();
  await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowRight}{/Shift}");
  const event = clipboardEvent("copy");
  cellAt("d2", "stage").dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  expect(event.clipboardData!.getData("text/plain")).toBe(
    "Acme\tOpen\nGlobex\tWon",
  );
  expect(event.clipboardData!.getData("text/html")).toContain(
    "<td>Globex</td>",
  );
});

test("paste: one batch to onCellsCommit, typed through parse, read-only cells skipped and counted", async () => {
  const onCellsCommit = vi.fn(async (changes: unknown[]) =>
    changes.map(() => ({
      status: "ok" as const,
      value: null,
      version: 1,
      changeId: "c",
    })),
  );
  const screen = await render(
    cellsGrid({
      onCellsCommit,
      columns: [
        { key: "name", header: "Name", editable: { type: "text" } },
        { key: "stage", header: "Stage" },
        {
          key: "amount",
          header: "Amount",
          parse: (cell) => cell.number ?? Number(cell.text),
        },
      ],
    }),
  );
  cellAt("d1", "name").focus();
  cellAt("d1", "name").dispatchEvent(
    clipboardEvent("paste", { "text/plain": "Zed\tWon\t12\nYak\tLost\t7" }),
  );
  await expect.poll(() => onCellsCommit.mock.calls.length).toBe(1);
  expect(onCellsCommit.mock.calls[0]![0]).toEqual([
    { rowId: "d1", key: "name", value: "Zed", previous: "Acme" },
    { rowId: "d1", key: "amount", value: 12, previous: 300 },
    { rowId: "d2", key: "name", value: "Yak", previous: "Globex" },
    { rowId: "d2", key: "amount", value: 7, previous: 100 },
  ]);
  // The pasted block becomes the range; the result is announced.
  expect(inRange()).toHaveLength(6);
  await expect
    .poll(() => statusText(screen.container))
    .toContain("Pasted 4 cells · 2 skipped");
});

test("paste: one value fills the range; rows past the last loaded row go to onPasteOverflow", async () => {
  const onCellsCommit = vi.fn(async (changes: unknown[]) =>
    changes.map(() => ({ status: "invalid" as const, reason: "x" })),
  );
  const onPasteOverflow = vi.fn();
  await render(cellsGrid({ onCellsCommit, onPasteOverflow }));
  cellAt("d1", "stage").focus();
  await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowDown}{/Shift}");
  cellAt("d3", "stage").dispatchEvent(
    clipboardEvent("paste", { "text/plain": "Won" }),
  );
  await expect.poll(() => onCellsCommit.mock.calls.length).toBe(1);
  expect(onCellsCommit.mock.calls[0]![0]).toHaveLength(3);
  cellAt("d3", "stage").focus();
  await userEvent.keyboard("{Escape}");
  cellAt("d3", "stage").dispatchEvent(
    clipboardEvent("paste", { "text/plain": "a\nb\nc" }),
  );
  await expect.poll(() => onPasteOverflow.mock.calls.length).toBe(1);
  expect(onPasteOverflow.mock.calls[0]![0]).toEqual({
    matrix: [[{ text: "b" }], [{ text: "c" }]],
    keys: ["stage"],
    afterRowId: "d3",
  });
});

test("a paste into an open editor is the editor's; Delete clears the range in one batch", async () => {
  const onCellsCommit = vi.fn(async (changes: unknown[]) =>
    changes.map(() => ({
      status: "ok" as const,
      value: null,
      version: 1,
      changeId: "c",
    })),
  );
  await render(cellsGrid({ onCellsCommit }));
  cellAt("d1", "name").focus();
  await userEvent.keyboard("{F2}");
  const field = document.querySelector("input")!;
  field.dispatchEvent(clipboardEvent("paste", { "text/plain": "x\ty" }));
  expect(onCellsCommit).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}{Delete}");
  await expect.poll(() => onCellsCommit.mock.calls.length).toBe(1);
  expect(onCellsCommit.mock.calls[0]![0]).toEqual([
    { rowId: "d1", key: "name", value: null, previous: "Acme" },
    { rowId: "d1", key: "stage", value: null, previous: "Open" },
  ]);
});

test("⌘/Ctrl+D fills down through the range; undo and redo keys reach the host", async () => {
  const onFill = vi.fn();
  const onUndo = vi.fn();
  const onRedo = vi.fn();
  await render(cellsGrid({ onFill, onUndo, onRedo }));
  cellAt("d1", "stage").focus();
  await userEvent.keyboard(
    "{Shift>}{ArrowDown}{ArrowDown}{/Shift}{Control>}d{/Control}",
  );
  expect(onFill).toHaveBeenCalledWith({
    source: { rowIds: ["d1"], keys: ["stage"] },
    target: { rowIds: ["d2", "d3"], keys: ["stage"] },
    series: false,
  });
  await userEvent.keyboard(
    "{Control>}z{/Control}{Control>}{Shift>}z{/Shift}{/Control}{Control>}y{/Control}",
  );
  expect(onUndo).toHaveBeenCalledTimes(1);
  expect(onRedo).toHaveBeenCalledTimes(2);
  // The range's bottom-right cell carries the fill handle.
  expect(
    cellAt("d3", "stage").querySelector('[data-slot="data-grid-fill-handle"]'),
  ).not.toBeNull();
});

test("the fill handle drags down and reports the rows it covered; Alt continues a series", async () => {
  const onFill = vi.fn();
  await render(cellsGrid({ onFill }));
  await userEvent.click(cellAt("d1", "amount"));
  const handle = cellAt("d1", "amount").querySelector<HTMLElement>(
    '[data-slot="data-grid-fill-handle"]',
  )!;
  handle.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 3 }),
  );
  const target = cellAt("d3", "amount").getBoundingClientRect();
  window.dispatchEvent(
    new PointerEvent("pointermove", {
      pointerId: 3,
      clientX: target.left + 4,
      clientY: target.top + 4,
    }),
  );
  await expect
    .poll(() => cellAt("d2", "amount").hasAttribute("data-fill-target"))
    .toBe(true);
  window.dispatchEvent(
    new PointerEvent("pointerup", { pointerId: 3, altKey: true }),
  );
  expect(onFill).toHaveBeenCalledWith({
    source: { rowIds: ["d1"], keys: ["amount"] },
    target: { rowIds: ["d2", "d3"], keys: ["amount"] },
    series: true,
  });
});

test("a remote change pulses its cell, shows its author, and is announced only when focused", async () => {
  const at = Date.now();
  const screen = await render(cellsGrid());
  cellAt("d2", "stage").focus();
  await screen.rerender(
    cellsGrid({
      remoteChanges: new Map([
        [
          gridCellKey("d2", "stage"),
          {
            by: <span>AR</span>,
            at,
            announcement: "Asha changed Stage to Won",
          },
        ],
        [
          gridCellKey("d1", "name"),
          { by: <span>BK</span>, at, announcement: "Ben changed Name" },
        ],
      ]),
    }),
  );
  expect(cellAt("d2", "stage").querySelector(".motion-flash")).not.toBeNull();
  expect(
    cellAt("d2", "stage").querySelector('[data-slot="data-grid-remote"]')
      ?.textContent,
  ).toBe("AR");
  await expect
    .poll(() => statusText(screen.container))
    .toContain("Asha changed Stage to Won");
  expect(statusText(screen.container)).not.toContain("Ben changed");
  // The cue is brief.
  await expect
    .poll(
      () =>
        cellAt("d2", "stage").querySelector('[data-slot="data-grid-remote"]'),
      {
        timeout: 3000,
      },
    )
    .toBeNull();
});

test("IME: a composing Shift+Arrow never extends the range", async () => {
  await render(cellsGrid());
  const cell = cellAt("d1", "name");
  cell.focus();
  cell.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "ArrowDown",
      shiftKey: true,
      bubbles: true,
      isComposing: true,
    }),
  );
  expect(inRange()).toEqual([]);
});

test("cells mode: after an edit's Enter moves down, Delete clears the new cell, not the old one", async () => {
  const onCellsCommit = vi.fn(async (changes: unknown[]) =>
    changes.map(() => ({
      status: "ok" as const,
      value: null,
      version: 1,
      changeId: "c",
    })),
  );
  await render(cellsGrid({ onCellsCommit, onCellCommit: () => {} }));
  await userEvent.click(cellAt("d1", "name"));
  await userEvent.keyboard("{F2}x{Enter}");
  await expect.poll(() => activeCell()?.dataset.gridRow).toBe("d2");
  await userEvent.keyboard("{Delete}");
  await expect.poll(() => onCellsCommit.mock.calls.length).toBe(1);
  expect(onCellsCommit.mock.calls[0]![0]).toEqual([
    { rowId: "d2", key: "name", value: null, previous: "Globex" },
  ]);
});

test("cells mode: a fill leaves read-only columns out; a failed batch is announced, not thrown", async () => {
  const onFill = vi.fn();
  const onCellsCommit = vi.fn(async () => {
    throw new Error("offline");
  });
  const screen = await render(
    cellsGrid({
      onFill,
      onCellsCommit,
      columns: [
        { key: "name", header: "Name", editable: { type: "text" } },
        { key: "stage", header: "Stage" },
      ],
    }),
  );
  cellAt("d1", "name").focus();
  await userEvent.keyboard(
    "{Shift>}{ArrowRight}{ArrowDown}{/Shift}{Control>}d{/Control}",
  );
  expect(onFill).toHaveBeenCalledWith({
    source: { rowIds: ["d1"], keys: ["name", "stage"] },
    target: { rowIds: ["d2"], keys: ["name"] },
    series: false,
  });
  await userEvent.keyboard("{Delete}");
  await expect
    .poll(() => statusText(screen.container))
    .toContain("Couldn't save — nothing changed");
});

test("cells mode: a cancelled fill drag reports nothing, even on a later release", async () => {
  const onFill = vi.fn();
  await render(cellsGrid({ onFill }));
  await userEvent.click(cellAt("d1", "amount"));
  const handle = cellAt("d1", "amount").querySelector<HTMLElement>(
    '[data-slot="data-grid-fill-handle"]',
  )!;
  handle.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 7 }),
  );
  const target = cellAt("d3", "amount").getBoundingClientRect();
  window.dispatchEvent(
    new PointerEvent("pointermove", {
      pointerId: 7,
      clientX: target.left + 4,
      clientY: target.top + 4,
    }),
  );
  window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 7 }));
  window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 7 }));
  expect(onFill).not.toHaveBeenCalled();
  expect(cellAt("d2", "amount").hasAttribute("data-fill-target")).toBe(false);
});

test("cells mode: a parse column is writable to assistive technology; a fill drag leaves the range alone", async () => {
  const onFill = vi.fn();
  await render(cellsGrid({ onFill }));
  expect(cellAt("d1", "amount").hasAttribute("aria-readonly")).toBe(false);
  await userEvent.click(cellAt("d1", "amount"));
  const handle = cellAt("d1", "amount").querySelector<HTMLElement>(
    '[data-slot="data-grid-fill-handle"]',
  )!;
  handle.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 9 }),
  );
  cellAt("d3", "amount").dispatchEvent(
    new PointerEvent("pointerover", {
      bubbles: true,
      buttons: 1,
      pointerId: 9,
    }),
  );
  window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 9 }));
  expect(inRange()).toEqual(["d1:amount"]);
});

test("readOnlyHint: a click only selects the cell, a double-click anywhere in it edits, and the keyboard is unchanged", async () => {
  await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        { key: "name", header: "Name", minWidth: 10 },
        {
          key: "stage",
          header: "Stage",
          minWidth: 10,
          width: 300,
          readOnlyHint: true,
          editable: {
            type: "custom",
            render: ({ value, seed, commit, cancel }) => (
              <input
                aria-label="Stage"
                autoFocus
                defaultValue={seed ?? value}
                onKeyDown={(event) => {
                  if (event.key === "Enter")
                    commit(event.currentTarget.value, "down");
                  if (event.key === "Escape") cancel();
                }}
              />
            ),
          },
        },
        { key: "amount", header: "Amount", minWidth: 10 },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      onCellCommit={() => {}}
    />,
  );
  const cell = (row: string, key: string) =>
    document.querySelector<HTMLElement>(
      `[data-grid-row="${row}"][data-grid-key="${key}"]`,
    )!;
  const editor = () => document.querySelector('input[aria-label="Stage"]');
  const focused = () => {
    const at = (
      document.activeElement as HTMLElement | null
    )?.closest<HTMLElement>("[data-grid-row]");
    return `${at?.dataset.gridRow}:${at?.dataset.gridKey}`;
  };
  const value = () =>
    cell("d1", "stage").querySelector<HTMLElement>(
      '[data-slot="editable-cell-display"]',
    )!;

  // On the value: a click opens nothing and leaves the keys with the cell, a double-click opens it.
  await userEvent.click(value());
  expect(editor()).toBeNull();
  await userEvent.keyboard("7");
  await expect.poll(() => (editor() as HTMLInputElement)?.value).toBe("7");
  await userEvent.keyboard("{Escape}");
  await expect.poll(editor).toBeNull();
  await userEvent.dblClick(value());
  await expect.poll(editor).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(editor).toBeNull();

  // Beside the value: the display is only as wide as its text.
  await userEvent.dblClick(cell("d1", "stage"), {
    position: { x: 280, y: 10 },
  });
  await expect.poll(editor).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(editor).toBeNull();
  await expect.poll(focused).toBe("d1:stage");

  // Arrows pass through the cell, and Enter, F2 and typing open it as on any editable cell.
  await userEvent.keyboard("{ArrowRight}");
  expect(focused()).toBe("d1:amount");
  await userEvent.keyboard("{ArrowLeft}");
  expect(focused()).toBe("d1:stage");
  await userEvent.keyboard("{Enter}");
  await expect.poll(editor).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(editor).toBeNull();
  await expect.poll(focused).toBe("d1:stage");
  await userEvent.keyboard("{F2}");
  await expect.poll(editor).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(editor).toBeNull();
  await expect.poll(focused).toBe("d1:stage");
  await userEvent.keyboard("W");
  await expect
    .poll(() => (editor() as HTMLInputElement | null)?.value)
    .toBe("W");
  await userEvent.keyboard("{Escape}");
  await expect.poll(editor).toBeNull();

  // A tap opens it, on the value or beside it: a touch screen has no double-click to rely on.
  const tap = (node: Element) => {
    node.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" }),
    );
    node.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
  };
  tap(value());
  await expect.poll(editor).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(editor).toBeNull();
  tap(cell("d2", "stage"));
  await expect.poll(editor).not.toBeNull();
});

test("readOnlyHint: a date column keeps its own trigger, and the cell neither opens nor loses the keyboard", async () => {
  await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        { key: "name", header: "Name", minWidth: 10 },
        {
          key: "stage",
          header: "Due",
          minWidth: 10,
          width: 300,
          readOnlyHint: true,
          editable: { type: "date" },
        },
        { key: "amount", header: "Amount", minWidth: 10 },
      ]}
      data={[{ ...DEALS[0]!, stage: "2026-10-14" }]}
      getRowId={(d) => d.id}
      onCellCommit={() => {}}
    />,
  );
  const cell = document.querySelector<HTMLElement>(
    '[data-grid-row="d1"][data-grid-key="stage"]',
  )!;
  await userEvent.dblClick(cell, { position: { x: 280, y: 10 } });
  expect(cell.hasAttribute("data-editing")).toBe(false);
  cell.focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect
    .poll(() =>
      (document.activeElement as HTMLElement).getAttribute("data-grid-key"),
    )
    .toBe("amount");
});

test("readOnlyHint: a double-click on the fill handle is the handle's, not the cell's", async () => {
  await render(
    <DataGrid
      aria-label="Deals"
      selectionMode="cells"
      columns={[
        {
          key: "stage",
          header: "Stage",
          minWidth: 10,
          readOnlyHint: true,
          editable: { type: "text" },
        },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      onCellCommit={() => {}}
      onCellsCommit={async () => []}
      onFill={() => {}}
    />,
  );
  const cell = document.querySelector<HTMLElement>(
    '[data-grid-row="d1"][data-grid-key="stage"]',
  )!;
  cell.focus();
  await expect
    .poll(() => cell.querySelector('[data-slot="data-grid-fill-handle"]'))
    .not.toBeNull();
  cell
    .querySelector('[data-slot="data-grid-fill-handle"]')!
    .dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(cell.hasAttribute("data-editing")).toBe(false);
});

test("a custom editor gets the typed seed, and commit with a move steps the grid on", async () => {
  const onCellCommit = vi.fn();
  await render(
    <DataGrid
      aria-label="Deals"
      columns={[
        { key: "name", header: "Name", minWidth: 10 },
        {
          key: "stage",
          header: "Stage",
          minWidth: 10,
          editable: {
            type: "custom",
            render: ({ value, seed, commit }) => (
              <input
                aria-label="Stage"
                autoFocus
                defaultValue={seed ?? value}
                onKeyDown={(event) => {
                  if (event.key === "Enter")
                    commit(event.currentTarget.value, "down");
                  if (event.key === "Tab") {
                    event.preventDefault();
                    commit(
                      event.currentTarget.value,
                      event.shiftKey ? "left" : "right",
                    );
                  }
                }}
              />
            ),
          },
        },
        { key: "amount", header: "Amount", minWidth: 10 },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      onCellCommit={onCellCommit}
    />,
  );
  const focused = () => {
    const cell = (
      document.activeElement as HTMLElement | null
    )?.closest<HTMLElement>("[data-grid-row]");
    return `${cell?.dataset.gridRow}:${cell?.dataset.gridKey}`;
  };
  (
    document.querySelector('[data-slot="data-grid-cell"]') as HTMLElement
  ).focus();
  await userEvent.keyboard("{ArrowRight}");
  // Type-to-edit: the key that opened the editor is its seed, not lost.
  await userEvent.keyboard("W");
  const input = document.querySelector(
    'input[aria-label="Stage"]',
  ) as HTMLInputElement;
  expect(input.value).toBe("W");
  await userEvent.keyboard("on{Enter}");
  expect(onCellCommit).toHaveBeenLastCalledWith(DEALS[0], "stage", "Won");
  await expect.poll(focused).toBe("d2:stage");

  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard("{Tab}");
  await expect.poll(focused).toBe("d2:amount");
  // An unchanged commit only closes and moves.
  expect(onCellCommit).toHaveBeenCalledTimes(1);
});

test("an unhovered header's menu chevron still opens the menu on a plain click", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns({
        headerMenu: <DropdownMenuItem>Hide field</DropdownMenuItem>,
      })}
      data={DEALS}
      getRowId={(d) => d.id}
    />,
  );
  // No pointer reached it: the click comes from a script or a switch device.
  const chevrons = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="data-grid-head-menu"]',
  );
  chevrons[chevrons.length - 1]!.click();
  await expect
    .element(screen.getByRole("menuitem", { name: "Hide field" }))
    .toBeInTheDocument();
});

type HeadRow = { id: string; name: string; text: string };
const HEAD_ROWS: HeadRow[] = [{ id: "r1", name: "Acme", text: "x" }];

test("an open header menu locks the grid like an editing cell", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const cols: DataGridColumn<HeadRow>[] = [
    {
      key: "name",
      header: "Name",
      width: 200,
      frozen: true,
      headerMenu: <DropdownMenuItem>Hide</DropdownMenuItem>,
    },
    { key: "text", header: "Text", width: 160 },
  ];
  const screen = await render(
    <div style={{ width: 800 }}>
      <DataGrid
        aria-label="T"
        columns={cols}
        data={HEAD_ROWS}
        getRowId={(r) => r.id}
        maxHeight="200px"
      />
    </div>,
  );
  const lock = () =>
    document.querySelector('[data-slot="floating-cell-editor-lock"]');
  expect(lock()).toBeNull();
  await expect
    .poll(() =>
      screen.container.querySelector('[data-slot="data-grid-head-menu"]'),
    )
    .not.toBeNull();
  screen.container
    .querySelector<HTMLElement>('[data-slot="data-grid-head-menu"]')!
    .click();
  await expect
    .element(screen.getByRole("menuitem", { name: "Hide" }))
    .toBeInTheDocument();
  expect(lock()).not.toBeNull();
  const cell = screen.container
    .querySelectorAll<HTMLElement>('[data-slot="data-grid-cell"]')[1]!
    .getBoundingClientRect();
  const hit = document.elementFromPoint(
    cell.left + cell.width / 2,
    cell.top + cell.height / 2,
  );
  expect(hit).toBe(lock());
  const wheel = new WheelEvent("wheel", {
    deltaY: 100,
    bubbles: true,
    cancelable: true,
  });
  lock()!.dispatchEvent(wheel);
  expect(wheel.defaultPrevented).toBe(true);
  await new Promise((r) => setTimeout(r, 400));
  // A real press on a cell under the lock only closes the menu: the cell is not made current.
  const under = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="data-grid-cell"]',
  )[1]!;
  await userEvent.click(under, { position: { x: 20, y: 10 }, force: true });
  await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull();
  expect(lock()).toBeNull();
  expect(under.hasAttribute("data-current-cell")).toBe(false);
  // With the lock gone, the next press reaches the cell.
  await userEvent.click(under, { position: { x: 20, y: 10 }, force: true });
  await expect.poll(() => under.hasAttribute("data-current-cell")).toBe(true);
});

test("a resting custom-editor cell announces the host's first status, and a widget focused inside it keeps focus", async () => {
  const cols: DataGridColumn<Deal>[] = [
    {
      key: "name",
      header: "Name",
      render: (d) => (
        <a href={`#${d.id}`} data-testid={`link-${d.id}`}>
          {d.name}
        </a>
      ),
      editable: { type: "custom", render: () => null },
    },
    { key: "stage", header: "Stage" },
  ];
  function Grid({ saving }: { saving: boolean }) {
    return (
      <DataGrid
        aria-label="Deals"
        columns={cols}
        data={DEALS}
        getRowId={(d) => d.id}
        cellStatus={(rowId, key) =>
          saving && rowId === "d2" && key === "name" ? "saving" : "idle"
        }
      />
    );
  }
  const screen = await render(<Grid saving={false} />);
  const cell = () => cellAt("d2", "name");
  expect(cell().querySelector("[data-rest]")).not.toBeNull();
  cell().focus();
  await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
  expect(document.activeElement?.getAttribute("data-testid")).toBe("link-d2");
  await screen.rerender(<Grid saving />);
  // The full cell took over, said so through the grid's region, and the link kept focus.
  expect(cell().querySelector("[data-rest]")).toBeNull();
  await expect.poll(() => statusText(screen.container)).toContain("Saving");
  expect(document.activeElement?.getAttribute("data-testid")).toBe("link-d2");
});

/* ── W1-DS1: open rows, the active row, imperative actions, fill, cards ─────────────────────── */

const fixedColumns = (): DataGridColumn<Deal>[] => [
  { key: "name", header: "Name", width: 200, editable: { type: "text" } },
  { key: "stage", header: "Stage", width: 120 },
  { key: "amount", header: "Amount", width: 100, numeric: true },
];

test("onRowOpen: an Open button ends the primary cell; Space on a cell and Enter on the row header open the row", async () => {
  const onRowOpen = vi.fn();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={fixedColumns()}
      data={DEALS}
      getRowId={(d) => d.id}
      getRowLabel={(d) => d.name}
      onRowOpen={onRowOpen}
      columnPicker={false}
    />,
  );
  const open = screen.getByRole("button", { name: "Open Globex" });
  await expect.element(open).toBeInTheDocument();
  // One tab stop for the grid: the button is reached from the row, never tabbed to.
  expect(open.element().getAttribute("tabindex")).toBe("-1");
  // It sits in the primary cell (the row header), after the value.
  const rowHeader = open.element().closest('[role="rowheader"]')!;
  expect(rowHeader.getAttribute("data-grid-key")).toBe("name");
  (open.element() as HTMLElement).click();
  expect(onRowOpen).toHaveBeenLastCalledWith(
    "d2",
    expect.objectContaining({ index: 1 }),
  );
  // Space on any of the row's cells.
  const stage = screen.container.querySelector<HTMLElement>(
    '[data-grid-row="d3"][data-grid-key="stage"]',
  )!;
  stage.focus();
  await userEvent.keyboard(" ");
  expect(onRowOpen).toHaveBeenLastCalledWith(
    "d3",
    expect.objectContaining({ index: 2 }),
  );
  // Enter on the row header opens; F2 still edits it.
  const name = screen.container.querySelector<HTMLElement>(
    '[data-grid-row="d1"][data-grid-key="name"]',
  )!;
  name.focus();
  await userEvent.keyboard("{Enter}");
  expect(onRowOpen).toHaveBeenLastCalledWith(
    "d1",
    expect.objectContaining({ index: 0 }),
  );
  expect(name.hasAttribute("data-editing")).toBe(false);
  name.focus();
  await userEvent.keyboard("{F2}");
  await expect.poll(() => name.hasAttribute("data-editing")).toBe(true);
  expect(onRowOpen).toHaveBeenCalledTimes(3);
  await userEvent.keyboard("{Escape}");
});

test("onRowOpen: one row shows its Open button at a time, the pointer's before the focus's before the open row's", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={fixedColumns()}
      data={DEALS}
      getRowId={(d) => d.id}
      onRowOpen={() => {}}
      activeRowId="d1"
      columnPicker={false}
    />,
  );
  const cell = (row: string) =>
    screen.container.querySelector<HTMLElement>(
      `[data-grid-row="${row}"][data-grid-key="stage"]`,
    )!;
  const shown = () =>
    [
      ...screen.container.querySelectorAll('[data-slot="data-grid-row-open"]'),
    ].flatMap((button) =>
      getComputedStyle(button).opacity === "0"
        ? []
        : [button.closest("[data-row-id]")!.getAttribute("data-row-id")],
    );
  await expect.poll(shown).toEqual(["d1"]);
  cell("d2").focus();
  await expect.poll(shown).toEqual(["d2"]);
  await userEvent.hover(cell("d3"));
  await expect.poll(shown).toEqual(["d3"]);
  await userEvent.unhover(cell("d3"));
  await expect.poll(shown).toEqual(["d2"]);
});

test("without onRowOpen there is no Open button and Enter on the primary cell edits", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={fixedColumns()}
      data={DEALS}
      getRowId={(d) => d.id}
      columnPicker={false}
    />,
  );
  expect(
    screen.container.querySelector('[data-slot="data-grid-row-open"]'),
  ).toBeNull();
  const name = screen.container.querySelector<HTMLElement>(
    '[data-grid-row="d1"][data-grid-key="name"]',
  )!;
  name.focus();
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => name.hasAttribute("data-editing")).toBe(true);
});

test("activeRowId marks the open row; actionsRef walks the display order and focuses a cell", async () => {
  const actions = React.createRef<import("./data-grid").DataGridActions>();
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      sort={[{ key: "amount", direction: "asc" }]}
      activeRowId="d3"
      actionsRef={actions}
    />,
  );
  const active = screen.container.querySelectorAll("[data-peek-active]");
  expect(active).toHaveLength(1);
  expect(active[0]!.getAttribute("data-row-id")).toBe("d3");
  // Sorted by amount: Globex 100, Initech 200, Acme 300.
  expect(actions.current!.getRowOrder()).toEqual(["d2", "d3", "d1"]);
  actions.current!.focusCell("d1", "stage");
  await expect
    .poll(() => {
      const cell = document.activeElement as HTMLElement | null;
      return `${cell?.dataset.gridRow}:${cell?.dataset.gridKey}`;
    })
    .toBe("d1:stage");
  expect(
    (document.activeElement as HTMLElement).hasAttribute("data-current-cell"),
  ).toBe(true);
});

test("selectionActions docks the selection bar; Clear empties the selection", async () => {
  const restore = injectGridMirror();
  onTestFinished(restore);
  function Selecting() {
    const [selected, setSelected] = React.useState<Set<string>>(new Set());
    return (
      <DataGrid
        aria-label="Deals"
        columns={columns()}
        data={DEALS}
        getRowId={(d) => d.id}
        getRowLabel={(d) => d.name}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
        selectionActions={() => <Button>Archive</Button>}
      />
    );
  }
  const screen = await render(<Selecting />);
  (
    screen
      .getByRole("checkbox", { name: "Select Globex" })
      .element() as HTMLElement
  ).click();
  await expect
    .element(screen.getByText("1 selected").first())
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Archive" }))
    .toBeInTheDocument();
  (
    screen
      .getByRole("button", { name: "Clear selection" })
      .element() as HTMLElement
  ).click();
  await expect
    .poll(() =>
      screen
        .getByRole("checkbox", { name: "Select Globex" })
        .element()
        .getAttribute("aria-checked"),
    )
    .toBe("false");
});

test("embedded: a block footer calls onNewRow; a count shows only while rows are left out", async () => {
  const onNewRow = vi.fn();
  const screen = await render(
    <DataGrid
      embedded
      aria-label="Deals block"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      footer={{ onNewRow, newRowLabel: "Add deal", shown: 3, total: 3 }}
    />,
  );
  (
    screen.getByRole("button", { name: "Add deal" }).element() as HTMLElement
  ).click();
  expect(onNewRow).toHaveBeenCalledTimes(1);
  expect(
    screen.container.querySelector('[data-slot="data-grid-row-count"]'),
  ).toBeNull();
});

test("readOnly: cells never edit, no add-field column or New row; rows still open", async () => {
  const onCellCommit = vi.fn();
  const onRowOpen = vi.fn();
  const screen = await render(
    <DataGrid
      embedded
      readOnly
      aria-label="Deals block"
      columns={fixedColumns()}
      data={DEALS}
      getRowId={(d) => d.id}
      getRowLabel={(d) => d.name}
      onCellCommit={onCellCommit}
      onRowOpen={onRowOpen}
      headerTrailing={(focus) => (
        <Button size="icon-sm" aria-label="Add field" {...focus}>
          +
        </Button>
      )}
      footer={{ onNewRow: () => {}, shown: 3, total: 10 }}
    />,
  );
  const root = screen.container.querySelector<HTMLElement>(
    '[data-slot="data-grid"]',
  )!;
  expect(root.hasAttribute("data-read-only")).toBe(true);
  expect(screen.container.querySelector('[aria-label="Add field"]')).toBeNull();
  expect(
    screen.container.querySelector('[data-slot="data-grid-new-row"]'),
  ).toBeNull();
  await expect.element(screen.getByText("3 of 10")).toBeInTheDocument();
  const name = screen.container.querySelector<HTMLElement>(
    '[data-grid-row="d1"][data-grid-key="name"]',
  )!;
  name.focus();
  await userEvent.keyboard("{F2}");
  await userEvent.keyboard("x");
  expect(name.hasAttribute("data-editing")).toBe(false);
  expect(onCellCommit).not.toHaveBeenCalled();
  (
    screen.getByRole("button", { name: "Open Globex" }).element() as HTMLElement
  ).click();
  expect(onRowOpen).toHaveBeenLastCalledWith(
    "d2",
    expect.objectContaining({ index: 1 }),
  );
});

test("a group's totals: each under its column, frozen ones too, a long name cut before them; New row only where the grid can be edited", async () => {
  const cleanup = sizeViewport(300, 800);
  const rows = wideRows(4, 4);
  const onAddRow = vi.fn();
  const grid = (props: Partial<React.ComponentProps<typeof DataGrid>>) => (
    <DataGrid
      aria-label="Grouped"
      columns={wideColumns(4)}
      data={rows}
      getRowId={(row) => (row as { id: string }).id}
      sortMode="manual"
      sections={[
        {
          id: "a",
          label: "Waiting for the supplier to reply before we can go on",
          rowIds: rows.map((r) => r.id),
          totals: { c1: "11", c2: "22", c3: "33" },
          onAddRow,
        },
      ]}
      columnPicker={false}
      {...(props as object)}
    />
  );
  try {
    const screen = await render(grid({ frozenColumns: 2, maxRows: 4 }));
    const root = screen.getByRole("grid").element();
    const totals = () => [
      ...root.querySelectorAll<HTMLElement>(
        "[data-slot=data-grid-group-total]",
      ),
    ];
    expect(totals().map((cell) => cell.textContent)).toEqual([
      "11",
      "22",
      "33",
    ]);
    for (const cell of totals()) {
      const head = root.querySelector(
        `[role=columnheader][aria-colindex="${cell.getAttribute("aria-colindex")}"]`,
      )!;
      expect(cell.getBoundingClientRect().left).toBeCloseTo(
        head.getBoundingClientRect().left,
        0,
      );
    }
    const name = root.querySelector("[data-slot=section-toggle]")!;
    expect(name.getBoundingClientRect().right).toBeLessThanOrEqual(
      totals()[0]!.getBoundingClientRect().left + 1,
    );
    await screen.getByRole("button", { name: "New row" }).click();
    expect(onAddRow).toHaveBeenCalledOnce();
    await screen.rerender(grid({ frozenColumns: 2, readOnly: true }));
    expect(root.querySelector("[data-slot=data-grid-group-add]")).toBeNull();
  } finally {
    cleanup();
  }
});

test("maxRows keeps the first rows in display order — host sections included — and drops what follows", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns()}
      data={DEALS}
      getRowId={(d) => d.id}
      maxRows={2}
      sections={[
        { id: "won", label: "Won", rowIds: ["d2"] },
        { id: "open", label: "Open", rowIds: ["d1", "d3"] },
      ]}
    />,
  );
  const rowIds = Array.from(
    screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="data-grid-row"]',
    ),
  ).map((row) => row.dataset.rowId);
  // Won's d2 first (the sections' order), then Open's d1 — never d1 first because data says so.
  expect(rowIds).toEqual(["d2", "d1"]);
});

test("readOnly turning on mid-edit cancels the edit and hands focus back to the cell", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={fixedColumns()}
      data={DEALS}
      getRowId={(d) => d.id}
    />,
  );
  const name = () =>
    screen.container.querySelector<HTMLElement>(
      '[data-grid-row="d1"][data-grid-key="name"]',
    )!;
  name().focus();
  await userEvent.keyboard("{F2}");
  await expect.poll(() => name().hasAttribute("data-editing")).toBe(true);
  await screen.rerender(
    <DataGrid
      aria-label="Deals"
      columns={fixedColumns()}
      data={DEALS}
      getRowId={(d) => d.id}
      readOnly
    />,
  );
  await expect.poll(() => name().hasAttribute("data-editing")).toBe(false);
  await expect.poll(() => document.activeElement).toBe(name());
  // The grid's keys work again.
  await userEvent.keyboard("{ArrowRight}");
  await expect
    .poll(() => (document.activeElement as HTMLElement).dataset.gridKey)
    .toBe("stage");
});

test('editing="floating" keeps the cell\'s display and floats a custom editor over it, locked; a dismissing editor cancels on a press outside', async () => {
  const cancelled = vi.fn();
  const grid = (editing: "inline" | "floating", dismissOnPress = false) => (
    <DataGrid
      aria-label="Deals"
      editing={editing}
      columns={[
        { key: "name", header: "Name", minWidth: 10 },
        {
          key: "stage",
          header: "Stage",
          minWidth: 10,
          render: (row) => <span data-testid="stage-tag">{row.stage} tag</span>,
          editable: {
            type: "custom",
            floating: { size: "text", dismissOnPress },
            render: ({ row, cancel }) => (
              <button
                type="button"
                onClick={() => {
                  cancelled();
                  cancel();
                }}
              >
                Editing {row.name}
              </button>
            ),
          },
        },
      ]}
      data={DEALS}
      getRowId={(d) => d.id}
      onCellCommit={() => {}}
    />
  );
  const open = async () => {
    const firstCell = document.querySelector(
      '[data-slot="data-grid-cell"]',
    ) as HTMLElement;
    firstCell.focus();
    await userEvent.keyboard("{ArrowRight}{Enter}");
  };
  const lock = () =>
    document.querySelector('[data-slot="floating-cell-editor-lock"]');
  // Inline (the default): no lock, the editor replaces the cell's content.
  const screen = await render(grid("inline"));
  await expect
    .poll(
      () => document.querySelectorAll('[data-slot="data-grid-cell"]').length,
    )
    .toBeGreaterThan(0);
  await open();
  await expect.element(screen.getByText("Editing Acme")).toBeVisible();
  expect(lock()).toBeNull();
  await userEvent.keyboard("{Escape}");
  // Floating: the display stays, the editor opens over it with the page locked behind.
  await screen.rerender(grid("floating", true));
  await open();
  await expect.element(screen.getByText("Editing Acme")).toBeVisible();
  expect(lock()).not.toBeNull();
  expect(screen.getByTestId("stage-tag").first().element().textContent).toBe(
    "Open tag",
  );
  // A press on the lock outside the settle window cancels (this editor has no commit on leaving).
  await new Promise((resolve) => setTimeout(resolve, 400));
  lock()!.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  expect(cancelled).not.toHaveBeenCalled();
  await expect.poll(lock).toBeNull();
});

test("D24: a sort set without onSortChange shows read-only — the glyph and aria-sort, no sort button", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Deals"
      columns={columns({ sortable: true })}
      data={DEALS}
      getRowId={(d) => d.id}
      sort={[{ key: "stage", direction: "asc" }]}
    />,
  );
  const head = await vi.waitFor(() => {
    const el = screen.container.querySelector<HTMLElement>(
      '[data-slot="data-grid-head"][data-grid-key="stage"]',
    );
    if (!el) throw new Error("no head");
    return el;
  });
  expect(head.getAttribute("aria-sort")).toBe("ascending");
  expect(
    head.querySelector('[data-slot="data-grid-head-sort"]'),
  ).not.toBeNull();
  expect(
    screen.container.querySelector('[data-slot="data-table-sort"]'),
  ).toBeNull();
});

test('phoneLayout="rows": the code and one value under the title, one at the end; a long press selects, a tap opens or, while selecting, toggles', async () => {
  const onRowOpen = vi.fn();
  function Phone() {
    const [selected, setSelected] = React.useState<Set<string>>(new Set());
    return (
      <div style={{ width: 358 }}>
        <DataGrid
          aria-label="Deals"
          phoneLayout="rows"
          rowCode={(deal) => `D-${deal.id}`}
          columns={[
            { key: "name", header: "Name" },
            { key: "stage", header: "Stage" },
            {
              key: "amount",
              header: "Amount",
              render: (deal) => (deal.amount > 100 ? deal.amount : null),
            },
          ]}
          data={DEALS}
          getRowId={(deal) => deal.id}
          getRowLabel={(deal) => deal.name}
          onRowOpen={onRowOpen}
          selectable
          selectedIds={selected}
          onSelectionChange={setSelected}
        />
      </div>
    );
  }
  const screen = await render(<Phone />);
  const parts = (row: Element) =>
    ["title", "line", "end"].map(
      (part) =>
        row.querySelector(`[data-slot="data-grid-card-${part}"]`)!.textContent,
    );
  await expect
    .poll(() =>
      [...document.querySelectorAll('[data-slot="data-grid-card"]')].map(parts),
    )
    .toEqual([
      ["Acme", "D-d1StageOpen", "300"],
      ["Globex", "D-d2StageWon", ""],
      ["Initech", "D-d3StageOpen", "200"],
    ]);
  const touch = async (name: string, ms: number) => {
    const open = screen.getByRole("button", { name: `Open ${name}` }).element();
    const init = { bubbles: true, pointerType: "touch", isPrimary: true };
    open.dispatchEvent(new PointerEvent("pointerdown", init));
    await new Promise((r) => setTimeout(r, ms));
    open.dispatchEvent(new PointerEvent("pointerup", init));
    open.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }),
    );
    await new Promise((r) => setTimeout(r, 0));
  };
  const picked = () =>
    [...document.querySelectorAll("[data-selected][data-row-id]")].map((row) =>
      row.getAttribute("data-row-id"),
    );
  await touch("Acme", 600);
  await expect.poll(picked).toEqual(["d1"]);
  await touch("Globex", 50);
  await expect.poll(picked).toEqual(["d1", "d2"]);
  expect(onRowOpen).not.toHaveBeenCalled();
  await touch("Acme", 50);
  await touch("Globex", 50);
  await expect.poll(picked).toEqual([]);
  await touch("Initech", 50);
  expect(onRowOpen).toHaveBeenCalledOnce();
});

test('phoneLayout="rows": phoneFields names what stands under the name and at the end, whatever the column order', async () => {
  await render(
    <div style={{ width: 358 }}>
      <DataGrid
        aria-label="Deals"
        phoneLayout="rows"
        phoneFields={{ line: ["stage", "gone"], end: ["id", "amount"] }}
        columns={[
          { key: "name", header: "Name" },
          { key: "amount", header: "Amount" },
          { key: "id", header: "Code" },
          { key: "stage", header: "Stage" },
        ]}
        data={DEALS.slice(0, 1)}
        getRowId={(deal) => deal.id}
        getRowLabel={(deal) => deal.name}
      />
    </div>,
  );
  const texts = (part: string) =>
    [...document.querySelectorAll(`[data-slot="data-grid-card-${part}"]`)].map(
      (el) => el.textContent,
    );
  await expect.poll(() => texts("line")).toEqual(["StageOpen"]);
  expect(texts("end")).toEqual(["d1", "300"]);
});

test('phoneLayout="rows": values under the name never run into the ones at the end', async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const long = (key: string) => ({
    key,
    header: key,
    render: () => <span>{key} waiting for the client to answer</span>,
  });
  await render(
    <div style={{ width: 358 }}>
      <DataGrid
        aria-label="Deals"
        phoneLayout="rows"
        rowCode={(deal) => `PL7-${deal.id}`}
        phoneFields={{ line: ["a", "b", "c"], end: ["d"] }}
        columns={[
          { key: "name", header: "Name" },
          ...["a", "b", "c", "d"].map(long),
        ]}
        data={DEALS.slice(0, 1)}
        getRowId={(deal) => deal.id}
        getRowLabel={(deal) => deal.name}
      />
    </div>,
  );
  const box = (selector: string) =>
    document.querySelector(selector)!.getBoundingClientRect();
  await expect
    .poll(() => document.querySelector('[data-slot="data-grid-card-end"]'))
    .not.toBeNull();
  expect(
    box('[data-slot="data-grid-card-line"] > :last-child').right,
  ).toBeLessThanOrEqual(box('[data-slot="data-grid-card-end"]').left);
});

test('phoneLayout="rows": a value that is empty takes its column\'s name with it', async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  await render(
    <div style={{ width: 358 }}>
      <DataGrid
        aria-label="Deals"
        phoneLayout="rows"
        rowCode={(deal) => `D-${deal.id}`}
        columns={[
          { key: "name", header: "Name" },
          {
            key: "stage",
            header: "Stage",
            render: (deal) => (deal.id === "d1" ? null : deal.stage),
          },
        ]}
        data={DEALS}
        getRowId={(deal) => deal.id}
        getRowLabel={(deal) => deal.name}
      />
    </div>,
  );
  // `innerText` leaves out what isn't rendered, as a screen reader does.
  const lines = () =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="data-grid-card-line"]',
      ),
    ].map((line) => line.innerText.includes("Stage"));
  await expect.poll(lines).toEqual([false, true, true]);
});

for (const phoneLayout of ["rows", "cards"] as const)
  test(`phoneLayout="${phoneLayout}": an empty typed value (FieldCellDisplay) counts as empty`, async () => {
    const sheet = document.createElement("style");
    sheet.textContent = geometryCss;
    document.head.append(sheet);
    onTestFinished(() => sheet.remove());
    const typed = (key: "stage" | "amount", header: string) => ({
      key,
      header,
      render: (deal: Deal) => (
        <FieldCellDisplay
          type="text"
          variant="cell"
          value={deal.id === "d1" ? null : String(deal[key])}
        />
      ),
    });
    await render(
      <div style={{ width: 358 }}>
        <DataGrid
          aria-label="Deals"
          phoneLayout={phoneLayout}
          columns={[
            { key: "name", header: "Name" },
            typed("stage", "Stage"),
            typed("amount", "Amount"),
          ]}
          data={DEALS}
          getRowId={(deal) => deal.id}
          getRowLabel={(deal) => deal.name}
        />
      </div>,
    );
    const rows = () => [
      ...document.querySelectorAll<HTMLElement>('[data-slot="data-grid-card"]'),
    ];
    await expect
      .poll(() => rows().map((row) => row.innerText.includes("Stage")))
      .toEqual([false, true, true]);
    if (phoneLayout === "rows")
      expect(
        rows().map(
          (row) =>
            getComputedStyle(
              row.querySelector('[data-slot="data-grid-card-end"]')!,
              "::before",
            ).content,
        ),
      ).toEqual(['"—"', "none", "none"]);
  });

test("a column hidden from its own menu gives the focus to the header that takes its place; one that leaves later doesn't", async () => {
  function Host({ gone = false }: { gone?: boolean }) {
    const [hide, setHidden] = React.useState(false);
    const hidden = hide || gone;
    const cols: DataGridColumn<HeadRow>[] = [
      { key: "name", header: "Name", width: 200 },
      ...(hidden
        ? []
        : [
            {
              key: "text" as const,
              header: "Text",
              width: 160,
              headerMenu: (
                <DropdownMenuItem onClick={() => setHidden(true)}>
                  Hide
                </DropdownMenuItem>
              ),
            },
          ]),
    ];
    return (
      <DataGrid
        aria-label="T"
        columns={cols}
        data={HEAD_ROWS}
        getRowId={(r) => r.id}
        maxHeight="200px"
      />
    );
  }
  const screen = await render(<Host />);
  screen.container
    .querySelector<HTMLElement>('[data-slot="data-grid-head-menu"]')!
    .click();
  const hide = screen.getByRole("menuitem", { name: "Hide" });
  await expect.element(hide).toBeInTheDocument();
  (hide.element() as HTMLElement).click();
  await expect
    .poll(() => document.activeElement?.getAttribute("data-grid-key"))
    .toBe("name");
  await screen.unmount();

  const later = await render(<Host />);
  later.container
    .querySelector<HTMLElement>('[data-slot="data-grid-head-menu"]')!
    .click();
  await expect
    .element(later.getByRole("menuitem", { name: "Hide" }))
    .toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  // A host that passes new columns meanwhile doesn't make the closing any later.
  await new Promise((r) => setTimeout(r, 800));
  await later.rerender(<Host />);
  await new Promise((r) => setTimeout(r, 400));
  (document.activeElement as HTMLElement).blur();
  await later.rerender(<Host gone />);
  await new Promise((r) => setTimeout(r, 100));
  expect(document.activeElement).toBe(document.body);
});

test("rows that leave are out of the list at once and fade before the others move", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = `${geometryCss}
    :root { --duration-state-exit: 160ms; --duration-layout: 280ms; --duration-quick: 180ms; }`;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const deals = Array.from({ length: 12 }, (_, i) => ({
    id: `d${i}`,
    name: `Deal ${i}`,
    stage: i % 3 ? "Open" : "Won",
    amount: i,
  }));
  const grid = (
    data: Deal[],
    more?: Partial<React.ComponentProps<typeof DataGrid<Deal>>>,
  ) =>
    cellsGrid({
      data,
      columns: [
        { key: "name", header: "Name", width: 160 },
        { key: "stage", header: "Stage", width: 120 },
      ],
      rowHeight: "short",
      maxHeight: "600px",
      virtualize: true,
      ...more,
    });
  const screen = await render(grid(deals));
  const leaving = () =>
    document.querySelector<HTMLElement>("[data-slot=data-grid-leaving]");
  /** The first rows drawn over each other in this frame, if any. */
  const overlap = () => {
    const drawn = [
      ...document.querySelectorAll<HTMLElement>(
        "[data-slot=data-grid-row], [data-slot=data-grid-leaving-row]",
      ),
    ]
      .filter(
        (row) =>
          Number(getComputedStyle(row).opacity) > 0.01 &&
          Number(getComputedStyle(row.closest("table")!).opacity) > 0.01,
      )
      .map((row) => ({
        text: row.textContent,
        at: row.getBoundingClientRect(),
      }))
      .sort((a, b) => a.at.top - b.at.top);
    const i = drawn.findIndex(
      ({ at }, n) => n > 0 && drawn[n - 1]!.at.bottom - at.top > 1,
    );
    return i < 0 ? null : `${drawn[i - 1]!.text} / ${drawn[i]!.text}`;
  };
  const watch = async () => {
    const over = new Set<string>();
    const end = performance.now() + 800;
    while (performance.now() < end) {
      const found = overlap();
      if (found) over.add(found);
      await new Promise((next) => requestAnimationFrame(next));
    }
    return [...over];
  };

  cellAt("d1", "name").focus();
  await screen.rerender(grid(deals.filter((d) => d.stage === "Won")));
  const ghost = leaving()!;
  expect(ghost.textContent).toContain("Deal 1");
  expect(ghost.inert).toBe(true);
  expect(ghost.ariaHidden).toBe("true");
  expect(ghost.querySelector("[data-row-id], [data-grid-row]")).toBeNull();
  expect(screen.getByRole("row", { name: /Deal 1\b/ }).query()).toBeNull();
  expect(await watch()).toEqual([]);
  expect(leaving()).toBeNull();
  expect(document.activeElement).not.toBe(document.body);

  // All of them back, and away again before they have settled.
  await screen.rerender(grid(deals));
  expect(await watch()).toEqual([]);
  await screen.rerender(grid(deals.filter((d) => d.stage === "Won")));
  await screen.rerender(grid(deals));
  expect(leaving()).toBeNull();
  expect(document.querySelectorAll('[data-row-id="d1"]')).toHaveLength(1);
  await watch();

  const deal = (id: string) => ({ id, name: id, stage: "Open", amount: 1 });
  const list = (ids: string) => [...ids].map(deal);
  const show = (data: Deal[]) => screen.rerender(grid(data));
  const opacity = (id: string) =>
    Number(getComputedStyle(cellAt(id, "name").closest("tr")!).opacity);

  // A grid that gets shorter: its lowest rows fade too.
  await show(deals);
  await watch();
  await show(deals.slice(0, 4));
  const lowest = leaving()!.querySelector("tbody tr:last-child")!;
  expect(lowest.textContent).toContain("Deal 11");
  expect(lowest.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    document.querySelector("[data-slot=grid-viewport]")!.getBoundingClientRect()
      .bottom,
  );
  await watch();

  // A press where a row is still to appear is nobody's. A key, a drag onto it or focus in it ends
  // the movement first.
  await show(list("AB"));
  await watch();
  cellAt("B", "name").focus();
  const at = cellAt("A", "stage").getBoundingClientRect();
  await show(list("CB"));
  const under = document.elementFromPoint(at.left + 20, at.top + 10)!;
  expect(cellAt("C", "stage").contains(under)).toBe(true);
  const press = { bubbles: true, cancelable: true };
  // Refused, so it moves no focus either.
  expect(under.dispatchEvent(new MouseEvent("mousedown", press))).toBe(false);
  expect(opacity("C")).toBe(0);
  const ends = {
    key: () =>
      cellAt("B", "name").dispatchEvent(
        new KeyboardEvent("keydown", { key: "Shift", bubbles: true }),
      ),
    drag: () =>
      cellAt("C", "name").dispatchEvent(
        new PointerEvent("pointerover", { buttons: 1, bubbles: true }),
      ),
    focus: () => cellAt("C", "name").focus(),
  };
  for (const [what, act] of Object.entries(ends)) {
    await show(list("AB"));
    // In a row that stays, or the grid would hand the focus on to the one that comes.
    cellAt("B", "name").focus();
    await show(list("CB"));
    expect(opacity("C"), what).toBe(0);
    act();
    expect(opacity("C"), what).toBe(1);
    expect(leaving(), what).toBeNull();
  }

  // One row crosses another that keeps its place.
  await show(list("ABCD"));
  await watch();
  await show(list("DBX"));
  expect(await watch()).toEqual([]);

  // Sorted, or scrolled by the person, before the rows have settled.
  await show(list("ABCD"));
  await watch();
  await show(list("ACD"));
  await show(list("CAD"));
  expect(await watch()).toEqual([]);
  const many = Array.from({ length: 200 }, (_, i) => deal(`m${i}`));
  await show(many);
  await watch();
  await show(many.filter((_, i) => i % 3));
  document.querySelector("[data-slot=grid-viewport]")!.scrollTop = 1000;
  expect(await watch()).toEqual([]);
  // Few of the rows on screen stay: the new ones are there in one step.
  /** What moves rows: a leaving sheet or a script's own animation, not one from the stylesheet. */
  const moving = () => [
    leaving(),
    document
      .querySelector("[data-slot=grid-viewport]")!
      .getAnimations({ subtree: true })
      .filter((a) => a.constructor === Animation).length,
  ];
  const still = [null, 0];
  document.querySelector("[data-slot=grid-viewport]")!.scrollTop = 0;
  await show(many);
  await watch();
  await show(many.filter((_, i) => i % 8 === 1));
  expect(moving()).toEqual(still);
  expect(
    cellAt("m9", "stage").dispatchEvent(new MouseEvent("mousedown", press)),
  ).toBe(true);
  await show(many);
  expect(moving()).toEqual(still);

  // Grouped, with a group's own "more" row (no place can be read from the list): the same.
  document.querySelector("[data-slot=grid-viewport]")!.scrollTop = 0;
  await show(many);
  await watch();
  const open = many.slice(100, 103);
  const sections = [
    {
      id: "open",
      label: "Open",
      count: 9,
      rowIds: open.map((d) => d.id),
      loadMore: { hasMore: true, onLoadMore: () => {} },
    },
  ];
  await screen.rerender(grid(many, { sections }));
  expect([...moving(), opacity("m100")]).toEqual([...still, 1]);
  await show(many);
  expect([...moving(), opacity("m0")]).toEqual([...still, 1]);
});

test("wrapped text: a row above that turns out taller, or grows, moves nothing on screen", async () => {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  onTestFinished(() => style.remove());
  interface Note {
    id: string;
    name: string;
    note: string;
  }
  // Wide letters: every row is taller than its text's length says, so each one drawn corrects it.
  const text = (words: number) => Array(words).fill("WWWWWW").join(" ");
  const notes = Array.from({ length: 400 }, (_, index) => ({
    id: `n${index}`,
    name: `Row ${index}`,
    note: text((index * 7) % 19),
  }));
  const columns: DataGridColumn<Note>[] = [
    { key: "name", header: "Name", width: 160 },
    { key: "note", header: "Note", width: 200, wrap: true },
  ];
  const grid = (data: Note[]) => (
    <DataGrid
      aria-label="Notes"
      columns={columns}
      data={data}
      getRowId={(row) => row.id}
      rowHeight="short"
      virtualize
      maxHeight="400px"
    />
  );
  const screen = await render(grid(notes));
  const viewport = document.querySelector<HTMLElement>(
    '[data-slot="grid-viewport"]',
  )!;
  const frame = () => new Promise((done) => requestAnimationFrame(done));
  const settled = async () => {
    for (let at = 0; at < 4; at++) await frame();
  };
  const at = (id: string) =>
    viewport.querySelector(`[data-row-id="${id}"]`)!.getBoundingClientRect()
      .top;
  const middle = () => {
    const box = viewport.getBoundingClientRect();
    return document
      .elementFromPoint(box.left + 40, box.top + 200)!
      .closest<HTMLElement>("[data-row-id]")!.dataset.rowId!;
  };
  viewport.scrollTop = 6000;
  viewport.dispatchEvent(new Event("scroll"));
  await settled();

  // Upwards, over rows never drawn: what is on screen moves by the scroll alone.
  const heights = new Set<number>();
  for (let step = 0; step < 40; step++) {
    const id = middle();
    const before = at(id);
    viewport.scrollTop -= 60;
    await settled();
    expect(Math.abs(at(id) - before - 60)).toBeLessThanOrEqual(1);
    for (const row of viewport.querySelectorAll("[data-row-id]"))
      heights.add(Math.round(row.getBoundingClientRect().height));
  }
  // Rows of every height, one line to six.
  expect(Math.min(...heights)).toBe(36);
  expect(Math.max(...heights)).toBe(136);

  // Every row above gets another text, drawn or not.
  const id = middle();
  const before = at(id);
  const from = notes.findIndex((row) => row.id === id);
  await new Promise((done) => setTimeout(done, 300));
  await screen.rerender(
    grid(
      notes.map((row, index) =>
        index < from - 6 ? { ...row, note: text(30) } : row,
      ),
    ),
  );
  await settled();
  expect(Math.abs(at(id) - before)).toBeLessThanOrEqual(1);
});

test("×: empties the cell it is in and nothing else; a cell one may only read has none", async () => {
  const written: unknown[] = [];
  const columns: DataGridColumn<Deal>[] = [
    { key: "name", header: "Name", width: 160, editable: { type: "text" } },
    { key: "stage", header: "Stage", width: 160, editable: { type: "text" } },
    { key: "amount", header: "Amount", width: 160 },
  ];
  const grid = (readOnly: boolean) => (
    <DataGrid
      aria-label="Deals"
      columns={columns}
      data={DEALS}
      getRowId={(row) => row.id}
      selectionMode="cells"
      readOnly={readOnly}
      onCellsCommit={async (changes) => {
        written.push(...changes);
        return changes.map(({ value }) => ({
          status: "ok" as const,
          value,
          version: 1,
          changeId: "c",
        }));
      }}
    />
  );
  const screen = await render(grid(false));
  const cell = (row: string, key: string) =>
    document.querySelector<HTMLElement>(
      `td[data-grid-row="${row}"][data-grid-key="${key}"]`,
    )!;
  const cross = (row: string, key: string) =>
    cell(row, key).querySelector<HTMLElement>(
      '[data-slot="data-grid-cell-clear"]',
    );
  await userEvent.hover(cell("d2", "amount"));
  expect(cross("d2", "amount")).toBeNull();
  // A range over three rows: the × is its own cell's alone.
  await userEvent.click(cell("d1", "amount"));
  await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowDown}{ArrowLeft}{/Shift}");
  await userEvent.hover(cell("d2", "stage"));
  const button = cross("d2", "stage")!;
  button.click();
  await expect
    .poll(() => written)
    .toEqual([{ rowId: "d2", key: "stage", value: null, previous: "Won" }]);
  // The reader loses the right to edit while the × is under the pointer.
  await screen.rerender(grid(true));
  expect(
    document.querySelector('[data-slot="data-grid-cell-clear"]'),
  ).toBeNull();
  button.click();
  expect(written).toHaveLength(1);
});

test("a header's end icon stays whole beside a cut name, and a name gets no new place with its menu", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const grid = (
    menu: boolean,
    width = 110,
    sorted = false,
    header = "A stage with a long name",
  ) => {
    const headerMenu = menu ? (
      <DropdownMenuItem>Hide</DropdownMenuItem>
    ) : undefined;
    const columns: DataGridColumn<Deal>[] = [
      { key: "name", header: "Name", width: 200, headerMenu },
      {
        key: "stage",
        header,
        width,
        icon: <svg />,
        iconEnd: header === "A stage with a long name" ? <svg /> : undefined,
        headerMenu,
        sortable: menu,
      },
    ];
    return (
      <div style={{ width: 800 }}>
        <DataGrid
          aria-label="Deals"
          page
          columns={columns}
          data={DEALS}
          getRowId={(d) => d.id}
          sort={sorted ? [{ key: "stage", direction: "asc" }] : []}
          onSortChange={() => {}}
          columnPicker={false}
        />
      </div>
    );
  };
  const screen = await render(grid(false));
  const read = () => {
    const head = document.querySelector<HTMLElement>(
      '[data-slot="data-grid-head"][data-grid-key="stage"]',
    )!;
    const cell = head.getBoundingClientRect();
    const label = head.querySelector('[data-slot="data-grid-head-label"]')!;
    const name = label.getBoundingClientRect();
    const icon = head
      .querySelector('[data-slot="data-grid-head-icon-end"]')!
      .getBoundingClientRect();
    expect(name.width).toBeLessThan(label.scrollWidth);
    expect(icon.left).toBeGreaterThanOrEqual(name.right);
    expect(icon.width).toBe(14);
    expect(icon.right).toBeLessThanOrEqual(cell.right);
    return [name.left, name.top, getComputedStyle(label).fontSize];
  };
  // Read once the page has settled: the sheet added above starts a near-zero transition on every
  // element (the body's border among them, which moves the whole grid), and under load its end
  // can wait several frames. Transitions only: a scroll-driven fade never ends, and a transition
  // that is replaced rejects, so the next one is waited for in turn.
  await expect
    .poll(async () => {
      const moving = document
        .getAnimations()
        .filter((motion) => motion instanceof CSSTransition);
      await Promise.allSettled(moving.map((motion) => motion.finished));
      return moving.length;
    })
    .toBe(0);
  const before = read();
  await screen.rerender(grid(true));
  // Polled: the test sheet's near-zero transition holds the old padding for a frame.
  await expect.poll(read).toEqual(before);
  // Too narrow for all of it: the type icon goes first — before the name is cut — then the end icon.
  // A sorted column keeps its name's start and its arrow, and nothing reaches the next column.
  const shown = () =>
    ["icon", "icon-end", "sort"].filter((slot) =>
      document.querySelector(
        `[data-grid-key="stage"] [data-slot="data-grid-head-${slot}"]`,
      ),
    );
  await screen.rerender(grid(true, 160));
  expect(shown()).toEqual(["icon-end"]);
  await screen.rerender(grid(true, 110));
  expect(shown()).toEqual(["icon-end"]);
  await screen.rerender(grid(true, 80, true));
  expect(shown()).toEqual(["sort"]);
  const box = (query: string) =>
    document
      .querySelector(`[data-grid-key="stage"]${query}`)!
      .getBoundingClientRect();
  const name = () => box(' [data-slot="data-grid-head-label"]').width;
  await expect.poll(name).toBeGreaterThan(30);
  expect(
    box(' [data-slot="data-grid-head-chevron"]').right,
  ).toBeLessThanOrEqual(box('[data-slot="data-grid-head"]').right);
  // A sorted short name ("Amount", a currency column): wide enough, its icon, the whole name and
  // the arrow; narrower, the arrow takes the icon's place and the name stays whole.
  const whole = () => {
    const label = document.querySelector<HTMLElement>(
      '[data-grid-key="stage"] [data-slot="data-grid-head-label"]',
    )!;
    return label.scrollWidth <= label.clientWidth;
  };
  await screen.rerender(grid(true, 140, true, "Amount"));
  expect(shown()).toEqual(["icon", "sort"]);
  await expect.poll(whole).toBe(true);
  await screen.rerender(grid(true, 106, true, "Amount"));
  expect(shown()).toEqual(["sort"]);
  await expect.poll(whole).toBe(true);
  expect(box(' [data-slot="data-grid-head-sort"]').right).toBeLessThanOrEqual(
    box(' [data-slot="data-grid-head-label"]').left,
  );
});

test("page: rows are as high as rowHeight says and start at one edge, whether the reader may edit or only view", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  for (const [rowHeight, px] of [
    ["short", 36],
    ["medium", 40],
    ["tall", 80],
  ] as const)
    for (const canEdit of [true, false]) {
      const screen = await render(
        <DataGrid
          page
          aria-label="Deals"
          rowHeight={rowHeight}
          selectable={canEdit}
          readOnly={!canEdit}
          columnPicker={false}
          data={DEALS}
          getRowId={(d) => d.id}
          columns={[
            {
              key: "name",
              header: "Name",
              width: 200,
              frozen: true,
              editable: { type: "text" },
            },
            {
              key: "stage",
              header: "Stage",
              width: 160,
              render: (d) => <TruncatedText>{d.stage}</TruncatedText>,
            },
          ]}
        />,
      );
      const rows = [
        ...screen.container.querySelectorAll('[data-slot="data-grid-row"]'),
      ];
      const start = (node: Element) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return (
          range.getBoundingClientRect().left -
          screen.container.getBoundingClientRect().left
        );
      };
      const first = canEdit
        ? rows[0]!.querySelector('[role="checkbox"]')!.getBoundingClientRect()
            .left - screen.container.getBoundingClientRect().left
        : start(screen.getByText(DEALS[0]!.name, { exact: true }).element());
      expect([
        rowHeight,
        canEdit,
        ...new Set(rows.map((row) => row.getBoundingClientRect().height)),
      ]).toEqual([rowHeight, canEdit, px]);
      expect(first).toBeCloseTo(14, 0);
      if (!canEdit)
        expect(
          start(screen.getByText("Name", { exact: true }).element()),
        ).toBeCloseTo(14, 0);
      await screen.unmount();
    }
});

test("loading rows are as tall as the loaded ones, so nothing moves when they arrive", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const pitch = (name: string) => {
    const [first, second] = document.querySelectorAll(
      `[data-pitch="${name}"] tbody tr:nth-child(-n+2)`,
    );
    return (
      second!.getBoundingClientRect().top - first!.getBoundingClientRect().top
    );
  };
  for (const width of [undefined, 180])
    for (const editable of [undefined, { type: "text" as const }]) {
      const columns = [
        { key: "a", header: "A", width, editable, accessor: () => "Value" },
      ];
      const grid = (loading: boolean) => (
        <div data-pitch={loading ? "loading" : "loaded"}>
          <DataGrid
            aria-label="Rows"
            columns={columns}
            data={loading ? [] : [{ id: "1" }, { id: "2" }]}
            getRowId={(row: { id: string }) => row.id}
            rowHeight="short"
            loading={loading}
          />
        </div>
      );
      const screen = await render(
        <>
          {grid(false)}
          {grid(true)}
        </>,
      );
      await expect
        .poll(() => [pitch("loading"), pitch("loaded") > 30])
        .toEqual([pitch("loaded"), true]);
      await screen.unmount();
    }
});
