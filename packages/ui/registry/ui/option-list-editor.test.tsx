import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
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
      .getByRole("button", { name: "Actions for Website" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  await screen.getByRole("menuitem", { name: "Move down" }).click();
  const order = ["ref", "web", "cold", "fax"];
  expect(
    onChange.mock.lastCall![0].map((o: OptionListEditorOption) => o.id),
  ).toEqual(order);
  expect(onCommit).toHaveBeenCalledTimes(1);
  expect(
    onCommit.mock.lastCall![0].map((o: OptionListEditorOption) => o.id),
  ).toEqual(order);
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

test("a page's rows have one height, their number at the end; no dot in a list without colours", async () => {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  onTestFinished(() => style.remove());
  const screen = await render(
    <div style={{ width: 360 }}>
      <OptionListEditor
        variant="page"
        reorderable
        menuItems={["rename", "delete"]}
        options={[
          { id: "a", label: "Technical evaluator", usage: "On 9 deals" },
          { id: "b", label: "Champion", note: "Asks why" },
          { id: "c", label: "End user" },
        ]}
        onChange={() => {}}
        onCommit={() => {}}
      />
    </div>,
  );
  const slots = (name: string) => [
    ...screen.container.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`),
  ];
  const heights = slots("sortable-list-item").map((row) =>
    Math.round(row.getBoundingClientRect().height),
  );
  expect(new Set(heights).size).toBe(1);
  expect(slots("option-list-editor-marker")).toHaveLength(0);
  expect(slots("option-list-editor-grip")).toHaveLength(3);
  const [fact, more] = [
    slots("option-list-editor-facts")[0]!.getBoundingClientRect(),
    slots("row-actions-menu-trigger")[0]!.getBoundingClientRect(),
  ];
  expect(fact.right).toBeLessThanOrEqual(more.left);
  expect(more.left - fact.right).toBeLessThan(24);

  // Rename's end hands the keyboard to the row's ⋯: there is no colour button.
  await screen.getByRole("button", { name: "Actions for End user" }).click();
  await screen.getByRole("menuitem", { name: "Rename" }).click();
  await expect
    .element(screen.getByRole("textbox", { name: "Option 3" }))
    .toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("button", { name: "Actions for End user" }))
    .toHaveFocus();
});

test("in a narrow row the usage goes under the name, so the name keeps the row's width", async () => {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  onTestFinished(() => style.remove());
  const editor = (width: number) => (
    <div key={width} style={{ width }}>
      <OptionListEditor
        options={[
          {
            id: "a",
            label: "Industrial Luminaires",
            usage: "Used by 3 families",
          },
        ]}
        onChange={() => {}}
        onCommit={() => {}}
        onOptionAction={() => {}}
      />
    </div>
  );
  const screen = await render(
    <>
      {editor(340)}
      {editor(640)}
    </>,
  );
  const [narrow, wide] = [
    ...screen.container.querySelectorAll(
      '[data-slot="option-list-editor-row"]',
    ),
  ].map((row) => ({
    input: row.querySelector("input")!,
    name: row.querySelector("input")!.getBoundingClientRect(),
    usage: row
      .querySelector('[data-slot="option-list-editor-usage"]')!
      .getBoundingClientRect(),
  }));
  expect(narrow!.input.scrollWidth).toBeLessThanOrEqual(
    narrow!.input.clientWidth,
  );
  expect(narrow!.usage.top).toBeGreaterThanOrEqual(narrow!.name.bottom);
  expect(wide!.usage.left).toBeGreaterThanOrEqual(wide!.name.right);
});

test("in a box sized by its content the list keeps a width of its own", async () => {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  onTestFinished(() => style.remove());
  const editor = (
    <OptionListEditor
      options={[{ id: "a", label: "Downlights", usage: "Used by 3 families" }]}
      onChange={() => {}}
      onCommit={() => {}}
    />
  );
  const screen = await render(
    <>
      <div style={{ display: "flex" }}>{editor}</div>
      <div style={{ width: "fit-content" }}>{editor}</div>
    </>,
  );
  for (const list of screen.container.querySelectorAll(
    '[data-slot="option-list-editor"]',
  ))
    expect(list.getBoundingClientRect().width).toBeGreaterThanOrEqual(280);
});

test("that width is never a floor: a 288px box holds the list, on a wide screen and a narrow one", async () => {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  onTestFinished(() => style.remove());
  onTestFinished(() => page.viewport(414, 896));
  const screen = await render(
    <div style={{ display: "grid", width: 288 }}>
      <div>
        <OptionListEditor
          options={[
            { id: "a", label: "Downlights", usage: "Used by 3 families" },
            { id: "b", label: "Track lights" },
          ]}
          reorderable
          onChange={() => {}}
          onCommit={() => {}}
        />
      </div>
    </div>,
  );
  const width = () =>
    screen.container
      .querySelector('[data-slot="option-list-editor"]')!
      .getBoundingClientRect().width;
  for (const viewport of [1280, 320]) {
    await page.viewport(viewport, 640);
    await expect.poll(width).toBe(288);
  }
  // A phone with text at 200%: the name takes its own line, and nothing hangs out.
  document.documentElement.style.fontSize = "200%";
  onTestFinished(() => {
    document.documentElement.style.fontSize = "";
  });
  const root = screen.container.querySelector<HTMLElement>(
    '[data-slot="option-list-editor"]',
  )!;
  root.parentElement!.parentElement!.style.width = "192px";
  await expect
    .poll(() => root.querySelector("input")!.getBoundingClientRect().width)
    .toBeGreaterThan(180);
  await expect.poll(() => root.scrollWidth).toBeLessThanOrEqual(192);
});
