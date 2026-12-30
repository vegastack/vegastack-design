import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { page, userEvent } from "vitest/browser";
import { ListToolbarPopover } from "./list-toolbar";
import {
  CheckboxValueEditor,
  DateValueEditor,
  describeFilter,
  FILTER_ME,
  FilterBuilder,
  GroupByPicker,
  LinkValueEditor,
  PersonValueEditor,
  SortBuilder,
  type SortBuilderEntry,
  NumberRangeEditor,
  NumberValueEditor,
  OptionsValueEditor,
  OptionValueEditor,
  type FilterField,
  type FilterNode,
} from "./filter-builder";

type Group = Extract<FilterNode<string>, { type: "group" }>;

const VOCABULARY: FilterField<string>[] = [
  {
    key: "stage",
    label: "Stage",
    type: "text",
    operators: [
      { value: "is", label: "is" },
      { value: "is-not", label: "is not" },
    ],
  },
  {
    key: "owner",
    label: "Owner",
    type: "text",
    operators: [
      { value: "is", label: "is" },
      { value: "is-empty", label: "is empty", requiresValue: false },
    ],
  },
];

function Controlled({
  initial,
  onChange,
  width = 576,
  ...props
}: Partial<React.ComponentProps<typeof FilterBuilder<string>>> & {
  initial: Group;
  onChange?: (v: Group) => void;
  /** The panel's width: the Advanced filter panel's by default; below 448px it lists summaries. */
  width?: number;
}) {
  const [tree, setTree] = React.useState<Group>(initial);
  return (
    <div style={{ width }}>
      <FilterBuilder<string>
        vocabulary={VOCABULARY}
        value={tree}
        onValueChange={(next) => {
          setTree(next);
          onChange?.(next);
        }}
        {...props}
      />
    </div>
  );
}

const EMPTY: Group = { type: "group", op: "and", children: [] };

function conditionRows(): NodeListOf<HTMLElement> {
  return document.querySelectorAll('[data-slot="filter-builder-condition"]');
}

test("adding a condition seeds the first field and its first operator", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Controlled initial={EMPTY} onChange={onChange} />,
  );
  await screen.getByRole("button", { name: "Add condition" }).click();
  expect(onChange).toHaveBeenLastCalledWith({
    type: "group",
    op: "and",
    children: [{ type: "condition", field: "stage", operator: "is" }],
  });
  expect(conditionRows()).toHaveLength(1);
  // Two operators: the condition is a menu.
  await expect
    .element(screen.getByRole("combobox", { name: "Operator" }))
    .toHaveTextContent("is");
});

test("a field with one operator shows it as words, not a one-item menu", async () => {
  const screen = await render(
    <Controlled
      vocabulary={[
        {
          key: "company",
          label: "Company",
          type: "text",
          operators: [{ value: "is", label: "is" }],
        },
      ]}
      initial={{
        type: "group",
        op: "and",
        children: [{ type: "condition", field: "company", operator: "is" }],
      }}
    />,
  );
  await expect
    .element(screen.getByRole("combobox", { name: "Field" }))
    .toBeVisible();
  expect(screen.getByRole("combobox", { name: "Operator" }).query()).toBeNull();
  const words = document.querySelector<HTMLElement>(
    '[data-slot="filter-builder-operator"]',
  );
  expect(words?.textContent).toBe("is");
  expect(words?.tabIndex).toBe(-1);
});

test("changing the field resets the operator to the new field's first operator", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [
          {
            type: "condition",
            field: "stage",
            operator: "is-not",
            value: "won",
          },
        ],
      }}
      onChange={onChange}
    />,
  );
  await screen.getByRole("combobox", { name: "Field" }).click();
  await screen.getByRole("option", { name: "Owner" }).click();
  const next = onChange.mock.calls.at(-1)![0] as Group;
  expect(next.children[0]).toEqual({
    type: "condition",
    field: "owner",
    operator: "is",
    // Same editor type ("text") → the value survives the field change.
    value: "won",
  });
});

test("an operator with requiresValue: false hides the value editor and is never invalid", async () => {
  const screen = await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [{ type: "condition", field: "owner", operator: "is-empty" }],
      }}
    />,
  );
  expect(
    screen.container.querySelector('[aria-label="Owner value"]'),
  ).toBeNull();
  expect(conditionRows()[0]!.hasAttribute("data-invalid")).toBe(false);
});

/** Blur the value editor of the first condition — "touching" it, as a user tabbing past does. */
function touchFirstValue() {
  const editor = document.querySelector<HTMLElement>(
    '[data-slot="filter-builder-condition"] [aria-label$=" value"]',
  )!;
  editor.focus();
  editor.blur();
}

