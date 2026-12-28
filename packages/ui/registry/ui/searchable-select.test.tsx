import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import {
  SearchableSelect,
  type SearchableSelectProps,
} from "./searchable-select";

interface Project {
  id: string;
  name: string;
}

const PROJECTS: Project[] = [
  { id: "atlas", name: "Atlas" },
  { id: "borealis", name: "Borealis" },
  { id: "cinder", name: "Cinder" },
];

function Picker(props: Partial<SearchableSelectProps<Project>>) {
  return (
    <SearchableSelect<Project>
      items={PROJECTS}
      itemToKey={(project) => project.id}
      itemToStringLabel={(project) => project.name}
      isItemEqualToValue={(a, b) => a.id === b.id}
      renderItem={(project) => project.name}
      searchLabel="Search projects"
      searchPlaceholder="Search projects…"
      placeholder="Select project"
      emptyMessage="No project found."
      // Three projects: below the standard's search threshold, so the search is asked for.
      searchable
      {...(props as Record<string, unknown>)}
    />
  );
}

test("filters through the in-panel search field", async () => {
  const screen = await render(<Picker />);
  await screen.getByRole("combobox").click();
  await screen.getByPlaceholder("Search projects…").fill("Cin");
  await expect.element(screen.getByText("Cinder")).toBeInTheDocument();
  await expect.poll(() => document.body.textContent).not.toContain("Atlas");
});

// The single-code-path guarantee this preset exists to enforce (audit B8-02): both modalities
// go through the Combobox root's `onValueChange` and nowhere else.
test("pointer click and keyboard Enter report the same value", async () => {
  const onPointer = vi.fn();
  const onKeyboard = vi.fn();
  // Two live instances rather than a render/unmount pair: unmounting mid-test tears down the
  // shared container and every later render in the file lands in a detached node.
  const screen = await render(
    <>
      <Picker aria-label="Pointer picker" onValueChange={onPointer} />
      <Picker aria-label="Keyboard picker" onValueChange={onKeyboard} />
    </>,
  );

  await screen.getByRole("combobox", { name: "Pointer picker" }).click();
  await screen.getByRole("option", { name: "Borealis" }).click();

  await screen.getByRole("combobox", { name: "Keyboard picker" }).click();
  await screen.getByPlaceholder("Search projects…").fill("Borealis");
  await userEvent.keyboard("{Enter}");

  expect(onPointer).toHaveBeenCalledWith(PROJECTS[1]);
  expect(onKeyboard.mock.calls).toEqual(onPointer.mock.calls);
});

test("with no search field, a reopened list shows every option after another pick", async () => {
  function Controlled() {
    const [value, setValue] = React.useState<Project | null>(PROJECTS[0]!);
    return (
      <Picker
        aria-label="Group by"
        searchable={false}
        value={value}
        onValueChange={(next) => setValue(next as Project | null)}
      />
    );
  }
  const screen = await render(<Controlled />);
  const trigger = screen.getByRole("combobox", { name: "Group by" });
  const options = () =>
    [...document.querySelectorAll('[role="option"]')].map(
      (option) => option.textContent,
    );
  await trigger.click();
  await screen.getByRole("option", { name: "Cinder" }).click();
  await expect.element(trigger).toHaveTextContent("Cinder");
  await trigger.click();
  await expect.poll(options).toEqual(["Atlas", "Borealis", "Cinder"]);
  await userEvent.keyboard("{Escape}");
});

test("the clear control reports null", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <Picker value={PROJECTS[0]} clearable onValueChange={onValueChange} />,
  );
  await screen.getByRole("button", { name: "Clear selection" }).click();
  expect(onValueChange).toHaveBeenCalledWith(null);
});

test("DS-22: the form posts the item's key under name", async () => {
  const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    return new FormData(event.currentTarget).get("project");
  });
  const screen = await render(
    <form onSubmit={onSubmit}>
      <Picker name="project" value={PROJECTS[1]} onValueChange={() => {}} />
      <button type="submit">Save</button>
    </form>,
  );
  await screen.getByRole("button", { name: "Save" }).click();
  expect(onSubmit).toHaveBeenCalledOnce();
  expect(onSubmit.mock.results[0]!.value).toBe("borealis");
});

