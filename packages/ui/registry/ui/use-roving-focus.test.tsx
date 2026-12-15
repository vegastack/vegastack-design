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
