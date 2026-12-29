"use client";

import { type ReactNode, useState } from "react";
import { CircleDot, Hash, UserRound } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { StatusChip, type StatusOption } from "@/components/ui/status-chip";
// Copied INTO apps/docs via `shadcn add @vegastack/filter-bar-managed` (dogfoods the registry) → auto-scanned.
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
  type FilterField,
  type FilterNode,
  NumberValueEditor,
  OptionValueEditor,
} from "@/components/ui/filter-builder";

type Group = Extract<FilterNode<string>, { type: "group" }>;

const STAGES: Pick<StatusOption, "group" | "hue" | "label">[] = [
  { group: "new", hue: "blue", label: "Lead" },
  { group: "qualified", hue: "purple", label: "Qualified" },
  { group: "won", hue: "green", label: "Won" },
  { group: "lost", hue: "red", label: "Lost" },
];

const VOCABULARY: FilterField<string>[] = [
  {
    key: "stage",
    label: "Stage",
    icon: <CircleDot />,
    type: "option",
    options: STAGES.map((stage) => ({
      value: stage.label,
      label: stage.label,
      render: <StatusChip status={stage} />,
    })),
    operators: [
      { value: "is", label: "is" },
      { value: "is-not", label: "is not" },
    ],
  },
  {
    key: "owner",
    label: "Owner",
    icon: <UserRound />,
    type: "option",
    options: ["Alex", "Ben", "Chris"].map((name) => ({
      value: name,
      label: name,
    })),
    operators: [
      { value: "is", label: "is" },
      { value: "is-empty", label: "is empty", requiresValue: false },
    ],
  },
  {
    key: "visit",
    label: "Type of visit",
    icon: <CircleDot />,
    type: "option",
    options: ["Site visit", "Showroom", "Call"].map((kind) => ({
      value: kind,
      label: kind,
    })),
    operators: [
      { value: "is", label: "is" },
      { value: "is-not", label: "is not" },
    ],
  },
  {
    key: "amount",
    label: "Amount",
    icon: <Hash />,
    type: "text",
    operators: [
      { value: "gt", label: "is more than" },
      { value: "lt", label: "is less than" },
    ],
  },
];

const SEED: Group = {
  type: "group",
  op: "and",
  children: [
    { type: "condition", field: "stage", operator: "is", value: "Qualified" },
    { type: "condition", field: "visit", operator: "is", value: "Site visit" },
    {
      type: "group",
      op: "or",
      children: [
        { type: "condition", field: "amount", operator: "gt", value: "10000" },
        { type: "condition", field: "owner", operator: "is-empty" },
      ],
    },
  ],
};

export function filterBuilder(): ReactNode {
  const [tree, setTree] = useState<Group>(SEED);
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-xl">
        <FilterBuilder<string>
          vocabulary={VOCABULARY}
          value={tree}
          onValueChange={setTree}
        />
      </div>
    </Wrapper>
  );
}

export function filterBuilderSummary(): ReactNode {
  const [tree, setTree] = useState<Group>(SEED);
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-xl">
        <FilterBuilder<string>
          vocabulary={VOCABULARY}
          value={tree}
          onValueChange={setTree}
          readOnly
        />
      </div>
    </Wrapper>
  );
}

export function filterBuilderCaps(): ReactNode {
  const [tree, setTree] = useState<Group>({
    type: "group",
    op: "and",
    children: [
      { type: "condition", field: "stage", operator: "is", value: "Won" },
      {
        type: "group",
        op: "or",
        children: [
          { type: "condition", field: "owner", operator: "is-empty" },
          { type: "condition", field: "amount", operator: "gt", value: "500" },
        ],
      },
    ],
  });
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-xl flex-col gap-1.5">
        <FilterBuilder<string>
          vocabulary={VOCABULARY}
          value={tree}
          onValueChange={setTree}
          maxConditions={3}
          maxDepth={2}
        />
        <p className="text-xs text-muted-foreground">
          Both caps reached: the add affordances disable with a readable reason.
        </p>
      </div>
    </Wrapper>
  );
}

