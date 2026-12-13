import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  SortableList,
  type SortableListItem,
  type SortableListProps,
} from "./sortable-list";

function Controlled({
  onMove,
  gate,
  disabled,
  initial = ["Alpha", "Beta", "Gamma"],
  locked = [],
  ...rest
}: {
  onMove?: (id: string, to: number) => void;
  gate?: () => Promise<void>;
  disabled?: boolean;
  initial?: string[];
  locked?: string[];
} & Partial<
  Pick<
    SortableListProps,
    | "lockedReason"
    | "renderActions"
    | "actionsLabel"
    | "layout"
    | "columns"
    | "renderItem"
    | "getItemActions"
    | "onRemove"
    | "handle"
  >
>) {
  const [items, setItems] = React.useState<SortableListItem[]>(
    initial.map((label) => ({
      id: label.toLowerCase(),
      label,
      disabled: locked.includes(label),
    })),
  );
  return (
    <SortableList
      aria-label="Stages"
      items={items}
      disabled={disabled}
      renderItem={(item) => <span>{item.label}</span>}
      {...rest}
      onReorder={(move) => {
        onMove?.(move.id, move.to.index);
        if (gate) return gate();
        setItems((prev) => {
          const moved = prev.find((i) => i.id === move.id)!;
          const next = prev.filter((i) => i.id !== move.id);
          next.splice(move.to.index, 0, moved);
          return next;
        });
      }}
    />
  );
}

function rowLabels(): string[] {
  return Array.from(
    document.querySelectorAll('[data-slot="sortable-list-item"]'),
  ).map(
    (el) => el.querySelector("[data-slot=item-content]")?.textContent ?? "",
  );
}

test("getItemActions render in the one row menu, which has no Move items", async () => {
  const onRename = vi.fn();
  const screen = await render(
    <Controlled
      getItemActions={(item) => [
        { label: `Rename ${item.label}`, onSelect: onRename },
        { label: "Delete", destructive: true },
      ]}
    />,
  );
  await screen.getByRole("button", { name: "Actions for Beta" }).click();
  const items = [...document.querySelectorAll('[role="menuitem"]')].map((n) =>
    n.textContent?.trim(),
  );
  expect(items).toEqual(["Rename Beta", "Delete"]);
  await screen.getByRole("menuitem", { name: "Rename Beta" }).click();
  expect(onRename).toHaveBeenCalledOnce();
});

test("a row action that deletes its row keeps focus in the list (DS-43)", async () => {
  function Host() {
    const [items, setItems] = React.useState<SortableListItem[]>([
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
      { id: "c", label: "Gamma", disabled: true },
      { id: "d", label: "Delta" },
    ]);
    return (
      <SortableList
        aria-label="Stages"
        items={items}
        renderItem={(item) => <span>{item.label}</span>}
        getItemActions={(item) => [
          {
            label: "Delete",
            onSelect: () =>
              setItems((prev) => prev.filter((i) => i.id !== item.id)),
          },
        ]}
        onReorder={() => {}}
      />
    );
  }
  const screen = await render(<Host />);
  await screen.getByRole("button", { name: "Actions for Beta" }).click();
  await screen.getByRole("menuitem", { name: "Delete" }).click();
  // Gamma is locked and has no handle: its menu trigger takes focus.
  await expect
    .element(screen.getByRole("button", { name: "Actions for Gamma" }))
    .toHaveFocus();
  await screen.getByRole("button", { name: "Actions for Gamma" }).click();
  await screen.getByRole("menuitem", { name: "Delete" }).click();
  await expect
    .element(screen.getByRole("button", { name: "Reorder Delta" }))
    .toHaveFocus();
});

test("renders a labelled list of items with handles and no row menu by default", async () => {
  const screen = await render(<Controlled />);
  const list = screen.getByRole("list", { name: "Stages" });
  await expect.element(list).toBeInTheDocument();
  expect(rowLabels()).toEqual(["Alpha", "Beta", "Gamma"]);
  await expect
    .element(screen.getByRole("button", { name: "Reorder Alpha" }))
    .toBeInTheDocument();
  expect(document.querySelector('[aria-label^="Actions for"]')).toBeNull();
});