test('DS-28: a missing value reads "Value required" in its own field, red, once touched, and nothing moves', async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const screen = await render(
    <>
      <Controlled
        initial={{
          type: "group",
          op: "and",
          children: [
            { type: "condition", field: "stage", operator: "is" },
            { type: "condition", field: "owner", operator: "is-empty" },
          ],
        }}
      />
      <span data-probe="" className="text-destructive-text" />
    </>,
  );
  const row = conditionRows()[0]!;
  const value = row.querySelector<HTMLInputElement>('[aria-label$=" value"]')!;
  const remove = row.querySelector<HTMLElement>(
    'button[aria-label^="Remove"]',
  )!;
  // From the row's own corner: focusing the value may scroll the test's narrow window.
  const place = () => {
    const origin = row.getBoundingClientRect();
    return {
      below: conditionRows()[1]!.getBoundingClientRect().top - origin.top,
      height: origin.height,
      value: value.getBoundingClientRect().width,
      remove: remove.getBoundingClientRect().left - origin.left,
    };
  };
  const red = getComputedStyle(
    document.querySelector<HTMLElement>("[data-probe]")!,
  ).color;
  const placeholderColor = () => getComputedStyle(value, "::placeholder").color;
  const before = place();
  // Untouched: a freshly added row is not an error yet.
  expect(row.hasAttribute("data-invalid")).toBe(false);
  expect(value.placeholder).toBe("Choose a value");
  expect(placeholderColor()).not.toBe(red);
  touchFirstValue();
  await expect.poll(() => row.hasAttribute("data-invalid")).toBe(true);
  // The words stand in the field, in the error colour, and are its description too.
  expect(value.placeholder).toBe("Value required");
  expect(placeholderColor()).toBe(red);
  const describedBy = value.getAttribute("aria-describedby");
  expect(describedBy).toBeTruthy();
  expect(document.getElementById(describedBy!)?.textContent).toBe(
    "Value required",
  );
  expect(place()).toEqual(before);
  // Filled, emptied again, left, and another operator: the row below, the value and the × stay.
  await userEvent.fill(value, "won");
  await expect.poll(() => row.hasAttribute("data-invalid")).toBe(false);
  expect(place()).toEqual(before);
  await userEvent.clear(value);
  await expect.poll(() => row.hasAttribute("data-invalid")).toBe(true);
  expect(value.placeholder).toBe("Value required");
  expect(place()).toEqual(before);
  value.blur();
  expect(place()).toEqual(before);
  await screen.getByRole("combobox", { name: "Operator" }).first().click();
  await screen.getByRole("option", { name: "is not" }).click();
  await expect
    .poll(() => row.querySelector('[aria-label="Operator"]')?.textContent)
    .toBe("is not");
  expect(row.hasAttribute("data-invalid")).toBe(true);
  expect(place()).toEqual(before);
});

test("DS-28: submitting the enclosing form shows every missing value", async () => {
  await render(
    <form onSubmit={(event) => event.preventDefault()}>
      <Controlled
        initial={{
          type: "group",
          op: "and",
          children: [{ type: "condition", field: "stage", operator: "is" }],
        }}
      />
      <button type="submit">Apply</button>
    </form>,
  );
  const row = conditionRows()[0]!;
  expect(row.hasAttribute("data-invalid")).toBe(false);
  (
    document.querySelector('button[type="submit"]') as HTMLButtonElement
  ).click();
  await expect.poll(() => row.hasAttribute("data-invalid")).toBe(true);
});

test("DS-28: a submit shows a missing value even while its picker is open", async () => {
  await page.viewport(1440, 900);
  onTestFinished(() => page.viewport(414, 896));
  const fields: FilterField<unknown>[] = [
    {
      key: "due",
      label: "Due",
      type: "date",
      operators: [{ value: "on", label: "is" }],
    },
  ];
  function Dated() {
    const [value, setValue] = React.useState<FilterNode<unknown>>({
      type: "group",
      op: "and",
      children: [{ type: "condition", field: "due", operator: "on" }],
    });
    return (
      <form id="dated" onSubmit={(event) => event.preventDefault()}>
        <FilterBuilder<unknown>
          vocabulary={fields}
          editors={{ date: DateValueEditor }}
          value={value as Extract<FilterNode<unknown>, { type: "group" }>}
          onValueChange={setValue}
        />
      </form>
    );
  }
  await render(<Dated />);
  const row = conditionRows()[0]!;
  await userEvent.click(
    document.querySelector<HTMLElement>('[aria-label^="Due value:"]')!,
  );
  await expect
    .poll(() => document.activeElement?.closest("[data-base-ui-portal]"))
    .not.toBeNull();
  // The picker up holds a left value's red back, but not a submit's.
  expect(row.hasAttribute("data-invalid")).toBe(false);
  (document.getElementById("dated") as HTMLFormElement).requestSubmit();
  await expect.poll(() => row.hasAttribute("data-invalid")).toBe(true);
});

test('DS-28: switching "is" → "is any of" clears a scalar; a same-shape switch keeps it', async () => {
  const LIST_VOCABULARY: FilterField<string | string[]>[] = [
    {
      key: "stage",
      label: "Stage",
      type: "text",
      operators: [
        { value: "is", label: "is" },
        { value: "is-not", label: "is not" },
        { value: "in", label: "is any of", valueShape: "list" },
      ],
    },
  ];
  const onChange = vi.fn();
  function ListControlled() {
    const [tree, setTree] = React.useState<
      Extract<FilterNode<string | string[]>, { type: "group" }>
    >({
      type: "group",
      op: "and",
      children: [
        { type: "condition", field: "stage", operator: "is", value: "won" },
      ],
    });
    return (
      <div style={{ width: 576 }}>
        <FilterBuilder<string | string[]>
          vocabulary={LIST_VOCABULARY}
          editors={{ text: () => <span aria-label="Stage value" /> }}
          value={tree}
          onValueChange={(next) => {
            setTree(next);
            onChange(next);
          }}
        />
      </div>
    );
  }
  const screen = await render(<ListControlled />);
  await screen.getByRole("combobox", { name: "Operator" }).click();
  await screen.getByRole("option", { name: "is not" }).click();
  expect(onChange.mock.lastCall?.[0].children[0]).toMatchObject({
    operator: "is-not",
    value: "won",
  });
  await screen.getByRole("combobox", { name: "Operator" }).click();
  await screen.getByRole("option", { name: "is any of" }).click();
  expect(onChange.mock.lastCall?.[0].children[0]).toMatchObject({
    operator: "in",
  });
  expect(onChange.mock.lastCall?.[0].children[0].value).toBeUndefined();
});

