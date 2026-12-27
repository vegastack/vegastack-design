import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import {
  SortableList,
  type SortableListItem,
  type SortableListProps,
} from "./sortable-list";
import { SettingsRow } from "./settings-row";
import geometryCss from "../../test/geometry.css?inline";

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
    | "orderLocked"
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

// ---- DS-43: locked rows, inline actions, the grid layout -------------------

function rowOf(label: string): HTMLElement {
  return Array.from(
    document.querySelectorAll<HTMLElement>('[data-slot="sortable-list-item"]'),
  ).find(
    (el) => el.querySelector("[data-slot=item-content]")?.textContent === label,
  )!;
}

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

test('handle="row": the whole row drags, but a press on a field inside it does not', async () => {
  await render(
    <Controlled
      handle="row"
      renderItem={(item) => (
        <>
          <span>{item.label}</span>
          <input aria-label={`Name for ${item.label}`} />
        </>
      )}
    />,
  );
  expect(document.querySelector('[data-slot="sortable-list-handle"]')).toBe(
    null,
  );
  const row = rowOf("Alpha");
  startDragAt(row, row.querySelector("input")!);
  await new Promise((r) => setTimeout(r, 60));
  expect(row.hasAttribute("data-dragging")).toBe(false);
  row.dispatchEvent(new DragEvent("dragend", { bubbles: true }));
  startDragAt(row, row.querySelector("span")!);
  await expect.poll(() => row.hasAttribute("data-dragging")).toBe(true);
  row.dispatchEvent(new DragEvent("dragend", { bubbles: true }));
});

function withCss(css: string) {
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);
  onTestFinished(() => style.remove());
}

test('handle="row": a chip at the row\'s end stays whole and pressable to its edge beside the ⋯', async () => {
  withCss(geometryCss);
  await render(
    <div style={{ width: 320 }}>
      <Controlled
        handle="row"
        renderItem={(item) => (
          <div style={{ display: "flex" }}>
            <span style={{ flex: 1 }}>{item.label}</span>
            <button type="button">3 Dec</button>
          </div>
        )}
      />
    </div>,
  );
  const row = document.querySelector<HTMLElement>(
    '[data-slot="sortable-list-item"]',
  )!;
  const chip = row.querySelector<HTMLElement>("button")!;
  const more = row.querySelector<HTMLElement>(
    '[data-slot="row-actions-menu-trigger"]',
  )!;
  const whole = () => {
    const box = chip.getBoundingClientRect();
    expect(document.elementFromPoint(box.right - 1, box.top + 4)).toBe(chip);
    expect(more.getBoundingClientRect().left).toBeGreaterThanOrEqual(box.right);
    for (let at: HTMLElement | null = chip; at !== row; at = at.parentElement!)
      expect(getComputedStyle(at!).maskImage).toBe("none");
  };
  whole();
  await userEvent.hover(chip);
  whole();
  chip.focus();
  whole();
});

test("under a finger the grip of a flush list takes 44px and draws no larger", async () => {
  withCss(geometryCss.replace(/\(pointer:\s*coarse\)/g, "all"));
  await render(
    <div style={{ width: 320, padding: 40 }}>
      <SortableList
        flush
        aria-label="Sorts"
        items={["Status", "Due"].map((label) => ({ id: label, label }))}
        renderItem={(item) => <button type="button">{item.label}</button>}
        onReorder={() => {}}
      />
    </div>,
  );
  const grip = document.querySelector<HTMLElement>(
    '[data-slot="sortable-list-handle"]',
  )!;
  const box = grip.getBoundingClientRect();
  expect(box.width).toBe(24);
  const area = getComputedStyle(grip, "::after");
  expect(parseFloat(area.width)).toBeGreaterThanOrEqual(44);
  expect(parseFloat(area.height)).toBeGreaterThanOrEqual(44);
});

