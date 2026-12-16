import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { useRovingFocus, type UseRovingFocusOptions } from "./use-roving-focus";

const LABELS = ["Apples", "Bananas", "Blueberries", "Cherries"];

function List(options: Partial<UseRovingFocusOptions>) {
  const nav = useRovingFocus({ count: LABELS.length, ...options });
  return (
    <div onKeyDown={nav.handleKeyDown}>
      {LABELS.map((label, index) => (
        <button key={label} type="button" {...nav.getItemProps(index)}>
          {label}
        </button>
      ))}
    </div>
  );
}

const focused = () =>
  (document.activeElement as HTMLElement | null)?.textContent;

async function focusFirst() {
  document.querySelector<HTMLElement>("button")?.focus();
}

// The keyboard invariants L16 rests on: one axis, wrap, skip, typeahead and J/K.
test("vertical lists ignore Left/Right; loop wraps; skip steps over items", async () => {
  await render(
    <List orientation="vertical" loop skip={(index) => index === 1} />,
  );
  await focusFirst();
  await userEvent.keyboard("{ArrowRight}");
  expect(focused()).toBe("Apples");
  await userEvent.keyboard("{ArrowDown}");
  expect(focused()).toBe("Blueberries");
  await userEvent.keyboard("{ArrowDown}{ArrowDown}");
  expect(focused()).toBe("Apples");
  await userEvent.keyboard("{ArrowUp}");
  expect(focused()).toBe("Cherries");
});

test("typeahead jumps by label and cycles on a repeated letter; J/K stay off with it", async () => {
  await render(<List typeahead jk />);
  await focusFirst();
  await userEvent.keyboard("b");
  expect(focused()).toBe("Bananas");
  await userEvent.keyboard("b");
  expect(focused()).toBe("Blueberries");
  await userEvent.keyboard("c");
  expect(focused()).toBe("Cherries");
});

test("J/K move in a record list", async () => {
  await render(<List jk />);
  await focusFirst();
  await userEvent.keyboard("jj");
  expect(focused()).toBe("Blueberries");
  await userEvent.keyboard("k");
  expect(focused()).toBe("Bananas");
});

// Invariant: the one tab stop is always on a usable item — at start, after a shrink and in a grid.
test("skip holds on init, shrink and grid moves; all skipped leaves no tab stop", async () => {
  const stops = () =>
    Array.from(document.querySelectorAll<HTMLElement>("button"))
      .filter((b) => b.tabIndex === 0)
      .map((b) => b.textContent);
  const screen = await render(<List skip={(index) => index === 0} />);
  expect(stops()).toEqual(["Bananas"]);
  await screen.rerender(
    <List count={1} defaultActiveIndex={3} skip={() => false} />,
  );
  expect(stops()).toEqual(["Apples"]);
  // A 2×2 grid with Blueberries (row 2, column 1) skipped: Down from Apples stays put.
  await screen.rerender(<List columns={2} skip={(index) => index === 2} />);
  await focusFirst();
  await userEvent.keyboard("{ArrowDown}");
  expect(focused()).toBe("Apples");
  await screen.rerender(<List skip={() => true} />);
  expect(stops()).toEqual([]);
});

/* ---
The orientation-both grid: the swatch, emoji, tree, timeline and card-strip callers (all four
arrows, rows by `columns`, no wrap). One roving tab stop; arrows, Home/End and rows move it with
clamping, RTL-aware; disabled and shouldHandle=false suppress it; unhandled keys pass through.
--- */