test("nested groups render as nested fieldsets and can flip and/or", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [
          {
            type: "group",
            op: "or",
            children: [
              {
                type: "condition",
                field: "stage",
                operator: "is",
                value: "won",
              },
            ],
          },
        ],
      }}
      onChange={onChange}
    />,
  );
  const groups = document.querySelectorAll(
    '[data-slot="filter-builder-group"]',
  );
  expect(groups).toHaveLength(2);
  expect((groups[1] as HTMLElement).dataset.op).toBe("or");
  expect((groups[1] as HTMLElement).tagName).toBe("FIELDSET");
  // Flip the nested group's op.
  await screen.getByRole("combobox", { name: "Match type" }).click();
  await screen.getByRole("option", { name: "Match all" }).click();
  const next = onChange.mock.calls.at(-1)![0] as Group;
  expect((next.children[0] as Group).op).toBe("and");
});

test("TBH-5: a saved filter with groups inside groups opens whole, stays editable and goes back unchanged when untouched", async () => {
  // Three levels deep, as an older builder could save: deeper than new groups can be made.
  const saved: Group = {
    type: "group",
    op: "or",
    children: [
      { type: "condition", field: "stage", operator: "is", value: "won" },
      {
        type: "group",
        op: "and",
        children: [
          { type: "condition", field: "owner", operator: "is", value: "ana" },
          {
            type: "group",
            op: "or",
            children: [
              {
                type: "condition",
                field: "stage",
                operator: "is-not",
                value: "lost",
              },
              { type: "condition", field: "owner", operator: "is-empty" },
            ],
          },
        ],
      },
    ],
  };
  const original = structuredClone(saved);
  const onChange = vi.fn();
  const screen = await render(
    <Controlled initial={saved} onChange={onChange} />,
  );
  // Shown fully: every group and every condition, with its own value.
  expect(
    document.querySelectorAll('[data-slot="filter-builder-group"]'),
  ).toHaveLength(3);
  expect(conditionRows()).toHaveLength(4);
  for (const text of ["won", "ana", "lost"])
    expect(
      Array.from(document.querySelectorAll("input")).some(
        (input) => input.value === text,
      ),
    ).toBe(true);
  // Opening a picker and leaving it, and choosing what is already chosen, change nothing.
  await screen.getByRole("combobox", { name: "Match type" }).first().click();
  await userEvent.keyboard("{Escape}");
  await screen.getByRole("button", { name: "Match any" }).click();
  expect(onChange).not.toHaveBeenCalled();
  expect(saved).toEqual(original);
  // Editable at the deepest level: only that value changes, everything else stays as saved.
  const deep = Array.from(document.querySelectorAll("input")).find(
    (input) => input.value === "lost",
  )!;
  await userEvent.fill(deep, "lost-deal");
  const next = onChange.mock.calls.at(-1)![0] as Group;
  const expected = structuredClone(original);
  ((expected.children[1] as Group).children[1] as Group).children[0] = {
    type: "condition",
    field: "stage",
    operator: "is-not",
    value: "lost-deal",
  };
  expect(next).toEqual(expected);
  // The narrow form (a phone's sheet) lists every condition too.
  await screen.rerender(
    <Controlled initial={original} onChange={onChange} width={360} />,
  );
  await expect
    .poll(
      () =>
        document.querySelectorAll('[data-slot="filter-builder-summary"]')
          .length,
    )
    .toBe(4);
});

test("TBH-5: Turn into group wraps one root condition; Ungroup puts it back as it was", async () => {
  const start: Group = {
    type: "group",
    op: "and",
    children: [
      { type: "condition", field: "stage", operator: "is", value: "a" },
      { type: "condition", field: "owner", operator: "is", value: "b" },
    ],
  };
  const onChange = vi.fn();
  const screen = await render(
    <Controlled initial={start} onChange={onChange} />,
  );
  await screen
    .getByRole("button", { name: "Condition actions" })
    .nth(1)
    .click();
  await screen.getByRole("menuitem", { name: "Turn into group" }).click();
  const grouped = onChange.mock.calls.at(-1)![0] as Group;
  expect(grouped.children[1]).toEqual({
    type: "group",
    op: "or",
    children: [start.children[1]],
  });
  // Focus stays with the condition that moved: its field picker inside the new group (TBH-5).
  await expect
    .poll(() => document.activeElement?.closest("fieldset fieldset") != null)
    .toBe(true);
  // New groups are one level deep: a condition inside a group offers no Turn into group.
  await screen
    .getByRole("button", { name: "Condition actions" })
    .nth(1)
    .click();
  await expect
    .element(screen.getByRole("menuitem", { name: "Turn into group" }))
    .not.toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await screen.getByRole("button", { name: "Group actions" }).click();
  await screen.getByRole("menuitem", { name: "Ungroup" }).click();
  expect(onChange.mock.calls.at(-1)![0]).toEqual(start);
  await expect
    .poll(
      () =>
        document.activeElement !== document.body &&
        document.activeElement?.closest("fieldset fieldset") == null &&
        document.activeElement?.closest("[data-slot=filter-builder]") != null,
    )
    .toBe(true);
});

