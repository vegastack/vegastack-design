import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  ShortcutOverlay,
  type ShortcutDefinition,
  type ShortcutGroup,
} from "./shortcut-overlay";

const SHORTCUTS: ShortcutDefinition[] = [
  { keys: ["⌘", "K"], label: "Open command menu", category: "Navigation" },
  { keys: ["G", "D"], label: "Go to deals", category: "Navigation" },
  { keys: ["E"], label: "Edit selected record", category: "Editing" },
];

test("the ? key opens the overlay, grouped by category in declaration order", async () => {
  const screen = await render(<ShortcutOverlay shortcuts={SHORTCUTS} />);
  await userEvent.keyboard("?");
  await expect
    .element(screen.getByRole("dialog", { name: "Keyboard shortcuts" }))
    .toBeInTheDocument();
  const categories = Array.from(
    document.querySelectorAll('[data-slot="shortcut-overlay-category"] h3'),
  ).map((h) => h.textContent);
  expect(categories).toEqual(["Navigation", "Editing"]);
  const rows = document.querySelectorAll('[data-slot="shortcut-overlay-row"]');
  expect(rows).toHaveLength(3);
});

test("the trigger never fires from a text field", async () => {
  const screen = await render(
    <div>
      <input aria-label="Notes" />
      <ShortcutOverlay shortcuts={SHORTCUTS} />
    </div>,
  );
  const input = screen.getByRole("textbox", { name: "Notes" });
  (input.element() as HTMLInputElement).focus();
  await userEvent.keyboard("?");
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  await expect.element(input).toHaveValue("?");
});

test("the trigger never fires from a textarea or a contenteditable (isEditableTarget)", async () => {
  const screen = await render(
    <div>
      <textarea aria-label="Body" />
      <div contentEditable role="textbox" aria-label="Notes" />
      <ShortcutOverlay shortcuts={SHORTCUTS} />
    </div>,
  );
  for (const name of ["Body", "Notes"]) {
    (screen.getByRole("textbox", { name }).element() as HTMLElement).focus();
    await userEvent.keyboard("?");
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  }
});

test("shouldHandle=false suppresses the trigger (overlay-open rule)", async () => {
  await render(
    <ShortcutOverlay shortcuts={SHORTCUTS} shouldHandle={() => false} />,
  );
  await userEvent.keyboard("?");
  expect(document.querySelector('[role="dialog"]')).toBeNull();
});

test("triggerKey=false disables the built-in binding; controlled open still works", async () => {
  const screen = await render(
    <ShortcutOverlay shortcuts={SHORTCUTS} triggerKey={false} open={false} />,
  );
  await userEvent.keyboard("?");
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  await screen.rerender(
    <ShortcutOverlay shortcuts={SHORTCUTS} triggerKey={false} open />,
  );
  await expect
    .element(screen.getByRole("dialog", { name: "Keyboard shortcuts" }))
    .toBeInTheDocument();
});

test("the filter narrows by label and shows the empty message when nothing matches", async () => {
  const many: ShortcutDefinition[] = Array.from({ length: 12 }, (_, i) => ({
    keys: [String(i)],
    label: `Shortcut ${i}`,
    category: i < 6 ? "First" : "Second",
  }));
  const screen = await render(<ShortcutOverlay shortcuts={many} open />);
  const filter = screen.getByRole("searchbox", { name: "Filter shortcuts" });
  await expect.element(filter).toBeInTheDocument();
  await filter.fill("Shortcut 3");
  expect(
    document.querySelectorAll('[data-slot="shortcut-overlay-row"]'),
  ).toHaveLength(1);
  await filter.fill("zzz");
  expect(
    document.querySelector('[data-slot="shortcut-overlay-empty"]')?.textContent,
  ).toContain("No shortcuts match");
});

test("Escape closes and onOpenChange reports it", async () => {
  const onOpenChange = vi.fn();
  await render(
    <ShortcutOverlay shortcuts={SHORTCUTS} onOpenChange={onOpenChange} />,
  );
  await userEvent.keyboard("?");
  expect(onOpenChange).toHaveBeenLastCalledWith(true);
  await userEvent.keyboard("{Escape}");
  await expect
    .poll(
      () => onOpenChange.mock.calls[onOpenChange.mock.calls.length - 1]?.[0],
    )
    .toBe(false);
});

// DS-57 moved the key formatting into `use-platform`. These are the rendered key labels captured
// from the overlay BEFORE the move (its private `MODIFIER_LABEL` / `formatShortcutKey`), per
// platform; the overlay must render exactly these after it.
const EVERY_KEY: ShortcutDefinition[] = [
  { keys: ["⌘", "K"], label: "Command", category: "Keys" },
  { keys: ["⇧", "⌥", "P"], label: "Shift option", category: "Keys" },
  { keys: ["⌃", "⏎"], label: "Control return", category: "Keys" },
  { keys: ["↵"], label: "Enter", category: "Keys" },
  { keys: ["⌫"], label: "Backspace", category: "Keys" },
  { keys: ["G", "D"], label: "Sequence", category: "Keys" },
  { keys: ["?", "Esc"], label: "Plain", category: "Keys" },
  { keys: ["Shift", "Enter"], label: "Words", category: "Keys" },
];
const RENDERED_BEFORE = {
  mac: [
    "⌘",
    "K",
    "⇧",
    "⌥",
    "P",
    "⌃",
    "⏎",
    "↵",
    "⌫",
    "G",
    "D",
    "?",
    "Esc",
    "Shift",
    "Enter",
  ],
  other: [
    "Ctrl",
    "K",
    "Shift",
    "Alt",
    "P",
    "Ctrl",
    "Enter",
    "Enter",
    "Bksp",
    "G",
    "D",
    "?",
    "Esc",
    "Shift",
    "Enter",
  ],
};

