import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { beforeAll, expect, test, vi } from "vitest";
import "../../test/stacking.css";
import {
  PeoplePicker,
  PeoplePickerContent,
  PeoplePickerMenu,
  type PeoplePickerOption,
  type PeoplePickerSearch,
} from "./people-picker";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

const DIRECTORY: PeoplePickerOption[] = [
  { id: "u1", name: "Asha Rao", email: "asha@acme.com", hue: "blue" },
  { id: "u2", name: "Dev Menon", email: "dev@acme.com" },
  { id: "u3", name: "Ravi Kumar", email: "ravi@acme.com", active: false },
  { id: "u4", name: "Lena Ito", email: "lena@acme.com", status: "inactive" },
  { id: "t1", name: "Sales", kind: "team", memberCount: 8, hue: "green" },
];

const search: PeoplePickerSearch = (query) =>
  Promise.resolve({
    items: DIRECTORY.filter((o) =>
      o.name.toLowerCase().includes(query.toLowerCase()),
    ),
  });

function Single({
  onChange,
  searchFn = search,
}: {
  onChange?: (value: PeoplePickerOption | null) => void;
  searchFn?: PeoplePickerSearch;
}) {
  const [value, setValue] = React.useState<PeoplePickerOption | null>(null);
  return (
    <PeoplePicker
      aria-label="Owner"
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      search={searchFn}
      viewerId="u2"
      actions={[{ label: "Unassign", onSelect: () => setValue(null) }]}
    />
  );
}

function Multiple({ includeInactive }: { includeInactive?: boolean }) {
  const [value, setValue] = React.useState<PeoplePickerOption[]>([]);
  return (
    <PeoplePicker
      multiple
      aria-label="Add people"
      value={value}
      onValueChange={setValue}
      search={search}
      includeInactive={includeInactive}
    />
  );
}

/** The element's text contains `text` (waits for it). */
const hasText = (locator: { element: () => Element }, text: string) =>
  vi.waitFor(() => expect(locator.element().textContent).toContain(text));

/** Let the popup finish opening, so the compiled-CSS contrast check reads its settled colours. */
const settle = () =>
  vi.waitFor(() =>
    expect(
      document
        .getAnimations()
        // Scroll-driven edge fades (scroll-fade-y) run on a ScrollTimeline and never finish.
        .filter(
          (a) =>
            a.playState === "running" && a.timeline instanceof DocumentTimeline,
        ),
    ).toHaveLength(0),
  );

beforeAll(async () => {
  await page.viewport(900, 800);
});

test("single: lists active people and groups with avatars, (you) first, and picks one", async () => {
  const onChange = vi.fn();
  const screen = await render(<Single onChange={onChange} />);
  await screen.getByRole("button", { name: "Owner" }).click();
  const group = screen.getByRole("option", { name: /Sales/ });
  await expect.element(group).toBeVisible();
  await hasText(group, "Group · 8 people");
  expect(
    group.element().querySelector('[data-slot="avatar"][data-kind="team"]'),
  ).not.toBeNull();
  // The viewer leads, marked "(you)"; someone not yet joined or who left is not offered.
  const rows = Array.from(
    document.querySelectorAll('[data-slot="people-picker-item"]'),
  ).map((row) => row.textContent);
  expect(rows[0]).toContain("Dev Menon (you)");
  expect(rows.join()).not.toContain("Ravi Kumar");
  expect(rows.join()).not.toContain("Lena Ito");
  await settle();
  await screen.getByRole("option", { name: /Asha Rao/ }).click();
  expect(onChange).toHaveBeenLastCalledWith(DIRECTORY[0]);
  await hasText(screen.getByRole("button", { name: "Owner" }), "Asha Rao");
});

test("footer actions run and close the picker", async () => {
  const screen = await render(<Single />);
  await screen.getByRole("button", { name: "Owner" }).click();
  await screen.getByRole("option", { name: "Unassign" }).click();
  await expect
    .element(screen.getByRole("option", { name: "Unassign" }))
    .not.toBeInTheDocument();
});

test("multiple: rows toggle, the popover stays open, the trigger reads the names", async () => {
  const screen = await render(<Multiple />);
  const trigger = screen.getByRole("button", { name: "Add people" });
  await hasText(trigger, "Add people…");
  await trigger.click();
  await screen.getByRole("option", { name: /Asha Rao/ }).click();
  await screen.getByRole("option", { name: /Sales/ }).click();
  await hasText(trigger, "Asha Rao, Sales");
  await expect
    .element(screen.getByRole("option", { name: /Asha Rao/ }))
    .toHaveAttribute("data-checked", "true");
  await screen.getByRole("option", { name: /Asha Rao/ }).click();
  await hasText(trigger, "Sales");
  await userEvent.keyboard("{Escape}");
});