/** DS-28: `maxDepth={1}` is a flat list — no add-group control, and no reason to explain one. */
export function filterBuilderOneLevel(): ReactNode {
  const [tree, setTree] = useState<Group>({
    type: "group",
    op: "and",
    children: [
      { type: "condition", field: "stage", operator: "is", value: "Won" },
    ],
  });
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-xl">
        <FilterBuilder<string>
          vocabulary={VOCABULARY}
          value={tree}
          onValueChange={setTree}
          maxDepth={1}
        />
      </div>
    </Wrapper>
  );
}

const SHAPED_VOCABULARY: FilterField<string>[] = [
  {
    key: "stage",
    label: "Stage",
    type: "text",
    operators: [
      { value: "is", label: "is" },
      { value: "is-not", label: "is not" },
      { value: "in", label: "is any of", valueShape: "list" },
      { value: "is-empty", label: "is empty", valueShape: "none" },
    ],
  },
];

/**
 * DS-28: `valueShape` — switching "is" to "is not" keeps the value (both scalar); switching to
 * "is any of" (a list) clears it, and "is empty" takes none.
 */
export function filterBuilderValueShapes(): ReactNode {
  const [tree, setTree] = useState<Group>({
    type: "group",
    op: "and",
    children: [
      { type: "condition", field: "stage", operator: "is", value: "Won" },
    ],
  });
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-xl">
        <FilterBuilder<string>
          vocabulary={SHAPED_VOCABULARY}
          value={tree}
          onValueChange={setTree}
          maxDepth={1}
        />
      </div>
    </Wrapper>
  );
}

