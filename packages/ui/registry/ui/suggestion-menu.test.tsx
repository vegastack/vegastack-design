/**
 * `suggestion-menu.test.tsx` — the one caret-anchored suggestion list, tested once for the three
 * editor menus that open it (TextEdit's slash and mention menus, TemplateEditor's picker).
 */

import "../../test/geometry.css"; // compiled Tailwind + @vegastack token theme
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { Plus } from "lucide-react";
import {
  SuggestionMenu,
  suggestionMenuKeyDown,
  suggestionMenuOptionId,
  type SuggestionMenuOption,
  type SuggestionMenuProps,
} from "./suggestion-menu";

const OPTIONS: SuggestionMenuOption[] = [
  { key: "power", label: "Power", description: "W", group: "Specs" },
  { key: "efficacy", label: "Efficacy", description: "lm/W", group: "Specs" },
  {
    key: "pi",
    label: "Pi",
    icon: <Plus />,
    shortcut: "⌘P",
    group: "Constants",
  },
];

const anchor = () => new DOMRect(40, 40, 0, 18);

function Menu(props: Partial<SuggestionMenuProps>) {
  const [index, setIndex] = React.useState(0);
  return (
    <SuggestionMenu
      id="menu"
      aria-label="Insert placeholder"
      anchor={anchor()}
      options={OPTIONS}
      activeIndex={index}
      onActiveIndexChange={setIndex}
      onSelect={() => {}}
      {...props}
    />
  );
}

const rows = () => [
  ...document.querySelectorAll<HTMLElement>(
    '[data-slot="suggestion-menu-option"]',
  ),
];

test("pointer movement moves the active row; a click picks it; mousedown keeps focus", async () => {
  const onSelect = vi.fn();
  await render(
    <>
      <input aria-label="Editor" />
      <Menu onSelect={onSelect} />
    </>,
  );
  const editor = document.querySelector<HTMLInputElement>("input")!;
  editor.focus();
  await userEvent.hover(rows()[1]!);
  await vi.waitFor(() =>
    expect(rows()[1]!.getAttribute("aria-selected")).toBe("true"),
  );
  await userEvent.click(rows()[2]!);
  expect(onSelect).toHaveBeenCalledWith(2);
  // The menu never takes focus: the editor keeps it (and its caret).
  expect(document.activeElement).toBe(editor);
});

test("no rows: a message instead of an empty listbox, announced politely; busy only over rows", async () => {
  const screen = await render(<Menu options={[]} />);
  const list = () =>
    document.querySelector<HTMLElement>('[data-slot="suggestion-menu"]')!;
  const status = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="suggestion-menu-status"]',
    )!;
  // The message is spoken through a polite region mounted with the menu, outside the surface.
  const region = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="suggestion-menu-layer"] > [role="status"]',
    )!;
  expect(list().getAttribute("role")).toBeNull();
  expect(status().getAttribute("role")).toBeNull();
  expect(status().textContent).toBe("No results");
  await vi.waitFor(() => expect(region().textContent).toBe("No results"));

  await screen.rerender(<Menu options={OPTIONS} status="Searching…" loading />);
  expect(rows()).toHaveLength(0);
  expect(status().textContent).toBe("Searching…");
  await vi.waitFor(() => expect(region().textContent).toBe("Searching…"));
  expect(list().hasAttribute("aria-busy")).toBe(false);

  // Rows on show while the next search runs: the listbox is busy.
  await screen.rerender(<Menu options={OPTIONS} loading />);
  expect(list().getAttribute("aria-busy")).toBe("true");

  await screen.rerender(<Menu options={[]} emptyMessage="No matches" />);
  expect(status().textContent).toBe("No matches");
});