test.each([
  ["mac", "macOS"],
  ["other", "Windows"],
] as const)(
  "rendered key labels are unchanged by the DS-57 move (%s)",
  async (os, platform) => {
    Object.defineProperty(navigator, "userAgentData", {
      configurable: true,
      value: { platform },
    });
    try {
      const screen = await render(
        <ShortcutOverlay shortcuts={EVERY_KEY} open />,
      );
      await expect
        .element(screen.getByRole("dialog", { name: "Keyboard shortcuts" }))
        .toBeInTheDocument();
      await vi.waitFor(() =>
        expect(
          Array.from(
            document.querySelectorAll('[role="dialog"] kbd:not(:has(kbd))'),
          ).map((kbd) => kbd.textContent),
        ).toEqual(RENDERED_BEFORE[os]),
      );
    } finally {
      delete (navigator as { userAgentData?: unknown }).userAgentData;
    }
  },
);

const GROUPS: ShortcutGroup[] = [
  {
    id: "general",
    label: "General",
    items: [{ keys: ["⌘", "K"], label: "Open search" }],
  },
  {
    id: "meeting",
    label: "Meeting recording",
    active: false,
    items: [{ keys: ["Space"], label: "Play or pause" }],
  },
  {
    id: "task",
    label: "Task page",
    active: true,
    items: [
      { keys: ["D"], label: "Delegate" },
      { keys: ["⇧", "S"], label: "Watch" },
      { keys: ["X"], label: "Hidden", when: false },
    ],
  },
  {
    id: "goto",
    label: "Go to",
    items: [{ keys: ["G", "H"], label: "Go to Home" }],
  },
];

const headings = () =>
  Array.from(
    document.querySelectorAll('[data-slot="shortcut-overlay-category"] h3'),
  ).map((h) => h.textContent);

test("groups: the page's own first, then everywhere groups; other pages wait for All shortcuts", async () => {
  const screen = await render(
    <ShortcutOverlay groups={GROUPS} open triggerKey={false} />,
  );
  await expect
    .element(screen.getByRole("dialog", { name: "Keyboard shortcuts" }))
    .toBeInTheDocument();
  expect(headings()).toEqual(["Task page", "General", "Go to"]);
  // `when: false` drops an item inside a group too.
  expect(document.body.textContent).not.toContain("Hidden");
  await expect
    .element(screen.getByText("Shortcuts available on this page."))
    .toBeInTheDocument();

  const all = screen.getByRole("switch", { name: "All shortcuts" });
  await expect.element(all).not.toBeChecked();
  (all.element() as HTMLElement).click();
  await expect.element(all).toBeChecked();
  await expect
    .poll(headings)
    .toEqual(["Task page", "General", "Go to", "Meeting recording"]);
  expect(
    document
      .querySelector('[data-slot="shortcut-overlay-category"][data-elsewhere]')
      ?.querySelector("h3")?.textContent,
  ).toBe("Meeting recording");
  await expect
    .element(screen.getByText("All keyboard shortcuts."))
    .toBeInTheDocument();
});

test("groups: All shortcuts resets each time the overlay opens", async () => {
  function Host() {
    const [open, setOpen] = React.useState(true);
    return (
      <>
        <button type="button" onClick={() => setOpen((o) => !o)}>
          Flip
        </button>
        <ShortcutOverlay
          groups={GROUPS}
          open={open}
          onOpenChange={setOpen}
          triggerKey={false}
        />
      </>
    );
  }
  const screen = await render(<Host />);
  (
    screen
      .getByRole("switch", { name: "All shortcuts" })
      .element() as HTMLElement
  ).click();
  await expect.poll(headings).toContain("Meeting recording");
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.querySelector('[role="dialog"]')).toBeNull();
  (
    screen.getByRole("button", { name: "Flip" }).element() as HTMLElement
  ).click();
  await expect
    .element(screen.getByRole("switch", { name: "All shortcuts" }))
    .not.toBeChecked();
  expect(headings()).not.toContain("Meeting recording");
});

test("groups: a filter query searches every group, the hidden ones too", async () => {
  const screen = await render(
    <ShortcutOverlay groups={GROUPS} open triggerKey={false} searchable />,
  );
  await screen
    .getByRole("searchbox", { name: "Filter shortcuts" })
    .fill("play");
  expect(headings()).toEqual(["Meeting recording"]);
  const rows = document.querySelectorAll('[data-slot="shortcut-overlay-row"]');
  expect(rows).toHaveLength(1);
});