const RULE_VOCABULARY: FilterField<unknown>[] = [
  {
    key: "dimming",
    label: "Dimming",
    type: "option",
    options: [
      { value: "none", label: "Non-dimmable" },
      { value: "dali", label: "DALI" },
      { value: "triac", label: "TRIAC" },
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
];

type RuleGroup = Extract<FilterNode<unknown>, { type: "group" }>;

const RULE_SEED: RuleGroup = {
  type: "group",
  op: "and",
  children: [
    { type: "condition", field: "dimming", operator: "is-not", value: "none" },
    { type: "condition", field: "beam", operator: "gte", value: 30 },
  ],
};

/**
 * "is between" always renders the Minimum–Maximum pair, even though `editors.number` registers a
 * single-value editor for Beam angle; a minimum above the maximum reads under the pair.
 */
export function filterBuilderBetween(): ReactNode {
  const [tree, setTree] = useState<RuleGroup>({
    type: "group",
    op: "and",
    children: [
      {
        type: "condition",
        field: "beam",
        operator: "between",
        value: { min: 60, max: 24 },
      },
    ],
  });
  return (
    <Wrapper className="flex-col items-stretch">
      <FilterBuilder<unknown>
        vocabulary={RULE_VOCABULARY}
        editors={{ number: NumberValueEditor, option: OptionValueEditor }}
        value={tree}
        onValueChange={setTree}
        allowGroups={false}
        prefix="Required when"
        labels={{ addCondition: "Add rule", remove: (l) => `Remove ${l} rule` }}
      />
      <p className="text-sm text-muted-foreground">
        {describeFilter(tree, RULE_VOCABULARY, { prefix: "Required when" })}
      </p>
    </Wrapper>
  );
}

export function filterBuilderConditionRules(): ReactNode {
  const [tree, setTree] = useState<RuleGroup>(RULE_SEED);
  return (
    <Wrapper className="flex-col items-stretch">
      <FilterBuilder<unknown>
        vocabulary={RULE_VOCABULARY}
        value={tree}
        onValueChange={setTree}
        allowGroups={false}
        fieldPicker="searchable"
        prefix="Required when"
        labels={{ addCondition: "Add rule", remove: (l) => `Remove ${l} rule` }}
        conditionError={(c) =>
          c.field === "beam" && typeof c.value === "number" && c.value > 120
            ? "Beam angle can't be more than 120°."
            : undefined
        }
      />
      <p className="text-sm text-muted-foreground">
        {describeFilter(tree, RULE_VOCABULARY, { prefix: "Required when" })}
      </p>
    </Wrapper>
  );
}

export function filterBuilderSentence(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <FilterBuilder<unknown>
        vocabulary={RULE_VOCABULARY}
        value={RULE_SEED}
        onValueChange={() => {}}
        readOnly
        summary="sentence"
        prefix="Required when"
      />
    </Wrapper>
  );
}

/* ── R4: the date, person, checkbox and link editors; SortBuilder and GroupByPicker ── */

const TABLE_VOCABULARY: FilterField<unknown>[] = [
  {
    key: "due",
    label: "Due",
    type: "date",
    operators: [
      { value: "on", label: "is" },
      { value: "before", label: "is before" },
      { value: "between", label: "is between", valueShape: "range" },
    ],
  },
  {
    key: "owner",
    label: "Owner",
    type: "person",
    people: [
      { id: "u1", name: "Asha Rao", email: "asha@example.com" },
      { id: "u2", name: "Ben Kim", email: "ben@example.com" },
    ],
    operators: [
      { value: "is", label: "is" },
      { value: "any", label: "is any of", valueShape: "list" },
    ],
  },
  {
    key: "sample",
    label: "Sample sent",
    type: "checkbox",
    operators: [{ value: "is", label: "is" }],
  },
  {
    key: "company",
    label: "Company",
    type: "link",
    search: async (query) => ({
      items: ["Acme Lighting", "Globex", "Initech", "Umbrella"]
        .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
        .map((name) => ({ value: name.toLowerCase(), label: name })),
    }),
    operators: [{ value: "is", label: "is" }],
  },
];

export function filterBuilderTableEditors(): ReactNode {
  const [tree, setTree] = useState<
    Extract<FilterNode<unknown>, { type: "group" }>
  >({
    type: "group",
    op: "and",
    children: [
      {
        type: "condition",
        field: "due",
        operator: "on",
        value: { relative: "this_week" },
      },
      { type: "condition", field: "owner", operator: "is", value: FILTER_ME },
      { type: "condition", field: "sample", operator: "is", value: false },
    ],
  });
  return (
    <Wrapper className="block">
      <FilterBuilder<unknown>
        vocabulary={TABLE_VOCABULARY}
        editors={{
          date: DateValueEditor,
          "date:range": DateValueEditor,
          person: PersonValueEditor,
          "person:list": PersonValueEditor,
          checkbox: CheckboxValueEditor,
          link: LinkValueEditor,
        }}
        value={tree}
        onValueChange={setTree}
      />
    </Wrapper>
  );
}

const SORT_FIELDS = [
  {
    key: "due",
    label: "Due",
  },
  {
    key: "qty",
    label: "Qty",
  },
  { key: "status", label: "Status" },
  { key: "owner", label: "Owner" },
];

export function filterBuilderSortGroup(): ReactNode {
  const [sort, setSort] = useState<SortBuilderEntry[]>([
    { key: "due", dir: "asc" },
  ]);
  const [groups, setGroups] = useState<string[]>(["status"]);
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <SortBuilder vocabulary={SORT_FIELDS} value={sort} onChange={setSort} />
      <GroupByPicker
        vocabulary={SORT_FIELDS}
        value={groups}
        onChange={setGroups}
      />
      <div className="flex flex-wrap gap-1.5">
        <SortBuilder
          readOnly
          vocabulary={SORT_FIELDS}
          value={sort}
          onChange={setSort}
        />
        <GroupByPicker
          readOnly
          vocabulary={SORT_FIELDS}
          value={groups}
          onChange={setGroups}
        />
      </div>
    </Wrapper>
  );
}

/* ----------------------------------------------------- TBH-5 A: the Advanced filter panel */

const DEEP: Group = {
  type: "group",
  op: "or",
  children: [
    { type: "condition", field: "stage", operator: "is", value: "Won" },
    {
      type: "group",
      op: "and",
      children: [
        { type: "condition", field: "owner", operator: "is", value: "Ben" },
        {
          type: "group",
          op: "or",
          children: [
            {
              type: "condition",
              field: "amount",
              operator: "gt",
              value: "10000",
            },
            { type: "condition", field: "owner", operator: "is-empty" },
          ],
        },
      ],
    },
  ],
};

const MANY_FIELDS: FilterField<string>[] = [
  ...VOCABULARY,
  ...Array.from({ length: 12 }, (_, i) => ({
    key: `custom-${i + 1}`,
    label: `Custom field ${i + 1}`,
    type: "text",
    operators: [
      { value: "is", label: "is" },
      { value: "contains", label: "contains" },
    ],
  })),
];