test("suggestionMenuKeyDown: arrows wrap, Enter and Tab pick, Escape closes and stops", () => {
  const target = {
    count: 3,
    activeIndex: 0,
    onActiveIndexChange: vi.fn(),
    onSelect: vi.fn(),
    onClose: vi.fn(),
  };
  const key = (name: string) => new KeyboardEvent("keydown", { key: name });
  expect(suggestionMenuKeyDown(key("ArrowUp"), target)).toBe(true);
  expect(target.onActiveIndexChange).toHaveBeenLastCalledWith(2);
  expect(
    suggestionMenuKeyDown(key("ArrowDown"), { ...target, activeIndex: 2 }),
  ).toBe(true);
  expect(target.onActiveIndexChange).toHaveBeenLastCalledWith(0);
  expect(
    suggestionMenuKeyDown(key("Enter"), { ...target, activeIndex: 1 }),
  ).toBe(true);
  expect(target.onSelect).toHaveBeenLastCalledWith(1);
  expect(suggestionMenuKeyDown(key("Tab"), target)).toBe(true);
  expect(target.onSelect).toHaveBeenLastCalledWith(0);
  const escape = key("Escape");
  const stop = vi.spyOn(escape, "stopPropagation");
  expect(suggestionMenuKeyDown(escape, target)).toBe(true);
  expect(stop).toHaveBeenCalled();
  expect(target.onClose).toHaveBeenCalled();
  expect(suggestionMenuKeyDown(key("a"), target)).toBe(false);

  // Empty: the keys go back to the editor, unless a search in flight holds them.
  const empty = { ...target, count: 0 };
  expect(suggestionMenuKeyDown(key("ArrowDown"), empty)).toBe(false);
  expect(suggestionMenuKeyDown(key("Enter"), empty)).toBe(false);
  const held = { ...empty, holdWhenEmpty: true };
  expect(suggestionMenuKeyDown(key("ArrowDown"), held)).toBe(true);
  expect(suggestionMenuKeyDown(key("Enter"), held)).toBe(true);
  expect(suggestionMenuKeyDown(key("Tab"), held)).toBe(false);
});

/** Answer every media query as `matches(query)` until restored. */
function stubMediaQueries(matches: (query: string) => boolean) {
  return vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: matches(query),
        media: query,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

test('presentation="auto": a bottom sheet with a search field on a phone, which drives the keys', async () => {
  const restore = stubMediaQueries((query) =>
    query.includes("pointer: coarse"),
  );
  const onQueryChange = vi.fn();
  const onSelect = vi.fn();
  const onClose = vi.fn();
  function Sheeted() {
    const [index, setIndex] = React.useState(0);
    const [query, setQuery] = React.useState("");
    return (
      <SuggestionMenu
        id="menu"
        aria-label="Insert block"
        anchor={anchor()}
        options={OPTIONS}
        presentation="auto"
        query={query}
        onQueryChange={(next) => {
          setQuery(next);
          onQueryChange(next);
        }}
        onClose={onClose}
        activeIndex={index}
        onActiveIndexChange={setIndex}
        onSelect={onSelect}
      />
    );
  }
  try {
    await render(<Sheeted />);
    const sheet = await vi.waitFor(() => {
      const found = document.querySelector<HTMLElement>(
        '[data-slot="suggestion-menu-sheet"]',
      );
      expect(found).not.toBeNull();
      return found!;
    });
    const list = sheet.querySelector<HTMLElement>(
      '[data-slot="suggestion-menu"]',
    )!;
    expect(list.dataset.presentation).toBe("sheet");
    const search = sheet.querySelector<HTMLInputElement>(
      '[data-slot="suggestion-menu-search"]',
    )!;
    await vi.waitFor(() => expect(document.activeElement).toBe(search));
    expect(search.getAttribute("aria-controls")).toBe("menu");
    expect(search.getAttribute("aria-activedescendant")).toBe(
      suggestionMenuOptionId("menu", 0),
    );
    // 44px rows on touch.
    expect(rows()[0]!.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      44,
    );
    await userEvent.keyboard("po");
    expect(onQueryChange).toHaveBeenLastCalledWith("po");
    await userEvent.keyboard("{ArrowDown}");
    expect(search.getAttribute("aria-activedescendant")).toBe(
      suggestionMenuOptionId("menu", 1),
    );
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(1);
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  } finally {
    restore.mockRestore();
  }
});

test("the sheet announces inside itself (the page behind it is inert), and an IME's Enter picks nothing", async () => {
  const restore = stubMediaQueries((query) =>
    query.includes("pointer: coarse"),
  );
  const onSelect = vi.fn();
  try {
    await render(<Menu presentation="auto" options={[]} onSelect={onSelect} />);
    const sheet = await vi.waitFor(() => {
      const found = document.querySelector<HTMLElement>(
        '[data-slot="suggestion-menu-sheet"]',
      );
      expect(found).not.toBeNull();
      return found!;
    });
    await vi.waitFor(() =>
      expect(sheet.querySelector('[role="status"]')?.textContent).toBe(
        "No results",
      ),
    );
  } finally {
    restore.mockRestore();
  }
  const restoreAgain = stubMediaQueries((query) =>
    query.includes("pointer: coarse"),
  );
  try {
    document.body.innerHTML = "";
    await render(<Menu presentation="auto" onSelect={onSelect} />);
    const search = await vi.waitFor(() => {
      const found = document.querySelector<HTMLInputElement>(
        '[data-slot="suggestion-menu-search"]',
      );
      expect(found).not.toBeNull();
      return found!;
    });
    search.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        isComposing: true,
      }),
    );
    expect(onSelect).not.toHaveBeenCalled();
  } finally {
    restoreAgain.mockRestore();
  }
});