test("DS-22: required blocks the submit while nothing is selected", async () => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
  const screen = await render(
    <form onSubmit={onSubmit}>
      <Picker name="project" required />
      <button type="submit">Save</button>
    </form>,
  );
  await screen.getByRole("button", { name: "Save" }).click();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("DS-22: clearing returns focus to the trigger", async () => {
  function Clearable() {
    const [value, setValue] = React.useState<Project | null>(PROJECTS[0]!);
    return (
      <Picker
        clearable
        value={value}
        onValueChange={(next) => setValue(next as Project | null)}
      />
    );
  }
  const screen = await render(<Clearable />);
  await screen.getByRole("button", { name: "Clear selection" }).click();
  const trigger = screen.getByRole("combobox", { name: "Select project" });
  await expect.element(trigger).toHaveFocus();
});

// ---- DS-38: server search, several values, option details -------------------------------------

test("remote mode never filters locally and announces loading once (DS-38)", async () => {
  const onSearchChange = vi.fn();
  const screen = await render(
    <Picker remote loading onSearchChange={onSearchChange} />,
  );
  await screen.getByRole("combobox").click();
  await screen.getByPlaceholder("Search projects…").fill("zzz");
  expect(onSearchChange).toHaveBeenLastCalledWith("zzz");
  await expect
    .element(screen.getByRole("option", { name: "Atlas" }))
    .toBeInTheDocument();
  const status = document.querySelector(
    '[data-slot="searchable-select-status"]',
  )!;
  expect(status.getAttribute("role")).toBe("status");
  expect(status.textContent).toContain("Searching…");
  expect(status.closest('[role="listbox"]')).toBeNull();
});

test("an error shows in the panel and Try again retries (DS-38)", async () => {
  const onRetry = vi.fn();
  const screen = await render(
    <Picker remote error="Couldn't load projects." onRetry={onRetry} />,
  );
  await screen.getByRole("combobox").click();
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Couldn't load projects.");
  await screen.getByRole("button", { name: "Try again" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});

test("loadMore pages inside the panel on scroll, with skeleton options and no button (DS-38)", async () => {
  const onLoadMore = vi.fn();
  const screen = await render(
    <Picker remote loadMore={{ hasMore: true, onLoadMore }} />,
  );
  await screen.getByRole("combobox").click();
  // The short list leaves the sentinel in view: the next page is requested once.
  await expect.poll(() => onLoadMore.mock.calls.length).toBe(1);
  const sentinel = document.querySelector('[data-slot="load-more-sentinel"]');
  expect(sentinel?.closest('[role="listbox"]')).not.toBeNull();
  expect(document.querySelector('[data-slot="load-more"] button')).toBeNull();
  await screen.rerender(
    <Picker remote loadMore={{ hasMore: true, loading: true, onLoadMore }} />,
  );
  await expect
    .poll(() => document.querySelector('[data-slot="load-more-skeleton"]'))
    .not.toBeNull();
});

test("a page the host filtered empty keeps paging (DS-38)", async () => {
  const onLoadMore = vi.fn();
  const screen = await render(
    <Picker remote items={[]} loadMore={{ hasMore: true, onLoadMore }} />,
  );
  await screen.getByRole("combobox").click();
  await expect.poll(() => onLoadMore.mock.calls.length).toBe(1);
});

test("leading items come first and are never filtered out (DS-38)", async () => {
  const me = { id: "me", name: "Me" };
  const screen = await render(<Picker leadingItems={[me]} />);
  await screen.getByRole("combobox").click();
  await screen.getByPlaceholder("Search projects…").fill("Cin");
  const options = [...document.querySelectorAll('[role="option"]')].map(
    (o) => o.textContent,
  );
  expect(options).toEqual(["Me", "Cinder"]);
});

test("multiple picks several values and the trigger reads them (DS-38)", async () => {
  function Multi() {
    const [value, setValue] = React.useState<Project[]>([PROJECTS[0]!]);
    return (
      <SearchableSelect<Project, true>
        multiple
        items={PROJECTS}
        value={value}
        onValueChange={setValue}
        itemToKey={(p) => p.id}
        itemToStringLabel={(p) => p.name}
        isItemEqualToValue={(a, b) => a.id === b.id}
        renderItem={(p) => p.name}
        searchLabel="Search projects"
        placeholder="Select projects"
        aria-label="Projects"
      />
    );
  }
  const screen = await render(<Multi />);
  const trigger = screen.getByRole("combobox", { name: "Projects" });
  await expect.element(trigger).toHaveTextContent("Atlas");
  await trigger.click();
  await screen.getByRole("option", { name: "Borealis" }).click();
  await expect.element(trigger).toHaveTextContent("Atlas, Borealis");
  await expect
    .element(screen.getByRole("option", { name: "Borealis" }))
    .toHaveAttribute("aria-selected", "true");
  await screen.getByRole("option", { name: "Cinder" }).click();
  await expect.element(trigger).toHaveTextContent("3 selected");
});

test("onCreateOption: an Add row for text no option has; typing never highlights it, Enter asks, a second Enter adds", async () => {
  const created: Project = { id: "dune", name: "Dune" };
  const onCreateOption = vi.fn(async () => created);
  const onValueChange = vi.fn();
  const screen = await render(
    <Picker onCreateOption={onCreateOption} onValueChange={onValueChange} />,
  );
  await screen.getByRole("combobox").click();
  const search = screen.getByPlaceholder("Search projects…");
  // An exact label (any case, spaces around) offers no row.
  await search.fill(" atlas ");
  await expect
    .element(screen.getByRole("option", { name: "Atlas" }))
    .toBeVisible();
  await expect
    .poll(() => document.querySelector("[data-slot=searchable-select-create]"))
    .toBeNull();
  await search.fill("Dune ");
  const add = screen.getByRole("option", { name: "Add “Dune”" });
  await expect.element(add).toBeVisible();
  // It stands in for the empty message, and is reached like any option.
  await expect
    .poll(() => document.body.textContent)
    .not.toContain("No project found.");
  await expect.element(add).not.toHaveAttribute("data-highlighted");
  await expect.element(search).not.toHaveAttribute("aria-activedescendant");
  // The Enter that ends a composition (Safari sends it with this code) asks for nothing.
  search.element().dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      keyCode: 229,
      bubbles: true,
      cancelable: true,
    }),
  );
  await new Promise((done) => setTimeout(done, 50));
  await expect.element(add).not.toHaveAttribute("data-highlighted");
  await userEvent.keyboard("{Enter}");
  await expect.element(add).toHaveAttribute("data-highlighted");
  expect(onCreateOption).not.toHaveBeenCalled();
  await expect
    .element(search)
    .toHaveAttribute("aria-activedescendant", add.element().id);
  // Typing on takes the highlight away again.
  await search.fill("Dune");
  await expect.element(add).not.toHaveAttribute("data-highlighted");
  await userEvent.keyboard("{Enter}{Enter}");
  await vi.waitFor(() => expect(onCreateOption).toHaveBeenCalledWith("Dune"));
  await vi.waitFor(() =>
    expect(onValueChange).toHaveBeenLastCalledWith(created),
  );
  expect(onValueChange).toHaveBeenCalledTimes(1);
});

