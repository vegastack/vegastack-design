import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { userEvent } from "vitest/browser";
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
  ...props
}: Partial<React.ComponentProps<typeof FilterBuilder<string>>> & {
  initial: Group;
  onChange?: (v: Group) => void;
}) {
  const [tree, setTree] = React.useState<Group>(initial);
  return (
    <FilterBuilder<string>
      vocabulary={VOCABULARY}
      value={tree}
      onValueChange={(next) => {
        setTree(next);
        onChange?.(next);
      }}
      {...props}
    />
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

test("DS-28: a value-requiring condition without a value is marked invalid with visible text once touched", async () => {
  await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [{ type: "condition", field: "stage", operator: "is" }],
      }}
    />,
  );
  const row = conditionRows()[0]!;
  // Untouched: a freshly added row is not an error yet.
  expect(row.hasAttribute("data-invalid")).toBe(false);
  expect(row.textContent).not.toContain("Value required");
  touchFirstValue();
  await expect.poll(() => row.hasAttribute("data-invalid")).toBe(true);
  expect(row.textContent).toContain("Value required");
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
      <FilterBuilder<string | string[]>
        vocabulary={LIST_VOCABULARY}
        editors={{ text: () => <span aria-label="Stage value" /> }}
        value={tree}
        onValueChange={(next) => {
          setTree(next);
          onChange(next);
        }}
      />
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
  const matchTypes = screen.getByRole("combobox", { name: "Match type" });
  await matchTypes.nth(1).click();
  await screen.getByRole("option", { name: "All conditions match" }).click();
  const next = onChange.mock.calls.at(-1)![0] as Group;
  expect((next.children[0] as Group).op).toBe("and");
});

test("the depth cap disables add-group with a readable reason", async () => {
  const screen = await render(
    <Controlled
      initial={{
        type: "group",
        op: "and",
        children: [{ type: "group", op: "and", children: [] }],
      }}
      maxDepth={2}
    />,
  );
  // The nested group (depth 2) is at the cap; its add-group is disabled.
  // DOM order: the nested group's footer renders before the root's.
  const addGroupButtons = screen.getByRole("button", {
    name: "Add condition group",
  });
  const nested = addGroupButtons.nth(0).element() as HTMLButtonElement;
  const root = addGroupButtons.nth(1).element() as HTMLButtonElement;
  expect(root.getAttribute("aria-disabled")).not.toBe("true");
  expect(nested.getAttribute("aria-disabled")).toBe("true");
  // The reason is VISIBLE text beside the affordance, so it is readable by
  // everyone rather than only by a screen reader that reaches the control.
  const reason = document.querySelector(
    '[data-slot="filter-builder-cap-reason"]',
  );
  expect(reason?.textContent).toContain("levels deep");
});

test("the condition cap disables add-condition but never add-group (restructuring stays possible)", async () => {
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
  const addGroup = screen
    .getByRole("button", { name: "Add condition group" })
    .element() as HTMLButtonElement;
  // An empty group adds zero conditions — at the cap the user may still
  // restructure the filter.
  expect(addGroup.getAttribute("aria-disabled")).not.toBe("true");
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

test("keyboard-only: build and remove a nested condition without a pointer", async () => {
  const { userEvent } = await import("vitest/browser");
  const screen = await render(<Controlled initial={EMPTY} />);
  // Add a group by keyboard.
  (
    screen
      .getByRole("button", { name: "Add condition group" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  expect(
    document.querySelectorAll('[data-slot="filter-builder-group"]'),
  ).toHaveLength(2);
  // Add a condition INSIDE the nested group by keyboard (its add button
  // renders before the root's).
  (
    screen
      .getByRole("button", { name: "Add condition" })
      .nth(0)
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  expect(conditionRows()).toHaveLength(1);
  // Remove it by keyboard; focus policy lands on the group's add button.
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
  // A SearchableSelect multiple: the panel has a search field and stays open while picking.
  await expect
    .element(screen.getByRole("combobox", { name: "Search options" }))
    .toBeInTheDocument();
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
    <FilterBuilder<unknown>
      vocabulary={R4_VOCABULARY}
      editors={R4_EDITORS}
      value={tree}
      onValueChange={(next) => {
        setTree(next);
        onChange?.(next);
      }}
    />
  );
}

test("DateValueEditor: a relative date or an exact day; last N days keeps its count", async () => {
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
  await screen.getByRole("combobox", { name: /kind of date/ }).click();
  await screen.getByRole("option", { name: "Last N days" }).click();
  expect(onChange.mock.lastCall![0].children[0].value).toEqual({
    relative: "last_days",
    days: 7,
  });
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
    directions: { ascending: "Smallest first", descending: "Largest first" },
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
  await screen.getByRole("button", { name: "Add sort" }).click();
  expect(onChange.mock.lastCall![0]).toEqual([
    { key: "due", dir: "asc" },
    { key: "qty", dir: "desc" },
    { key: "name", dir: "asc" },
  ]);
  // Three is the most: "Add sort" goes, a note says the limit.
  await expect
    .element(screen.getByRole("button", { name: "Add sort" }))
    .not.toBeInTheDocument();
  await expect.element(screen.getByText("Up to 3 sorts")).toBeVisible();
  await screen.getByRole("combobox", { name: "Due direction" }).click();
  await screen.getByRole("option", { name: "Descending" }).click();
  expect(onChange.mock.lastCall![0][0]).toEqual({ key: "due", dir: "desc" });
  // A field that brings its own words shows them, also in its menu.
  await screen.getByRole("combobox", { name: "Qty direction" }).click();
  await screen.getByRole("option", { name: "Smallest first" }).click();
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

test("SortBuilder: changing a row's field keeps the row (its picker keeps focus); a disabled summary is inert", async () => {
  const screen = await render(<SortHarness />);
  const picker = screen.getByRole("combobox", { name: "Sort field 1" });
  await picker.click();
  await screen.getByRole("option", { name: "Name" }).click();
  await expect
    .poll(() => document.activeElement?.getAttribute("aria-label"))
    .toBe("Sort field 1");
  const onChange = vi.fn();
  await screen.rerender(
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

test.each([372, 458])(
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
    // The × hangs 6px out, into the panel's padding, so its glyph ends where the fields begin.
    expect(remove.right).toBeLessThanOrEqual(
      at(screen.getByTestId("panel").element()).right + 6,
    );
  },
);
