"use client";

import * as React from "react";
import type { ReactNode } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  Kanban,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Columns3,
  Download,
  Flag,
  Hash,
  Link2,
  Palette,
  Plus,
  RotateCcw,
  Sparkles,
  Table2,
  Type,
  UserPlus,
  UserRound,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { AddFilterMenu } from "@/components/ui/add-filter-menu";
import { DisplayMenu } from "@/components/ui/display-menu";
import {
  FilterRow,
  ListFacet,
  useAiFilterApplied,
  type FilterRowChip,
} from "@/components/ui/filter-row";
import {
  ListToolbar,
  ListToolbarAnswer,
  ListToolbarDrillHeader,
  ListToolbarMenu,
  ListToolbarPopover,
  ListToolbarSheetDone,
  type ListToolbarLayoutValue,
} from "@/components/ui/list-toolbar";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { panelRowClasses } from "@/lib/panel-row";
import {
  SortBuilder,
  type SortBuilderEntry,
} from "@/components/ui/filter-builder";
import {
  SortMenu,
  sortSummary,
  type SortMenuValue,
} from "@/components/ui/sort-menu";
import { ScopeTabs } from "@/components/ui/scope-tabs";
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from "@/components/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Opt = { id: string; name: string };
const optProps = {
  itemToKey: (o: Opt) => o.id,
  itemToStringLabel: (o: Opt) => o.name,
  isItemEqualToValue: (a: Opt, b: Opt) => a.id === b.id,
};

const SORT_FIELDS = [
  { key: "due", label: "Due date", type: "date" as const },
  { key: "priority", label: "Priority", type: "enum" as const },
  { key: "created", label: "Created", type: "date" as const },
  { key: "title", label: "Title", type: "text" as const },
];
const DEFAULT_SORT: SortMenuValue = { key: "due", direction: "asc" };
const STATUSES: Opt[] = [
  { id: "todo", name: "To do" },
  { id: "doing", name: "In progress" },
  { id: "done", name: "Done" },
];
const PRIORITIES = ["High", "Medium", "Low"];

/**
 * The page around a toolbar: the app's top bar (the breadcrumb; no primary there, P1a), the
 * title, then the toolbar, whose last control is the page's primary button.
 */
function PageFrame({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <div className="flex h-10 items-center gap-2 border-b border-border pb-2">
        <span className="truncate text-sm text-muted-foreground">{title}</span>
      </div>
      <h2 className="m-0 text-xl font-semibold">{title}</h2>
      {children}
    </div>
  );
}