test("remote: Enter typed right after the words takes what they find, not a row shown before them", async () => {
  const onValueChange = vi.fn();
  const picker = (props: Partial<React.ComponentProps<typeof Picker>>) => (
    <Picker
      remote
      onSearchChange={() => {}}
      onValueChange={onValueChange}
      {...props}
    />
  );
  const screen = await render(picker({}));
  await screen.getByRole("combobox").click();
  await screen.getByPlaceholder("Search projects…").fill("Cin");
  await screen.rerender(picker({ loading: true }));
  await userEvent.keyboard("{Enter}");
  expect(onValueChange).not.toHaveBeenCalled();
  await screen.rerender(picker({ items: [PROJECTS[2]!] }));
  await expect.poll(() => onValueChange.mock.calls).toEqual([[PROJECTS[2]]]);
});

test("remote: words and Enter typed before the first list arrives take what they find", async () => {
  const onValueChange = vi.fn();
  const picker = (props: Partial<React.ComponentProps<typeof Picker>>) => (
    <Picker
      remote
      onSearchChange={() => {}}
      onValueChange={onValueChange}
      {...props}
    />
  );
  const screen = await render(picker({ items: [], settled: false }));
  await screen.getByRole("combobox").click();
  await screen.getByPlaceholder("Search projects…").click();
  await userEvent.keyboard("cin{Enter}");
  expect(onValueChange).not.toHaveBeenCalled();
  await screen.rerender(picker({ items: [PROJECTS[2]!], settled: true }));
  await expect.poll(() => onValueChange.mock.calls).toEqual([[PROJECTS[2]]]);
});