/** One panel as the toolbar opens it: 576px wide, its own padding, a page boundary. */
function Panel({
  children,
  width = "w-144",
}: {
  children: ReactNode;
  width?: string;
}) {
  return (
    <div
      className={`${width} max-w-full overflow-hidden rounded-card border border-popover-border bg-popover shadow-md`}
    >
      {children}
    </div>
  );
}

/**
 * TBH-5 A, the condition list: a title and Match all | Match any (from two conditions), one row
 * per condition in even columns, groups from a row's ⋯ menu, Add condition at the foot.
 */
export function filterBuilderConditionList(): ReactNode {
  const [tree, setTree] = useState<Group>(SEED);
  const [deep, setDeep] = useState<Group>(DEEP);
  const [empty, setEmpty] = useState<Group>({
    type: "group",
    op: "and",
    children: [],
  });
  const [many, setMany] = useState<Group>({
    type: "group",
    op: "and",
    children: [
      { type: "condition", field: "custom-7", operator: "is", value: "" },
    ],
  });
  return (
    <Wrapper className="flex-col items-start gap-4">
      <Panel>
        <FilterBuilder<string>
          title="Advanced filter"
          vocabulary={VOCABULARY}
          value={tree}
          onValueChange={setTree}
        />
      </Panel>
      <Panel>
        <FilterBuilder<string>
          title="Saved filter, three levels deep"
          vocabulary={VOCABULARY}
          value={deep}
          onValueChange={setDeep}
        />
      </Panel>
      <Panel>
        <FilterBuilder<string>
          title="Fifteen fields: the field picker searches"
          vocabulary={MANY_FIELDS}
          value={many}
          onValueChange={setMany}
        />
      </Panel>
      <Panel>
        <FilterBuilder<string>
          title="Advanced filter"
          vocabulary={VOCABULARY}
          value={empty}
          onValueChange={setEmpty}
          emptyState={
            <div className="flex flex-col items-start gap-2 p-3 text-sm text-muted-foreground">
              No conditions yet
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setEmpty({
                    type: "group",
                    op: "and",
                    children: [
                      { type: "condition", field: "stage", operator: "is" },
                    ],
                  })
                }
              >
                Add condition
              </Button>
            </div>
          }
        />
      </Panel>
      <Panel>
        <FilterBuilder<string>
          title="With actions at the foot"
          vocabulary={VOCABULARY}
          value={tree}
          onValueChange={setTree}
          actions={
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setTree({ type: "group", op: "and", children: [] })
              }
            >
              Clear
            </Button>
          }
        />
      </Panel>
    </Wrapper>
  );
}

/** Below 448px (a phone's sheet): summary rows that open one page per condition (adv390). */
export function filterBuilderNarrow(): ReactNode {
  const [tree, setTree] = useState<Group>(DEEP);
  return (
    <Wrapper className="block">
      <Panel width="w-90">
        <FilterBuilder<string>
          vocabulary={VOCABULARY}
          value={tree}
          onValueChange={setTree}
        />
      </Panel>
    </Wrapper>
  );
}

/** TBH-6: no sort yet (the field list), one sort, three sorts (grip, Clear). */
export function sortBuilderStates(): ReactNode {
  const [none, setNone] = useState<SortBuilderEntry[]>([]);
  const [one, setOne] = useState<SortBuilderEntry[]>([
    { key: "due", dir: "asc" },
  ]);
  const [three, setThree] = useState<SortBuilderEntry[]>([
    { key: "due", dir: "asc" },
    { key: "qty", dir: "desc" },
    { key: "status", dir: "asc" },
  ]);
  return (
    <Wrapper className="flex-wrap items-start gap-4">
      {[
        [none, setNone],
        [one, setOne],
        [three, setThree],
      ].map(([value, set], i) => (
        <div
          key={i}
          className="w-80 overflow-hidden rounded-card border border-popover-border bg-popover p-1.25 shadow-md"
        >
          <SortBuilder
            vocabulary={SORT_FIELDS}
            value={value as SortBuilderEntry[]}
            onChange={set as (v: SortBuilderEntry[]) => void}
          />
        </div>
      ))}
    </Wrapper>
  );
}