test('handle="row": the keyboard moves a row past a locked one from its menu, and keeps its place', async () => {
  const onMove = vi.fn();
  const screen = await render(
    <Controlled
      handle="row"
      initial={["Lead", "Won"]}
      locked={["Lead"]}
      onMove={onMove}
    />,
  );
  // A locked row offers no moves, so it has no menu.
  expect(
    screen.getByRole("button", { name: "Actions for Lead" }).elements(),
  ).toHaveLength(0);
  const menu = screen.getByRole("button", { name: "Actions for Won" });
  (menu.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("menuitem", { name: "Move down" }))
    .toHaveAttribute("aria-disabled", "true");
  await expect
    .element(screen.getByRole("menuitem", { name: "Move up" }))
    .toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(onMove).toHaveBeenCalledWith("won", 0);
  await expect.poll(() => rowLabels()).toEqual(["Won", "Lead"]);
  await expect.element(menu).toHaveFocus();
});

test('layout="settings": a row drags by the button that opens it, and its ⋯ moves it', async () => {
  const onMove = vi.fn();
  const onOpen = vi.fn();
  const screen = await render(
    <Controlled
      layout="settings"
      onMove={onMove}
      renderItem={(item, actions) => (
        <SettingsRow
          label={item.label}
          render={<button type="button" onClick={() => onOpen(item.id)} />}
          affordance="none"
        >
          {actions}
        </SettingsRow>
      )}
    />,
  );
  const opener = screen.getByRole("button", { name: "Alpha", exact: true });
  await opener.click();
  expect(onOpen).toHaveBeenCalledWith("alpha");
  const row = opener.element().closest<HTMLElement>("[data-drag-item]")!;
  startDragAt(row, opener.element() as HTMLElement);
  await expect.poll(() => row.hasAttribute("data-dragging")).toBe(true);
  row.dispatchEvent(new DragEvent("dragend", { bubbles: true }));
  await screen.getByRole("button", { name: "Actions for Alpha" }).click();
  await screen.getByRole("menuitem", { name: "Move down" }).click();
  expect(onMove).toHaveBeenCalledWith("alpha", 1);
});

/* A link is draggable by itself, so only a real mouse drag shows which of the two lifts. */
test.for([
  { opener: "a link", props: { href: "#alpha" } },
  { opener: "a link of the host's own", props: { render: <a href="#a" /> } },
  { opener: "a button", props: { render: <button type="button" /> } },
])(
  'layout="settings": the mouse drags the row by $opener',
  async ({ props }) => {
    const onMove = vi.fn();
    const screen = await render(
      <Controlled
        layout="settings"
        onMove={onMove}
        renderItem={(item, actions) => (
          <SettingsRow label={item.label} {...props}>
            {actions}
          </SettingsRow>
        )}
      />,
    );
    const lifted: string[] = [];
    const note = (event: DragEvent) =>
      lifted.push((event.target as HTMLElement).tagName);
    document.addEventListener("dragstart", note, true);
    onTestFinished(() => document.removeEventListener("dragstart", note, true));
    await userEvent.dragAndDrop(
      screen.getByText("Alpha", { exact: true }),
      screen.getByText("Gamma", { exact: true }),
    );
    await expect.poll(() => onMove.mock.calls.length).toBe(1);
    expect(onMove.mock.calls[0]![0]).toBe("alpha");
    expect(lifted).not.toContain("A");
  },
);

test("orderLocked stops the moves alone: a row keeps its own menu and its ×", async () => {
  const onDelete = vi.fn();
  const getItemActions = (item: SortableListItem) => [
    { label: "Delete", destructive: true, onSelect: () => onDelete(item.id) },
  ];
  const screen = await render(
    <Controlled
      orderLocked
      onRemove={() => {}}
      getItemActions={getItemActions}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Remove Alpha" }))
    .toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Reorder/ }).elements()).toEqual(
    [],
  );

  await screen.rerender(
    <Controlled
      orderLocked
      layout="settings"
      getItemActions={getItemActions}
      renderItem={(item, actions) => (
        <SettingsRow label={item.label}>{actions}</SettingsRow>
      )}
    />,
  );
  await screen.getByRole("button", { name: "Actions for Beta" }).click();
  await expect
    .element(screen.getByRole("menuitem", { name: "Delete" }))
    .toBeInTheDocument();
  expect(
    screen
      .getByRole("menuitem")
      .elements()
      .map((item) => item.textContent),
  ).toEqual(["Delete"]);
  await screen.getByRole("menuitem", { name: "Delete" }).click();
  expect(onDelete).toHaveBeenCalledWith("beta");
});