test("onCreateOption: Enter asks for nothing while a remote search is loading", async () => {
  const onCreateOption = vi.fn(async () => ({ id: "dune", name: "Dune" }));
  const onValueChange = vi.fn();
  const picker = (props: Partial<React.ComponentProps<typeof Picker>>) => (
    <Picker
      remote
      onSearchChange={() => {}}
      onCreateOption={onCreateOption}
      onValueChange={onValueChange}
      {...props}
    />
  );
  const screen = await render(picker({ items: [], loading: true }));
  await screen.getByRole("combobox").click();
  await screen.getByPlaceholder("Search projects…").fill("Dune");
  const add = screen.getByRole("option", { name: "Add “Dune”" });
  await expect.element(add).toBeVisible();
  await userEvent.keyboard("{Enter}{Enter}");
  await expect.element(add).not.toHaveAttribute("data-highlighted");
  expect(onCreateOption).not.toHaveBeenCalled();
  expect(onValueChange).not.toHaveBeenCalled();
  // Nothing came: now the two steps work.
  await screen.rerender(picker({ items: [], loading: false }));
  await userEvent.keyboard("{Enter}{Enter}");
  await vi.waitFor(() => expect(onCreateOption).toHaveBeenCalledWith("Dune"));
});

test("onCreateOption with multiple: the new option joins the selection", async () => {
  const created: Project = { id: "dune", name: "Dune" };
  const onValueChange = vi.fn();
  const screen = await render(
    <SearchableSelect<Project, true>
      multiple
      items={PROJECTS}
      value={[PROJECTS[0]!]}
      onValueChange={onValueChange}
      itemToKey={(project) => project.id}
      itemToStringLabel={(project) => project.name}
      onCreateOption={async () => created}
      createLabel={(query) => `Create ${query}`}
      searchLabel="Search projects"
      searchPlaceholder="Search projects…"
      aria-label="Projects"
    />,
  );
  await screen.getByRole("combobox", { name: "Projects" }).click();
  await screen.getByPlaceholder("Search projects…").fill("Dune");
  await screen.getByRole("option", { name: "Create Dune" }).click();
  await vi.waitFor(() =>
    expect(onValueChange).toHaveBeenLastCalledWith([PROJECTS[0], created]),
  );
});

test("onCreateOption: a pick made while the new option is on its way is kept", async () => {
  const created: Project = { id: "dune", name: "Dune" };
  let land!: (project: Project) => void;
  function Host() {
    const [value, setValue] = React.useState<Project[]>([PROJECTS[0]!]);
    return (
      <>
        <SearchableSelect<Project, true>
          multiple
          items={PROJECTS}
          value={value}
          onValueChange={setValue}
          itemToKey={(project) => project.id}
          itemToStringLabel={(project) => project.name}
          onCreateOption={() =>
            new Promise<Project>((resolve) => {
              land = resolve;
            })
          }
          searchLabel="Search projects"
          searchPlaceholder="Search projects…"
          aria-label="Projects"
        />
        <output data-testid="value">
          {value.map((p) => p.name).join(",")}
        </output>
      </>
    );
  }
  const screen = await render(<Host />);
  await screen.getByRole("combobox", { name: "Projects" }).click();
  const search = screen.getByPlaceholder("Search projects…");
  await search.fill("Dune");
  await screen.getByRole("option", { name: "Add “Dune”" }).click();
  await search.fill("");
  await screen.getByRole("option", { name: "Borealis" }).click();
  await expect
    .element(screen.getByTestId("value"))
    .toHaveTextContent("Atlas,Borealis");
  land(created);
  await expect
    .element(screen.getByTestId("value"))
    .toHaveTextContent("Atlas,Borealis,Dune");
});