test("showChevron off: a plain field, with no icon, that still opens the list", async () => {
  const picker = (showChevron?: boolean) => (
    <PeoplePicker
      multiple
      showChevron={showChevron}
      placeholder="Add people, a space or everyone"
      value={[]}
      onValueChange={() => {}}
      options={DIRECTORY}
    />
  );
  const screen = await render(picker());
  const field = page.getByRole("button", {
    name: "Add people, a space or everyone",
  });
  expect(field.element().querySelectorAll("svg")).toHaveLength(1);
  await screen.rerender(picker(false));
  expect(field.element().querySelectorAll("svg")).toHaveLength(0);
  await field.click();
  await expect
    .element(page.getByRole("option", { name: /Dev Menon/ }))
    .toBeVisible();
});

test("content: a host-owned popover body with a local option list", async () => {
  const onSelect = vi.fn();
  const screen = await render(
    <div className="w-72 rounded-lg border">
      <PeoplePickerContent
        options={DIRECTORY}
        selected={["u1"]}
        onSelect={onSelect}
      />
    </div>,
  );
  await expect
    .element(screen.getByRole("option", { name: /Asha Rao/ }))
    .toHaveAttribute("data-checked", "true");
  await screen.getByRole("combobox", { name: "Search people" }).fill("dev");
  await expect
    .element(screen.getByRole("option", { name: /Asha Rao/ }))
    .not.toBeInTheDocument();
  await screen.getByRole("option", { name: /Dev Menon/ }).click();
  expect(onSelect).toHaveBeenCalledWith(DIRECTORY[1]);
});

test("menu: the same rows inside a dropdown submenu", async () => {
  const onSelect = vi.fn();
  const screen = await render(
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button>Actions</Button>} />
      <DropdownMenuContent>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Assign</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-72">
            <PeoplePickerMenu search={search} onSelect={onSelect} />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  await screen.getByRole("button", { name: "Actions" }).click();
  await screen.getByRole("menuitem", { name: "Assign" }).click();
  await screen.getByRole("menuitem", { name: /Asha Rao/ }).click();
  expect(onSelect).toHaveBeenCalledWith(DIRECTORY[0]);
});

test("menu: agents under a heading; a disabled agent shows why and can't be picked", async () => {
  const onSelect = vi.fn();
  const agents: PeoplePickerOption[] = [
    {
      id: "a1",
      name: "Claude Code",
      kind: "agent",
      description: "claude.ai · Read & write",
    },
    {
      id: "a2",
      name: "Nightly digest",
      kind: "agent",
      disabledReason: "Read only — can't be added",
    },
  ];
  const screen = await render(
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button>Actions</Button>} />
      <DropdownMenuContent>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Add contributor</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-72">
            <PeoplePickerMenu
              options={agents}
              heading="Your agents"
              searchPlaceholder="Search agents"
              onSelect={onSelect}
            />
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  await screen.getByRole("button", { name: "Actions" }).click();
  await screen.getByRole("menuitem", { name: "Add contributor" }).click();
  await expect.element(screen.getByText("Your agents")).toBeVisible();
  const claude = screen.getByRole("menuitem", {
    name: /Claude Code ?, agent/,
  });
  await expect.element(claude).toBeVisible();
  expect(
    claude.element().querySelector("[data-slot=avatar][data-kind=agent]"),
  ).not.toBeNull();
  const digest = screen.getByRole("menuitem", { name: /Nightly digest/ });
  await expect.element(digest).toHaveAttribute("aria-disabled", "true");
  await expect
    .element(screen.getByText("Read only — can't be added"))
    .toBeVisible();
  await claude.click();
  expect(onSelect).toHaveBeenCalledWith(agents[0]);
  expect(onSelect).toHaveBeenCalledTimes(1);
});

