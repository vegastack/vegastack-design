import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import {
  Command,
  CommandActions,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
} from "./command";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

/*
 * The eleven SPEC behaviours that used to live in `command.characterization.test.tsx` are ported
 * into this file, each marked `SPEC:`. That file pinned the RETIRED Base UI Combobox build; the
 * reset put `command` back on upstream's cmdk, which is the engine the spec was originally captured
 * against, so every one of the eleven is expressible again — including the two the Combobox build
 * could not honour (disabled-skip in navigation, and `value` controlling the highlight).
 */

/** The palette every test drives, as static children — cmdk registers items from the DOM. */
function Palette({
  items = ["Calendar", "Calculator", "Settings"].map((label) => ({ label })),
  onSelect,
  ...rootProps
}: {
  items?: { label: string; disabled?: boolean }[];
  onSelect?: (value: string) => void;
} & React.ComponentProps<typeof Command>) {
  return (
    <Command {...rootProps}>
      <CommandInput
        placeholder="Type a command…"
        aria-label="Command palette"
      />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Tools">
          {items.map((item) => (
            <CommandItem
              key={item.label}
              disabled={item.disabled}
              onSelect={(value) => onSelect?.(value)}
            >
              {item.label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

/**
 * The rows cmdk currently renders, in DOM order. cmdk UNMOUNTS a row that scores zero rather than
 * hiding it, so "in the DOM" and "visible to the user" are the same set. Scoped to the render's own
 * container: several `render()` calls accumulate in the page across a file.
 */
const rows = (root: ParentNode): string[] =>
  [...root.querySelectorAll('[data-slot="command-item"]')].map(
    (el) => el.textContent?.trim() ?? "",
  );

/**
 * The row cmdk has under the keyboard cursor. `="true"` is load-bearing: cmdk writes
 * `data-selected="false"` on every OTHER row, so a bare `[data-selected]` matches all of them and
 * would silently report the first row as active forever.
 */
const activeRow = (root: ParentNode): string | null => {
  const el = root.querySelector(
    '[data-slot="command-item"][data-selected="true"]',
  );
  return el ? (el.textContent?.trim() ?? "") : null;
};

const announcer = (root: ParentNode) =>
  root.querySelector('[data-slot="announcer"]') as HTMLElement | null;

// --- SPEC (ported from command.characterization.test.tsx) --------------------------------------

test("SPEC filtering: typing narrows to matches; clearing restores all", async () => {
  const screen = await render(<Palette />);
  const input = screen.getByRole("combobox", { name: "Command palette" });
  await input.fill("calc");
  expect(rows(screen.container)).toEqual(["Calculator"]);
  await input.fill("");
  // Membership, not order: cmdk RE-ORDERS the list by score while a query is live and does not put
  // the source order back when the query clears, so the restored set is what "restores all" means.
  expect([...rows(screen.container)].sort()).toEqual([
    "Calculator",
    "Calendar",
    "Settings",
  ]);
});

test("SPEC filtering: the better match ranks first", async () => {
  const screen = await render(
    <Palette items={[{ label: "Profile" }, { label: "Preferences" }]} />,
  );
  await screen.getByRole("combobox", { name: "Command palette" }).fill("pre");
  // Both match, so this is ranking rather than filtering: "Preferences" is a prefix hit and
  // "Profile" only a scattered one, and cmdk sorts the DOM by score.
  expect(rows(screen.container)).toEqual(["Preferences", "Profile"]);
});

test("SPEC arrows: ArrowDown/ArrowUp move the active row", async () => {
  const screen = await render(<Palette />);
  await screen.getByRole("combobox", { name: "Command palette" }).click();
  expect(activeRow(screen.container)).toBe("Calendar");
  await userEvent.keyboard("{ArrowDown}");
  expect(activeRow(screen.container)).toBe("Calculator");
  await userEvent.keyboard("{ArrowUp}");
  expect(activeRow(screen.container)).toBe("Calendar");
});

test("SPEC Home/End: jump to the first and last row", async () => {
  const screen = await render(<Palette />);
  await screen.getByRole("combobox", { name: "Command palette" }).click();
  await userEvent.keyboard("{End}");
  expect(activeRow(screen.container)).toBe("Settings");
  await userEvent.keyboard("{Home}");
  expect(activeRow(screen.container)).toBe("Calendar");
});

test("SPEC loop: with loop, ArrowUp from the first row wraps to the last", async () => {
  const screen = await render(<Palette loop />);
  await screen.getByRole("combobox", { name: "Command palette" }).click();
  await userEvent.keyboard("{ArrowUp}");
  expect(activeRow(screen.container)).toBe("Settings");
});

test("SPEC no-loop: ArrowUp from the first row stays on the first", async () => {
  const screen = await render(<Palette />);
  await screen.getByRole("combobox", { name: "Command palette" }).click();
  await userEvent.keyboard("{ArrowUp}");
  expect(activeRow(screen.container)).toBe("Calendar");
});

test("SPEC disabled-skip: arrow navigation steps over a disabled row", async () => {
  const screen = await render(
    <Palette
      items={[
        { label: "Alpha" },
        { label: "Beta", disabled: true },
        { label: "Gamma" },
      ]}
    />,
  );
  await screen.getByRole("combobox", { name: "Command palette" }).click();
  expect(activeRow(screen.container)).toBe("Alpha");
  await userEvent.keyboard("{ArrowDown}");
  expect(activeRow(screen.container)).toBe("Gamma");
});

test("SPEC Enter activates the active row (onSelect fires with its value)", async () => {
  const onSelect = vi.fn();
  const screen = await render(<Palette onSelect={onSelect} />);
  await screen.getByRole("combobox", { name: "Command palette" }).click();
  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard("{Enter}");
  expect(activeRow(screen.container)).toBe("Calculator");
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(onSelect).toHaveBeenCalledWith("Calculator");
});

test("SPEC disabled: a disabled row never fires onSelect", async () => {
  const onSelect = vi.fn();
  const screen = await render(
    <Palette items={[{ label: "Beta", disabled: true }]} onSelect={onSelect} />,
  );
  const row = screen.container.querySelector(
    '[data-slot="command-item"]',
  ) as HTMLElement;
  expect(row.getAttribute("aria-disabled")).toBe("true");
  // `force`: Playwright refuses to click a control it considers unavailable, and forcing is what
  // proves the row is inert rather than merely unreachable.
  await userEvent.click(row, { force: true });
  expect(onSelect).not.toHaveBeenCalled();
});

test("SPEC controlled value: the controlled value is the active row", async () => {
  function Controlled() {
    const [value, setValue] = React.useState("Settings");
    return <Palette value={value} onValueChange={setValue} />;
  }
  const screen = await render(<Controlled />);
  expect(activeRow(screen.container)).toBe("Settings");
});

test("SPEC async: rows that appear later become filterable and navigable", async () => {
  function AsyncPalette() {
    const [items, setItems] = React.useState<{ label: string }[]>([]);
    React.useEffect(() => {
      const timer = setTimeout(() => setItems([{ label: "Late item" }]), 50);
      return () => clearTimeout(timer);
    }, []);
    return <Palette items={items} />;
  }
  const screen = await render(<AsyncPalette />);
  await expect.element(screen.getByText("Late item")).toBeInTheDocument();
  await screen.getByRole("combobox", { name: "Command palette" }).fill("late");
  expect(rows(screen.container)).toEqual(["Late item"]);
  expect(activeRow(screen.container)).toBe("Late item");
});

test("SPEC IME: an Enter mid-composition does not activate a row", async () => {
  const onSelect = vi.fn();
  const screen = await render(<Palette onSelect={onSelect} />);
  const input = screen.getByRole("combobox", { name: "Command palette" });
  await input.click();
  const el = input.element() as HTMLInputElement;
  el.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
  el.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      keyCode: 229,
      isComposing: true,
      bubbles: true,
    }),
  );
  expect(onSelect).not.toHaveBeenCalled();
  el.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
});

test("A11Y-4: one polite region is mounted, and empty, from the first render", async () => {
  const screen = await render(<Palette />);
  const regions = [
    ...screen.container.querySelectorAll('[data-slot="announcer"]'),
  ];
  expect(regions.length).toBe(1);
  const region = regions[0] as HTMLElement;
  expect(region.getAttribute("role")).toBe("status");
  expect(region.getAttribute("aria-live")).toBe("polite");
  // Mounted EMPTY: a live region inserted at the moment it has content is frequently not spoken.
  expect(region.textContent).toBe("");
});

test("A11Y-3: narrowing the list announces the result count politely", async () => {
  const screen = await render(<Palette />);
  const input = screen.getByRole("combobox", { name: "Command palette" });
  await input.fill("cal");
  await expect
    .poll(() => announcer(screen.container)?.textContent)
    .toBe("2 results");
  await input.fill("calc");
  await expect
    .poll(() => announcer(screen.container)?.textContent)
    .toBe("1 result");
  await input.fill("zzz");
  await expect
    .poll(() => announcer(screen.container)?.textContent)
    .toBe("0 results");
  // Polite, never assertive: the region is a `status`, and nothing here is a `role="alert"`.
  expect(
    screen.container.querySelector('[role="alert"], [aria-live="assertive"]'),
  ).toBeNull();
});

test("API-18: CommandLoading is a polite status whose text is spoken", async () => {
  const screen = await render(
    <Command shouldFilter={false}>
      <CommandInput aria-label="Search meetings" />
      <CommandLoading />
      <CommandList />
    </Command>,
  );
  const loading = screen.container.querySelector(
    '[data-slot="command-loading"]',
  ) as HTMLElement;
  expect(loading.getAttribute("role")).toBe("status");
  expect(loading.hasAttribute("aria-valuenow")).toBe(false);
  expect(loading.hasAttribute("aria-label")).toBe(false);
  // The default copy is VOI-1's, and it is exposed rather than hidden behind cmdk's aria-hidden.
  expect(loading.textContent).toBe("Searching…");
  // Only the decorative search icon is hidden; the text is not.
  expect(loading.firstElementChild?.hasAttribute("aria-hidden")).toBe(false);
  const glyph = loading.querySelector("svg");
  expect(glyph?.getAttribute("aria-hidden")).toBe("true");
  // Its pulse is CSS that reduced motion turns off.
  expect(glyph?.getAttribute("class")).toContain("motion-safe:animate-pulse");
  expect(screen.container.querySelector('[role="progressbar"]')).toBeNull();
});

// --- OVL-20: footer actions ---------------------------------------------------------------------

/** A person picker with a footer: results above, "Assign to me" / "Unassign" below. */
function PickerWithActions({
  people = ["Ananya Rao", "Arjun Mehta"],
  onAction,
  ...rootProps
}: {
  people?: string[];
  onAction?: (action: string) => void;
} & React.ComponentProps<typeof Command>) {
  return (
    <Command {...rootProps}>
      <CommandInput placeholder="Search members" aria-label="Search members" />
      <CommandList>
        <CommandEmpty>No members found</CommandEmpty>
        <CommandGroup>
          {people.map((name) => (
            <CommandItem key={name}>{name}</CommandItem>
          ))}
        </CommandGroup>
        <CommandActions>
          <CommandItem onSelect={() => onAction?.("me")}>
            Assign to me
          </CommandItem>
          <CommandItem onSelect={() => onAction?.("none")}>
            Unassign
          </CommandItem>
        </CommandActions>
      </CommandList>
    </Command>
  );
}

test("OVL-20: footer actions stay through a search that matches nothing, below the empty state", async () => {
  const screen = await render(<PickerWithActions />);
  const input = screen.getByRole("combobox", { name: "Search members" });
  await input.fill("zzz");
  await expect
    .element(screen.getByText("No members found"))
    .toBeInTheDocument();
  expect(rows(screen.container)).toEqual(["Assign to me", "Unassign"]);
  const footer = screen.container.querySelector(
    '[data-slot="command-actions"]',
  ) as HTMLElement;
  expect(footer.className).toContain("sticky");
  expect(footer.className).toContain("bottom-0");
  // The footer still holds options, so the list stays a listbox.
  const list = screen.container.querySelector(
    '[data-slot="command-list"]',
  ) as HTMLElement;
  await expect.poll(() => list.getAttribute("role")).toBe("listbox");
});

test("OVL-20: a search that matches an action's text does not count it as a result", async () => {
  const screen = await render(<PickerWithActions people={["Una Brown"]} />);
  await screen.getByRole("combobox", { name: "Search members" }).fill("unas");
  // "Unassign" matches "unas" — but it is an action, not a result.
  await expect
    .element(screen.getByText("No members found"))
    .toBeInTheDocument();
  await expect
    .poll(() => announcer(screen.container)?.textContent)
    .toBe("0 results");
});

test("OVL-20: with shouldFilter off, the actions do not hide the empty state", async () => {
  const screen = await render(
    <PickerWithActions people={[]} shouldFilter={false} />,
  );
  await expect
    .element(screen.getByText("No members found"))
    .toBeInTheDocument();
  expect(rows(screen.container)).toEqual(["Assign to me", "Unassign"]);
});

test("OVL-20: the arrow keys reach the footer actions after the last result", async () => {
  const onAction = vi.fn();
  const screen = await render(<PickerWithActions onAction={onAction} />);
  await screen.getByRole("combobox", { name: "Search members" }).click();
  expect(activeRow(screen.container)).toBe("Ananya Rao");
  await userEvent.keyboard("{ArrowDown}{ArrowDown}");
  expect(activeRow(screen.container)).toBe("Assign to me");
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(onAction).toHaveBeenCalledWith("none");
});

test("OVL-20: a search that matches nothing highlights no action, so Enter runs nothing", async () => {
  const onAction = vi.fn();
  const screen = await render(<PickerWithActions onAction={onAction} />);
  const input = screen.getByRole("combobox", { name: "Search members" });
  await input.click();
  await userEvent.keyboard("zzz");
  await expect
    .element(screen.getByText("No members found"))
    .toBeInTheDocument();
  await expect.poll(() => activeRow(screen.container)).toBe(null);
  await userEvent.keyboard("{Enter}");
  expect(onAction).not.toHaveBeenCalled();
  // The arrow keys still reach the actions.
  await userEvent.keyboard("{ArrowDown}");
  await expect.poll(() => activeRow(screen.container)).toBe("Assign to me");
  await userEvent.keyboard("{Enter}");
  expect(onAction).toHaveBeenCalledWith("me");
});

test("OVL-20: the footer stays last after the results are ranked", async () => {
  const screen = await render(
    <PickerWithActions people={["Arjun Mehta", "Ananya Rao"]} />,
  );
  await screen.getByRole("combobox", { name: "Search members" }).fill("an");
  expect(rows(screen.container).slice(-2)).toEqual([
    "Assign to me",
    "Unassign",
  ]);
});

test("OVL-20: one result with two actions is not empty, at rest and with filtering off", async () => {
  const screen = await render(<PickerWithActions people={["Ananya Rao"]} />);
  await expect
    .poll(() => rows(screen.container))
    .toEqual(["Ananya Rao", "Assign to me", "Unassign"]);
  expect(
    screen.container.querySelector('[data-slot="command-empty"]'),
  ).toBeNull();
  const off = await render(
    <PickerWithActions people={["Ananya Rao"]} shouldFilter={false} />,
  );
  expect(off.container.querySelector('[data-slot="command-empty"]')).toBeNull();
});

test("OVL-20: ungrouped results stay above the footer after ranking, and the first is highlighted", async () => {
  const onPick = vi.fn();
  const screen = await render(
    <Command>
      <CommandInput aria-label="Search members" />
      <CommandList>
        <CommandEmpty>No members found</CommandEmpty>
        <CommandItem onSelect={onPick}>Arjun Mehta</CommandItem>
        <CommandItem onSelect={onPick}>Ananya Rao</CommandItem>
        <CommandActions>
          <CommandItem>Unassign</CommandItem>
        </CommandActions>
      </CommandList>
    </Command>,
  );
  const input = screen.getByRole("combobox", { name: "Search members" });
  await input.click();
  await userEvent.keyboard("an");
  await expect.poll(() => rows(screen.container).at(-1)).toBe("Unassign");
  await expect
    .poll(() => activeRow(screen.container))
    .toBe(rows(screen.container)[0]);
  await userEvent.keyboard("{Enter}");
  expect(onPick).toHaveBeenCalled();
});

test.each([false, true])(
  "OVL-20: an action reached with End loses the highlight once the user types (controlled: %s)",
  async (controlled) => {
    const onAction = vi.fn();
    function Picker() {
      const [value, setValue] = React.useState("");
      return controlled ? (
        <PickerWithActions
          value={value}
          onValueChange={setValue}
          onAction={onAction}
        />
      ) : (
        <PickerWithActions onAction={onAction} />
      );
    }
    const screen = await render(<Picker />);
    const input = screen.getByRole("combobox", { name: "Search members" });
    await input.click();
    await userEvent.keyboard("{End}");
    await expect.poll(() => activeRow(screen.container)).toBe("Unassign");
    await userEvent.keyboard("zz");
    await expect.poll(() => activeRow(screen.container)).toBe(null);
    await userEvent.keyboard("{Enter}");
    expect(onAction).not.toHaveBeenCalled();
  },
);

test("OVL-20: results that arrive after an async search get the highlight, not an action", async () => {
  function Async() {
    const [query, setQuery] = React.useState("");
    const [people, setPeople] = React.useState<string[]>([]);
    React.useEffect(() => {
      const id = setTimeout(
        () => setPeople(query ? ["Ananya Rao", "Arjun Mehta"] : []),
        150,
      );
      return () => clearTimeout(id);
    }, [query]);
    return (
      <Command shouldFilter={false}>
        <CommandInput
          aria-label="Search members"
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>No members found</CommandEmpty>
          <CommandGroup>
            {people.map((name) => (
              <CommandItem key={name}>{name}</CommandItem>
            ))}
          </CommandGroup>
          <CommandActions>
            <CommandItem>Unassign</CommandItem>
          </CommandActions>
        </CommandList>
      </Command>
    );
  }
  const screen = await render(<Async />);
  await screen.getByRole("combobox", { name: "Search members" }).click();
  await userEvent.keyboard("a");
  await expect.poll(() => activeRow(screen.container)).toBe("Ananya Rao");
});

test("OVL-20: a controlled picker vetoes the action highlight on consecutive unmatched searches", async () => {
  const onAction = vi.fn();
  function Controlled() {
    const [value, setValue] = React.useState("");
    return (
      <PickerWithActions
        value={value}
        onValueChange={setValue}
        onAction={onAction}
      />
    );
  }
  const screen = await render(<Controlled />);
  const input = screen.getByRole("combobox", { name: "Search members" });
  await input.click();
  await userEvent.keyboard("zz");
  await expect.poll(() => activeRow(screen.container)).toBe(null);
  await userEvent.keyboard("{Backspace}{Backspace}qq");
  await expect.poll(() => activeRow(screen.container)).toBe(null);
  await userEvent.keyboard("{Enter}");
  expect(onAction).not.toHaveBeenCalled();
});

test("OVL-20: a Ctrl chord that is not navigation (paste) does not allow the action highlight", async () => {
  const onAction = vi.fn();
  const screen = await render(<PickerWithActions onAction={onAction} />);
  const input = screen.getByRole("combobox", { name: "Search members" });
  await input.click();
  await userEvent.keyboard("{Control>}v{/Control}");
  await userEvent.keyboard("zz");
  await expect.poll(() => activeRow(screen.container)).toBe(null);
  await userEvent.keyboard("{Enter}");
  expect(onAction).not.toHaveBeenCalled();
});

test.each([false, true])(
  "OVL-20: consecutive matching searches over ungrouped results never leave an action highlighted (controlled: %s)",
  async (controlled) => {
    const onAction = vi.fn();
    const onPick = vi.fn();
    function Picker() {
      const [value, setValue] = React.useState("");
      return (
        <Command {...(controlled ? { value, onValueChange: setValue } : {})}>
          <CommandInput aria-label="Search members" />
          <CommandList>
            <CommandEmpty>No members found</CommandEmpty>
            <CommandItem onSelect={onPick}>Arjun Mehta</CommandItem>
            <CommandItem onSelect={onPick}>Ananya Rao</CommandItem>
            <CommandActions>
              <CommandItem onSelect={onAction}>Unassign</CommandItem>
            </CommandActions>
          </CommandList>
        </Command>
      );
    }
    const screen = await render(<Picker />);
    await screen.getByRole("combobox", { name: "Search members" }).click();
    await userEvent.keyboard("an");
    await userEvent.keyboard("a");
    await expect.poll(() => activeRow(screen.container)).toBe("Ananya Rao");
    await userEvent.keyboard("{Enter}");
    expect(onAction).not.toHaveBeenCalled();
    expect(onPick).toHaveBeenCalled();
  },
);

test("OVL-20: a palette without actions keeps cmdk's own highlight (a pending default value)", async () => {
  function Async() {
    const [items, setItems] = React.useState(["Alpha"]);
    React.useEffect(() => {
      const id = setTimeout(() => setItems(["Alpha", "Beta"]), 100);
      return () => clearTimeout(id);
    }, []);
    return (
      <Command shouldFilter={false} defaultValue="Beta">
        <CommandInput aria-label="Search" />
        <CommandList>
          {items.map((item) => (
            <CommandItem key={item}>{item}</CommandItem>
          ))}
        </CommandList>
      </Command>
    );
  }
  const screen = await render(<Async />);
  await expect.poll(() => activeRow(screen.container)).toBe("Beta");
});

test("in a popover a list being fetched is as high as a full one, and a new search moves no row", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const list = (state: "first" | "rows" | "again") => (
    <Popover defaultOpen>
      <PopoverTrigger>Company</PopoverTrigger>
      <PopoverContent className="p-0">
        <Command shouldFilter={false}>
          <CommandInput aria-label="Search" />
          <CommandList data-testid="list">
            {state === "rows" ? null : <CommandLoading />}
            {state === "first" ? null : (
              <CommandGroup>
                {Array.from({ length: 12 }, (_, i) => (
                  <CommandItem key={i} value={`c${i}`}>
                    Company {i}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
  const screen = await render(list("first"));
  // Offsets, not rectangles: the popover zooms in while it opens.
  const box = () => screen.getByTestId("list").element() as HTMLElement;
  await expect.element(screen.getByText("Searching…")).toBeInTheDocument();
  // Said, not drawn: the rows stand in its place.
  expect(
    screen.getByText("Searching…").element().getBoundingClientRect().width,
  ).toBeLessThanOrEqual(1);
  const loading = box().offsetHeight;
  expect(loading).toBeGreaterThan(200);
  await screen.rerender(list("rows"));
  const first = screen.getByText("Company 0", { exact: true });
  await expect.element(first).toBeVisible();
  expect(Math.abs(box().offsetHeight - loading)).toBeLessThanOrEqual(1);
  const row = () => first.element().closest<HTMLElement>("[cmdk-item]")!;
  const top = row().offsetTop;
  await screen.rerender(list("again"));
  // A status may not sit in a listbox with options, so the announcer outside it says the words.
  await expect
    .poll(() => announcer(document.body)?.textContent)
    .toBe("Searching…");
  expect(box().querySelector('[data-slot="announcer"]')).toBeNull();
  expect(box().querySelector('[role="status"]')).toBeNull();
  expect(row().offsetTop).toBe(top);
});

test("words of your own in CommandLoading stay in sight in a popover", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const screen = await render(
    <Popover defaultOpen>
      <PopoverTrigger>Company</PopoverTrigger>
      <PopoverContent className="p-0">
        <Command shouldFilter={false}>
          <CommandList>
            <CommandLoading>
              <span>Searching archived companies…</span>
            </CommandLoading>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>,
  );
  const words = screen.getByText("Searching archived companies…");
  await expect.element(words).toBeVisible();
  expect((words.element() as HTMLElement).offsetWidth).toBeGreaterThan(100);
  expect(
    document.querySelector('[data-slot="command-loading-rows"]'),
  ).toBeNull();
});