test("onCreateOption: a single pick made while the new option is on its way wins", async () => {
  let land!: (project: Project) => void;
  const onValueChange = vi.fn();
  const screen = await render(
    <Picker
      onValueChange={onValueChange}
      onCreateOption={() =>
        new Promise<Project>((resolve) => {
          land = resolve;
        })
      }
    />,
  );
  await screen.getByRole("combobox").click();
  await screen.getByPlaceholder("Search projects…").fill("Dune");
  await userEvent.keyboard("{Enter}{Enter}");
  await screen.getByRole("combobox").click();
  await screen.getByPlaceholder("Search projects…").fill("Cin");
  await screen.getByRole("option", { name: "Cinder" }).click();
  land({ id: "dune", name: "Dune" });
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(onValueChange.mock.calls.map(([v]) => v?.name)).toEqual(["Cinder"]);
});

test("onCreateOption: clearing while the new option is on its way keeps it cleared", async () => {
  let land!: (project: Project) => void;
  const onValueChange = vi.fn();
  const screen = await render(
    <Picker
      value={PROJECTS[0]}
      clearable
      onValueChange={onValueChange}
      onCreateOption={() =>
        new Promise<Project>((resolve) => {
          land = resolve;
        })
      }
    />,
  );
  await screen.getByRole("combobox").click();
  await screen.getByPlaceholder("Search projects…").fill("Dune");
  await userEvent.keyboard("{Enter}{Enter}");
  await screen.getByRole("button", { name: "Clear selection" }).click();
  land({ id: "dune", name: "Dune" });
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(onValueChange.mock.calls.map(([v]) => v)).toEqual([null]);
});

/* selectAll — a "select all" row first in a multiple picker */

function SelectAllPicker({
  initial = [],
  onChange,
  ...props
}: {
  initial?: Project[];
  onChange?: (value: Project[]) => void;
} & Partial<SearchableSelectProps<Project, true>>) {
  const [value, setValue] = React.useState<Project[]>(initial);
  return (
    <SearchableSelect<Project, true>
      multiple
      items={PROJECTS}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      itemToKey={(p) => p.id}
      itemToStringLabel={(p) => p.name}
      searchLabel="Search projects"
      placeholder="Select projects"
      aria-label="Projects"
      searchable
      selectAll={{ label: (n) => `All ${n} projects` }}
      {...(props as Record<string, unknown>)}
    />
  );
}

const selectAllRow = () =>
  document.querySelector<HTMLElement>(
    '[data-slot="searchable-select-select-all"]',
  );

test("selectAll: choosing it selects every option, choosing it again clears them", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <SelectAllPicker initial={[PROJECTS[1]!]} onChange={onChange} />,
  );
  const trigger = screen.getByRole("combobox", { name: "Projects" });
  await trigger.click();
  await screen.getByRole("option", { name: "All 3 projects" }).click();
  expect(onChange).toHaveBeenLastCalledWith([
    PROJECTS[1],
    PROJECTS[0],
    PROJECTS[2],
  ]);
  await expect.element(trigger).toHaveTextContent("3 selected");
  // The panel stays open, as for any pick with `multiple`.
  await screen.getByRole("option", { name: "All 3 projects" }).click();
  expect(onChange).toHaveBeenLastCalledWith([]);
  await expect.element(trigger).toHaveTextContent("Select projects");
});