test("the condition cap disables Add condition", async () => {
  const screen = await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [
          { type: "condition", field: "stage", operator: "is", value: "a" },
          { type: "condition", field: "stage", operator: "is", value: "b" },
        ],
      }}
      maxConditions={2}
    />,
  );
  const addCondition = screen
    .getByRole("button", { name: "Add condition" })
    .element() as HTMLButtonElement;
  expect(addCondition.getAttribute("aria-disabled")).toBe("true");
});

test("removing a condition moves focus to the NEXT sibling; removing the last focuses add-condition", async () => {
  const screen = await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [
          { type: "condition", field: "stage", operator: "is", value: "a" },
          { type: "condition", field: "owner", operator: "is", value: "b" },
        ],
      }}
    />,
  );
  await screen.getByRole("button", { name: "Remove Stage condition" }).click();
  // Focus lands on the (previously second, now first) row's field trigger.
  await expect
    .poll(() =>
      (document.activeElement as HTMLElement)?.getAttribute("aria-label"),
    )
    .toBe("Field");
  expect(conditionRows()).toHaveLength(1);
  await screen.getByRole("button", { name: "Remove Owner condition" }).click();
  await expect
    .poll(() => (document.activeElement as HTMLElement)?.textContent)
    .toContain("Add condition");
});

test("readOnly renders removable FilterChip summaries that prune the tree", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [
          { type: "condition", field: "stage", operator: "is", value: "won" },
          {
            type: "group",
            op: "or",
            children: [
              { type: "condition", field: "owner", operator: "is-empty" },
            ],
          },
        ],
      }}
      readOnly
      onChange={onChange}
    />,
  );
  const chips = document.querySelectorAll('[data-slot="filter-chip"]');
  expect(chips).toHaveLength(2);
  expect(chips[0]!.textContent).toContain("Stage");
  expect(chips[0]!.textContent).toContain("is won");
  await screen.getByRole("button", { name: "Remove Stage filter" }).click();
  const next = onChange.mock.calls.at(-1)![0] as Group;
  expect(next.children).toHaveLength(1);
  expect(next.children[0]!.type).toBe("group");
});

test("keyboard-only: group a condition and remove it without a pointer", async () => {
  const screen = await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [
          { type: "condition", field: "stage", operator: "is", value: "a" },
        ],
      }}
    />,
  );
  (
    screen
      .getByRole("button", { name: "Condition actions" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("menuitem", { name: "Turn into group" }))
    .toBeVisible();
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(
    document.querySelectorAll('[data-slot="filter-builder-group"]'),
  ).toHaveLength(2);
  // Remove it by keyboard; focus lands on its group's Add condition.
  (
    screen
      .getByRole("button", { name: "Remove Stage condition" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  expect(conditionRows()).toHaveLength(0);
  await expect
    .poll(() => (document.activeElement as HTMLElement)?.textContent)
    .toContain("Add condition");
});

test("switching to a no-value operator clears the stale value from the tree", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [
          { type: "condition", field: "owner", operator: "is", value: "priya" },
        ],
      }}
      onChange={onChange}
    />,
  );
  await screen.getByRole("combobox", { name: "Operator" }).click();
  await screen.getByRole("option", { name: "is empty" }).click();
  const next = onChange.mock.calls.at(-1)![0] as Group;
  expect(next.children[0]).toEqual({
    type: "condition",
    field: "owner",
    operator: "is-empty",
    value: undefined,
  });
});

test("readOnly + disabled makes the summary inert (not keyboard-removable)", async () => {
  await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [
          { type: "condition", field: "stage", operator: "is", value: "won" },
        ],
      }}
      readOnly
      disabled
    />,
  );
  const root = document.querySelector('[data-slot="filter-builder"]')!;
  expect(root.hasAttribute("inert")).toBe(true);
});

// ---- DS-41 / DS-42: condition rules, sentence summary, value editors -------------------------

const RULES: FilterField<unknown>[] = [
  {
    key: "dimming",
    label: "Dimming",
    type: "option",
    options: [
      { value: "none", label: "Non-dimmable" },
      { value: "dali", label: "DALI" },
    ],
    operators: [
      { value: "is", label: "is" },
      { value: "is-not", label: "is not" },
      { value: "any-of", label: "is any of", valueShape: "list" },
    ],
  },
  {
    key: "beam",
    label: "Beam angle",
    type: "number",
    unit: "°",
    operators: [
      { value: "gte", label: "is at least" },
      { value: "between", label: "is between", valueShape: "range" },
    ],
  },
  {
    key: "watts",
    label: "Wattage",
    type: "number",
    unit: "W",
    operators: [{ value: "between", label: "is between", valueShape: "range" }],
  },
];

type AnyGroup = Extract<FilterNode<unknown>, { type: "group" }>;

const RULE: AnyGroup = {
  type: "group",
  op: "and",
  children: [
    { type: "condition", field: "dimming", operator: "is-not", value: "none" },
    { type: "condition", field: "beam", operator: "gte", value: 30 },
  ],
};

function RuleBuilder(
  props: Partial<React.ComponentProps<typeof FilterBuilder<unknown>>> & {
    initial?: AnyGroup;
  },
) {
  const { initial = RULE, ...rest } = props;
  const [tree, setTree] = React.useState<AnyGroup>(initial);
  return (
    <div style={{ width: 576 }}>
      <FilterBuilder<unknown>
        vocabulary={RULES}
        editors={{
          option: OptionValueEditor,
          number: NumberValueEditor,
        }}
        value={tree}
        onValueChange={setTree}
        {...rest}
      />
    </div>
  );
}

