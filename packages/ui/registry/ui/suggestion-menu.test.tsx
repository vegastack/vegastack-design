/**
 * `suggestion-menu.test.tsx` — the one caret-anchored suggestion list, tested once for the three
 * editor menus that open it (TextEdit's slash and mention menus, TemplateEditor's picker).
 */

import "../../test/geometry.css"; // compiled Tailwind + @vegastack token theme
import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import { Plus } from "lucide-react";
import {
  SuggestionMenu,
  suggestionMenuControls,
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
    const first = await render(
      <Menu presentation="auto" options={[]} onSelect={onSelect} />,
    );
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
    await first.unmount();
  } finally {
    restore.mockRestore();
  }
  const restoreAgain = stubMediaQueries((query) =>
    query.includes("pointer: coarse"),
  );
  try {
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

// ---- Submenus: a list the keyboard can enter must always let it back out ----------------------

const NESTED: SuggestionMenuOption[] = [
  { key: "recent", label: "Quote check" },
  {
    key: "people",
    label: "People",
    options: [
      { key: "asha", label: "Asha Rao", disabled: true },
      { key: "priya", label: "Priya Nair" },
      { key: "rohit", label: "Rohit Shah" },
    ],
  },
  { key: "pages", label: "Pages", options: [{ key: "p1", label: "Lobby" }] },
];

/** An editor with the menu: it keeps focus and points at the active row, as TextEdit does. */
function Nested({
  onSelect,
  onClose,
  presentation,
}: Pick<React.ComponentProps<typeof SuggestionMenu>, "presentation"> & {
  onSelect?: (index: number, subIndex?: number) => void;
  onClose?: () => void;
}) {
  const [at, setAt] = React.useState<{ index: number; sub: number | null }>({
    index: 0,
    sub: null,
  });
  const menu = {
    options: NESTED,
    activeIndex: at.index,
    onActiveIndexChange: (index: number) => setAt((was) => ({ ...was, index })),
    activeSubIndex: at.sub,
    onActiveSubIndexChange: (sub: number | null) =>
      setAt((was) => ({ ...was, sub })),
    onSelect: (index: number, sub?: number) => onSelect?.(index, sub),
  };
  return (
    <>
      <input
        aria-label="Editor"
        aria-controls={suggestionMenuControls("menu", at.index, at.sub)}
        aria-activedescendant={suggestionMenuOptionId("menu", at.index, at.sub)}
        onKeyDown={(event) => {
          if (
            suggestionMenuKeyDown(event.nativeEvent, {
              ...menu,
              count: NESTED.length,
              onClose: () => onClose?.(),
            })
          )
            event.preventDefault();
        }}
      />
      <SuggestionMenu
        id="menu"
        aria-label="Mention"
        anchor={anchor()}
        presentation={presentation}
        {...menu}
      />
    </>
  );
}

const sub = () =>
  document.querySelector<HTMLElement>('[data-slot="suggestion-menu-sub"]');

/** A window with room for a list beside the list (the test page is a phone's width). */
const wide = async () => {
  await page.viewport(1024, 768);
  onTestFinished(() => page.viewport(414, 896));
};

test("a submenu by keyboard: opens, moves, goes back one level at a time, and picks; focus never leaves the editor", async () => {
  const onSelect = vi.fn();
  const onClose = vi.fn();
  await wide();
  await render(<Nested onSelect={onSelect} onClose={onClose} />);
  const editor = document.querySelector<HTMLInputElement>("input")!;
  editor.focus();
  /** The row the editor points at, which must exist in a list it controls. */
  const active = () => {
    const row = document.getElementById(
      editor.getAttribute("aria-activedescendant")!,
    );
    const lists = editor.getAttribute("aria-controls")!.split(" ");
    expect(lists).toContain(row?.closest('[role="listbox"]')?.id);
    return row?.textContent;
  };
  await userEvent.keyboard("{ArrowDown}");
  await vi.waitFor(() => expect(active()).toBe("People"));
  expect(rows()[1]!.getAttribute("aria-haspopup")).toBe("listbox");
  await userEvent.keyboard("{ArrowRight}");
  // It starts at the first row that can be picked, and carries its row's name.
  await vi.waitFor(() => expect(active()).toBe("Priya Nair"));
  const name = document.getElementById(sub()!.getAttribute("aria-labelledby")!);
  expect(name?.textContent).toBe("People");
  await userEvent.keyboard("{ArrowDown}");
  await vi.waitFor(() => expect(active()).toBe("Rohit Shah"));
  // Back by ←, in by Enter, back by Escape: the menu stays until the next Escape.
  await userEvent.keyboard("{ArrowLeft}");
  await vi.waitFor(() => expect(sub()).toBeNull());
  expect(active()).toBe("People");
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(active()).toBe("Priya Nair"));
  expect(onSelect).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(sub()).toBeNull());
  expect(onClose).not.toHaveBeenCalled();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(active()).toBe("Priya Nair"));
  await userEvent.keyboard("{Enter}");
  expect(onSelect.mock.calls).toEqual([[1, 1]]);
  await userEvent.keyboard("{Escape}{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(document.activeElement).toBe(editor);
});