test("selectAll: first in arrow order; Enter and Space toggle it", async () => {
  const onChange = vi.fn();
  const screen = await render(<SelectAllPicker onChange={onChange} />);
  await screen.getByRole("combobox", { name: "Projects" }).click();
  // The search field has focus; the first ArrowDown lands on the select-all row.
  await expect.element(screen.getByPlaceholder("Search…")).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(selectAllRow()!).toHaveAttribute("data-highlighted");
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(screen.getByRole("option", { name: "Atlas" }))
    .toHaveAttribute("data-highlighted");
  await userEvent.keyboard("{ArrowUp}");
  await expect.element(selectAllRow()!).toHaveAttribute("data-highlighted");

  await userEvent.keyboard("{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(PROJECTS);
  await userEvent.keyboard(" ");
  expect(onChange).toHaveBeenLastCalledWith([]);
  expect(onChange).toHaveBeenCalledTimes(2);
  // Space toggled the row; it typed nothing into the search field.
  await expect.element(screen.getByPlaceholder("Search…")).toHaveValue("");
  await userEvent.keyboard(" ");
  expect(onChange).toHaveBeenLastCalledWith(PROJECTS);
});

test("selectAll: a search hides the row; clearing the search brings it back", async () => {
  const screen = await render(<SelectAllPicker />);
  await screen.getByRole("combobox", { name: "Projects" }).click();
  const search = screen.getByPlaceholder("Search…");
  await search.fill("bor");
  await expect
    .element(screen.getByRole("option", { name: "Borealis" }))
    .toBeInTheDocument();
  expect(selectAllRow()).toBeNull();
  expect(screen.getByRole("option").elements()).toHaveLength(1);
  await search.fill("");
  await expect
    .element(screen.getByRole("option", { name: "All 3 projects" }))
    .toBeInTheDocument();
});

test("selectAll: disabled options are neither counted nor selected", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <SelectAllPicker
      onChange={onChange}
      itemToDisabledReason={(p: Project) =>
        p.id === "cinder" ? "Archived" : undefined
      }
    />,
  );
  await screen.getByRole("combobox", { name: "Projects" }).click();
  await screen.getByRole("option", { name: "All 2 projects" }).click();
  expect(onChange).toHaveBeenLastCalledWith([PROJECTS[0], PROJECTS[1]]);
  await expect
    .element(selectAllRow()!)
    .toHaveAttribute("data-state", "checked");
});

test("selectAll without a search field: Space toggles the hovered row, once", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <SelectAllPicker onChange={onChange} searchable={false} />,
  );
  await screen.getByRole("combobox", { name: "Projects" }).click();
  await screen.getByRole("option", { name: "All 3 projects" }).hover();
  await expect.element(selectAllRow()!).toHaveAttribute("data-highlighted");
  await userEvent.keyboard(" ");
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenLastCalledWith(PROJECTS);
});

test("selectAll follows isItemEqualToValue, as the rows do", async () => {
  const onChange = vi.fn();
  // A selected value whose key differs from the list's; the order-sensitive comparator takes
  // (item, value), as Base UI calls it for each row, and resolves the value's canonical id.
  const stale = { id: "old-atlas", name: "Atlas", canonicalId: "atlas" };
  const screen = await render(
    <SelectAllPicker
      initial={[stale]}
      onChange={onChange}
      isItemEqualToValue={(item: Project, value: Project) =>
        item.id === ((value as typeof stale).canonicalId ?? value.id)
      }
    />,
  );
  await screen.getByRole("combobox", { name: "Projects" }).click();
  await expect
    .element(selectAllRow()!)
    .toHaveAttribute("data-state", "indeterminate");
  await screen.getByRole("option", { name: "All 3 projects" }).click();
  expect(onChange).toHaveBeenLastCalledWith([stale, PROJECTS[1], PROJECTS[2]]);
  await expect
    .element(selectAllRow()!)
    .toHaveAttribute("data-state", "checked");
  await screen.getByRole("option", { name: "All 3 projects" }).click();
  expect(onChange).toHaveBeenLastCalledWith([]);
});