/** The whole pattern, fully wired: scope tabs, search, every tool and the filter row. */
function TasksToolbar({
  width,
  searchVariant,
}: {
  width?: number;
  searchVariant?: "icon";
}) {
  const [scope, setScope] = React.useState("mine");
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<Opt[]>([
    { id: "doing", name: "In progress" },
  ]);
  const [chips, setChips] = React.useState<FilterRowChip[]>([]);
  const onAiApplied = useAiFilterApplied();
  const lastAiChip = React.useRef<string | null>(null);
  const [sort, setSort] = React.useState<SortMenuValue>(DEFAULT_SORT);
  const [layout, setLayout] = React.useState<ListToolbarLayoutValue>("list");
  const [height, setHeight] = React.useState("comfortable");
  const [subtasks, setSubtasks] = React.useState(true);
  const [closed, setClosed] = React.useState(false);
  const [archived, setArchived] = React.useState(false);
  const removeChip = (id: string) =>
    setChips((all) => all.filter((chip) => chip.id !== id));
  const addPriority = (value: string, source: "ai" | "user" = "user") => {
    const id = `priority-${value}`;
    setChips((all) =>
      all.some((chip) => chip.id === id)
        ? all
        : [
            ...all,
            {
              id,
              label: "Priority",
              value,
              source,
              onRemove: () => removeChip(id),
            },
          ],
    );
    return id;
  };
  const displayDefault =
    height === "comfortable" && subtasks && !closed && !archived;
  return (
    <div
      style={width ? { width, maxWidth: "100%" } : undefined}
      className="w-full"
    >
      <ListToolbar
        primary={
          <Button>
            <Plus aria-hidden />
            New task
          </Button>
        }
        tabs={
          <ScopeTabs
            label="Whose tasks"
            items={[
              { value: "mine", label: "My tasks" },
              { value: "created", label: "Created by me" },
              { value: "team", label: "My team" },
              { value: "shared", label: "Shared with me" },
              { value: "all", label: "All" },
            ]}
            value={scope}
            onValueChange={setScope}
          />
        }
        search={{
          value: query,
          onValueChange: setQuery,
          placeholder: "Search tasks",
          variant: searchVariant,
          suggestion: {
            label: "Filter with AI",
            icon: <Sparkles />,
            opensFilter: true,
            onSelect: async () => {
              await new Promise((resolve) => setTimeout(resolve, 600));
              const id = addPriority("High", "ai");
              onAiApplied({ count: 1, onUndo: () => removeChip(id) });
            },
          },
        }}
        filter={{
          defaultOpen: true,
          count: (status.length ? 1 : 0) + chips.length,
        }}
        filterRow={
          <FilterRow
            addFilter={
              <AddFilterMenu
                fields={[
                  {
                    key: "priority",
                    label: "Priority",
                    icon: <Flag />,
                    editor: (done) => (
                      <div className="flex flex-col">
                        {PRIORITIES.map((value) => (
                          <Button
                            key={value}
                            variant="ghost"
                            className="h-7 justify-start rounded-item px-1.5 font-normal"
                            onClick={() => {
                              addPriority(value);
                              done();
                            }}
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
                  { key: "status", label: "Status", icon: <CircleDot /> },
                ]}
                ai={{
                  onSubmit: async (text) => {
                    await new Promise((resolve) => setTimeout(resolve, 600));
                    const id = addPriority("High", "ai");
                    const unmatched = text.toLowerCase().includes("warehouse")
                      ? ["warehouse"]
                      : [];
                    lastAiChip.current = id;
                    return { added: 1, unmatched };
                  },
                  onApplied: (result) => {
                    // This run's chip, captured now: a later run's Undo never removes it.
                    const id = lastAiChip.current;
                    onAiApplied({
                      count: result.added,
                      unmatched: result.unmatched,
                      onUndo: () => {
                        if (id) removeChip(id);
                      },
                    });
                  },
                }}
              />
            }
            facets={
              <ListFacet<Opt, true>
                label="Status"
                multiple
                items={STATUSES}
                value={status}
                onValueChange={setStatus}
                {...optProps}
              />
            }
            chips={chips}
            onClear={() => {
              setStatus([]);
              setChips([]);
            }}
          />
        }
        sort={
          layout === "board"
            ? undefined
            : {
                content: (
                  <SortMenu
                    fields={SORT_FIELDS}
                    value={sort}
                    defaultValue={DEFAULT_SORT}
                    onValueChange={setSort}
                  />
                ),
                isDefault:
                  sort.key === DEFAULT_SORT.key &&
                  sort.direction === DEFAULT_SORT.direction,
                summary: sortSummary(SORT_FIELDS, sort),
              }
        }
        layout={{
          value: layout,
          options: ["list", "board"],
          onValueChange: setLayout,
        }}
        display={
          <DisplayMenu
            rowHeight={
              layout === "list"
                ? {
                    value: height,
                    options: [
                      { value: "compact", label: "Compact" },
                      { value: "comfortable", label: "Comfortable" },
                    ],
                    onValueChange: setHeight,
                  }
                : undefined
            }
            toggles={[
              {
                id: "subtasks",
                label: "Show subtasks",
                checked: subtasks,
                onCheckedChange: setSubtasks,
              },
              {
                id: "closed",
                label: "Show closed",
                checked: closed,
                onCheckedChange: setClosed,
              },
              {
                id: "archived",
                label: "Show archived",
                checked: archived,
                onCheckedChange: setArchived,
              },
            ]}
            isDefault={displayDefault}
            onReset={() => {
              setHeight("comfortable");
              setSubtasks(true);
              setClosed(false);
              setArchived(false);
            }}
          />
        }
        more={
          <ListToolbarMenu
            items={[
              {
                id: "reset",
                label: "Reset to default",
                icon: <RotateCcw />,
                onSelect: () => setSort(DEFAULT_SORT),
              },
              {
                id: "copy",
                label: "Copy link to this view",
                icon: <Link2 />,
                onSelect: () => {},
              },
            ]}
          />
        }
      />
    </div>
  );
}

export function listToolbar(): ReactNode {
  return (
    <Wrapper className="block p-4">
      <PageFrame title="Tasks">
        <TasksToolbar />
      </PageFrame>
    </Wrapper>
  );
}

/** The search as an icon at every width, first of the tools. */
export function listToolbarIconSearch(): ReactNode {
  return (
    <Wrapper className="block p-4">
      <PageFrame title="Tasks">
        <TasksToolbar searchVariant="icon" />
      </PageFrame>
    </Wrapper>
  );
}

/** The content widths a page gives its list at 1440, 1280, 1024, 768 and 390. */
const WIDTHS = [
  { viewport: "Desktop 1440", content: 1120 },
  { viewport: "Laptop 1280", content: 960 },
  { viewport: "iPad landscape 1024", content: 700 },
  { viewport: "iPad portrait 768", content: 640 },
  { viewport: "Phone 390", content: 358 },
];

export function listToolbarWidths(): ReactNode {
  return (
    <Wrapper className="block space-y-6 overflow-x-auto p-4">
      {WIDTHS.map(({ viewport, content }) => (
        <figure key={viewport} className="m-0 flex flex-col gap-2">
          <figcaption className="text-xs text-muted-foreground">
            {viewport} · {content}px of content
          </figcaption>
          <div
            className="rounded-block border border-dashed border-border p-2"
            style={{ width: content + 18 }}
          >
            <TasksToolbar width={content} />
          </div>
        </figure>
      ))}
    </Wrapper>
  );
}

/* --- The table header: views, the quiet tools, the second row, the answer -------------------- */

type RequestRow = {
  id: string;
  name: string;
  status: string;
  due: string;
  owner: string;
  qty: number;
};
const REQUESTS: RequestRow[] = [
  {
    id: "r1",
    name: "Oak flooring",
    status: "Ordered",
    due: "2027-01-08",
    owner: "Alex Kim",
    qty: 40,
  },
  {
    id: "r2",
    name: "Marble tiles",
    status: "Quoted",
    due: "2027-01-12",
    owner: "Sam Lee",
    qty: 120,
  },
  {
    id: "r3",
    name: "Brass fittings",
    status: "Ordered",
    due: "2027-01-05",
    owner: "Sam Lee",
    qty: 18,
  },
  {
    id: "r4",
    name: "Wall paint",
    status: "Delivered",
    due: "2026-12-30",
    owner: "Jo Park",
    qty: 25,
  },
  {
    id: "r5",
    name: "Glass panels",
    status: "Quoted",
    due: "2027-01-20",
    owner: "Alex Kim",
    qty: 6,
  },
  {
    id: "r6",
    name: "Light fixtures",
    status: "Ordered",
    due: "2027-01-15",
    owner: "Jo Park",
    qty: 32,
  },
];
const REQUEST_STATUSES = ["Quoted", "Ordered", "Delivered"];
const REQUEST_OWNERS = ["Alex Kim", "Jo Park", "Sam Lee"];
const REQUEST_FIELDS = [
  { key: "name", label: "Name", icon: <Type aria-hidden /> },
  { key: "status", label: "Status", icon: <CircleDot aria-hidden /> },
  { key: "due", label: "Due", icon: <CalendarDays aria-hidden /> },
  { key: "owner", label: "Owner", icon: <UserRound aria-hidden /> },
  { key: "qty", label: "Qty", icon: <Hash aria-hidden /> },
] as const;
type RequestKey = (typeof REQUEST_FIELDS)[number]["key"];
type RequestFilter = { key: "status" | "owner"; value: string };

/**
 * Filter's menu: the fields, then one field's values. Picking a value adds its chip and closes the
 * menu, so the second row arrives and the rows move down under it.
 */
function RequestFilterMenu({
  trigger,
  filters,
  onPick,
}: {
  trigger: React.ReactElement;
  filters: readonly RequestFilter[];
  onPick: (filter: RequestFilter) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [field, setField] = React.useState<"status" | "owner" | null>(null);
  const values = field === "status" ? REQUEST_STATUSES : REQUEST_OWNERS;
  return (
    <ListToolbarPopover
      title="Filter"
      trigger={trigger}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setField(null);
      }}
    >
      {field == null ? (
        REQUEST_FIELDS.filter(
          (option) => option.key === "status" || option.key === "owner",
        ).map((option) => (
          <Button
            key={option.key}
            variant="ghost"
            className={cn(panelRowClasses, "w-full justify-start gap-2")}
            onClick={() => setField(option.key as "status" | "owner")}
          >
            <span className="flex text-muted-foreground">{option.icon}</span>
            <span className="flex-1 text-start">{option.label}</span>
            {/* A field with a filter shows its value (filter390: "Ordered ›"). */}
            <span className="min-w-0 truncate text-muted-foreground">
              {filters
                .filter((filter) => filter.key === option.key)
                .map((filter) => filter.value)
                .join(", ")}
            </span>
            <ChevronRight aria-hidden className="text-muted-foreground" />
          </Button>
        ))
      ) : (
        <>
          <ListToolbarDrillHeader
            title={field === "status" ? "Status" : "Owner"}
            onBack={() => setField(null)}
            sheetAction={<ListToolbarSheetDone />}
          />
          {values.map((value) => {
            const on = filters.some(
              (filter) => filter.key === field && filter.value === value,
            );
            return (
              <Button
                key={value}
                variant="ghost"
                className={cn(panelRowClasses, "w-full justify-start gap-2")}
                onClick={() => {
                  onPick({ key: field, value });
                  setOpen(false);
                  setField(null);
                }}
              >
                <span className="flex-1 text-start">{value}</span>
                {on ? <Check aria-hidden /> : null}
              </Button>
            );
          })}
        </>
      )}
    </ListToolbarPopover>
  );
}

/** The rows under the header, so the second row's arrival is seen to move them, never the header. */
function RequestRows({
  rows,
  height,
  dimmed,
  empty,
}: {
  rows: readonly RequestRow[];
  height: string;
  dimmed: boolean;
  empty: React.ReactNode;
}) {
  const rowHeight =
    height === "short" ? "h-8" : height === "tall" ? "h-14" : "h-10";
  if (rows.length === 0)
    return (
      <div className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-block border border-border text-sm text-muted-foreground">
        {empty}
      </div>
    );
  return (
    <div
      role="table"
      aria-label="Requests"
      className={cn(
        "overflow-hidden rounded-block border border-border text-sm transition-opacity duration-fast ease-standard",
        dimmed && "opacity-50",
      )}
    >
      {rows.map((row) => (
        <div
          key={row.id}
          role="row"
          className={cn(
            "grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-3 border-b border-border px-3 last:border-b-0 sm:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]",
            rowHeight,
          )}
        >
          <span role="cell" className="truncate font-medium">
            {row.name}
          </span>
          <span role="cell" className="truncate text-muted-foreground">
            {row.status}
          </span>
          <span
            role="cell"
            className="truncate tabular-nums text-muted-foreground"
          >
            {row.due}
          </span>
          <span
            role="cell"
            className="truncate text-muted-foreground max-sm:hidden"
          >
            {row.owner}
          </span>
        </div>
      ))}
    </div>
  );
}

/** A question rather than words to find: ends in "?" or starts as one. */
const isQuestion = (text: string) =>
  /\?\s*$/.test(text) ||
  /^(which|what|who|how|when|where|show|list)\b/i.test(text.trim());

export function listToolbarTable(): ReactNode {
  const [view, setView] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [filters, setFilters] = React.useState<RequestFilter[]>([]);
  const [sorts, setSorts] = React.useState<SortBuilderEntry[]>([]);
  const [saved, setSaved] = React.useState<{
    filters: RequestFilter[];
    sorts: SortBuilderEntry[];
  }>({ filters: [], sorts: [] });
  const [fields, setFields] = React.useState<Record<RequestKey, boolean>>({
    name: true,
    status: true,
    due: true,
    owner: true,
    qty: false,
  });
  const [order, setOrder] = React.useState(() =>
    REQUEST_FIELDS.map((field) => field.key),
  );
  const [group, setGroup] = React.useState<string | null>(null);
  const [height, setHeight] = React.useState("medium");
  const [asking, setAsking] = React.useState(false);
  const ask = React.useRef(0);
  // Every change of the words, typed or cleared: an answer belongs to the words it answered, and
  // one still on its way is dropped.
  // A field the words name, offered after the question.
  const queryWords = query.trim().toLowerCase().split(/\s+/);
  const goTo = REQUEST_FIELDS.find((field) =>
    queryWords.includes(field.label.toLowerCase()),
  );
  const changeQuery = (next: string) => {
    setQuery(next);
    ask.current += 1;
    setAsking(false);
    setAnswer(null);
    setNoAnswer(false);
  };
  const [answer, setAnswer] = React.useState<React.ReactNode>(null);
  const [noAnswer, setNoAnswer] = React.useState(false);

  const changed = JSON.stringify({ filters, sorts }) !== JSON.stringify(saved);
  const removeFilter = (target: RequestFilter) =>
    setFilters((all) =>
      all.filter(
        (filter) =>
          !(filter.key === target.key && filter.value === target.value),
      ),
    );
  const addFilter = (next: RequestFilter) =>
    setFilters((all) =>
      all.some(
        (filter) => filter.key === next.key && filter.value === next.value,
      )
        ? all
        : [...all, next],
    );

  const words = isQuestion(query) ? "" : query.trim().toLowerCase();
  let rows = REQUESTS.filter((row) =>
    (["status", "owner"] as const).every((key) => {
      const set = filters.filter((filter) => filter.key === key);
      return (
        set.length === 0 || set.some((filter) => filter.value === row[key])
      );
    }),
  ).filter((row) => words === "" || row.name.toLowerCase().includes(words));
  for (const sort of [...sorts].reverse())
    rows = [...rows].sort((a, b) => {
      const x = String(a[sort.key as keyof RequestRow]);
      const y = String(b[sort.key as keyof RequestRow]);
      return sort.dir === "asc" ? x.localeCompare(y) : y.localeCompare(x);
    });

  const clearAll = () => {
    setFilters([]);
    setSorts([]);
    setAnswer(null);
    setNoAnswer(false);
  };
  const shown = REQUEST_FIELDS.filter((field) => fields[field.key]).length;

  return (
    <Wrapper className="block p-4">
      <PageFrame title="Requests">
        <ListToolbar
          primary={
            <Button>
              <Plus aria-hidden />
              New row
            </Button>
          }
          // On a phone the views fold into one menu and the primary floats over the rows.
          phonePrimary="float"
          tabsPlacement="inline"
          tabs={
            <ScopeTabs
              label="Views"
              value={view}
              onValueChange={setView}
              items={[
                {
                  value: "all",
                  label: "All requests",
                  icon: <Table2 aria-hidden />,
                },
                {
                  value: "open",
                  label: "Open",
                  icon: <CircleDot aria-hidden />,
                },
                {
                  value: "status",
                  label: "By status",
                  icon: <Columns3 aria-hidden />,
                },
                {
                  value: "mine",
                  label: "My requests",
                  section: "Mine",
                  icon: <UserRound aria-hidden />,
                },
              ]}
              onCreate={() => {}}
            />
          }
          search={{
            value: query,
            onValueChange: changeQuery,
            placeholder: "Search or ask",
            variant: "icon",
            pending: asking,
            // In order: ask, then go to a field the words name ("due this week": Go to Due).
            suggestion: [
              {
                label: "Ask about this table",
                icon: <Sparkles aria-hidden />,
                minWords: 2,
                isQuestion: (value) => value.trim().endsWith("?"),
                onSelect: async (question) => {
                  const id = ++ask.current;
                  setAsking(true);
                  setAnswer(null);
                  setNoAnswer(false);
                  await new Promise((resolve) => setTimeout(resolve, 900));
                  if (id !== ask.current) return false;
                  setAsking(false);
                  if (/marble|weather/i.test(question)) {
                    setNoAnswer(true);
                    return false;
                  }
                  addFilter({ key: "status", value: "Ordered" });
                  setSorts([{ key: "due", dir: "asc" }]);
                  setAnswer(
                    <>
                      <strong>3 requests</strong> are ordered and not yet
                      delivered; the first is due <strong>5 Jan</strong>.
                    </>,
                  );
                },
              },
              ...(goTo != null
                ? [
                    {
                      label: `Go to ${goTo.label}`,
                      icon: <Columns3 aria-hidden />,
                      minWords: 1,
                      onSelect: () => {
                        changeQuery("");
                        toast.add({ title: `${goTo.label} is in view` });
                      },
                    },
                  ]
                : []),
            ],
          }}
          answer={
            answer != null ? (
              <ListToolbarAnswer>{answer}</ListToolbarAnswer>
            ) : noAnswer ? (
              <ListToolbarAnswer state="none">
                No answer in this table. Try a field name, such as{" "}
                <strong>Due</strong> or <strong>Status</strong>.
              </ListToolbarAnswer>
            ) : null
          }
          filter={{
            count: filters.length,
            menu: (trigger) => (
              <RequestFilterMenu
                trigger={trigger}
                filters={filters}
                onPick={addFilter}
              />
            ),
          }}
          filterRow={
            <FilterRow
              chips={filters.map((filter) => ({
                id: `${filter.key}-${filter.value}`,
                label: filter.key === "status" ? "Status" : "Owner",
                operator: "is",
                value: filter.value,
                onRemove: () => removeFilter(filter),
              }))}
              sorts={sorts.map((sort) => ({
                id: sort.key,
                label:
                  REQUEST_FIELDS.find((field) => field.key === sort.key)
                    ?.label ?? sort.key,
                direction: sort.dir,
                onRemove: () =>
                  setSorts((all) =>
                    all.filter((entry) => entry.key !== sort.key),
                  ),
              }))}
              onClear={clearAll}
              saveView={{
                changed,
                onSave: async () => {
                  await new Promise((resolve) => setTimeout(resolve, 500));
                  setSaved({ filters, sorts });
                  toast.add({ title: "View saved", type: "success" });
                },
                onCopyLink: () => toast.add({ title: "Link copied" }),
                onReset: () => {
                  setFilters(saved.filters);
                  setSorts(saved.sorts);
                },
              }}
            />
          }
          sort={{
            variant: "multi",
            count: sorts.length,
            content: (
              <SortBuilder
                vocabulary={REQUEST_FIELDS.map(({ key, label, icon }) => ({
                  key,
                  label,
                  icon,
                }))}
                value={sorts}
                onChange={setSorts}
              />
            ),
          }}
          display={
            <DisplayMenu
              columns={{
                title: "Fields",
                items: order.map((key) => {
                  const field = REQUEST_FIELDS.find((f) => f.key === key)!;
                  return {
                    id: field.key,
                    label: field.label,
                    icon: field.icon,
                    visible: fields[field.key],
                    locked: field.key === "name",
                  };
                }),
                onToggle: (id, visible) =>
                  setFields((all) => ({ ...all, [id]: visible })),
                onReorder: (from, to) =>
                  setOrder((all) => {
                    const next = [...all];
                    const [moved] = next.splice(from, 1);
                    next.splice(to, 0, moved!);
                    return next;
                  }),
                onAdd: () => {},
              }}
              group={{
                value: group,
                options: REQUEST_FIELDS.filter(
                  (field) => field.key === "status" || field.key === "owner",
                ).map(({ key, label, icon }) => ({ value: key, label, icon })),
                onValueChange: setGroup,
              }}
              rowHeight={{
                value: height,
                options: [
                  { value: "short", label: "Short" },
                  { value: "medium", label: "Medium" },
                  { value: "tall", label: "Tall" },
                ],
                onValueChange: setHeight,
              }}
              isDefault={height === "medium" && group == null && shown === 4}
              onReset={() => {
                setHeight("medium");
                setGroup(null);
              }}
            />
          }
        />
        <RequestRows
          rows={rows}
          height={height}
          dimmed={asking}
          empty={
            words !== "" ? (
              <>
                <span className="font-medium text-foreground">
                  No rows match “{query.trim()}”
                </span>
                <Button variant="secondary" onClick={() => changeQuery("")}>
                  Clear search
                </Button>
              </>
            ) : (
              <>
                <span className="font-medium text-foreground">
                  No rows match these filters
                </span>
                <Button variant="secondary" onClick={clearAll}>
                  Clear filters
                </Button>
              </>
            )
          }
        />
      </PageFrame>
    </Wrapper>
  );
}

/** The views of a table in one header row, each view adding its own page to View options. */
export function listToolbarViews(): ReactNode {
  const [view, setView] = React.useState<"grid" | "board" | "calendar">(
    "board",
  );
  const [group, setGroup] = React.useState<string | null>("status");
  const [colour, setColour] = React.useState<string | null>("status");
  const [date, setDate] = React.useState<string | null>("due");
  return (
    <Wrapper className="block p-4">
      <PageFrame title="Requests">
        <ListToolbar
          // A table's own page: on a phone New row floats in the thumb's reach.
          phonePrimary="float"
          // A split primary floats on a phone as one capsule.
          primary={
            <ButtonGroup>
              <Button>
                <Plus aria-hidden />
                New row
              </Button>
              <ButtonGroupSeparator on="primary" />
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      size="icon"
                      aria-label="More ways to add"
                      data-split="arrow"
                    >
                      <ChevronDown aria-hidden />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Import rows</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </ButtonGroup>
          }
          tabsPlacement="inline"
          tabs={
            <ScopeTabs
              label="Views"
              actionsIn="tab"
              value={view}
              onValueChange={(next) => setView(next as typeof view)}
              items={[
                { value: "grid", label: "Grid", icon: <Table2 aria-hidden /> },
                {
                  value: "board",
                  label: "Board",
                  icon: <Kanban aria-hidden />,
                },
                {
                  value: "calendar",
                  label: "Calendar",
                  icon: <CalendarDays aria-hidden />,
                },
              ]}
              onCreate={() => {}}
              createKinds={[
                { value: "grid", label: "Grid", icon: <Table2 aria-hidden /> },
                {
                  value: "board",
                  label: "Board",
                  icon: <Kanban aria-hidden />,
                },
              ]}
              // On a phone the view's actions come in the views menu, Delete last.
              getItemActions={() => (
                <>
                  <DropdownMenuItem>
                    <Pencil aria-hidden />
                    Rename view
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Copy aria-hidden />
                    Duplicate view
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive">
                    <Trash2 aria-hidden />
                    Delete view
                  </DropdownMenuItem>
                </>
              )}
            />
          }
          search={{
            value: "",
            onValueChange: () => {},
            placeholder: "Search or ask",
            variant: "icon",
          }}
          filter={{
            menu: (trigger) => (
              <RequestFilterMenu
                trigger={trigger}
                filters={[]}
                onPick={() => {}}
              />
            ),
          }}
          // A calendar is ordered by its dates: no Sort.
          sort={
            view === "calendar"
              ? undefined
              : {
                  content: (
                    <SortMenu
                      fields={SORT_FIELDS}
                      value={DEFAULT_SORT}
                      defaultValue={DEFAULT_SORT}
                      onValueChange={() => {}}
                    />
                  ),
                }
          }
          display={
            <DisplayMenu
              pages={
                view === "calendar"
                  ? [
                      {
                        id: "date",
                        label: "Date",
                        icon: <CalendarDays aria-hidden />,
                        select: {
                          value: date,
                          options: [
                            { value: "due", label: "Due" },
                            { value: "created", label: "Created" },
                          ],
                          onValueChange: (next) => setDate(next ?? "due"),
                        },
                      },
                      {
                        id: "colour",
                        label: "Colour",
                        icon: <Palette aria-hidden />,
                        select: {
                          value: colour,
                          options: [
                            { value: "status", label: "Status" },
                            { value: "owner", label: "Owner" },
                          ],
                          allowNone: true,
                          onValueChange: setColour,
                        },
                      },
                    ]
                  : undefined
              }
              group={
                view === "calendar"
                  ? undefined
                  : {
                      value: group,
                      lead: view === "board",
                      allowNone: view !== "board",
                      options: REQUEST_FIELDS.filter(
                        (field) =>
                          field.key === "status" || field.key === "owner",
                      ).map(({ key, label, icon }) => ({
                        value: key,
                        label,
                        icon,
                      })),
                      onValueChange: setGroup,
                    }
              }
              columns={{
                title: "Fields",
                items: REQUEST_FIELDS.map((field) => ({
                  id: field.key,
                  label: field.label,
                  icon: field.icon,
                  visible: field.key !== "qty",
                  locked: field.key === "name",
                })),
                onToggle: () => {},
                onAdd: () => {},
              }}
            />
          }
        />
      </PageFrame>
    </Wrapper>
  );
}

/**
 * A list that isn't a table: Members. A visible search field, Filter and Sort, the page's own
 * primary — no views, no View options, no Save view. The same parts carry Tasks, Sales, Products,
 * Library and Recordings through the same props.
 */
export function listToolbarMembers(): ReactNode {
  const [query, setQuery] = React.useState("");
  const [roles, setRoles] = React.useState<string[]>([]);
  const [sort, setSort] = React.useState<SortMenuValue>({
    key: "name",
    direction: "asc",
  });
  const fields = [
    { key: "name", label: "Name", type: "text" as const },
    { key: "joined", label: "Joined", type: "date" as const },
  ];
  return (
    <Wrapper className="block p-4">
      <PageFrame title="Members">
        <ListToolbar
          primary={
            <Button>
              <UserPlus aria-hidden />
              Invite
            </Button>
          }
          search={{
            value: query,
            onValueChange: setQuery,
            placeholder: "Search members",
          }}
          filter={{
            count: roles.length,
            menu: (trigger) => (
              <ListToolbarPopover title="Filter" trigger={trigger}>
                {["Admin", "Member", "Guest"].map((role) => {
                  const on = roles.includes(role);
                  return (
                    <Button
                      key={role}
                      variant="ghost"
                      className={cn(panelRowClasses, "w-full justify-between")}
                      onClick={() =>
                        setRoles((all) =>
                          on ? all.filter((r) => r !== role) : [...all, role],
                        )
                      }
                    >
                      {role}
                      {on ? <Check aria-hidden /> : null}
                    </Button>
                  );
                })}
              </ListToolbarPopover>
            ),
          }}
          filterRow={
            <FilterRow
              chips={roles.map((role) => ({
                id: role,
                label: "Role",
                operator: "is",
                value: role,
                onRemove: () =>
                  setRoles((all) => all.filter((r) => r !== role)),
              }))}
              onClear={() => setRoles([])}
            />
          }
          sort={{
            content: (
              <SortMenu
                fields={fields}
                value={sort}
                defaultValue={{ key: "name", direction: "asc" }}
                onValueChange={setSort}
              />
            ),
            isDefault: sort.key === "name" && sort.direction === "asc",
            summary: sortSummary(fields, sort),
          }}
        />
      </PageFrame>
    </Wrapper>
  );
}

export function listToolbarSettings(): ReactNode {
  const [query, setQuery] = React.useState("");
  const [role, setRole] = React.useState<Opt[]>([]);
  return (
    <Wrapper className="block p-4">
      <PageFrame title="Members">
        <ListToolbar
          primary={
            <Button>
              <Plus aria-hidden />
              Invite member
            </Button>
          }
          search={{
            value: query,
            onValueChange: setQuery,
            placeholder: "Search name or email",
          }}
          filterRow={
            <FilterRow
              facets={
                <ListFacet<Opt, true>
                  label="Role"
                  multiple
                  items={[
                    { id: "owner", name: "Owner" },
                    { id: "member", name: "Member" },
                  ]}
                  value={role}
                  onValueChange={setRole}
                  {...optProps}
                />
              }
              onClear={() => setRole([])}
            />
          }
        />
      </PageFrame>
    </Wrapper>
  );
}

export function listToolbarCompact(): ReactNode {
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<Opt[]>([]);
  return (
    <Wrapper className="block p-4">
      <ListToolbar
        size="compact"
        search={{
          value: query,
          onValueChange: setQuery,
          placeholder: "Search tasks",
        }}
        filterRow={
          <FilterRow
            facets={
              <ListFacet<Opt, true>
                label="Status"
                multiple
                items={STATUSES}
                value={status}
                onValueChange={setStatus}
                {...optProps}
              />
            }
            onClear={() => setStatus([])}
          />
        }
        more={
          <ListToolbarMenu
            items={[
              {
                id: "export",
                label: "Export CSV",
                icon: <Download />,
                onSelect: () => {},
              },
            ]}
          />
        }
      />
    </Wrapper>
  );
}

/**
 * The second row's states one under the other: chips that fold into "+N", a save under way, a
 * save that fails (a toast with Try again), and an answer the table doesn't hold.
 */
export function listToolbarSecondRow(): ReactNode {
  const chips = (count: number) =>
    ["Ordered", "Quoted", "Delivered", "Alex Kim", "Sam Lee", "Jo Park"]
      .slice(0, count)
      .map((value, index) => ({
        id: value,
        label: index < 3 ? "Status" : "Owner",
        operator: "is",
        value,
        onRemove: () => {},
      }));
  const failSave = () => {
    const attempt = () =>
      new Promise((_, reject) => setTimeout(reject, 600)).catch((error) => {
        toast.add({
          type: "error",
          title: "Couldn't save the view",
          description: "Check your connection and try again.",
          data: {
            actions: [{ label: "Try again", onClick: () => void attempt() }],
          },
        });
        throw error;
      });
    return attempt();
  };
  return (
    <Wrapper className="flex-col items-stretch gap-6 p-4">
      <figure className="m-0 flex flex-col gap-2" data-state="overflow">
        <figcaption className="text-xs text-muted-foreground">
          Chips that don't fit fold into +N
        </figcaption>
        <div className="max-w-[34rem]">
          <FilterRow
            chips={chips(6)}
            sorts={[
              { id: "due", label: "Due", direction: "asc", onRemove: () => {} },
            ]}
            onClear={() => {}}
            saveView={{ changed: true, onSave: () => {} }}
          />
        </div>
      </figure>
      <figure className="m-0 flex flex-col gap-2" data-state="saving">
        <figcaption className="text-xs text-muted-foreground">
          Saving: Save view is busy until the save settles
        </figcaption>
        <FilterRow
          chips={chips(1)}
          saveView={{
            changed: true,
            onSave: () => new Promise(() => {}),
          }}
        />
      </figure>
      <figure className="m-0 flex flex-col gap-2" data-state="save-failed">
        <figcaption className="text-xs text-muted-foreground">
          A failed save keeps Save view and says so, with Try again
        </figcaption>
        <FilterRow
          chips={chips(1)}
          saveView={{ changed: true, onSave: failSave }}
        />
      </figure>
      <figure className="m-0 flex flex-col gap-2" data-state="no-answer">
        <figcaption className="text-xs text-muted-foreground">
          A question the table holds no answer to
        </figcaption>
        <ListToolbarAnswer state="none">
          No answer in this table. Try a field name, such as{" "}
          <strong>Due</strong> or <strong>Status</strong>.
        </ListToolbarAnswer>
      </figure>
    </Wrapper>
  );
}

/**
 * The header's other states, one under the other: view only (no + and no New row), ten views
 * (those without room fold into "+N"), long view names, and a calendar with its month and Today.
 */
export function listToolbarHeaderStates(): ReactNode {
  const tools = {
    search: {
      value: "",
      onValueChange: () => {},
      placeholder: "Search or ask",
      variant: "icon" as const,
    },
    filter: {
      menu: (trigger: React.ReactElement) => (
        <RequestFilterMenu trigger={trigger} filters={[]} onPick={() => {}} />
      ),
    },
    display: (
      <DisplayMenu
        rowHeight={{
          value: "default",
          options: [
            { value: "compact", label: "Compact" },
            { value: "default", label: "Default" },
          ],
          onValueChange: () => {},
        }}
      />
    ),
  };
  const newRow = (
    <Button>
      <Plus aria-hidden />
      New row
    </Button>
  );
  const views = (items: { value: string; label: string }[], create = true) => (
    <ScopeTabs
      label="Views"
      defaultValue={items[0]!.value}
      items={items.map((item) => ({ ...item, icon: <Table2 aria-hidden /> }))}
      onCreate={create ? () => {} : undefined}
    />
  );
  const three = [
    { value: "all", label: "All items" },
    { value: "status", label: "By status" },
    { value: "due", label: "Due dates" },
  ];
  const ten = [
    "All items",
    "By status",
    "Due dates",
    "My items",
    "Urgent",
    "Lobby",
    "Kitchen",
    "Delivered",
    "Damaged",
    "Archive",
  ].map((label) => ({ value: label.toLowerCase(), label }));
  const rows: [string, string, ReactNode][] = [
    [
      "view-only",
      "View only: no + beside the views, no New row",
      <ListToolbar
        tabsPlacement="inline"
        tabs={views(three, false)}
        sort={{
          content: (
            <SortMenu
              fields={SORT_FIELDS}
              value={DEFAULT_SORT}
              defaultValue={DEFAULT_SORT}
              onValueChange={() => {}}
            />
          ),
        }}
        {...tools}
      />,
    ],
    [
      "ten-views",
      "Ten views: those without room fold into +N",
      <ListToolbar
        tabsPlacement="inline"
        tabs={views(ten)}
        primary={newRow}
        {...tools}
      />,
    ],
    [
      "long-names",
      "Long view names are cut with …; the tools stay",
      <ListToolbar
        tabsPlacement="inline"
        tabs={views([
          {
            value: "a",
            label: "Everything delivered to the north site this quarter",
          },
          { value: "b", label: "Waiting on the supplier's confirmation" },
        ])}
        primary={newRow}
        {...tools}
      />,
    ],
    [
      "calendar",
      "Calendar: its month and Today in the first line, no Sort",
      <ListToolbar
        tabsPlacement="inline"
        tabs={views([
          { value: "calendar", label: "Due dates" },
          ...three.slice(0, 2),
        ])}
        state={
          <span className="flex items-center gap-1">
            <span className="text-sm font-medium">January 2027</span>
            <Button variant="ghost" size="icon-sm" aria-label="Previous month">
              <ChevronLeft aria-hidden />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Next month">
              <ChevronRight aria-hidden />
            </Button>
            <Button variant="outline">Today</Button>
          </span>
        }
        stateWidth={220}
        primary={newRow}
        {...tools}
      />,
    ],
  ];
  return (
    <Wrapper className="flex-col items-stretch gap-6 p-4">
      {rows.map(([state, caption, toolbar]) => (
        <figure
          key={state}
          className="m-0 flex flex-col gap-2"
          data-state={state}
        >
          <figcaption className="text-xs text-muted-foreground">
            {caption}
          </figcaption>
          {toolbar}
        </figure>
      ))}
    </Wrapper>
  );
}