test("OptionValueEditor round-trips an option value (DS-42)", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <OptionValueEditor
      field={RULES[0]!}
      operator="is"
      value="none"
      onValueChange={onValueChange}
      aria-label="Dimming value"
    />,
  );
  expect(
    screen.getByRole("combobox", { name: "Dimming value" }).element()
      .textContent,
  ).toContain("Non-dimmable");
  await screen.getByRole("combobox", { name: "Dimming value" }).click();
  await screen.getByRole("option", { name: "DALI" }).click();
  expect(onValueChange).toHaveBeenLastCalledWith("dali");
});

test("OptionsValueEditor round-trips a list value (DS-42)", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <OptionsValueEditor
      field={RULES[0]!}
      operator="any-of"
      value={["none"]}
      onValueChange={onValueChange}
      aria-label="Dimming values"
    />,
  );
  expect(screen.container.textContent).toContain("Non-dimmable");
  await screen.getByRole("combobox", { name: "Dimming values" }).click();
  // A SearchableSelect multiple: the panel stays open while picking (a search row only from 9 options).
  await screen.getByRole("option", { name: "DALI" }).click();
  expect(onValueChange).toHaveBeenLastCalledWith(["none", "dali"]);
});

test("NumberValueEditor round-trips a number (DS-42)", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <NumberValueEditor
      field={RULES[1]!}
      operator="gte"
      value={30}
      onValueChange={onValueChange}
      aria-label="Beam angle value"
    />,
  );
  const input = screen.getByRole("textbox", { name: "Beam angle value" });
  await expect.element(input).toHaveValue("30");
  await input.fill("45");
  await userEvent.keyboard("{Tab}");
  expect(onValueChange).toHaveBeenLastCalledWith(45);
});

test("range editor wires the min > max error (DS-42)", async () => {
  const screen = await render(
    <NumberRangeEditor
      field={RULES[2]!}
      operator="between"
      value={{ min: 20, max: 10 }}
      onValueChange={() => {}}
      aria-label="Wattage"
    />,
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Minimum" }))
    .toHaveAccessibleDescription("Minimum can't be more than maximum.");
});

test("range editor accepts one bound (DS-42)", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <NumberRangeEditor
      field={RULES[2]!}
      operator="between"
      value={undefined}
      onValueChange={onValueChange}
      aria-label="Wattage"
    />,
  );
  await screen.getByRole("textbox", { name: "Minimum" }).fill("10");
  await userEvent.keyboard("{Tab}");
  expect(onValueChange).toHaveBeenLastCalledWith({ min: 10 });
});

test("between always gets the min–max editor, even with a number editor registered", async () => {
  const screen = await render(
    <RuleBuilder
      initial={{
        type: "group",
        op: "and",
        children: [
          {
            type: "condition",
            field: "beam",
            operator: "between",
            value: { min: 40, max: 20 },
          },
        ],
      }}
    />,
  );
  expect(
    screen.container.querySelector('[data-slot="filter-range-editor"]'),
  ).not.toBeNull();
  await expect
    .element(screen.getByRole("textbox", { name: "Minimum" }))
    .toHaveAccessibleDescription(/Minimum can't be more than maximum\./);
  await expect
    .element(screen.getByRole("textbox", { name: "Maximum" }))
    .toBeInTheDocument();
});

// ── R4: value editors, SortBuilder, GroupByPicker ───────────────────────────────────────────────

const R4_VOCABULARY: FilterField<unknown>[] = [
  {
    key: "due",
    label: "Due",
    type: "date",
    operators: [
      { value: "on", label: "is" },
      { value: "between", label: "is between", valueShape: "range" },
    ],
  },
  {
    key: "owner",
    label: "Owner",
    type: "person",
    people: [
      { id: "u1", name: "Asha Rao" },
      { id: "u2", name: "Ben Kim" },
    ],
    operators: [
      { value: "is", label: "is" },
      { value: "any", label: "is any of", valueShape: "list" },
    ],
  },
  {
    key: "done",
    label: "Done",
    type: "checkbox",
    operators: [{ value: "is", label: "is" }],
  },
  {
    key: "company",
    label: "Company",
    type: "link",
    search: async (query) => ({
      items: [
        { value: "c1", label: "Acme Lighting" },
        { value: "c2", label: "Globex" },
      ].filter((o) => o.label.toLowerCase().includes(query.toLowerCase())),
    }),
    operators: [{ value: "is", label: "is" }],
  },
];

const R4_EDITORS = {
  date: DateValueEditor,
  "date:range": DateValueEditor,
  person: PersonValueEditor,
  "person:list": PersonValueEditor,
  checkbox: CheckboxValueEditor,
  link: LinkValueEditor,
};

function R4Builder({
  initial,
  onChange,
}: {
  initial: Extract<FilterNode<unknown>, { type: "group" }>;
  onChange?: (v: Extract<FilterNode<unknown>, { type: "group" }>) => void;
}) {
  const [tree, setTree] = React.useState(initial);
  return (
    <div style={{ width: 576 }}>
      <FilterBuilder<unknown>
        vocabulary={R4_VOCABULARY}
        editors={R4_EDITORS}
        value={tree}
        onValueChange={(next) => {
          setTree(next);
          onChange?.(next);
        }}
      />
    </div>
  );
}

test("DateValueEditor: a relative date or an exact day; N days keeps its count; a host's own kind stays", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <R4Builder
      initial={{
        type: "group",
        op: "and",
        children: [{ type: "condition", field: "due", operator: "on" }],
      }}
      onChange={onChange}
    />,
  );
  // One box: the relative dates stand in the calendar's rail.
  const dateBox = () => screen.getByRole("button", { name: /^Due value: / });
  await dateBox().click();
  await screen.getByRole("button", { name: "Last N days" }).click();
  expect(onChange.mock.lastCall![0].children[0].value).toEqual({
    relative: "last_days",
    days: 7,
  });
  await dateBox().click();
  await screen.getByRole("button", { name: "Next N days" }).click();
  expect(onChange.mock.lastCall![0].children[0].value).toEqual({
    relative: "next_days",
    days: 7,
  });
  // Choosing the kind already chosen changes nothing: the count stays, nothing is saved again.
  const calls = onChange.mock.calls.length;
  await dateBox().click();
  await screen.getByRole("button", { name: "Next N days" }).click();
  expect(onChange.mock.calls.length).toBe(calls);
  // A kind the editor doesn't offer, saved by the host, is kept and read in words.
  const onOwn = vi.fn();
  const own = await render(
    <R4Builder
      initial={{
        type: "group",
        op: "and",
        children: [
          {
            type: "condition",
            field: "due",
            operator: "on",
            value: { relative: "last_month", days: 2 },
          },
        ],
      }}
      onChange={onOwn}
    />,
  );
  const ownKind = own.getByRole("button", { name: /^Due value: / }).last();
  await expect.element(ownKind).toHaveTextContent("Last month");
  // Chosen again, the host's own kind keeps its `days`.
  await ownKind.click();
  await own.getByRole("button", { name: "Last month" }).click();
  expect(onOwn).not.toHaveBeenCalled();
  const sentence = (value: unknown) =>
    describeFilter(
      {
        type: "group",
        op: "and",
        children: [{ type: "condition", field: "due", operator: "on", value }],
      },
      R4_VOCABULARY,
    );
  expect(sentence({ relative: "next_days", days: 3 })).toContain(
    "the next 3 days",
  );
  expect(sentence({ relative: "last_month" })).toContain("last month");
});