test("a short list without a search row keeps the full keys", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <Picker searchable={undefined} onValueChange={onValueChange} />,
  );
  const trigger = screen.getByRole("combobox", { name: "Select project" });
  (trigger.element() as HTMLElement).focus();
  // Type-ahead and Enter pick, arrows move, Escape closes and the keys go back to the trigger.
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(screen.getByRole("listbox")).toBeVisible();
  expect(document.querySelector('[data-slot="combobox-input"]')).toBeNull();
  await userEvent.keyboard("c");
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => onValueChange.mock.lastCall?.[0]?.id).toBe("cinder");
  (trigger.element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(screen.getByRole("listbox")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.activeElement).toBe(trigger.element());
});

test("on a phone the sheet's choice posts with the form, and required holds the submit", async () => {
  // A phone: its width (the test window) and a finger.
  const real = window.matchMedia.bind(window);
  const finger = vi
    .spyOn(window, "matchMedia")
    .mockImplementation((query: string) =>
      query.includes("pointer: coarse")
        ? ({
            matches: true,
            media: query,
            onchange: null,
            addEventListener: () => {},
            removeEventListener: () => {},
            addListener: () => {},
            removeListener: () => {},
            dispatchEvent: () => false,
          } as MediaQueryList)
        : real(query),
    );
  try {
    function Controlled() {
      const [value, setValue] = React.useState<Project | null>(null);
      return (
        <form aria-label="New task">
          <Picker
            aria-label="Project"
            name="project"
            required
            value={value}
            onValueChange={(next) => setValue(next as Project | null)}
          />
        </form>
      );
    }
    const screen = await render(<Controlled />);
    const form = screen
      .getByRole("form", { name: "New task" })
      .element() as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);
    await screen.getByRole("button", { name: "Project" }).click();
    // By keys: the sheet's search takes them at once.
    await expect
      .element(screen.getByRole("combobox", { name: "Search projects" }))
      .toHaveFocus();
    await userEvent.keyboard("bor{Enter}");
    await expect.poll(() => new FormData(form).get("project")).toBe("borealis");
    expect(form.checkValidity()).toBe(true);
  } finally {
    finger.mockRestore();
  }
});