test("a submenu by pointer: a rest opens it, its rows pick, another row closes it", async () => {
  await wide();
  const onSelect = vi.fn();
  await render(<Nested onSelect={onSelect} />);
  const editor = document.querySelector<HTMLInputElement>("input")!;
  editor.focus();
  await userEvent.hover(rows()[1]!);
  await vi.waitFor(() => expect(sub()).not.toBeNull());
  // Open with nothing chosen: the editor still points at the row.
  expect(editor.getAttribute("aria-activedescendant")).toBe(rows()[1]!.id);
  await userEvent.hover(sub()!.querySelectorAll('[role="option"]')[1]!);
  await userEvent.click(sub()!.querySelectorAll('[role="option"]')[1]!);
  expect(onSelect).toHaveBeenLastCalledWith(1, 1);
  expect(document.activeElement).toBe(editor);
  await userEvent.hover(rows()[0]!);
  await vi.waitFor(() => expect(sub()).toBeNull());
});

test("in a narrow window the submenu takes the list's place, with a row that goes back; Escape goes back too", async () => {
  const onSelect = vi.fn();
  await render(<Nested onSelect={onSelect} />);
  await userEvent.click(rows()[1]!);
  const back = await vi.waitFor(() => {
    const found = document.querySelector<HTMLElement>(
      '[data-slot="suggestion-menu-back"]',
    );
    expect(found).not.toBeNull();
    return found!;
  });
  expect(sub()).toBeNull();
  expect(back.textContent).toBe("Back from People");
  expect(rows().map((row) => row.textContent)).toEqual([
    "Asha Rao",
    "Priya Nair",
    "Rohit Shah",
  ]);
  await userEvent.click(back);
  await vi.waitFor(() => expect(rows()[1]!.textContent).toBe("People"));
  document.querySelector<HTMLInputElement>("input")!.focus();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(rows()[1]!.textContent).toBe("Priya Nair"));
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(rows()[1]!.textContent).toBe("People"));
  await userEvent.click(rows()[1]!);
  await vi.waitFor(() => expect(rows()[1]!.textContent).toBe("Priya Nair"));
  await userEvent.click(rows()[1]!);
  expect(onSelect.mock.calls).toEqual([[1, 1]]);
});

test("Back from a submenu in the sheet, by keyboard: the search field has the keys again", async () => {
  const restore = stubMediaQueries((query) =>
    query.includes("pointer: coarse"),
  );
  onTestFinished(() => restore.mockRestore());
  await render(<Nested presentation="auto" />);
  const search = await vi.waitFor(() => {
    const found = document.querySelector<HTMLElement>(
      '[data-slot="suggestion-menu-search"]',
    );
    expect(document.activeElement).toBe(found);
    return found!;
  });
  await userEvent.keyboard("{ArrowDown}{Enter}");
  const back = await vi.waitFor(() => {
    const found = document.querySelector<HTMLElement>(
      '[data-slot="suggestion-menu-back"]',
    );
    expect(found).not.toBeNull();
    return found!;
  });
  back.focus();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() => expect(rows()[1]!.textContent).toBe("People"));
  expect(document.activeElement).toBe(search);
});
