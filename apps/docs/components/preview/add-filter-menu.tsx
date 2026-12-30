"use client";

import * as React from "react";
import type { ReactNode } from "react";
import {
  Calendar,
  CalendarDays,
  CircleDot,
  Flag,
  Hash,
  Search,
  Type,
  UserRound,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import {
  AddFilterMenu,
  type AddFilterField,
  FilterValueInput,
  FilterValueList,
} from "@/components/ui/add-filter-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Calendar as DayCalendar } from "@/components/ui/calendar";
import { FilterChip } from "@/components/ui/filter-row";
import { StatusChip, type StatusOption } from "@/components/ui/status-chip";
import {
  DateValueEditor,
  FilterBuilder,
  type FilterField,
  type FilterNode,
  OptionsValueEditor,
} from "@/components/ui/filter-builder";

const FIELDS = [
  { key: "status", label: "Status", icon: <CircleDot /> },
  {
    key: "priority",
    label: "Priority",
    icon: <Flag />,
    editor: (done: () => void) => (
      <div className="flex flex-col">
        {["High", "Medium", "Low"].map((value) => (
          <Button
            key={value}
            variant="ghost"
            className="h-7 justify-start rounded-item px-1.5 font-normal"
            onClick={done}
          >
            {value}
          </Button>
        ))}
      </div>
    ),
  },
  {
    key: "assignee",
    label: "Assignee",
    icon: <UserRound />,
    keywords: ["owner"],
  },
];

const STATUSES: (Pick<StatusOption, "group" | "hue" | "label"> & {
  id: string;
})[] = [
  { id: "ordered", group: "new", hue: "blue", label: "Ordered" },
  { id: "on-the-way", group: "active", hue: "purple", label: "On the way" },
  { id: "delivered", group: "completed", hue: "green", label: "Delivered" },
  { id: "damaged", group: "inactive", hue: "red", label: "Damaged" },
];

const PEOPLE_OPTIONS = [
  { value: "me", label: "Alex Morgan" },
  { value: "u2", label: "Ben Kim" },
  { value: "u3", label: "Chris Lee" },
];

type AdvancedGroup = Extract<FilterNode<unknown>, { type: "group" }>;
const ADVANCED_FIELDS: FilterField<unknown>[] = [
  {
    key: "stage",
    label: "Status",
    icon: <CircleDot />,
    type: "options",
    options: STATUSES.map((x) => ({
      value: x.id,
      label: x.label,
      render: <StatusChip status={x} />,
    })),
    // One value reads "is" and "is not"; several, "is any of" and "is none of".
    operators: [
      { value: "any", label: "is any of", oneLabel: "is", valueShape: "list" },
      {
        value: "none",
        label: "is none of",
        oneLabel: "is not",
        valueShape: "list",
      },
    ],
  },
  {
    key: "owner",
    label: "Owner",
    icon: <UserRound />,
    type: "option",
    options: PEOPLE_OPTIONS,
    operators: [
      { value: "is", label: "is" },
      { value: "is-empty", label: "is empty", requiresValue: false },
    ],
  },
  {
    key: "due",
    label: "Due",
    icon: <Calendar />,
    type: "date",
    operators: [
      { value: "on", label: "is" },
      { value: "before", label: "is before" },
    ],
  },
  {
    key: "supplier",
    label: "Supplier",
    icon: <Type />,
    type: "text",
    operators: [
      { value: "contains", label: "contains" },
      { value: "is", label: "is" },
    ],
  },
];

/** "Advanced filter": the condition builder, drilled into inside + Filter's popover. */
function AdvancedFilter() {
  const [tree, setTree] = React.useState<AdvancedGroup>({
    type: "group",
    op: "and",
    children: [
      {
        type: "condition",
        field: "stage",
        operator: "none",
        value: ["delivered"],
      },
      {
        type: "condition",
        field: "due",
        operator: "on",
        value: "2026-12-19",
      },
      {
        type: "condition",
        field: "due",
        operator: "on",
        value: { relative: "next_days", days: 7 },
      },
      {
        type: "group",
        op: "or",
        children: [
          {
            type: "condition",
            field: "due",
            operator: "before",
            value: "2027-01-12",
          },
          {
            type: "condition",
            field: "due",
            operator: "on",
            value: { relative: "last_days", days: 14 },
          },
          {
            type: "condition",
            field: "supplier",
            operator: "contains",
            value: "Carver",
          },
        ],
      },
    ],
  });
  return (
    <FilterBuilder<unknown>
      vocabulary={ADVANCED_FIELDS}
      editors={{ options: OptionsValueEditor, date: DateValueEditor }}
      value={tree}
      onValueChange={setTree}
    />
  );
}

export function addFilterMenu(): ReactNode {
  return (
    <Wrapper>
      <AddFilterMenu fields={FIELDS} onPick={() => {}} />
    </Wrapper>
  );
}

export function addFilterMenuAi(): ReactNode {
  return (
    <Wrapper>
      <AddFilterMenu
        fields={FIELDS}
        onPick={() => {}}
        advanced={<AdvancedFilter />}
        ai={{
          onSubmit: async (text) => {
            await new Promise((resolve) => setTimeout(resolve, 800));
            if (text.toLowerCase().includes("fail"))
              throw new Error("unavailable");
            return { added: 0, unmatched: [text] };
          },
        }}
      />
    </Wrapper>
  );
}

const PEOPLE = [
  { id: "me", name: "Alex Morgan", you: true },
  { id: "u2", name: "Ben Kim" },
  { id: "u3", name: "Chris Lee" },
  { id: "u4", name: "Dana Patel" },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

/** Every field kind the table header filters by, each with its own value page (TBH-4). */
const DUE_PRESETS = [
  { value: "today", label: "Today" },
  { value: "this-week", label: "This week" },
  { value: "last-7", label: "Last 7 days" },
  { value: "this-month", label: "This month" },
  { value: "overdue", label: "Overdue" },
];
const dayLabel = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const dueSummary = (value: string) =>
  DUE_PRESETS.find((p) => p.value === value)?.label ??
  (value === "none" ? "No date" : dayLabel(value));
const isoDay = (day: Date) =>
  `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

/** A date field's values: presets, then "Choose a date…", a sub-page with the calendar. */
function DueValues({
  title,
  value,
  onValueChange,
}: {
  title: string;
  value: string[];
  onValueChange: (value: string[]) => void;
}) {
  const picked = value[0] && /^\d{4}-/.test(value[0]) ? value[0] : undefined;
  return (
    <FilterValueList
      multiple={false}
      value={value}
      onValueChange={onValueChange}
      options={DUE_PRESETS}
      extra={[
        {
          // The picked date is this row's value, so the list opens on it, checked.
          value: picked ?? "pick",
          label: picked ? dayLabel(picked) : "Choose a date…",
          icon: <CalendarDays />,
          page: {
            title,
            content: (back) => (
              <DayCalendar
                mode="single"
                autoFocus
                defaultMonth={
                  picked
                    ? new Date(`${picked}T00:00:00`)
                    : new Date(2026, 11, 1)
                }
                selected={picked ? new Date(`${picked}T00:00:00`) : undefined}
                onSelect={(day) => {
                  if (!day) return;
                  onValueChange([isoDay(day)]);
                  back();
                }}
              />
            ),
          },
        },
        { value: "none", label: "No date" },
      ]}
    />
  );
}

function useKindFields(
  people: "ready" | "loading" | "failed",
): AddFilterField[] {
  const [date, setDate] = React.useState<string[]>(["this-week"]);
  const [owners, setOwners] = React.useState<string[]>(["me"]);
  const [amount, setAmount] = React.useState("");
  const [name, setName] = React.useState("");
  const [amountOp, setAmountOp] = React.useState("gte");
  const [dateOp, setDateOp] = React.useState("is");
  const [ownerOp, setOwnerOp] = React.useState("is");
  const [status, setStatus] = React.useState<string[]>(["delivered"]);
  const [statusOp, setStatusOp] = React.useState("is-not");
  const [priority, setPriority] = React.useState<string[]>([]);
  const [nameOp, setNameOp] = React.useState("contains");
  const [retries, setRetries] = React.useState(0);
  return [
    {
      key: "due",
      label: "Due date",
      icon: <Calendar />,
      summary: date.length ? dueSummary(date[0]!) : undefined,
      operators: [
        { value: "is", label: "is" },
        { value: "before", label: "is before" },
        { value: "after", label: "is after" },
      ],
      operator: dateOp,
      onOperatorChange: setDateOp,
      editor: (
        <DueValues title="Due date" value={date} onValueChange={setDate} />
      ),
    },
    {
      key: "owner",
      label: "Owner",
      icon: <UserRound />,
      keywords: ["assignee"],
      summary: owners.length ? `${owners.length} selected` : undefined,
      operators: [
        { value: "is", label: "is" },
        { value: "is-not", label: "is not" },
      ],
      operator: ownerOp,
      onOperatorChange: setOwnerOp,
      editor: (
        <FilterValueList
          value={owners}
          onValueChange={setOwners}
          loading={people === "loading"}
          error={
            people === "failed" && retries < 1
              ? "Couldn't load people"
              : undefined
          }
          onRetry={() => setRetries((n) => n + 1)}
          skeleton="people"
          options={PEOPLE.map((person) => ({
            value: person.id,
            label: person.name,
            hint: person.you ? "(you)" : undefined,
            icon: (
              <Avatar size="sm">
                <AvatarFallback>{initials(person.name)}</AvatarFallback>
              </Avatar>
            ),
          }))}
          extra={[{ value: "none", label: "No owner" }]}
        />
      ),
    },
    {
      key: "amount",
      label: "Amount",
      icon: <Hash />,
      operators: [
        { value: "gte", label: "is at least" },
        { value: "lte", label: "is at most" },
        { value: "eq", label: "is" },
      ],
      operator: amountOp,
      onOperatorChange: setAmountOp,
      editor: (done: () => void) => (
        <FilterValueInput
          type="number"
          value={amount}
          onValueChange={setAmount}
          onSubmit={done}
          placeholder="Amount"
          aria-label="Amount"
        />
      ),
    },
    {
      key: "name",
      label: "Name",
      icon: <Type />,
      operators: [
        { value: "contains", label: "contains" },
        { value: "is", label: "is" },
        { value: "starts", label: "starts with" },
      ],
      operator: nameOp,
      onOperatorChange: setNameOp,
      editor: (done: () => void) => (
        <FilterValueInput
          value={name}
          onValueChange={setName}
          onSubmit={done}
          placeholder="Name"
          aria-label="Name"
        />
      ),
    },
    {
      key: "status",
      label: "Status",
      icon: <CircleDot />,
      summary: status.length
        ? STATUSES.find((x) => x.id === status[0])?.label
        : undefined,
      operators: [
        { value: "is", label: "is" },
        { value: "is-not", label: "is not" },
      ],
      operator: statusOp,
      onOperatorChange: setStatusOp,
      editor: (
        <FilterValueList
          value={status}
          onValueChange={setStatus}
          options={STATUSES.map((x) => ({
            value: x.id,
            label: x.label,
            render: <StatusChip status={x} />,
          }))}
        />
      ),
    },
    {
      key: "priority",
      label: "Priority",
      icon: <Flag />,
      editor: (
        <FilterValueList
          value={priority}
          onValueChange={setPriority}
          options={["Urgent", "High", "Medium", "Low"].map((p) => ({
            value: p.toLowerCase(),
            label: p,
          }))}
          extra={[{ value: "none", label: "No priority" }]}
        />
      ),
    },
  ];
}

/** The table header's Filter: every field kind, then Advanced filter at the foot. */
export function addFilterMenuKinds(): ReactNode {
  const fields = useKindFields("ready");
  return (
    <Wrapper>
      <AddFilterMenu
        fields={fields}
        onPick={() => {}}
        advanced={<AdvancedFilter />}
      />
    </Wrapper>
  );
}

/** A value list still loading, and one whose load failed (Try again clears it). */
export function addFilterMenuStates(): ReactNode {
  const loading = useKindFields("loading");
  const failed = useKindFields("failed");
  const many: AddFilterField[] = Array.from({ length: 50 }, (_, i) => ({
    key: `field-${i + 1}`,
    label: `Custom field ${i + 1}`,
    icon: <Type />,
  }));
  return (
    <Wrapper className="gap-3">
      <AddFilterMenu
        fields={loading}
        onPick={() => {}}
        trigger={<Button variant="outline">Filter · loading</Button>}
      />
      <AddFilterMenu
        fields={failed}
        onPick={() => {}}
        trigger={<Button variant="outline">Filter · load failed</Button>}
      />
      <AddFilterMenu
        fields={many}
        onPick={() => {}}
        trigger={<Button variant="outline">Filter · 50 fields</Button>}
      />
    </Wrapper>
  );
}

const SUPPLIERS = [
  "Carver Lighting",
  "Northwind Fixtures",
  "Atlas Electric",
  "Brightline Supply",
  "Cobalt Lamps",
  "Delta Wiring",
  "Evergreen Lighting",
  "Fulton & Co",
  "Granite Hardware",
  "Harbor Electric",
  "Ironwood Lighting",
  "Juniper Supply",
];

/** A server's search, slower for short words: each answer keeps its request number, and only the
 *  newest is shown, so an old answer that comes late never replaces a newer one. `offline` fails
 *  every search, as a lost connection does. */
function useSupplierSearch(offline = false) {
  const [answer, setAnswer] = React.useState<{
    options: string[];
    loading: boolean;
    failed: boolean;
  }>({ options: SUPPLIERS.slice(0, 10), loading: false, failed: false });
  const latest = React.useRef(0);
  const words = React.useRef("");
  const search = (next: string) => {
    words.current = next;
    const request = ++latest.current;
    setAnswer((a) => ({ ...a, loading: true, failed: false }));
    const needle = next.trim().toLowerCase();
    window.setTimeout(
      () => {
        if (request !== latest.current) return;
        setAnswer(
          offline
            ? { options: [], loading: false, failed: true }
            : {
                options: SUPPLIERS.filter((s) =>
                  s.toLowerCase().includes(needle),
                ).slice(0, 10),
                loading: false,
                failed: false,
              },
        );
      },
      needle.length < 3 ? 900 : 300,
    );
  };
  return { answer, search, retry: () => search(words.current) };
}

function SupplierValues({ offline = false }: { offline?: boolean }) {
  const [chosen, setChosen] = React.useState<string[]>([]);
  const { answer, search, retry } = useSupplierSearch(offline);
  return (
    <FilterValueList
      value={chosen}
      onValueChange={setChosen}
      searchable
      onQueryChange={search}
      loading={answer.loading}
      error={answer.failed ? "Couldn't search suppliers" : undefined}
      onRetry={retry}
      options={answer.options.map((name) => ({ value: name, label: name }))}
      extra={[
        {
          value: "find",
          label: "Find another supplier…",
          icon: <Search />,
          keep: true,
          onSelect: () => {},
        },
      ]}
    />
  );
}

/** A value list the server searches (`onQueryChange`), with a row that stays (`keep`), and the
 *  same list when the search fails. */
export function addFilterMenuServerSearch(): ReactNode {
  const supplier = (offline: boolean): AddFilterField[] => [
    {
      key: "supplier",
      label: "Supplier",
      icon: <Type />,
      operators: [
        { value: "is", label: "is" },
        { value: "is-not", label: "is not" },
      ],
      editor: <SupplierValues offline={offline} />,
    },
  ];
  return (
    <Wrapper className="gap-3">
      <AddFilterMenu fields={supplier(false)} onPick={() => {}} />
      <AddFilterMenu
        fields={supplier(true)}
        onPick={() => {}}
        trigger={<Button variant="outline">Filter · search fails</Button>}
      />
    </Wrapper>
  );
}

/** A filter chip whose menu has + Filter's head: the field's name and is / is not. */
export function addFilterMenuChipHead(): ReactNode {
  const [date, setDate] = React.useState<string[]>(["2026-12-19"]);
  const [op, setOp] = React.useState("is");
  const operators = [
    { value: "is", label: "is" },
    { value: "before", label: "is before" },
    { value: "after", label: "is after" },
  ];
  return (
    <Wrapper>
      <FilterChip
        label="Due"
        operator={operators.find((o) => o.value === op)?.label}
        value={date.length ? dueSummary(date[0]!) : undefined}
        onRemove={() => setDate([])}
        editorHead={{
          label: "Due",
          operators,
          operator: op,
          onOperatorChange: setOp,
        }}
        editor={<DueValues title="Due" value={date} onValueChange={setDate} />}
      />
    </Wrapper>
  );
}

/** One condition is plain words where the menu would be, in + Filter's page head and a chip's;
 *  two or more are the quiet menu. */
export function addFilterMenuOneCondition(): ReactNode {
  const [owners, setOwners] = React.useState<string[]>(["me"]);
  const [date, setDate] = React.useState<string[]>(["2026-12-19"]);
  const [op, setOp] = React.useState("is");
  const owner = [{ value: "is", label: "is" }];
  const due = [
    { value: "is", label: "is" },
    { value: "before", label: "is before" },
    { value: "after", label: "is after" },
  ];
  const ownerValues = (
    <FilterValueList
      value={owners}
      onValueChange={setOwners}
      options={PEOPLE.map((person) => ({
        value: person.id,
        label: person.name,
        hint: person.you ? "(you)" : undefined,
        icon: (
          <Avatar size="sm">
            <AvatarFallback>{initials(person.name)}</AvatarFallback>
          </Avatar>
        ),
      }))}
    />
  );
  const dueValues = (
    <DueValues title="Due date" value={date} onValueChange={setDate} />
  );
  const ownerSummary = owners.length
    ? owners
        .map((id) => PEOPLE.find((person) => person.id === id)?.name)
        .join(", ")
    : undefined;
  const dueSummaryText = date.length ? dueSummary(date[0]!) : undefined;
  return (
    <Wrapper className="gap-3">
      <AddFilterMenu
        fields={[
          {
            key: "owner",
            label: "Owner",
            icon: <UserRound />,
            summary: ownerSummary,
            operators: owner,
            editor: ownerValues,
          },
          {
            key: "due",
            label: "Due date",
            icon: <Calendar />,
            summary: dueSummaryText,
            operators: due,
            operator: op,
            onOperatorChange: setOp,
            editor: dueValues,
          },
        ]}
        onPick={() => {}}
      />
      <FilterChip
        label="Owner"
        operator="is"
        value={ownerSummary}
        onRemove={() => setOwners([])}
        editorHead={{ label: "Owner", operators: owner }}
        editor={ownerValues}
      />
      <FilterChip
        label="Due date"
        operator={due.find((o) => o.value === op)?.label}
        value={dueSummaryText}
        onRemove={() => setDate([])}
        editorHead={{
          label: "Due date",
          operators: due,
          operator: op,
          onOperatorChange: setOp,
        }}
        editor={dueValues}
      />
    </Wrapper>
  );
}