test("rows are native draggables via the engine", async () => {
  await render(<Controlled />);
  const row = document.querySelector(
    '[data-slot="sortable-list-item"]',
  ) as HTMLElement;
  expect(row.getAttribute("draggable")).toBe("true");
});

test("keyboard: Space on the handle lifts, ArrowDown commits a step, Escape ends", async () => {
  const onMove = vi.fn();
  const screen = await render(<Controlled onMove={onMove} />);
  const handle = screen
    .getByRole("button", { name: "Reorder Alpha" })
    .element() as HTMLElement;
  handle.focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowDown}");
  expect(onMove).toHaveBeenCalledWith("alpha", 1);
  expect(rowLabels()).toEqual(["Beta", "Alpha", "Gamma"]);
  const live = document.querySelector('[role="status"]')!;
  expect(live.textContent).toContain("Moved to position 2 of 3");
  await userEvent.keyboard("{Escape}");
  expect(live.textContent).toContain("Move mode off");
});

test("onRemove: the × removes its row and focus moves to the row that took its place", async () => {
  function Host() {
    const [items, setItems] = React.useState<SortableListItem[]>([
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
      { id: "c", label: "Gamma" },
    ]);
    return (
      <SortableList
        aria-label="Stages"
        items={items}
        renderItem={(item) => <span>{item.label}</span>}
        onRemove={(item) =>
          setItems((prev) => prev.filter((i) => i.id !== item.id))
        }
        onReorder={() => {}}
      />
    );
  }
  const screen = await render(<Host />);
  expect(document.querySelector('[role="menuitem"]')).toBeNull();
  await screen.getByRole("button", { name: "Remove Beta" }).click();
  await expect.poll(() => rowLabels()).toEqual(["Alpha", "Gamma"]);
  await expect
    .element(screen.getByRole("button", { name: "Reorder Gamma" }))
    .toHaveFocus();
});

test("a rejected move shows pending then announces the snap-back", async () => {
  let reject!: (e?: unknown) => void;
  const gate = () =>
    new Promise<void>((_, rej) => {
      reject = rej;
    });
  const screen = await render(<Controlled gate={gate} />);
  const handle = screen
    .getByRole("button", { name: "Reorder Alpha" })
    .element() as HTMLElement;
  handle.focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowDown}");
  const row = document.querySelector('[data-drag-item="alpha"]') as HTMLElement;
  expect(row.hasAttribute("data-drag-pending")).toBe(true);
  reject(new Error("no"));
  await expect
    .poll(() =>
      (
        document.querySelector('[data-drag-item="alpha"]') as HTMLElement
      ).hasAttribute("data-drag-pending"),
    )
    .toBe(false);
  // Host never applied it → order unchanged (the visual snap-back).
  expect(rowLabels()).toEqual(["Alpha", "Beta", "Gamma"]);
  expect(document.querySelector('[role="status"]')!.textContent).toContain(
    "Move rejected",
  );
});