test("PersonValueEditor offers Me first and stores ids; describeFilter reads them", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <R4Builder
      initial={{
        type: "group",
        op: "and",
        children: [{ type: "condition", field: "owner", operator: "is" }],
      }}
      onChange={onChange}
    />,
  );
  await screen.getByRole("button", { name: /Owner/ }).first().click();
  const options = screen.getByRole("option");
  await expect.poll(() => options.elements()[0]?.textContent).toContain("Me");
  await screen.getByRole("option", { name: /Ben Kim/ }).click();
  expect(onChange.mock.lastCall![0].children[0].value).toBe("u2");
  expect(
    describeFilter(
      {
        type: "group",
        op: "and",
        children: [
          {
            type: "condition",
            field: "owner",
            operator: "is",
            value: FILTER_ME,
          },
        ],
      },
      R4_VOCABULARY,
    ),
  ).toContain("me");
});

test("CheckboxValueEditor stores a boolean; LinkValueEditor searches and stores id and name", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <R4Builder
      initial={{
        type: "group",
        op: "and",
        children: [
          { type: "condition", field: "done", operator: "is" },
          { type: "condition", field: "company", operator: "is" },
        ],
      }}
      onChange={onChange}
    />,
  );
  const triggers = screen.getByRole("combobox");
  await screen.getByRole("combobox", { name: /Done/ }).click();
  await screen.getByRole("option", { name: "Unchecked" }).click();
  expect(onChange.mock.lastCall![0].children[0].value).toBe(false);
  void triggers;
  await screen.getByRole("combobox", { name: /Company/ }).click();
  await userEvent.keyboard("glo");
  await screen.getByRole("option", { name: /Globex/ }).click();
  expect(onChange.mock.lastCall![0].children[1].value).toEqual({
    id: "c2",
    label: "Globex",
  });
});

const SORT_FIELDS = [
  { key: "due", label: "Due" },
  {
    key: "qty",
    label: "Qty",
  },
  { key: "name", label: "Name" },
  { key: "owner", label: "Owner" },
];