test("a list that arrives after its popover opened takes the focus into the search field, and never from elsewhere", async () => {
  function Late() {
    const [ready, setReady] = React.useState(false);
    return (
      <>
        <div role="dialog" aria-label="Owner" tabIndex={-1}>
          {ready ? (
            <PeoplePickerContent options={DIRECTORY} onSelect={() => {}} />
          ) : null}
        </div>
        <Button onFocus={() => setReady(true)}>Load</Button>
      </>
    );
  }
  const screen = await render(<Late />);
  // Focus is on something outside the list: it stays there.
  (
    screen.getByRole("button", { name: "Load" }).element() as HTMLElement
  ).focus();
  await expect.element(screen.getByRole("combobox")).toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Load" }))
    .toHaveFocus();
  await screen.unmount();

  function InPopup() {
    const [ready, setReady] = React.useState(false);
    return (
      <div
        role="dialog"
        aria-label="Owner"
        tabIndex={-1}
        onFocus={() => setReady(true)}
      >
        {ready ? (
          <PeoplePickerContent options={DIRECTORY} onSelect={() => {}} />
        ) : null}
      </div>
    );
  }
  const popup = await render(<InPopup />);
  (popup.getByRole("dialog").element() as HTMLElement).focus();
  await expect.element(popup.getByRole("combobox")).toHaveFocus();
  await popup.unmount();

  // The list arrives a moment before its popover takes the focus (a warm chunk).
  const early = await render(<Late />);
  (
    early.getByRole("button", { name: "Load" }).element() as HTMLElement
  ).focus();
  await expect.element(early.getByRole("combobox")).toBeVisible();
  (early.getByRole("dialog").element() as HTMLElement).focus();
  await expect.element(early.getByRole("combobox")).toHaveFocus();
  await early.unmount();

  // Once the person has pressed something, the focus is theirs.
  const pressed = await render(<Late />);
  const load = pressed.getByRole("button", { name: "Load" });
  (load.element() as HTMLElement).focus();
  await expect.element(pressed.getByRole("combobox")).toBeVisible();
  await load.click();
  const frame = pressed.getByRole("dialog");
  (frame.element() as HTMLElement).focus();
  await expect.element(frame).toHaveFocus();
});

test("a failed search shows Try again, which retries without picking a row", async () => {
  let fail = true;
  const flaky: PeoplePickerSearch = (query, context) =>
    fail ? Promise.reject(new Error("down")) : search(query, context);
  const onChange = vi.fn();
  const screen = await render(<Single searchFn={flaky} onChange={onChange} />);
  await screen.getByRole("button", { name: "Owner" }).click();
  const retry = screen.getByRole("button", { name: "Try again" });
  await expect.element(retry).toBeVisible();
  fail = false;
  (retry.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("option", { name: /Asha Rao/ }))
    .toBeVisible();
  expect(onChange).not.toHaveBeenCalled();
});

test("Enter typed right after a name picks who it finds, never a row of the list before it", async () => {
  const onChange = vi.fn();
  const slow: PeoplePickerSearch = async (query, context) => {
    await new Promise((done) => setTimeout(done, 50));
    return search(query, context);
  };
  const screen = await render(<Single searchFn={slow} onChange={onChange} />);
  await screen.getByRole("button", { name: "Owner" }).click();
  await expect
    .element(screen.getByRole("option", { name: /Dev Menon/ }))
    .toBeVisible();
  await screen.getByRole("combobox", { name: "Search people" }).click();
  await userEvent.keyboard("asha{Enter}");
  expect(onChange).not.toHaveBeenCalled();
  await expect
    .poll(() => onChange.mock.calls)
    .toEqual([[DIRECTORY.find((person) => person.name === "Asha Rao")]]);
});

test("while a search runs no earlier person is highlighted, and an arrow then Enter waits for who it finds", async () => {
  const onChange = vi.fn();
  let answer = () => {};
  const slow: PeoplePickerSearch = async (query, context) => {
    if (query) await new Promise<void>((done) => (answer = done));
    return search(query, context);
  };
  const screen = await render(<Single searchFn={slow} onChange={onChange} />);
  await screen.getByRole("button", { name: "Owner" }).click();
  const earlier = screen.getByRole("option", { name: /Asha Rao/ });
  await expect.element(earlier).toBeVisible();
  await screen.getByRole("combobox", { name: "Search people" }).click();
  await userEvent.keyboard("dev");
  await expect.element(earlier).toBeVisible();
  const highlighted = () =>
    [...document.querySelectorAll('[role="option"][data-selected="true"]')].map(
      (row) => row.textContent,
    );
  await expect
    .poll(() => highlighted().filter((name) => !/dev/i.test(name!)))
    .toEqual([]);
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(onChange).not.toHaveBeenCalled();
  await expect
    .poll(() => {
      answer();
      return onChange.mock.calls.map(([person]) => person.name);
    })
    .toEqual([expect.stringMatching(/^Dev/)]);
});