test("disabled renders rows without handles or menus", async () => {
  const screen = await render(<Controlled disabled />);
  expect(rowLabels()).toEqual(["Alpha", "Beta", "Gamma"]);
  expect(document.querySelector('[aria-label^="Reorder"]')).toBeNull();
  expect(document.querySelector('[aria-label^="Actions for"]')).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("ref forwards to the root", async () => {
  const ref = React.createRef<HTMLDivElement>();
  const [a] = ["Alpha"];
  await render(
    <SortableList
      ref={ref}
      aria-label="One"
      items={[{ id: "a", label: a }]}
      renderItem={(i) => i.label}
      onReorder={() => {}}
    />,
  );
  expect(ref.current?.dataset.slot).toBe("sortable-list");
});

test("focus indicator: nothing strips the outline", async () => {
  await render(<Controlled />);
  const offenders = Array.from(document.querySelectorAll("*")).filter(
    (el) =>
      (el.getAttribute("class") ?? "").includes("outline-none") &&
      !["INPUT", "TEXTAREA"].includes(el.tagName),
  );
  const focusable = offenders.filter((el) =>
    el.matches("button, a, [tabindex]"),
  );
  expect(focusable).toEqual([]);
});

test("no a11y violations — idle and move mode", async () => {
  const screen = await render(<Controlled />);
  await expectNoA11yViolations(screen.container);
  const handle = screen
    .getByRole("button", { name: "Reorder Beta" })
    .element() as HTMLElement;
  handle.focus();
  await userEvent.keyboard(" ");
  await expectNoA11yViolations(screen.container);
});

// ---- DS-43: locked rows, inline actions, the grid layout -------------------

function rowOf(label: string): HTMLElement {
  return Array.from(
    document.querySelectorAll<HTMLElement>('[data-slot="sortable-list-item"]'),
  ).find(
    (el) => el.querySelector("[data-slot=item-content]")?.textContent === label,
  )!;
}

test("a locked row keeps its spacer, shows no remove, and carries the reason", async () => {
  await render(
    <Controlled
      initial={["Unit", "Colour"]}
      locked={["Unit"]}
      lockedReason="Built-in values can't move"
      onRemove={() => {}}
    />,
  );
  const row = rowOf("Unit");
  // The handle's footprint stays, so locked and unlocked rows align.
  const spacer = row.querySelector<HTMLElement>(
    '[data-slot="sortable-list-handle-spacer"]',
  );
  expect(spacer).not.toBeNull();
  expect(spacer!.getAttribute("aria-hidden")).toBe("true");
  expect(row.querySelector('[data-slot="sortable-list-handle"]')).toBeNull();
  // The unlocked row keeps a real handle and no spacer.
  expect(
    rowOf("Colour").querySelector('[data-slot="sortable-list-handle-spacer"]'),
  ).toBeNull();
  expect(row.querySelector('[data-slot="sortable-list-remove"]')).toBeNull();
  expect(
    rowOf("Colour").querySelector('[data-slot="sortable-list-remove"]'),
  ).not.toBeNull();
  const reason = document.getElementById(row.getAttribute("aria-describedby")!);
  expect(reason?.textContent).toBe("Built-in values can't move");
});

test("unlocked rows never carry the locked reason", async () => {
  await render(
    <Controlled
      initial={["Unit", "Colour", "Size"]}
      locked={["Unit"]}
      lockedReason="Built-in values can't move"
    />,
  );
  expect(rowOf("Colour").hasAttribute("aria-describedby")).toBe(false);
});

test("a locked row cannot be lifted, and others move past it", async () => {
  const onMove = vi.fn();
  const screen = await render(
    <Controlled
      onMove={onMove}
      initial={["Unit", "Colour", "Size"]}
      locked={["Unit"]}
    />,
  );
  expect(document.querySelector('[aria-label="Reorder Unit"]')).toBeNull();
  const handle = screen
    .getByRole("button", { name: "Reorder Colour" })
    .element() as HTMLElement;
  handle.focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowUp}");
  expect(onMove).toHaveBeenCalledWith("colour", 0);
  expect(rowLabels()).toEqual(["Colour", "Unit", "Size"]);
});

test("renderActions adds an inline slot on every row, locked ones included", async () => {
  const screen = await render(
    <Controlled
      initial={["Unit", "Colour"]}
      locked={["Unit"]}
      renderActions={(item) => (
        <button type="button" aria-label={`Rename ${item.label}`}>
          ✎
        </button>
      )}
    />,
  );
  for (const label of ["Unit", "Colour"]) {
    const slot = rowOf(label).querySelector(
      '[data-slot="sortable-list-actions"]',
    );
    expect(slot).not.toBeNull();
    await expect
      .element(screen.getByRole("button", { name: `Rename ${label}` }))
      .toBeInTheDocument();
  }
});

test("actionsLabel names the row menu trigger", async () => {
  const screen = await render(
    <Controlled
      actionsLabel={(label) => `${label} options`}
      getItemActions={() => [{ label: "Rename" }]}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Alpha options" }))
    .toBeInTheDocument();
});

/** Dispatch a Pragmatic dragstart on `row` at the centre of `from`. */
function startDragAt(row: HTMLElement, from: HTMLElement) {
  const rect = from.getBoundingClientRect();
  row.dispatchEvent(
    new DragEvent("dragstart", {
      bubbles: true,
      cancelable: true,
      dataTransfer: new DataTransfer(),
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + rect.height / 2,
    }),
  );
}

test("with an input in the row, drag starts only from the handle", async () => {
  await render(
    <Controlled
      renderItem={(item) => (
        <input
          aria-label={`Name for ${item.label}`}
          defaultValue={item.label}
        />
      )}
    />,
  );
  const row = document.querySelector<HTMLElement>('[data-drag-item="alpha"]')!;
  const input = row.querySelector("input")!;
  startDragAt(row, input);
  await new Promise((r) => setTimeout(r, 60));
  expect(row.hasAttribute("data-dragging")).toBe(false);
  row.dispatchEvent(new DragEvent("dragend", { bubbles: true }));
  const handle = row.querySelector<HTMLElement>(
    '[data-slot="sortable-list-handle"]',
  )!;
  startDragAt(row, handle);
  await expect.poll(() => row.hasAttribute("data-dragging")).toBe(true);
  row.dispatchEvent(new DragEvent("dragend", { bubbles: true }));
});

test("the drag image is the row alone, even with a fixed-position descendant", async () => {
  // A Base UI Checkbox without a `name` renders its hidden input like this: fixed at the
  // viewport's top-left. The browser's own image of the row would stretch to reach it.
  await render(
    <Controlled
      renderItem={(item) => (
        <span>
          {item.label}
          <input
            type="checkbox"
            aria-hidden
            tabIndex={-1}
            style={{ position: "fixed", top: 0, left: 0, width: 1, height: 1 }}
          />
        </span>
      )}
    />,
  );
  const spy = vi.spyOn(DataTransfer.prototype, "setDragImage");
  try {
    const row = document.querySelector<HTMLElement>(
      '[data-drag-item="alpha"]',
    )!;
    const handle = row.querySelector<HTMLElement>(
      '[data-slot="sortable-list-handle"]',
    )!;
    startDragAt(row, handle);
    await expect.poll(() => spy.mock.calls.length).toBeGreaterThan(0);
    const image = spy.mock.calls[0]![0] as HTMLElement;
    expect(image).not.toBe(row);
    const bounds = [image, ...image.querySelectorAll("*")].map((el) =>
      el.getBoundingClientRect(),
    );
    const rowRect = row.getBoundingClientRect();
    const width =
      Math.max(...bounds.map((b) => b.right)) -
      Math.min(...bounds.map((b) => b.left));
    const height =
      Math.max(...bounds.map((b) => b.bottom)) -
      Math.min(...bounds.map((b) => b.top));
    expect(width).toBeCloseTo(rowRect.width, 0);
    expect(height).toBeCloseTo(rowRect.height, 0);
    row.dispatchEvent(new DragEvent("dragend", { bubbles: true }));
  } finally {
    spy.mockRestore();
  }
});

/* The harness compiles no Tailwind, so the grid's `grid-cols-[repeat(auto-fill,…)]` is mirrored
   1:1 as a fixed three-column track list (testing.md § Style-mirror): the hook measures the column
   count from where the rows actually wrap, which is what this proves. */
function GridMirror() {
  return (
    <style>{`
      [data-slot="sortable-list"][data-layout="grid"] [data-slot="item-group"] {
        display: grid; grid-template-columns: repeat(3, 120px); gap: 8px;
      }
      [data-slot="sortable-list"][data-layout="grid"] [data-slot="sortable-list-item"] {
        position: relative; height: 80px;
      }
    `}</style>
  );
}

const SIX = ["One", "Two", "Three", "Four", "Five", "Six"];

test("grid: the layout is exposed and the handle overlays the tile", async () => {
  await render(
    <>
      <GridMirror />
      <Controlled layout="grid" initial={SIX} />
    </>,
  );
  const root = document.querySelector('[data-slot="sortable-list"]')!;
  expect(root.getAttribute("data-layout")).toBe("grid");
  const group = root.querySelector('[data-slot="item-group"]')!;
  expect(group.className).toContain(
    "grid-cols-[repeat(auto-fill,minmax(--spacing(28),1fr))]",
  );
  const handle = rowOf("One").querySelector(
    '[data-slot="sortable-list-handle"]',
  )!;
  // The tile's top-left overlay slot: inset from the corner, on the blurred scrim, shown on
  // hover or focus within the tile.
  expect(handle.className).toContain("absolute");
  expect(handle.className).toContain("start-3");
  expect(handle.className).toContain("backdrop-blur-sm");
  expect(handle.className).toContain("group-hover/tile:opacity-100");
  expect(rowOf("One").className).toContain("group/tile");
});

test("grid: columns caps a row with the shared responsive tile grid", async () => {
  await render(<Controlled layout="grid" columns={4} initial={SIX} />);
  const group = document.querySelector(
    '[data-slot="sortable-list"] [data-slot="item-group"]',
  ) as HTMLElement;
  // The column count is a cap, not a fixed track count (geometry: attachment.test.tsx).
  expect(group.className).toContain("[--tile-columns:4]");
  expect(group.className).toContain("var(--tile-columns)");
  expect(group.className).not.toContain("grid-cols-4");
});

test('grid: columns="cards" is DataList\'s dense card grid, its gap kept whatever a tile holds', async () => {
  await render(
    <Controlled
      layout="grid"
      columns="cards"
      initial={SIX}
      renderItem={(item) => <span data-size="xs">{item.label}</span>}
    />,
  );
  const root = document.querySelector(
    '[data-slot="sortable-list"]',
  ) as HTMLElement;
  const group = root.querySelector('[data-slot="item-group"]') as HTMLElement;
  // The columns follow the list's own width, at DataList's dense breakpoints (geometry: the app's
  // Library home, where the two grids sit together).
  expect(root.className).toContain("@container/sortable-list");
  for (const step of [
    "grid-cols-1",
    "@lg/sortable-list:grid-cols-2",
    "@3xl/sortable-list:grid-cols-3",
    "@6xl/sortable-list:grid-cols-4",
  ])
    expect(group.className).toContain(step);
  // ItemGroup's own small-item gaps would match the `xs` control and pull the gap in to 8px.
  expect(group.className).toContain("has-data-[size=xs]:gap-3");
  expect(group.className).not.toContain("has-data-[size=xs]:gap-2");
  expect(group.className).not.toContain("gap-2.5");
});

test("grid: ←/→ step one tile, ↑/↓ move by a measured row", async () => {
  const onMove = vi.fn();
  const screen = await render(
    <>
      <GridMirror />
      <Controlled layout="grid" initial={SIX} onMove={onMove} />
    </>,
  );
  const handle = screen
    .getByRole("button", { name: "Reorder Two" })
    .element() as HTMLElement;
  handle.focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowRight}");
  expect(onMove).toHaveBeenLastCalledWith("two", 2);
  await userEvent.keyboard("{ArrowDown}");
  expect(onMove).toHaveBeenLastCalledWith("two", 5);
  expect(rowLabels()).toEqual(["One", "Three", "Four", "Five", "Six", "Two"]);
  await userEvent.keyboard("{ArrowUp}");
  expect(onMove).toHaveBeenLastCalledWith("two", 2);
});

test("grid: a pointer drop on a tile's right edge lands after it, across the wrap", async () => {
  const onMove = vi.fn();
  await render(
    <>
      <GridMirror />
      <Controlled layout="grid" initial={SIX} onMove={onMove} />
    </>,
  );
  const row = rowOf("Five");
  const handle = row.querySelector<HTMLElement>(
    '[data-slot="sortable-list-handle"]',
  )!;
  // "Three" ends the first row; its right edge is the seam before "Four" on the next row.
  const target = rowOf("Three");
  const rect = target.getBoundingClientRect();
  const at = {
    bubbles: true,
    cancelable: true,
    clientX: rect.right - 4,
    clientY: rect.top + rect.height / 2,
  };
  startDragAt(row, handle);
  await new Promise((r) => setTimeout(r, 60));
  for (const type of ["dragenter", "dragover"] as const) {
    target.dispatchEvent(new DragEvent(type, at));
    await new Promise((r) => setTimeout(r, 60));
  }
  expect(target.getAttribute("data-drop-edge")).toBe("right");
  target.dispatchEvent(new DragEvent("drop", at));
  row.dispatchEvent(new DragEvent("dragend", at));
  await expect.poll(() => onMove.mock.calls.length).toBe(1);
  expect(onMove).toHaveBeenCalledWith("five", 3);
  expect(rowLabels()).toEqual(["One", "Two", "Three", "Five", "Four", "Six"]);
});

test("no a11y violations — grid and locked", async () => {
  const grid = await render(
    <>
      <GridMirror />
      <Controlled layout="grid" initial={SIX} />
    </>,
  );
  await expectNoA11yViolations(grid.container);
  await grid.unmount();
  const locked = await render(
    <Controlled
      initial={["Unit", "Colour"]}
      locked={["Unit"]}
      lockedReason="Built-in values can't move"
      getItemActions={() => [{ label: "Rename" }]}
      onRemove={() => {}}
    />,
  );
  await expectNoA11yViolations(locked.container);
  await locked.getByRole("button", { name: "Actions for Unit" }).click();
  await expect
    .element(locked.getByRole("menuitem", { name: "Rename" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(document.body);
});

test("header renders a full-width row above the items; flush drops the row wash and padding", async () => {
  await render(
    <SortableList
      aria-label="Values"
      items={[{ id: "a", label: "Alpha" }]}
      renderItem={(item) => <span>{item.label}</span>}
      onReorder={() => {}}
      onRemove={() => {}}
      header={<span>Add field</span>}
      flush
    />,
  );
  const header = document.querySelector<HTMLElement>(
    '[data-slot="sortable-list-header"]',
  )!;
  const group = document.querySelector(
    '[data-slot="sortable-list"] > [aria-label="Values"]',
  );
  expect(header.textContent).toBe("Add field");
  expect(header.nextElementSibling).toBe(group);
  // No gutters: nothing but the content in the header row.
  expect(header.children).toHaveLength(1);
  const row = document.querySelector<HTMLElement>(
    '[data-slot="sortable-list-item"]',
  )!;
  expect(row.className.split(/\s+/)).not.toContain("state-layer");
  expect(row.className).toContain("px-0");
});

test('align="start" keeps the handle and × on the first line of a tall row', async () => {
  await render(
    <SortableList
      aria-label="Specs"
      items={[{ id: "a", label: "Alpha" }]}
      renderItem={(item) => (
        <div>
          <span>{item.label}</span>
          <p>Body line one</p>
          <p>Body line two</p>
        </div>
      )}
      onReorder={() => {}}
      onRemove={() => {}}
      align="start"
    />,
  );
  const row = document.querySelector<HTMLElement>(
    '[data-slot="sortable-list-item"]',
  )!;
  const handle = row.querySelector<HTMLElement>(
    '[data-slot="sortable-list-handle"]',
  )!;
  const remove = row.querySelector<HTMLElement>(
    '[data-slot="sortable-list-remove"]',
  )!;
  // The row pins its handle and actions to the top; the 24px × takes the 28px handle's height.
  expect(row.className).toContain("items-start");
  expect(handle).not.toBeNull();
  expect(remove.className).toContain("my-0.5");
});

test("a touch drop lands where the finger lifts, even before the next frame re-tests the target", async () => {
  const onMove = vi.fn();
  const screen = await render(<Controlled onMove={onMove} />);
  const row = (id: string) =>
    screen.container.querySelector<HTMLElement>(`[data-drag-item="${id}"]`)!;
  const at = (el: HTMLElement, fy: number) => {
    const rect = el.getBoundingClientRect();
    return {
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + rect.height * fy,
    };
  };
  const touch = (type: string, point: { clientX: number; clientY: number }) =>
    new PointerEvent(type, {
      bubbles: true,
      pointerId: 7,
      pointerType: "touch",
      isPrimary: true,
      ...point,
    });
  row("alpha").dispatchEvent(touch("pointerdown", at(row("alpha"), 0.5)));
  // The long press starts the drag.
  await new Promise((r) => setTimeout(r, 350));
  // Into Gamma's lower half and up, in the same task: no frame has run in between.
  window.dispatchEvent(touch("pointermove", at(row("gamma"), 0.8)));
  window.dispatchEvent(touch("pointerup", at(row("gamma"), 0.8)));
  await vi.waitFor(() => expect(onMove).toHaveBeenCalledWith("alpha", 2));
});

test('handle="fine": the grip hides on a coarse pointer yet stays a keyboard handle (POL-28)', async () => {
  const onMove = vi.fn();
  const screen = await render(<Controlled handle="fine" onMove={onMove} />);
  const grip = screen.getByRole("button", { name: "Reorder Alpha" });
  await expect.element(grip).toBeInTheDocument();
  // This lane compiles no CSS: the contract is the class — hidden on touch unless focused.
  expect(grip.element().getAttribute("data-handle")).toBe("fine");
  expect(grip.element().className).toContain(
    "pointer-coarse:not-focus-visible:sr-only",
  );
  // Still the keyboard's handle: Space lifts the row and ArrowDown moves it.
  (grip.element() as HTMLElement).focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowDown}");
  expect(onMove).toHaveBeenCalledWith("alpha", 1);
  await userEvent.keyboard("{Escape}");
  const plain = await render(<Controlled />);
  expect(
    plain.container
      .querySelector('[data-slot="sortable-list-handle"]')!
      .className.includes("pointer-coarse:not-focus-visible:sr-only"),
  ).toBe(false);
});

test('handle="auto": no grip and no handle column while fewer than two rows can move', async () => {
  const screen = await render(<Controlled handle="auto" initial={["Lead"]} />);
  expect(
    document.querySelector('[data-slot="sortable-list-handle"]'),
  ).toBeNull();
  expect(
    document.querySelector('[data-slot="sortable-list-handle-spacer"]'),
  ).toBeNull();
  await screen.rerender(<Controlled handle="auto" initial={["Lead", "Won"]} />);
  await expectNoA11yViolations(screen.container);
});

test('handle="auto": two movable rows show the grip', async () => {
  const screen = await render(
    <Controlled handle="auto" initial={["Lead", "Won"]} />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Reorder Lead" }))
    .toBeVisible();
});

test('handle="hover": the grip keeps its column and shows on hover or focus', async () => {
  const screen = await render(
    <Controlled handle="hover" initial={["Lead", "Won"]} />,
  );
  const grip = screen.getByRole("button", { name: "Reorder Lead" });
  await expect.element(grip).toBeInTheDocument();
  expect(grip.element().getAttribute("data-handle")).toBe("hover");
  // This lane compiles no CSS: the contract is the class — hidden at rest, kept in the layout.
  const classes = grip.element().className.split(/\s+/);
  expect(classes).toContain("opacity-0");
  expect(classes).toContain("group-hover/item:opacity-100");
  expect(classes).toContain("group-focus-within/item:opacity-100");
  expect(classes).toContain("pointer-coarse:opacity-100");
  await expectNoA11yViolations(screen.container);
});

test('handle="hover": a row that cannot move keeps an invisible handle-sized spacer', async () => {
  const lone = await render(<Controlled handle="hover" initial={["Lead"]} />);
  expect(
    lone.container.querySelector('[data-slot="sortable-list-handle"]'),
  ).toBeNull();
  expect(
    lone.container.querySelectorAll(
      '[data-slot="sortable-list-handle-spacer"]',
    ),
  ).toHaveLength(1);
  // A disabled list keeps the column too, one spacer per row.
  const off = await render(
    <Controlled handle="hover" disabled initial={["Lead", "Won"]} />,
  );
  expect(
    off.container.querySelector('[data-slot="sortable-list-handle"]'),
  ).toBeNull();
  expect(
    off.container.querySelectorAll('[data-slot="sortable-list-handle-spacer"]'),
  ).toHaveLength(2);
  await expectNoA11yViolations(off.container);
});

test('handle="hover": a movable row beside a locked one keeps its grip and can move past it', async () => {
  const onMove = vi.fn();
  const screen = await render(
    <Controlled
      handle="hover"
      initial={["Lead", "Won"]}
      locked={["Lead"]}
      onMove={onMove}
    />,
  );
  const grip = screen.getByRole("button", { name: "Reorder Won" });
  await expect.element(grip).toBeInTheDocument();
  (grip.element() as HTMLElement).focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowUp}");
  expect(onMove).toHaveBeenCalledWith("won", 0);
  await userEvent.keyboard("{Escape}");
});