function SortHarness({
  onChange,
  max,
}: {
  onChange?: (v: SortBuilderEntry[]) => void;
  max?: number;
}) {
  const [value, setValue] = React.useState<SortBuilderEntry[]>([
    { key: "due", dir: "asc" },
    { key: "qty", dir: "desc" },
  ]);
  return (
    <SortBuilder
      vocabulary={SORT_FIELDS}
      value={value}
      max={max}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

test("SortBuilder: add up to the max, change direction, reorder from the keyboard, remove", async () => {
  const onChange = vi.fn();
  const screen = await render(<SortHarness onChange={onChange} />);
  // Add sort opens the fields still free; one press sorts.
  await screen.getByRole("button", { name: "Add sort" }).click();
  await expect
    .element(screen.getByRole("option", { name: "Due" }))
    .not.toBeInTheDocument();
  await screen.getByRole("option", { name: "Name" }).click();
  expect(onChange.mock.lastCall![0]).toEqual([
    { key: "due", dir: "asc" },
    { key: "qty", dir: "desc" },
    { key: "name", dir: "asc" },
  ]);
  // The new sort's direction takes the focus, so the keys go on from there (TBH-6).
  await expect
    .poll(() => document.activeElement?.getAttribute("aria-label"))
    .toBe("Name direction");
  // Three is the most: "Add sort" goes, a note says the limit.
  await expect
    .element(screen.getByRole("button", { name: "Add sort" }))
    .not.toBeInTheDocument();
  await expect.element(screen.getByText("Up to 3 sorts")).toBeVisible();
  // Each list is open before its option is pressed: the test waits for the state, not a time.
  const due = screen.getByRole("combobox", { name: "Due direction" });
  await due.click();
  await expect.element(due).toHaveAttribute("aria-expanded", "true");
  await screen.getByRole("option", { name: "Descending" }).click();
  expect(onChange.mock.lastCall![0][0]).toEqual({ key: "due", dir: "desc" });
  // Every field reads Ascending and Descending, also one that still passes its own words (TBH-6).
  const qty = screen.getByRole("combobox", { name: "Qty direction" });
  await qty.click();
  await expect.element(qty).toHaveAttribute("aria-expanded", "true");
  await screen.getByRole("option", { name: "Ascending" }).click();
  expect(onChange.mock.lastCall![0][1]).toEqual({ key: "qty", dir: "asc" });
  // The move-mode keyboard path SortableList owns.
  const handle = screen.getByRole("button", { name: "Reorder Qty" });
  (handle.element() as HTMLElement).focus();
  await userEvent.keyboard(" {ArrowUp} ");
  expect(
    onChange.mock.lastCall![0].map((e: SortBuilderEntry) => e.key),
  ).toEqual(["qty", "due", "name"]);
  await screen.getByRole("button", { name: "Remove sort by Name" }).click();
  expect(onChange.mock.lastCall![0]).toHaveLength(2);
});

// A host that answers later: the new sort's direction takes the keys when its row lands, unless
// the person has gone elsewhere meanwhile.
test("SortBuilder: a sort the host adds late takes no focus from where the person went", async () => {
  const picked: SortBuilderEntry[][] = [];
  const view = (value: SortBuilderEntry[]) => (
    <div>
      <SortBuilder
        vocabulary={SORT_FIELDS}
        value={value}
        onChange={(next) => picked.push(next)}
      />
      <button type="button">Elsewhere</button>
    </div>
  );
  const first: SortBuilderEntry[] = [{ key: "due", dir: "asc" }];
  const screen = await render(view(first));
  await screen.getByRole("button", { name: "Add sort" }).click();
  await screen.getByRole("option", { name: "Name" }).click();
  expect(picked.at(-1)).toEqual([...first, { key: "name", dir: "asc" }]);
  // Before the host answers, the person presses something else.
  await screen.getByRole("button", { name: "Elsewhere" }).click();
  await screen.rerender(view(picked.at(-1)!));
  await expect
    .element(screen.getByRole("combobox", { name: "Name direction" }))
    .toBeVisible();
  expect(document.activeElement?.textContent).toBe("Elsewhere");
});

test("SortBuilder: with no sort the menu is the field list; typing narrows it, Enter sorts", async () => {
  const onChange = vi.fn();
  await render(
    <SortBuilder vocabulary={SORT_FIELDS} value={[]} onChange={onChange} />,
  );
  await expect
    .poll(() => document.activeElement?.getAttribute("aria-label"))
    .toBe("Search fields");
  await userEvent.keyboard("na{Enter}");
  expect(onChange).toHaveBeenLastCalledWith([{ key: "name", dir: "asc" }]);
});

test("GroupByPicker: two levels at most, each field once; read-only chips", async () => {
  function Harness() {
    const [value, setValue] = React.useState<string[]>(["owner"]);
    return (
      <GroupByPicker
        vocabulary={SORT_FIELDS}
        value={value}
        onChange={setValue}
      />
    );
  }
  const screen = await render(<Harness />);
  // One level set: the button adds the next, inner level.
  await screen.getByRole("button", { name: "Add level" }).click();
  expect(document.querySelectorAll('[aria-label^="Group level"]')).toHaveLength(
    2,
  );
  await expect
    .element(screen.getByRole("button", { name: "Add level" }))
    .not.toBeInTheDocument();
  await screen.rerender(
    <GroupByPicker
      readOnly
      vocabulary={SORT_FIELDS}
      value={["owner"]}
      onChange={() => {}}
    />,
  );
  expect(screen.container.textContent).toContain("Owner");
});

test("SortBuilder and GroupByPicker: with every field already used, Add is gone and nothing crashes", async () => {
  const one = SORT_FIELDS.slice(0, 1);
  const screen = await render(
    <>
      <SortBuilder
        vocabulary={one}
        value={[{ key: one[0]!.key, dir: "asc" }]}
        onChange={() => {}}
      />
      <GroupByPicker
        vocabulary={one}
        value={[one[0]!.key]}
        onChange={() => {}}
      />
      <GroupByPicker vocabulary={[]} value={[]} onChange={() => {}} />
    </>,
  );
  await expect
    .element(screen.getByRole("button", { name: "Add sort" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Add level" }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Group by" }))
    .not.toBeInTheDocument();
  // One key: no grip (nothing to reorder) and no handle column, so the row starts at the inset.
  expect(
    document.querySelectorAll('[data-slot="sortable-list-handle"]'),
  ).toHaveLength(0);
  expect(
    document.querySelectorAll('[data-slot="sortable-list-handle-spacer"]'),
  ).toHaveLength(0);
});

test("SortBuilder: a disabled summary is inert", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <SortBuilder
      readOnly
      disabled
      vocabulary={SORT_FIELDS}
      value={[{ key: "due", dir: "asc" }]}
      onChange={onChange}
    />,
  );
  expect(
    screen.container
      .querySelector('[data-slot="sort-builder"]')
      ?.hasAttribute("inert"),
  ).toBe(true);
});