test("without a search row, a failed load still offers Try again", async () => {
  const onRetry = vi.fn();
  const screen = await render(
    <Picker
      aria-label="Project"
      searchable={false}
      items={[]}
      error="Couldn't load projects"
      onRetry={onRetry}
    />,
  );
  await screen.getByRole("combobox", { name: "Project" }).click();
  await screen.getByRole("button", { name: "Try again" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});

/** A phone for the test: its width (the test window) and a finger. */
function fingerPointer() {
  const real = window.matchMedia.bind(window);
  return vi.spyOn(window, "matchMedia").mockImplementation((query: string) =>
    query.includes("pointer: coarse")
      ? ({
          matches: true,
          media: query,
          onchange: null,
          addEventListener: () => {},
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
          dispatchEvent: () => false,
        } as MediaQueryList)
      : real(query),
  );
}

test("typing on a closed short list picks the matching option", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <Picker searchable={undefined} onValueChange={onValueChange} />,
  );
  (
    screen
      .getByRole("combobox", { name: "Select project" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("c");
  await expect.poll(() => onValueChange.mock.lastCall?.[0]?.id).toBe("cinder");
});

test("a sheet posts 0 as a value, and an empty multiple posts nothing", async () => {
  const finger = fingerPointer();
  try {
    const numbers = (
      props: Partial<SearchableSelectProps<number, boolean>>,
    ) => (
      <SearchableSelect<number, boolean>
        items={[0, 1, 2]}
        itemToKey={String}
        itemToStringLabel={(n) => `Level ${n}`}
        renderItem={(n) => `Level ${n}`}
        searchLabel="Search levels"
        {...(props as Record<string, unknown>)}
      />
    );
    const screen = await render(
      <form aria-label="Levels">
        {numbers({ name: "one", value: 0, "aria-label": "One" })}
        {numbers({
          name: "many",
          multiple: true,
          value: [],
          "aria-label": "Many",
        })}
      </form>,
    );
    const form = screen
      .getByRole("form", { name: "Levels" })
      .element() as HTMLFormElement;
    const data = new FormData(form);
    expect(data.getAll("one")).toEqual(["0"]);
    expect(data.getAll("many")).toEqual([]);
  } finally {
    finger.mockRestore();
  }
});

test("an inline list in a form posts its value and honours required", async () => {
  function Inline() {
    const [value, setValue] = React.useState<Project | null>(null);
    return (
      <form aria-label="Pick">
        <Picker
          inline
          aria-label="Project"
          name="project"
          required
          value={value}
          onValueChange={(next) => setValue(next as Project | null)}
        />
        <button type="button" onClick={() => setValue(PROJECTS[2]!)}>
          Choose Cinder
        </button>
      </form>
    );
  }
  const screen = await render(<Inline />);
  const form = screen
    .getByRole("form", { name: "Pick" })
    .element() as HTMLFormElement;
  expect(form.checkValidity()).toBe(false);
  await screen.getByRole("button", { name: "Choose Cinder" }).click();
  await expect.poll(() => new FormData(form).get("project")).toBe("cinder");
  expect(form.checkValidity()).toBe(true);
});

// A short list (plain) and a long one (searchable, nine options): both keep every chosen value a
// row while the list changes, so it can still be taken off.
const MANY: Project[] = [
  ...PROJECTS,
  ...["Delta", "Ember", "Fjord", "Garnet", "Harbor", "Iris"].map((name) => ({
    id: name.toLowerCase(),
    name,
  })),
];
for (const [kind, all] of [
  ["short", PROJECTS],
  ["long", MANY],
] as const)
  test(`a ${kind} list that changes while open drops no chosen value`, async () => {
    const onValueChange = vi.fn();
    const picker = (items: readonly Project[]) => (
      <Picker
        {...({
          searchable: undefined,
          multiple: true,
          items,
          value: [all[0]!, all[1]!],
          onValueChange,
          "aria-label": "Projects",
        } as unknown as Partial<SearchableSelectProps<Project>>)}
      />
    );
    const screen = await render(picker(all));
    await screen.getByRole("combobox", { name: "Projects" }).click();
    await expect
      .element(screen.getByRole("option", { name: "Cinder" }))
      .toBeVisible();
    await screen.rerender(picker(all.slice(1)));
    await new Promise((done) => setTimeout(done, 200));
    expect(onValueChange).not.toHaveBeenCalled();
    // Still there to be taken off.
    await expect
      .element(screen.getByRole("option", { name: "Atlas" }))
      .toBeVisible();
  });

// One list of options: a chosen value the host no longer lists is an option like the others, so
// its label is no new option to add, and Select all counts and clears it.
test("a kept chosen value is no option to add again", async () => {
  const onCreateOption = vi.fn(async () => PROJECTS[0]!);
  const screen = await render(
    <Picker
      items={PROJECTS.slice(1)}
      value={PROJECTS[0]!}
      onCreateOption={onCreateOption}
    />,
  );
  await screen.getByRole("combobox").click();
  await screen.getByPlaceholder("Search projects…").fill("Atlas");
  await expect
    .element(screen.getByRole("option", { name: "Atlas" }))
    .toBeVisible();
  await expect
    .poll(() => document.querySelector("[data-slot=searchable-select-create]"))
    .toBeNull();
});

test("Select all counts and clears a kept chosen value", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <Picker
      {...({
        multiple: true,
        items: PROJECTS.slice(1),
        value: PROJECTS,
        onValueChange,
        selectAll: { label: (total: number) => `Select all (${total})` },
        "aria-label": "Projects",
      } as unknown as Partial<SearchableSelectProps<Project>>)}
    />,
  );
  await screen.getByRole("combobox", { name: "Projects" }).click();
  await screen.getByRole("option", { name: "Select all (3)" }).click();
  expect(onValueChange.mock.lastCall![0]).toEqual([]);
});
