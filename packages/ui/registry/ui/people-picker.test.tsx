import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { beforeAll, expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/stacking.css";
import {
  PeoplePicker,
  PeoplePickerContent,
  PeoplePickerMenu,
  type PeoplePickerOption,
  type PeoplePickerSearch,
} from "./people-picker";
import { Button } from "./button";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "./dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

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
      document.getAnimations().filter((a) => a.playState === "running"),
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
  await expectNoA11yViolations(document.body);
  await screen.getByRole("option", { name: /Asha Rao/ }).click();
  expect(onChange).toHaveBeenLastCalledWith(DIRECTORY[0]);
  await hasText(screen.getByRole("button", { name: "Owner" }), "Asha Rao");
});

test("loading shows skeleton rows in the list, never a spinner", async () => {
  let resolve: (value: { items: PeoplePickerOption[] }) => void = () => {};
  const slow: PeoplePickerSearch = () =>
    new Promise((done) => {
      resolve = done;
    });
  const screen = await render(<Single searchFn={slow} />);
  await screen.getByRole("button", { name: "Owner" }).click();
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="people-picker-skeleton"]'),
    ).not.toBeNull(),
  );
  expect(document.querySelector('[data-slot="spinner"]')).toBeNull();
  resolve({ items: DIRECTORY });
  await expect
    .element(screen.getByRole("option", { name: /Asha Rao/ }))
    .toBeVisible();
  expect(
    document.querySelector('[data-slot="people-picker-skeleton"]'),
  ).toBeNull();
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

test("a chosen agent reads with its owner in the trigger's text and name, single and multiple", async () => {
  const claude: PeoplePickerOption = {
    id: "a1",
    name: "Claude Code",
    kind: "agent",
    forPerson: { id: "m1", name: "Manoj" },
  };
  const screen = await render(
    <div className="flex flex-col gap-2">
      <PeoplePicker
        value={claude}
        onValueChange={() => {}}
        options={[claude]}
      />
      <PeoplePicker
        multiple
        value={[claude, DIRECTORY[0]!]}
        onValueChange={() => {}}
        options={[claude]}
      />
    </div>,
  );
  // The trigger's text (beside the avatars) and its accessible name both carry the owner.
  await hasText(
    screen.getByRole("button", {
      name: "Claude Code, for Manoj",
      exact: true,
    }),
    "Claude Code, for Manoj",
  );
  await hasText(
    screen.getByRole("button", {
      name: "Claude Code, for Manoj, Asha Rao",
      exact: true,
    }),
    "Claude Code, for Manoj, Asha Rao",
  );
});

test("includeInactive lists inactive people with a badge", async () => {
  const screen = await render(<Multiple includeInactive />);
  await screen.getByRole("button", { name: "Add people" }).click();
  const ravi = screen.getByRole("option", { name: /Ravi Kumar/ });
  await hasText(ravi, "Inactive");
});