test.each([460, 576])(
  "in %d px a long field name ends in the panel, clear of the operator and the ×",
  async (width) => {
    const sheet = document.createElement("style");
    sheet.textContent = geometryCss;
    document.head.append(sheet);
    onTestFinished(() => sheet.remove());
    const label =
      "What was the main reason the client gave for choosing another supplier";
    const screen = await render(
      <div style={{ width }} data-testid="panel">
        <Controlled
          width={width}
          vocabulary={[{ ...VOCABULARY[0]!, key: "why", label }]}
          initial={{
            type: "group",
            op: "and",
            children: [
              { type: "condition", field: "why", operator: "is", value: "x" },
            ],
          }}
        />
      </div>,
    );
    const at = (el: Element) => el.getBoundingClientRect();
    const row = screen.container.querySelector(
      '[data-slot="filter-builder-condition"]',
    )!;
    const [field, operator] = Array.from(
      row.querySelectorAll('[role="combobox"]'),
      at,
    );
    const remove = at(row.querySelector('button[aria-label^="Remove"]')!);
    expect(field!.right).toBeLessThanOrEqual(operator!.left);
    expect(operator!.right).toBeLessThanOrEqual(remove.left);
    // On the line of the field or the value, never alone on its own.
    const middle = (box: DOMRect) => (box.top + box.bottom) / 2;
    const value = at(row.querySelector('input[aria-label$="value"]')!);
    expect(
      [field!, value].some((box) => Math.abs(middle(box) - middle(remove)) < 3),
    ).toBe(true);
    // The × stays inside the panel.
    expect(remove.right).toBeLessThanOrEqual(
      at(screen.getByTestId("panel").element()).right,
    );
  },
);

test("a chosen value the options no longer list stays chosen until it is removed", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <OptionsValueEditor
      field={{
        key: "tags",
        label: "Tags",
        type: "options",
        operators: [{ value: "in", label: "is any of" }],
        options: [
          { value: "b", label: "Bravo" },
          { value: "c", label: "Charlie" },
        ],
      }}
      operator="in"
      value={["a", "b"]}
      onValueChange={onValueChange}
      aria-label="Tags value"
    />,
  );
  await screen.getByRole("combobox", { name: "Tags value" }).click();
  await screen.getByRole("option", { name: "Charlie" }).click();
  await expect.poll(() => onValueChange.mock.calls.length).toBe(1);
  expect([...(onValueChange.mock.lastCall?.[0] ?? [])].sort()).toEqual([
    "a",
    "b",
    "c",
  ]);
});

test("a list that changes while open drops no chosen value", async () => {
  const onValueChange = vi.fn();
  const field = (values: string[]): FilterField<string[]> => ({
    key: "tags",
    label: "Tags",
    type: "options",
    operators: [{ value: "in", label: "is any of" }],
    options: values.map((v) => ({ value: v, label: v.toUpperCase() })),
  });
  const editor = (values: string[]) => (
    <OptionsValueEditor
      field={field(values)}
      operator="in"
      value={["a", "b"]}
      onValueChange={onValueChange}
      aria-label="Tags value"
    />
  );
  const screen = await render(editor(["a", "b", "c"]));
  await screen.getByRole("combobox", { name: "Tags value" }).click();
  await expect.element(screen.getByRole("option", { name: "C" })).toBeVisible();
  await screen.rerender(editor(["b", "c"]));
  await new Promise((done) => setTimeout(done, 200));
  expect(onValueChange).not.toHaveBeenCalled();
});

// In a phone's sheet a condition page's Back is the sheet head's ‹: a page whose list is still
// loading hands it the keys, as it does without a sheet.
test("a loading condition page in a phone's sheet hands the keys to the head's Back", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const vocabulary: FilterField<unknown>[] = [
    {
      key: "company",
      label: "Company",
      type: "text",
      operators: [{ value: "is", label: "is" }],
    },
  ];
  const start = {
    type: "group",
    op: "and",
    children: [{ type: "condition", field: "company", operator: "is" }],
  } as FilterNode<unknown> & { type: "group" };
  function Sheet() {
    const [tree, setTree] = React.useState(start);
    return (
      <ListToolbarPopover
        title="Filter"
        trigger={<button type="button">Open filter</button>}
      >
        <FilterBuilder
          vocabulary={vocabulary}
          value={tree}
          onValueChange={setTree}
          // A value list still loading: nothing on the page to take the keys yet.
          editors={{ text: () => <span aria-busy="true">Loading…</span> }}
        />
      </ListToolbarPopover>
    );
  }
  const screen = await render(<Sheet />);
  await screen.getByRole("button", { name: "Open filter" }).click();
  const press = async (selector: string) => {
    await expect.poll(() => document.querySelector(selector)).not.toBeNull();
    (document.querySelector(selector) as HTMLElement).click();
  };
  await press('[data-slot="filter-builder-summary"]');
  // One operator: its Condition row is words, with no page of choices behind it.
  await expect
    .poll(() =>
      document
        .querySelector(
          '[data-slot="filter-builder-edit-row"][data-step="operator"]',
        )
        ?.closest("button"),
    )
    .toBeNull();
  expect(
    document.querySelector(
      '[data-slot="filter-builder-edit-row"][data-step="operator"]',
    )?.textContent,
  ).toBe("Conditionis");
  await press('[data-slot="filter-builder-edit-row"][data-step="value"]');
  await expect
    .poll(() => document.activeElement?.getAttribute("data-slot"))
    .toBe("list-toolbar-sheet-back");
});
