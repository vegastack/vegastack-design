import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  OptionListEditor,
  type OptionListEditorOption,
} from "./option-list-editor";

const OPTIONS: OptionListEditorOption[] = [
  { id: "a", label: "Open", hue: "green" },
  { id: "b", label: "Closed" },
];

function Host(props: {
  onChange?: (next: OptionListEditorOption[]) => void;
  onCommit?: (next: OptionListEditorOption[]) => void;
  inMenu?: boolean;
}) {
  const [options, setOptions] = React.useState(OPTIONS);
  return (
    <div onKeyDown={() => props.onChange && void 0}>
      <OptionListEditor
        options={options}
        inMenu={props.inMenu}
        createId={() => "new"}
        onChange={(next) => {
          setOptions(next);
          props.onChange?.(next);
        }}
        onCommit={(next) => props.onCommit?.(next)}
      />
    </div>
  );
}

test("renders a hue, a name and a remove control per option, and an add button", async () => {
  const screen = await render(<Host />);
  await expect
    .element(screen.getByRole("textbox", { name: "Option 1" }))
    .toHaveValue("Open");
  await expect
    .element(screen.getByRole("button", { name: "Colour of Open" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Remove Closed" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Add option" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});

test("onChange follows every keystroke; onCommit waits for blur or Enter", async () => {
  const onChange = vi.fn();
  const onCommit = vi.fn();
  const screen = await render(<Host onChange={onChange} onCommit={onCommit} />);
  const name = screen.getByRole("textbox", { name: "Option 2" });
  await name.click();
  await userEvent.keyboard("!?");
  expect(onChange).toHaveBeenCalledTimes(2);
  expect(onChange).toHaveBeenLastCalledWith([
    OPTIONS[0],
    { id: "b", label: "Closed!?" },
  ]);
  expect(onCommit).not.toHaveBeenCalled();
  await userEvent.keyboard("{Enter}");
  expect(onCommit).toHaveBeenCalledTimes(1);
  expect(onCommit).toHaveBeenLastCalledWith([
    OPTIONS[0],
    { id: "b", label: "Closed!?" },
  ]);
  await screen.getByRole("textbox", { name: "Option 1" }).click();
  expect(onCommit).toHaveBeenCalledTimes(2);
});

test("picking a hue and removing an option commit at once; adding one does not", async () => {
  const onCommit = vi.fn();
  const screen = await render(<Host onCommit={onCommit} />);
  await screen.getByRole("button", { name: "Colour of Closed" }).click();
  await screen.getByRole("button", { name: "Red" }).click();
  expect(onCommit).toHaveBeenLastCalledWith([
    OPTIONS[0],
    { id: "b", label: "Closed", hue: "red" },
  ]);
  await screen.getByRole("button", { name: "Remove Open" }).click();
  expect(onCommit).toHaveBeenLastCalledWith([
    { id: "b", label: "Closed", hue: "red" },
  ]);
  const commits = onCommit.mock.calls.length;
  await screen.getByRole("button", { name: "Add option" }).click();
  expect(onCommit).toHaveBeenCalledTimes(commits);
  await expect
    .element(screen.getByRole("textbox", { name: "Option 2" }))
    .toHaveValue("");
});

test("inMenu keeps typing keys from reaching a menu around the editor", async () => {
  const outer = vi.fn();
  const screen = await render(
    <div onKeyDown={outer}>
      <Host inMenu />
    </div>,
  );
  await screen.getByRole("textbox", { name: "Option 1" }).click();
  await userEvent.keyboard("x{ArrowDown}");
  expect(outer).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  expect(outer).toHaveBeenCalledTimes(1);
});

const LIST: OptionListEditorOption[] = [
  { id: "web", label: "Website", hue: "blue", locked: true, usage: "62" },
  { id: "ref", label: "Referral", usage: "41" },
  { id: "cold", label: "Cold call", state: "inactive", usage: "3" },
  { id: "fax", label: "Fax", state: "retired" },
];

function Page(
  props: Partial<React.ComponentProps<typeof OptionListEditor>> & {
    initial?: OptionListEditorOption[];
  },
) {
  const { initial = LIST, onChange, ...rest } = props;
  const [options, setOptions] = React.useState(initial);
  return (
    <OptionListEditor
      variant="page"
      options={options}
      onCommit={() => {}}
      onChange={(next) => {
        setOptions(next);
        onChange?.(next);
      }}
      {...rest}
    />
  );
}

test("reorder by keyboard emits the new order, then one commit", async () => {
  const onChange = vi.fn();
  const onCommit = vi.fn();
  const screen = await render(
    <Page reorderable onChange={onChange} onCommit={onCommit} />,
  );
  (
    screen
      .getByRole("button", { name: "Reorder Website" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowDown}");
  const order = ["ref", "web", "cold", "fax"];
  expect(
    onChange.mock.lastCall![0].map((o: OptionListEditorOption) => o.id),
  ).toEqual(order);
  expect(onCommit).toHaveBeenCalledTimes(1);
  expect(
    onCommit.mock.lastCall![0].map((o: OptionListEditorOption) => o.id),
  ).toEqual(order);
  await userEvent.keyboard("{Escape}");
});

test("a locked option has no Delete; the last selectable one of a minOne list is disabled", async () => {
  const onOptionAction = vi.fn();
  const screen = await render(
    <Page minOne onOptionAction={onOptionAction} initial={LIST.slice(1)} />,
  );
  await screen.getByRole("button", { name: "Actions for Referral" }).click();
  const names = screen
    .getByRole("menuitem")
    .elements()
    .map((el) => el.textContent);
  expect(names).toEqual([
    "Rename",
    "Colour",
    "Deactivate",
    "Merge into…",
    "See what uses it",
    "Delete",
  ]);
  await expect
    .element(screen.getByRole("menuitem", { name: "Delete" }))
    .toHaveAttribute("aria-disabled", "true");
  await screen.getByRole("menuitem", { name: "Merge into…" }).click();
  expect(onOptionAction).toHaveBeenCalledWith("ref", "merge");
});

test("page sections: inactive rows offer Activate; retired rows are read-only; locked has no Delete", async () => {
  const onOptionAction = vi.fn();
  const screen = await render(<Page onOptionAction={onOptionAction} />);
  await expect
    .element(screen.getByRole("list", { name: "Inactive" }))
    .toBeInTheDocument();
  const retired = screen.getByRole("list", { name: "Retired" });
  await expect.element(retired.getByText("Fax")).toBeInTheDocument();
  expect(retired.getByRole("button").elements()).toHaveLength(0);
  await screen.getByRole("button", { name: "Actions for Cold call" }).click();
  await screen.getByRole("menuitem", { name: "Activate" }).click();
  expect(onOptionAction).toHaveBeenCalledWith("cold", "activate");
  await screen.getByRole("button", { name: "Actions for Website" }).click();
  expect(
    screen.getByRole("menuitem", { name: "Delete" }).elements(),
  ).toHaveLength(0);
  await userEvent.keyboard("{Escape}");
  await expectNoA11yViolations(screen.container);
});

test("compact hides retired options and puts inactive ones under their heading", async () => {
  const screen = await render(
    <OptionListEditor options={LIST} onChange={() => {}} onCommit={() => {}} />,
  );
  expect(screen.getByText("Fax").elements()).toHaveLength(0);
  await expect
    .element(screen.getByRole("list", { name: "Inactive" }))
    .toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Remove Website" }).elements(),
  ).toHaveLength(0);
});

test("Rename on a page turns the name into a field; Enter commits it", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <Page onCommit={onCommit} onOptionAction={() => {}} />,
  );
  await screen.getByRole("button", { name: "Actions for Referral" }).click();
  await screen.getByRole("menuitem", { name: "Rename" }).click();
  const field = screen.getByRole("textbox", { name: "Option 2" });
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard("s{Enter}");
  expect(onCommit.mock.lastCall![0][1].label).toBe("Referrals");
  expect(screen.getByRole("textbox").elements()).toHaveLength(0);
});

test("loading, empty and disabled states", async () => {
  const add = vi.fn();
  const screen = await render(
    <>
      <Page loading initial={[]} />
      <Page initial={[]} onChange={add} />
      <Page disabled initial={LIST} />
    </>,
  );
  expect(
    document.querySelectorAll(
      '[data-slot="option-list-editor-loading"] [data-slot="skeleton"]',
    ),
  ).toHaveLength(5);
  await expect.element(screen.getByText("No options")).toBeInTheDocument();
  await screen.getByRole("button", { name: "Add option" }).click();
  expect(add).toHaveBeenCalledTimes(1);
  await expect.element(screen.getByText("Referral")).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Actions for Referral" }).elements(),
  ).toHaveLength(0);
  expect(
    screen.getByRole("textbox", { name: "Option 1" }).elements(),
  ).toHaveLength(1);
});

test("a row's error is its name field's description", async () => {
  const screen = await render(
    <OptionListEditor
      options={[
        { id: "a", label: "Open", error: "Another option has this name" },
      ]}
      onChange={() => {}}
      onCommit={() => {}}
    />,
  );
  const field = screen.getByRole("textbox", { name: "Option 1" });
  await expect.element(field).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(field)
    .toHaveAccessibleDescription("Another option has this name");
});

test("a page row added unnamed takes focus and stays a field while it is named", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <Page
      onCommit={onCommit}
      createId={() => "new"}
      initial={LIST.slice(0, 2)}
    />,
  );
  await screen.getByRole("button", { name: "Add option" }).click();
  const field = screen.getByRole("textbox", { name: "Option 3" });
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard("Events");
  await expect.element(field).toHaveValue("Events");
  await userEvent.keyboard("{Enter}");
  expect(onCommit.mock.lastCall![0][2]).toEqual({ id: "new", label: "Events" });
  expect(screen.getByRole("textbox").elements()).toHaveLength(0);
});

test('handle="hover": read-only, inactive and retired rows keep the handle column', async () => {
  const screen = await render(<Page handle="hover" reorderable disabled />);
  const rows = screen.container.querySelectorAll(
    '[data-slot="option-list-editor-row"]',
  );
  expect(rows.length).toBe(LIST.length);
  for (const row of rows)
    expect(row.firstElementChild?.getAttribute("data-slot")).toBe(
      "sortable-list-handle-spacer",
    );
  await expectNoA11yViolations(screen.container);
});