function Grid({
  count = 9,
  labels,
  dir,
  ...options
}: Partial<UseRovingFocusOptions> & {
  labels?: string[];
  dir?: "ltr" | "rtl";
}) {
  const items = labels ?? Array.from({ length: count }, (_, i) => `Item ${i}`);
  const nav = useRovingFocus({
    count: items.length,
    orientation: "both",
    ...options,
  });
  return (
    <div dir={dir} onKeyDown={nav.handleKeyDown} data-testid="container">
      {items.map((label, index) => (
        <button key={label} type="button" {...nav.getItemProps(index)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function activeButton(): HTMLElement | null {
  return document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null;
}

function tabIndexes(): number[] {
  return Array.from(document.querySelectorAll("button")).map((b) => b.tabIndex);
}

test("exactly one item is Tab-reachable; the rest are -1", async () => {
  await render(<Grid count={4} />);
  expect(tabIndexes()).toEqual([0, -1, -1, -1]);
});

test("defaultActiveIndex places the initial tab stop (clamped into range)", async () => {
  await render(<Grid count={4} defaultActiveIndex={2} />);
  expect(tabIndexes()).toEqual([-1, -1, 0, -1]);
});

test("ArrowRight/ArrowLeft move focus by one and update the roving tab stop", async () => {
  const screen = await render(<Grid count={3} />);
  const first = screen.getByRole("button", { name: "Item 0" });
  (first.element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(activeButton()?.textContent).toBe("Item 1");
  expect(tabIndexes()).toEqual([-1, 0, -1]);
  await userEvent.keyboard("{ArrowLeft}");
  expect(activeButton()?.textContent).toBe("Item 0");
});

test("edges clamp — no wrap-around", async () => {
  const screen = await render(<Grid count={3} />);
  (
    screen.getByRole("button", { name: "Item 0" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(activeButton()?.textContent).toBe("Item 0");
  await userEvent.keyboard("{End}");
  expect(activeButton()?.textContent).toBe("Item 2");
  await userEvent.keyboard("{ArrowRight}");
  expect(activeButton()?.textContent).toBe("Item 2");
});

test("ArrowDown/ArrowUp move a full row when columns > 1", async () => {
  const screen = await render(<Grid count={9} columns={3} />);
  (
    screen.getByRole("button", { name: "Item 1" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(activeButton()?.textContent).toBe("Item 4");
  await userEvent.keyboard("{ArrowDown}");
  expect(activeButton()?.textContent).toBe("Item 7");
  await userEvent.keyboard("{ArrowUp}");
  expect(activeButton()?.textContent).toBe("Item 4");
});

test("Home/End default to the whole collection (the shipped picker behaviour)", async () => {
  const screen = await render(<Grid count={9} columns={3} />);
  (
    screen.getByRole("button", { name: "Item 4" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Home}");
  expect(activeButton()?.textContent).toBe("Item 0");
  await userEvent.keyboard("{End}");
  expect(activeButton()?.textContent).toBe("Item 8");
});

test('homeEndScope="row" jumps to the start/end of the active row only', async () => {
  const screen = await render(
    <Grid count={9} columns={3} homeEndScope="row" />,
  );
  (
    screen.getByRole("button", { name: "Item 4" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Home}");
  expect(activeButton()?.textContent).toBe("Item 3");
  await userEvent.keyboard("{End}");
  expect(activeButton()?.textContent).toBe("Item 5");
});

test('homeEndScope="row" End clamps on a short last row', async () => {
  const screen = await render(
    <Grid count={7} columns={3} homeEndScope="row" defaultActiveIndex={6} />,
  );
  (
    screen.getByRole("button", { name: "Item 6" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{End}");
  expect(activeButton()?.textContent).toBe("Item 6");
  await userEvent.keyboard("{Home}");
  expect(activeButton()?.textContent).toBe("Item 6");
});

test("RTL flips the horizontal arrows (read live from computed direction)", async () => {
  const screen = await render(<Grid count={3} dir="rtl" />);
  (
    screen.getByRole("button", { name: "Item 0" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(activeButton()?.textContent).toBe("Item 1");
  await userEvent.keyboard("{ArrowRight}");
  expect(activeButton()?.textContent).toBe("Item 0");
});

test("disabled suppresses all handling", async () => {
  const screen = await render(<Grid count={3} disabled />);
  (
    screen.getByRole("button", { name: "Item 0" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(activeButton()?.textContent).toBe("Item 0");
  expect(tabIndexes()).toEqual([0, -1, -1]);
});

test("shouldHandle=false suppresses navigation (overlay-open escape hatch)", async () => {
  let overlayOpen = true;
  const screen = await render(
    <Grid count={3} shouldHandle={() => !overlayOpen} />,
  );
  (
    screen.getByRole("button", { name: "Item 0" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(activeButton()?.textContent).toBe("Item 0");
  overlayOpen = false;
  await userEvent.keyboard("{ArrowRight}");
  expect(activeButton()?.textContent).toBe("Item 1");
});

test("clicking an item moves the roving tab stop to it", async () => {
  const screen = await render(<Grid count={3} />);
  const second = screen.getByRole("button", { name: "Item 1" });
  (second.element() as HTMLElement).focus();
  // The tab-stop move lands on React's next render, not synchronously.
  await expect.poll(() => tabIndexes()).toEqual([-1, 0, -1]);
});

test("the active index re-clamps when the collection shrinks", async () => {
  const screen = await render(<Grid count={5} defaultActiveIndex={4} />);
  expect(tabIndexes()).toEqual([-1, -1, -1, -1, 0]);
  await screen.rerender(<Grid count={5} labels={["Item 0", "Item 1"]} />);
  expect(tabIndexes()).toEqual([-1, 0]);
});

test("unhandled keys pass through (no preventDefault)", async () => {
  const screen = await render(<Grid count={3} />);
  const first = screen
    .getByRole("button", { name: "Item 0" })
    .element() as HTMLElement;
  first.focus();
  const event = new KeyboardEvent("keydown", {
    key: "a",
    bubbles: true,
    cancelable: true,
  });
  first.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(false);
});

// Category sections can end before the final column; Down must follow the visual row.
test("vertical navigation follows partially filled visual rows", async () => {
  function Fixture() {
    const nav = useRovingFocus({
      count: 6,
      orientation: "both",
      columns: 4,
      rowLengths: [2, 4],
    });
    return (
      <div onKeyDown={nav.handleKeyDown}>
        {Array.from({ length: 6 }, (_, index) => (
          <button key={index} {...nav.getItemProps(index)}>
            {index}
          </button>
        ))}
      </div>
    );
  }
  const screen = await render(<Fixture />);
  await screen.getByRole("button", { name: "1", exact: true }).click();
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(screen.getByRole("button", { name: "3", exact: true }))
    .toHaveFocus();
});