test("the trigger is as tall as Select and Button at every size", async () => {
  const screen = await render(
    <div className="flex flex-col gap-2">
      {(["sm", "default", "lg"] as const).map((size) => (
        <div key={size} className="flex items-start gap-2">
          <PeoplePicker
            multiple
            size={size}
            aria-label={`Add people ${size}`}
            value={[]}
            onValueChange={() => {}}
            options={DIRECTORY}
          />
          {size === "lg" ? null : (
            <Select defaultValue="edit">
              <SelectTrigger size={size} aria-label={`Level ${size}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="edit">Can edit</SelectItem>
              </SelectContent>
            </Select>
          )}
          <Button size={size}>{`Add ${size}`}</Button>
        </div>
      ))}
    </div>,
  );
  const height = (role: "button" | "combobox", name: string) =>
    screen.getByRole(role, { name }).element().getBoundingClientRect().height;
  for (const size of ["sm", "default", "lg"] as const) {
    expect(height("button", `Add people ${size}`)).toBe(
      height("button", `Add ${size}`),
    );
    if (size !== "lg")
      expect(height("button", `Add people ${size}`)).toBe(
        height("combobox", `Level ${size}`),
      );
  }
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
  await expectNoA11yViolations(document.body);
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
  await expectNoA11yViolations(document.body);
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(field()).toBeNull());
  await screen.getByRole("button", { name: "Toggle" }).click();
  await vi.waitFor(() => expect(field()?.value).toBe(""));
});

test("groups: options under their headings in groupOrder; a person's row reads their first group and email, an agent's what it does", async () => {
  const options: PeoplePickerOption[] = [
    {
      id: "a1",
      name: "BOQ Intake",
      kind: "agent",
      description: "Reads BOQs into quotes.",
      group: "Agents",
    },
    {
      id: "p1",
      name: "Asha Rao",
      email: "asha@acme.com",
      groups: [
        { id: "g1", name: "Sales" },
        { id: "g2", name: "Design" },
      ],
      group: "People",
    },
    { id: "u", name: "Unassigned" },
  ];
  const screen = await render(
    <PeoplePickerContent
      options={options}
      groupOrder={["People", "Agents"]}
      onSelect={() => {}}
    />,
  );
  const headings = [
    ...screen.container.querySelectorAll("[cmdk-group-heading]"),
  ].map((h) => h.textContent);
  expect(headings).toEqual(["People", "Agents"]);
  const rows = [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="people-picker-item"]',
    ),
  ];
  const names = rows.map(
    (r) =>
      r.querySelector('[data-slot="person-name"], [data-slot="agent-name"]')!
        .textContent,
  );
  // The ungrouped row leads; then People; then Agents.
  expect(names[0]).toBe("Unassigned");
  expect(names[1]).toBe("Asha Rao");
  expect(rows[1]!.textContent).toContain("Sales · asha@acme.com");
  const agent = screen.container.querySelector<HTMLElement>(
    '[data-slot="people-picker-item"][data-kind="agent"]',
  )!;
  expect(
    agent
      .querySelector('[data-slot="agent-name"]')!
      .getAttribute("data-variant"),
  ).toBe("row");
  expect(agent.textContent).toContain("Reads BOQs into quotes.");
  // The row is the action: its names open no card of their own.
  expect(
    screen.container.querySelector('[data-slot="name-card-trigger"]'),
  ).toBeNull();
  await expectNoA11yViolations(screen.container);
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

/** A directory long enough to fill the list's full height. */
const manySearch: PeoplePickerSearch = () =>
  Promise.resolve({
    items: [
      ...DIRECTORY,
      ...Array.from({ length: 12 }, (_, i) => ({
        id: `m${i}`,
        name: `Member ${i}`,
        email: `member${i}@acme.com`,
      })),
    ],
  });

/** A multiple picker in a dialog whose footer holds Add (A-104). */
function InDialog({ gap = 0 }: { gap?: number }) {
  const [value, setValue] = React.useState<PeoplePickerOption[]>([]);
  return (
    <Dialog open>
      <DialogContent>
        <DialogTitle>Add people</DialogTitle>
        <PeoplePicker
          multiple
          aria-label="Add people"
          value={value}
          onValueChange={setValue}
          search={manySearch}
          actions={[{ label: "Invite by email", onSelect: () => {} }]}
        />
        <div style={{ height: gap }} />
        <DialogFooter>
          <Button>Add</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Whether the picker's popover lies clear of the dialog's footer, Add uncovered. */
function expectFooterClear() {
  const popover = document
    .querySelector('[data-slot="people-picker-popover"]')!
    .getBoundingClientRect();
  const add = document.querySelector<HTMLElement>(
    '[data-slot="dialog-footer"] button',
  )!;
  const footer = add
    .closest('[data-slot="dialog-footer"]')!
    .getBoundingClientRect();
  expect(popover.bottom).toBeLessThanOrEqual(footer.top);
  // Add is the element under its own centre: nothing lies over it.
  const box = add.getBoundingClientRect();
  expect(
    document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    ),
  ).toBe(add);
}

test("A-104: in a dialog the popover keeps clear of the dialog's footer, so Add stays reachable", async () => {
  await page.viewport(900, 640);
  try {
    const screen = await render(<InDialog />);
    await screen.getByRole("button", { name: "Add people" }).click();
    await expect.element(screen.getByText("Asha Rao")).toBeVisible();
    await settle();
    expectFooterClear();
  } finally {
    await page.viewport(900, 800);
  }
});

test("A-104: the popover stays clear of the footer as the window grows while it is open", async () => {
  await page.viewport(900, 640);
  try {
    // Room below the trigger for part of the list: the popover opens down, capped above Add.
    const screen = await render(<InDialog gap={220} />);
    await screen.getByRole("button", { name: "Add people" }).click();
    await expect.element(screen.getByText("Asha Rao")).toBeVisible();
    await settle();
    expect(
      document
        .querySelector('[data-slot="people-picker-popover"]')!
        .getAttribute("data-side"),
    ).toBe("bottom");
    expectFooterClear();
    // The dialog recentres lower in a taller window: the room the popover may use moves with it.
    await page.viewport(900, 900);
    await settle();
    await vi.waitFor(() => expectFooterClear());
  } finally {
    await page.viewport(900, 800);
  }
});