test("Enter picks nobody when the search fails, or finds nobody beside a leading option", async () => {
  const onChange = vi.fn();
  const me: PeoplePickerOption = { id: "me", name: "Me" };
  let answer: "fails" | "nobody" = "fails";
  const searchFn: PeoplePickerSearch = async (query, context) => {
    if (!query) return search(query, context);
    await new Promise((done) => setTimeout(done, 50));
    if (answer === "fails") throw new Error("down");
    return { items: [] };
  };
  const onSelect = vi.fn(onChange);
  const screen = await render(
    <PeoplePickerContent
      search={searchFn}
      leadingOptions={[me]}
      onSelect={onSelect}
    />,
  );
  await expect
    .element(screen.getByRole("option", { name: /Asha Rao/ }))
    .toBeVisible();
  const field = screen.getByRole("combobox", { name: "Search people" });
  await field.click();
  await userEvent.keyboard("asha{Enter}");
  await expect
    .element(screen.getByRole("button", { name: "Try again" }))
    .toBeVisible();
  answer = "nobody";
  await field.fill("");
  await userEvent.keyboard("kavya{Enter}");
  await new Promise((done) => setTimeout(done, 700));
  await userEvent.keyboard("{Enter}");
  // Nobody again, for other words.
  await userEvent.keyboard("n");
  await new Promise((done) => setTimeout(done, 700));
  await userEvent.keyboard("{Enter}");
  expect(onSelect).not.toHaveBeenCalled();
});

test.each([
  ["without an action", undefined],
  ["with an action", [{ label: "Unassign", onSelect: () => {} }]],
])(
  "a leading option is highlighted only when its own words match, and an arrow is the reader's (%s)",
  async (_name, actions) => {
    const onSelect = vi.fn();
    const me: PeoplePickerOption = { id: "me", name: "Me" };
    const screen = await render(
      <PeoplePickerContent
        options={DIRECTORY}
        leadingOptions={[me]}
        actions={actions}
        onSelect={onSelect}
      />,
    );
    const lit = () =>
      document.querySelector('[cmdk-item][data-selected="true"]')?.textContent;
    await screen.getByRole("combobox", { name: "Search people" }).click();
    await userEvent.keyboard("a");
    await expect.poll(lit).toContain("Asha Rao");
    await userEvent.keyboard("s");
    await expect.poll(lit).toContain("Asha Rao");
    await userEvent.keyboard("{ArrowUp}");
    await expect.poll(lit).toContain("Me");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onSelect.mock.calls).toEqual([[DIRECTORY[0]]]);
    await userEvent.keyboard("{Backspace}{Backspace}me");
    await expect.poll(lit).toContain("Me");
  },
);

test("defaultSearch opens the picker searching for it once; a reopen, controlled or not, starts empty", async () => {
  function Controlled() {
    const [open, setOpen] = React.useState(true);
    return (
      <>
        <Button onClick={() => setOpen((o) => !o)}>Toggle</Button>
        <PeoplePicker
          aria-label="Owner"
          value={null}
          onValueChange={() => {}}
          options={DIRECTORY}
          defaultSearch="as"
          open={open}
          onOpenChange={setOpen}
        />
      </>
    );
  }
  const screen = await render(<Controlled />);
  const field = () =>
    document.querySelector<HTMLInputElement>(
      '[data-slot="people-picker-popover"] input',
    );
  await vi.waitFor(() => expect(field()?.value).toBe("as"));
  await expect
    .element(screen.getByRole("option", { name: /Asha Rao/ }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("option", { name: /Dev Menon/ }))
    .not.toBeInTheDocument();
  await settle();
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(field()).toBeNull());
  await screen.getByRole("button", { name: "Toggle" }).click();
  await vi.waitFor(() => expect(field()?.value).toBe(""));
});

test("groups: a chosen row keeps its result's heading; an owner is searchable; a heading and a group of one name are one list", async () => {
  const options: PeoplePickerOption[] = [
    { id: "p", name: "Asha Rao", group: "People" },
    {
      id: "a",
      name: "Orbit",
      kind: "agent",
      forPerson: { name: "Manoj" },
      group: "Agents",
    },
    { id: "b", name: "Knot", kind: "agent", forPerson: { name: "Dev" } },
  ];
  const screen = await render(
    <PeoplePickerContent
      options={options}
      heading="Agents"
      pinned={[{ id: "a", name: "Orbit", kind: "agent" }]}
      groupOrder={["People", "Agents"]}
      onSelect={() => {}}
    />,
  );
  const headings = () =>
    [...screen.container.querySelectorAll("[cmdk-group-heading]")].map(
      (h) => h.textContent,
    );
  // The one "Agents" list leads under `heading`, holding the pinned row and the ungrouped one.
  expect(headings()).toEqual(["Agents", "People"]);
  await userEvent.fill(screen.getByRole("combobox"), "manoj");
  await expect
    .poll(
      () =>
        screen.container.querySelectorAll('[data-slot="people-picker-item"]')
          .length,
    )
    .toBe(1);
});
