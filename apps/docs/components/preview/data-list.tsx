"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { DOCKED_BAR_FRAME, Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/data-list` (dogfoods the registry) → auto-scanned.
import {
  Building2,
  ChevronRight,
  FileText,
  Flag,
  Folder,
  FolderInput,
  Lamp,
  ListChecks,
  NotebookPen,
  Search,
  Trash2,
  TriangleAlert,
  UserCheck,
  UserMinus,
} from "lucide-react";
import {
  DataList,
  DataListSecondary,
  rowActionsColumn,
  trailingColumn,
  type DataListActions,
  type DataListColumn,
  type DataListSection,
  type DataListView,
  type RowAction,
  type SortState,
} from "@/components/ui/data-list";
import { FilterRow, ListFacet } from "@/components/ui/filter-row";
import { ListToolbar } from "@/components/ui/list-toolbar";
import { ActionBarButton } from "@/components/ui/action-bar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { BreadcrumbDropTarget } from "@/components/ui/breadcrumb-cascade";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import {
  PanelList,
  PanelSearch,
  PanelSearchField,
} from "@/components/ui/panel-search";
import { MediaCard } from "@/components/ui/media-card";
import { DataListPager } from "@/components/ui/data-list-pager";
import { Badge } from "@/components/ui/badge";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { StatusChip, type StatusOption } from "@/components/ui/status-chip";
import { StatusGlyph } from "@/components/ui/status-glyph";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

type Status = "active" | "invited" | "suspended";

interface Person {
  id: string;
  name: string;
  email: string;
  role: string;
  status: Status;
  amount: number;
}

// One hue per status (R17): the glyph carries it, the name stays in ink.
const STATUS: Record<Status, Pick<StatusOption, "group" | "hue" | "label">> = {
  active: { group: "active", hue: "green", label: "Active" },
  invited: { group: "new", hue: "blue", label: "Invited" },
  suspended: { group: "inactive", hue: "red", label: "Suspended" },
};

const people: Person[] = [
  {
    id: "1",
    name: "Ada Lovelace",
    email: "ada@vega.dev",
    role: "Engineer",
    status: "active",
    amount: 1280,
  },
  {
    id: "2",
    name: "Bea Arthur",
    email: "bea@vega.dev",
    role: "Designer",
    status: "invited",
    amount: 940,
  },
  {
    id: "3",
    name: "Cole Train",
    email: "cole@vega.dev",
    role: "Manager",
    status: "active",
    amount: 2150,
  },
  {
    id: "4",
    name: "Dax Shepard",
    email: "dax@vega.dev",
    role: "Engineer",
    status: "suspended",
    amount: 760,
  },
  {
    id: "5",
    name: "Eve Polastri",
    email: "eve@vega.dev",
    role: "Analyst",
    status: "active",
    amount: 1530,
  },
];

const columns: DataListColumn<Person>[] = [
  {
    key: "name",
    header: "Name",
    sortable: true,
    render: (p) => <span className="font-medium">{p.name}</span>,
  },
  {
    key: "email",
    header: "Email",
    render: (p) => <span className="text-muted-foreground">{p.email}</span>,
  },
  { key: "role", header: "Role", sortable: true },
  {
    key: "status",
    header: "Status",
    render: (p) => <StatusChip status={STATUS[p.status]} />,
  },
  {
    key: "amount",
    header: "Amount",
    align: "end",
    sortable: true,
    render: (p) => (
      <span className="font-mono tabular-nums">
        ${p.amount.toLocaleString()}
      </span>
    ),
  },
];

function sortPeople(rows: Person[], sort: SortState | null): Person[] {
  if (!sort) return rows;
  const dir = sort.direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const av = a[sort.key as keyof Person];
    const bv = b[sort.key as keyof Person];
    if (typeof av === "number" && typeof bv === "number")
      return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });
}

export function dataList(): ReactNode {
  const [sort, setSort] = React.useState<SortState | null>({
    key: "name",
    direction: "asc",
  });
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={sortPeople(people, sort)}
        getRowId={(p) => p.id}
        sort={sort}
        onSortChange={setSort}
      />
    </Wrapper>
  );
}

export function dataListDensity(): ReactNode {
  const [density, setDensity] = React.useState<"comfortable" | "compact">(
    "compact",
  );
  return (
    <Wrapper className="block">
      <DataList
        aria-label="People"
        columns={columns}
        data={people}
        getRowId={(p) => p.id}
        density={density}
        onDensityChange={setDensity}
        toolbar={<ListToolbar aria-label="People view" />}
      />
    </Wrapper>
  );
}

export function dataListFitting(): ReactNode {
  // A 320px pane. Name and Email keep their own columns; Role, Status and
  // Amount no longer fit, so they STACK into the Name cell (`mobile: "merge"`,
  // the default) instead of scrolling the table sideways. A column that opts
  // into `mobile: "hidden"` is dropped and counted instead — see
  // `dataListHiddenColumns`.
  const fitting: DataListColumn<Person>[] = columns.map((column) =>
    column.key === "name" ? { ...column, minWidth: 160 } : column,
  );
  return (
    <Wrapper className="justify-stretch">
      <div className="w-full max-w-80">
        <DataList
          aria-label="People at 320px"
          columns={fitting}
          data={people.slice(0, 3)}
          getRowId={(p) => p.id}
        />
      </div>
    </Wrapper>
  );
}

interface Subtask {
  id: string;
  ref: string;
  title: string;
  parent: string;
  due: string;
}

const subtasks: Subtask[] = [
  {
    id: "t1",
    ref: "#68",
    title: "Confirm the venue walkthrough",
    parent: "Prepare the Meridian Udaipur offsite and its supplier contracts",
    due: "Fri",
  },
  {
    id: "t2",
    ref: "#71",
    title: "Send the rooming list",
    parent: "Prepare the Meridian Udaipur offsite and its supplier contracts",
    due: "Mon",
  },
];

/**
 * A phone-width list whose title carries a fixed-height meta line with a truncating parent name
 * (RS-04): squeezed, the line stays ONE line and ends in an ellipsis — it never wraps over the
 * title.
 */
interface FieldKind {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  builtIn: number;
  custom: number;
  lists: number;
}

const fieldKinds: FieldKind[] = [
  {
    id: "companies",
    label: "Companies",
    description: "Businesses you work with",
    icon: Building2,
    builtIn: 4,
    custom: 0,
    lists: 2,
  },
  {
    id: "tasks",
    label: "Tasks",
    description: "Every task, workspace-wide, across every space and project",
    icon: ListChecks,
    builtIn: 10,
    custom: 3,
    lists: 5,
  },
  {
    id: "projects",
    label: "Projects",
    description: "Jobs with an end",
    icon: Flag,
    builtIn: 9,
    custom: 0,
    lists: 1,
  },
];

/** A settings list on a phone: the kind's icon, its name and line, its counts folded in, a chevron. */
export function dataListLeading(): ReactNode {
  const columns: DataListColumn<FieldKind>[] = [
    {
      key: "kind",
      header: "Kind",
      mobile: "visible",
      leading: (k) => <k.icon aria-hidden />,
      render: (k) => (
        <span className="flex min-w-0 flex-col">
          <span className="font-medium">{k.label}</span>
          <DataListSecondary className="text-xs text-muted-foreground">
            {k.description}
          </DataListSecondary>
        </span>
      ),
    },
    {
      key: "fields",
      header: "Fields",
      minWidth: 160,
      mergedRender: (k) => `${k.builtIn} built-in · ${k.custom} custom`,
      render: (k) => `${k.builtIn} built-in · ${k.custom} custom`,
    },
    { key: "lists", header: "Lists", minWidth: 72, mobile: "hidden" },
    {
      key: "open",
      header: <span className="sr-only">Open</span>,
      align: "end",
      minWidth: 32,
      mobile: "visible",
      render: () => (
        <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
      ),
      mergedRender: () => null,
    },
  ];
  return (
    <Wrapper className="justify-stretch">
      <div className="w-full max-w-90">
        <DataList
          aria-label="Kinds"
          columns={columns}
          data={fieldKinds}
          getRowId={(k) => k.id}
          getRowHref={(k) => `#${k.id}`}
        />
      </div>
    </Wrapper>
  );
}

export function dataListMetaLine(): ReactNode {
  const metaColumns: DataListColumn<Subtask>[] = [
    {
      key: "title",
      header: "Task",
      render: (task) => (
        <span className="flex min-w-0 flex-col gap-0.5">
          <span>{task.title}</span>
          <span className="flex h-5 min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <span className="shrink-0 tabular-nums">{task.ref}</span>
            <span aria-hidden>·</span>
            <span className="truncate">↳ {task.parent}</span>
          </span>
        </span>
      ),
    },
    { key: "due", header: "Due", mobile: "visible" },
  ];
  return (
    <Wrapper className="justify-stretch">
      <div className="w-full max-w-80">
        <DataList
          aria-label="Subtasks at 320px"
          columns={metaColumns}
          data={subtasks}
          getRowId={(t) => t.id}
        />
      </div>
    </Wrapper>
  );
}

interface Invoice {
  id: string;
  ref: string;
  company: string;
  email: string;
  status: Status;
  amount: number;
}

const invoices: Invoice[] = [
  {
    id: "1",
    ref: "INV-2026-00481",
    company: "Northwind Traders",
    email: "accounts.payable@northwind-traders.example",
    status: "active",
    amount: 12_480,
  },
  {
    id: "2",
    ref: "INV-2026-00482",
    company: "Contoso Pharmaceuticals",
    email: "billing@contoso-pharmaceuticals.example",
    status: "invited",
    amount: 940,
  },
  {
    id: "3",
    ref: "INV-2026-00483",
    company: "Fabrikam",
    email: "finance@fabrikam.example",
    status: "suspended",
    amount: 2_150,
  },
];

export function dataListMonoFirst(): ReactNode {
  // A mono first column is one line in the mono face (`mono` implies
  // `nowrap`). The values merged under it do NOT inherit that: each wraps and
  // wears its own column's face, so a long email under an invoice number
  // breaks inside the cell instead of scrolling the table sideways.
  const invoiceColumns: DataListColumn<Invoice>[] = [
    { key: "ref", header: "Invoice", mono: true, minWidth: 150 },
    { key: "company", header: "Company" },
    { key: "email", header: "Billing email" },
    {
      key: "status",
      header: "Status",
      render: (i) => <StatusChip status={STATUS[i.status]} />,
    },
    {
      key: "amount",
      header: "Amount",
      align: "end",
      mono: true,
      render: (i) => `$${i.amount.toLocaleString("en-US")}`,
    },
  ];
  return (
    <Wrapper className="justify-stretch">
      <div className="w-full max-w-80">
        <DataList
          aria-label="Invoices at 320px"
          columns={invoiceColumns}
          data={invoices}
          getRowId={(i) => i.id}
        />
      </div>
    </Wrapper>
  );
}

export function dataListHiddenColumns(): ReactNode {
  // `mobile: "hidden"` drops a column that no longer fits instead of merging
  // it, and COUNTS it: "2 columns hidden" appears under the table, which is
  // described by that line. The table is sorted by Amount, one of the hidden
  // columns, so a second line states the order its header can no longer show.
  const hiddenColumns: DataListColumn<Person>[] = columns.map((column) =>
    column.key === "name"
      ? { ...column, minWidth: 160 }
      : column.key === "role" || column.key === "amount"
        ? { ...column, mobile: "hidden" }
        : column,
  );
  const [sort, setSort] = React.useState<SortState | null>({
    key: "amount",
    direction: "desc",
  });
  return (
    <Wrapper className="justify-stretch">
      <div className="w-full max-w-80">
        <DataList
          aria-label="People with hidden columns"
          columns={hiddenColumns}
          data={sortPeople(people, sort).slice(0, 3)}
          getRowId={(p) => p.id}
          sort={sort}
          onSortChange={setSort}
        />
      </div>
    </Wrapper>
  );
}

export function dataListSelectable(): ReactNode {
  const [selected, setSelected] = React.useState<Set<string>>(
    new Set(["1", "3"]),
  );
  const [sort, setSort] = React.useState<SortState | null>(null);
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={sortPeople(people, sort)}
        getRowId={(p) => p.id}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
        sort={sort}
        onSortChange={setSort}
      />
    </Wrapper>
  );
}

export function dataListClickable(): ReactNode {
  const [sort, setSort] = React.useState<SortState | null>({
    key: "name",
    direction: "asc",
  });
  const [lastActivated, setLastActivated] = React.useState<string | null>(null);
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={sortPeople(people, sort)}
        getRowId={(p) => p.id}
        sort={sort}
        onSortChange={setSort}
        onRowClick={(person) => setLastActivated(person.name)}
        footer={
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {lastActivated
              ? `Activated: ${lastActivated}`
              : "Click a row, or Tab to its first cell and press Enter."}
          </p>
        }
      />
    </Wrapper>
  );
}

/** Rows open in place — a peek — with the row still a real link for ⌘-click. */
export function dataListRowOpen(): ReactNode {
  const [open, setOpen] = React.useState<string | null>(null);
  const actions = React.useRef<DataListActions>(null);
  const person = people.find((p) => p.id === open);
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={people}
        getRowId={(p) => p.id}
        getRowLabel={(p) => p.name}
        getRowHref={(p) => `#person-${p.id}`}
        onRowOpen={(id) => setOpen(id)}
        activeRowId={open}
        actionsRef={actions}
        footer={
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {person
              ? `Open: ${person.name} (${(actions.current?.getRowOrder().indexOf(person.id) ?? 0) + 1} of ${people.length})`
              : "Click a row to open it here; ⌘-click opens its link in a new tab."}
          </p>
        }
      />
    </Wrapper>
  );
}

export function dataListLoading(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={[]}
        getRowId={(p) => p.id}
        loading
        loadingRows={4}
      />
    </Wrapper>
  );
}

interface Buyer {
  id: string;
  name: string;
  title?: string;
  company: string;
  owner: string;
  seen: string;
}

const buyers: Buyer[] = [
  {
    id: "1",
    name: "Ada Lovelace",
    title: "Purchasing",
    company: "Harbour Offices",
    owner: "Bea",
    seen: "19 December",
  },
  {
    id: "2",
    name: "Maximiliana Featherstonehaugh-Cholmondeley",
    title: "Deputy general manager, institutional projects",
    company: "Meridian Towers and Institutional Property Holdings",
    owner: "Cole",
    seen: "Today",
  },
  {
    id: "3",
    name: "Cole Train",
    title: "Architect",
    company: "Halo Hotels",
    owner: "Bea",
    seen: "24 December",
  },
];

const buyerColumns: DataListColumn<Buyer>[] = [
  {
    key: "name",
    header: "Name",
    leading: (buyer) => (
      <PersonAvatar person={{ name: buyer.name }} size="default" />
    ),
    render: (buyer) => (
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{buyer.name}</span>
        <DataListSecondary className="truncate text-xs text-muted-foreground">
          {buyer.title}
        </DataListSecondary>
      </span>
    ),
  },
  { key: "company", header: "Company", width: 220 },
  { key: "owner", header: "Owner", width: 100 },
  trailingColumn<Buyer>({
    key: "seen",
    header: "Last activity",
    width: 120,
    trailing: (buyer) => buyer.seen,
    getRowLabel: (buyer) => buyer.name,
  }),
];

/** Fixed column widths and a loading row of the real row's shape: nothing moves as the rows arrive. */
export function dataListSteady(): ReactNode {
  const [loading, setLoading] = React.useState(true);
  return (
    <Wrapper className="flex flex-col items-start gap-3">
      <Button
        size="sm"
        variant="secondary"
        onClick={() => setLoading((now) => !now)}
      >
        {loading ? "Show the rows" : "Load again"}
      </Button>
      <DataList<Buyer>
        aria-label="Contacts"
        columns={buyerColumns}
        data={loading ? [] : buyers}
        getRowId={(buyer) => buyer.id}
        loading={loading}
        loadingRows={3}
        loadingRow={{ mark: "round", size: 32, lines: 2 }}
      />
    </Wrapper>
  );
}

export function dataListLoadMore(): ReactNode {
  const [count, setCount] = React.useState(3);
  const [loading, setLoading] = React.useState(false);
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={people.slice(0, count)}
        getRowId={(p) => p.id}
        loadMore={{
          hasMore: count < people.length,
          loading,
          endLabel: "End of list",
          onLoadMore: () => {
            setLoading(true);
            setTimeout(() => {
              setCount((n) => n + 2);
              setLoading(false);
            }, 600);
          },
        }}
      />
    </Wrapper>
  );
}

export function dataListRowActions(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        columns={[
          ...columns,
          rowActionsColumn<Person>({
            getRowLabel: (p) => p.name,
            actions: (p) => [
              { label: "Edit", onSelect: () => {} },
              { label: "Open profile", render: <a href={`#${p.id}`} /> },
              { type: "separator" },
              {
                label: "Remove",
                destructive: true,
                // The signed-in member (Cole) can't remove themself; every other row's Remove is
                // live, so the menu the docs open shows the one destructive treatment.
                disabled: p.id === "3",
                disabledReason: "You can't remove yourself",
                onSelect: () => {},
              },
            ],
          }),
        ]}
        data={people.slice(0, 4)}
        getRowId={(p) => p.id}
      />
    </Wrapper>
  );
}

export function dataListSections(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={people}
        getRowId={(p) => p.id}
        sections={[
          { id: "active", label: "Active" },
          { id: "invited", label: "Invited" },
          { id: "suspended", label: "Suspended" },
        ]}
        getRowSection={(p) => p.status}
        defaultGroupState={{ suspended: "collapsed" }}
      />
    </Wrapper>
  );
}

export function dataListRowLinks(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={people.slice(0, 4)}
        getRowId={(p) => p.id}
        getRowHref={(p) => `#person-${p.id}`}
        getRowLabel={(p) => p.name}
        selectable
      />
    </Wrapper>
  );
}

export function dataListEmpty(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={[]}
        getRowId={(p) => p.id}
        empty={{ title: "No people yet" }}
      />
    </Wrapper>
  );
}

// First column renders its OWN focusable control (a link). Marking it
// `interactive` tells DataList NOT to inject its first-cell action button —
// keyboard activation comes from the in-cell link instead of a nested button.
const interactiveColumns: DataListColumn<Person>[] = [
  {
    key: "name",
    header: "Name",
    interactive: true,
    render: (p) => (
      <a
        href={`#person-${p.id}`}
        className="font-medium underline-offset-4 hover:underline"
      >
        {p.name}
      </a>
    ),
  },
  {
    key: "email",
    header: "Email",
    render: (p) => <span className="text-muted-foreground">{p.email}</span>,
  },
  { key: "role", header: "Role" },
];

export function dataListInteractiveColumn(): ReactNode {
  const [lastActivated, setLastActivated] = React.useState<string | null>(null);
  return (
    <Wrapper className="block">
      <DataList
        columns={interactiveColumns}
        data={people.slice(0, 4)}
        getRowId={(p) => p.id}
        onRowClick={(person) => setLastActivated(person.name)}
        footer={
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {lastActivated
              ? `Row activated: ${lastActivated}`
              : "Tab to the name link to activate by keyboard; click elsewhere on the row for mouse."}
          </p>
        }
      />
    </Wrapper>
  );
}

// The headline "Scope" story: the host owns search + paging and drops its own
// controls into the `toolbar` / `footer` slots, passing DataList the already
// filtered + paged rows. DataList itself owns no query/paging logic.
export function dataListComposed(): ReactNode {
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(3);
  const [sort, setSort] = React.useState<SortState | null>({
    key: "name",
    direction: "asc",
  });

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched = q
      ? people.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.email.toLowerCase().includes(q),
        )
      : people;
    return sortPeople(matched, sort);
  }, [query, sort]);

  // The pager clamps the page it DISPLAYS; the host clamps the page it SLICES,
  // so a search that shrinks the result never shows an empty page.
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={pageRows}
        getRowId={(p) => p.id}
        sort={sort}
        onSortChange={setSort}
        toolbar={
          <InputGroup className="max-w-xs">
            <InputGroupAddon>
              <Search className="size-4" aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              placeholder="Search people…"
              value={query}
              aria-label="Search people"
              onChange={(e) => {
                setQuery(e.currentTarget.value);
                setPage(1);
              }}
            />
          </InputGroup>
        }
        footer={
          // `DataListPager` owns the footer's layout: its range, chooser and
          // page list wrap and narrow with the pane, so the footer fits a
          // 320px viewport instead of overflowing it.
          <DataListPager
            page={safePage}
            pageSize={pageSize}
            pageSizes={[3, 5]}
            total={filtered.length}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        }
      />
    </Wrapper>
  );
}

export function dataListCustomEmpty(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={[]}
        getRowId={(p) => p.id}
        emptyState={
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Search />
              </EmptyMedia>
              <EmptyTitle>No people match your filters</EmptyTitle>
              <EmptyDescription>
                Try clearing the search or adjusting the filters above.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" size="sm">
                Clear filters
              </Button>
            </EmptyContent>
          </Empty>
        }
      />
    </Wrapper>
  );
}

interface Family {
  id: string;
  name: string;
  category: string;
  products: number;
  subfamilies: number;
  missing: number;
  image: string | null;
}

const IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'><rect width='16' height='9' fill='%23d6d3d1'/><circle cx='8' cy='4.5' r='2.5' fill='%23a8a29e'/></svg>";

const FAMILIES: Family[] = [
  {
    id: "f1",
    name: "Aurora Downlight",
    category: "indoor",
    products: 8,
    subfamilies: 3,
    missing: 2,
    image: IMG,
  },
  {
    id: "f2",
    name: "Beacon Track",
    category: "indoor",
    products: 5,
    subfamilies: 1,
    missing: 0,
    image: null,
  },
  {
    id: "f3",
    name: "Cove Linear",
    category: "indoor",
    products: 12,
    subfamilies: 4,
    missing: 0,
    image: IMG,
  },
  {
    id: "f4",
    name: "Drift Pendant",
    category: "indoor",
    products: 3,
    subfamilies: 0,
    missing: 1,
    image: IMG,
  },
  {
    id: "f5",
    name: "Harbor Bollard",
    category: "outdoor",
    products: 6,
    subfamilies: 2,
    missing: 0,
    image: null,
  },
  {
    id: "f6",
    name: "Summit Flood",
    category: "outdoor",
    products: 9,
    subfamilies: 3,
    missing: 4,
    image: IMG,
  },
];

const SECTIONS: DataListSection[] = [
  { id: "indoor", label: "Indoor Luminaires" },
  { id: "outdoor", label: "Outdoor Luminaires" },
];

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

function MissingPill({ n }: { n: number }) {
  return n > 0 ? (
    <Badge variant="warning">
      <TriangleAlert aria-hidden />
      {plural(n, "missing spec", "missing specs")}
    </Badge>
  ) : null;
}

const COLUMNS: DataListColumn<Family>[] = [
  {
    key: "name",
    header: "Family",
    mobile: "visible",
    minWidth: 200,
    thumbnail: (f) => f.image,
    render: (f) => (
      // The name keeps its width; on a narrow row the pill wraps under it rather than squeezing it.
      <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <span className="max-w-full truncate">{f.name}</span>
        <MissingPill n={f.missing} />
      </span>
    ),
  },
  {
    key: "products",
    header: "Products",
    align: "end",
    minWidth: 96,
    mergedRender: (f) => plural(f.products, "product", "products"),
  },
  {
    key: "subfamilies",
    header: "Sub-families",
    align: "end",
    minWidth: 110,
    mergedRender: (f) => plural(f.subfamilies, "sub-family", "sub-families"),
  },
];

const ACTIONS = (): RowAction[] => [
  { label: "Copy link", onSelect: () => {} },
  { label: "Settings", onSelect: () => {} },
  { type: "separator" },
  { label: "Delete family", destructive: true, onSelect: () => {} },
];

const common = {
  "aria-label": "Families",
  columns: COLUMNS,
  data: FAMILIES,
  getRowId: (f: Family) => f.id,
  getRowLabel: (f: Family) => f.name,
  getRowHref: (f: Family) => `#${f.id}`,
  rowActions: ACTIONS,
  thumbnailFallback: <Lamp aria-hidden />,
};

/** The list view with a thumbnail column. */
export function dataListThumbnails(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList<Family> {...common} />
    </Wrapper>
  );
}

/** The grid view: one MediaCard per row. */
export function dataListGrid(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList<Family> {...common} view="grid" />
    </Wrapper>
  );
}

/** The grid view with groups: a heading and count over each group's cards. */
export function dataListGridGroups(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList<Family>
        {...common}
        view="grid"
        sections={SECTIONS}
        getRowSection={(f) => f.category}
      />
    </Wrapper>
  );
}

/** The grid view at `gridSize="lg"`: a 16:9 image on top. */
export function dataListGridLg(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList<Family> {...common} view="grid" gridSize="lg" />
    </Wrapper>
  );
}

/**
 * The grid at `gridDensity="dense"`: a file browser's columns — 2 on a phone, up to 5 on a wide
 * container.
 */
export function dataListGridDense(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList<Family>
        {...common}
        view="grid"
        gridSize="lg"
        gridDensity="dense"
      />
    </Wrapper>
  );
}

/**
 * The same rows in the grid and the list, side by side: the warning pill sits beside the title in
 * both, a long title truncates before it, and the title has one weight in both views.
 */
export function dataListGridAndList(): ReactNode {
  const rows: Family[] = [
    ...FAMILIES.slice(0, 2),
    {
      ...FAMILIES[5]!,
      id: "f7",
      name: "Summit Architectural Floodlight with Integrated Emergency Driver",
    },
  ];
  return (
    <Wrapper className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
      <DataList<Family>
        {...common}
        aria-label="Families as cards"
        data={rows}
        view="grid"
      />
      <DataList<Family>
        {...common}
        aria-label="Families as a list"
        data={rows}
      />
    </Wrapper>
  );
}

/** A custom card through `renderCard`. */
export function dataListGridCustomCard(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList<Family>
        {...common}
        view="grid"
        renderCard={(f) => (
          <MediaCard
            href={`#${f.id}`}
            image={f.image}
            fallback={<Lamp aria-hidden />}
            title={f.name}
            meta={plural(f.products, "product", "products")}
            badge={<MissingPill n={f.missing} />}
            timestamp="2h ago"
          />
        )}
      />
    </Wrapper>
  );
}

/** Layout in View options, filled into the ListToolbar by `onViewChange`, remembered for the session. */
export function dataListLayout(): ReactNode {
  const [view, setView] = React.useState<DataListView>("grid");
  const [q, setQ] = React.useState("");
  const [section, setSection] = React.useState<DataListSection | null>(null);
  const rows = FAMILIES.filter(
    (f) =>
      f.name.toLowerCase().includes(q.trim().toLowerCase()) &&
      (section == null || f.category === section.id),
  );
  return (
    <Wrapper className="block bg-background">
      <DataList<Family>
        {...common}
        data={rows}
        view={view}
        onViewChange={setView}
        viewStorageKey="docs-data-list-layout"
        sections={SECTIONS}
        getRowSection={(f) => f.category}
        noResults={
          q || section
            ? {
                onClear: () => {
                  setQ("");
                  setSection(null);
                },
              }
            : undefined
        }
        toolbar={
          <ListToolbar
            aria-label="Family filters"
            search={{
              value: q,
              onValueChange: setQ,
              placeholder: "Search families",
            }}
            filterRow={
              <FilterRow
                facets={
                  <ListFacet<DataListSection>
                    label="Category"
                    items={SECTIONS}
                    value={section}
                    onValueChange={setSection}
                    itemToKey={(s) => s.id}
                    itemToStringLabel={(s) => String(s.label)}
                  />
                }
                onClear={() => setSection(null)}
              />
            }
          />
        }
      />
    </Wrapper>
  );
}

interface Task {
  id: string;
  title: string;
  status: "open" | "in_progress" | "done";
  due: string;
}

const TASKS: Task[] = [
  {
    id: "t1",
    title: "Send quote to Arora Builders",
    status: "open",
    due: "Today",
  },
  { id: "t2", title: "Photograph Cove samples", status: "open", due: "Fri" },
  {
    id: "t3",
    title: "Review Summit spec sheet",
    status: "in_progress",
    due: "Tomorrow",
  },
  { id: "t4", title: "Close March PO", status: "done", due: "Mon" },
];

const LANES: DataListSection[] = [
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In progress" },
  { id: "done", label: "Done" },
];

/** The board view: sections become lanes, cards drag between them. */
export function dataListBoard(): ReactNode {
  const [tasks, setTasks] = React.useState(TASKS);
  const [view, setView] = React.useState<DataListView>("board");
  return (
    <Wrapper className="block bg-background">
      <DataList<Task>
        aria-label="Tasks"
        columns={[
          { key: "title", header: "Task", mobile: "visible", minWidth: 220 },
          { key: "due", header: "Due", minWidth: 96 },
        ]}
        data={tasks}
        getRowId={(t) => t.id}
        getRowLabel={(t) => t.title}
        sections={LANES}
        getRowSection={(t) => t.status}
        view={view}
        onViewChange={setView}
        views={["list", "board"]}
        viewStorageKey="docs-data-list-board"
        toolbar={<ListToolbar aria-label="Task view" />}
        boardHeight="24rem"
        onMove={(task, _from, to) =>
          setTasks((all) =>
            all.map((t) =>
              t.id === task.id ? { ...t, status: to as Task["status"] } : t,
            ),
          )
        }
      />
    </Wrapper>
  );
}

/** Client sorting: click a header to cycle its order — ascending, descending, none. */
export function dataListSortable(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        aria-label="People, sortable"
        columns={columns}
        data={people}
        getRowId={(p) => p.id}
        sortMode="client"
      />
    </Wrapper>
  );
}

function SortIndicatorTable({
  label,
  initial,
}: {
  label: string;
  initial: SortState;
}): ReactNode {
  const [sort, setSort] = React.useState<SortState | null>(initial);
  return (
    <DataList
      aria-label={label}
      columns={columns}
      data={people.slice(0, 3)}
      getRowId={(p) => p.id}
      sortMode="client"
      sort={sort}
      onSortChange={setSort}
    />
  );
}

/**
 * Sort indicators: the active column's arrow always shows (ascending, then descending); an
 * inactive sortable header (Role, Amount) fades its ⇅ in on hover or keyboard focus; Email and
 * Status are not sortable and show nothing.
 */
export function dataListSortIndicators(): ReactNode {
  return (
    <Wrapper className="flex flex-col gap-6">
      <SortIndicatorTable
        label="People, sorted by name ascending"
        initial={{ key: "name", direction: "asc" }}
      />
      <SortIndicatorTable
        label="People, sorted by amount descending"
        initial={{ key: "amount", direction: "desc" }}
      />
    </Wrapper>
  );
}

/** Highlighted rows: `highlightedIds` flashes rows the user just created or changed. */
export function dataListHighlighted(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        aria-label="People, one just added"
        columns={columns}
        data={people.slice(0, 4)}
        getRowId={(p) => p.id}
        highlightedIds={new Set(["2"])}
      />
    </Wrapper>
  );
}

/** No results: the list is empty because of a search, with a Clear filters action. */
export function dataListNoResults(): ReactNode {
  const [q, setQ] = React.useState("zzz");
  const rows = people.filter((p) =>
    p.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <Wrapper className="block">
      <DataList
        aria-label="People search"
        columns={columns}
        data={rows}
        getRowId={(p) => p.id}
        noResults={q ? { onClear: () => setQ("") } : undefined}
        toolbar={
          <ListToolbar
            aria-label="People filters"
            search={{
              value: q,
              onValueChange: setQ,
              placeholder: "Search people",
            }}
          />
        }
      />
    </Wrapper>
  );
}

/** Row actions with submenus: an action with `items` opens a submenu. */
export function dataListRowActionSubmenu(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        aria-label="People with submenus"
        columns={columns.slice(0, 3)}
        data={people.slice(0, 3)}
        getRowId={(p) => p.id}
        getRowLabel={(p) => p.name}
        rowActions={() => [
          { label: "Open", onSelect: () => {} },
          { label: "Copy link", onSelect: () => {} },
          {
            label: "Change status",
            items: [
              { label: "Active", onSelect: () => {} },
              { label: "Invited", onSelect: () => {} },
              { label: "Suspended", onSelect: () => {} },
            ],
          },
          {
            label: "Assign",
            items: [
              { label: "Ada Lovelace", onSelect: () => {} },
              { label: "Cole Train", onSelect: () => {} },
            ],
          },
          { type: "separator" },
          { label: "Remove", destructive: true, onSelect: () => {} },
        ]}
      />
    </Wrapper>
  );
}

interface WorkItem {
  id: string;
  title: string;
  project: string;
  company: string;
  status: "todo" | "doing" | "review" | "done";
  due: number;
  priority?: "urgent" | "high" | "medium" | "low";
  owner: string;
  meeting?: boolean;
}

const DAY = 86_400_000;
const WORK: WorkItem[] = [
  {
    id: "w1",
    title: "Send the revised lighting schedule",
    project: "Harbour Tower",
    company: "Acme Build",
    status: "todo",
    due: -1,
    priority: "urgent",
    owner: "Priya Shah",
    meeting: true,
  },
  {
    id: "w2",
    title: "Confirm the fixture count for level 3",
    project: "Harbour Tower",
    company: "Acme Build",
    status: "todo",
    due: 0,
    priority: "high",
    owner: "Manoj Kumar",
  },
  {
    id: "w3",
    title: "Draft the lobby pendant quote",
    project: "Riverside",
    company: "Northwind",
    status: "doing",
    due: 3,
    owner: "Alex Lee",
  },
  {
    id: "w4",
    title: "Share the photometric report",
    project: "Riverside",
    company: "Northwind",
    status: "done",
    due: -3,
    owner: "Alex Lee",
  },
];

const WORK_LANES: DataListSection[] = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "In progress" },
  { id: "review", label: "In review" },
  { id: "done", label: "Done" },
];

/**
 * The board view with BoardCard content (`boardCard`), "+ Add task" per lane (`onAddToSection`),
 * an empty lane, a collapsible lane, and card actions with a submenu.
 */
export function dataListBoardCards(): ReactNode {
  const [items, setItems] = React.useState(WORK);
  const [done, setDone] = React.useState<ReadonlySet<string>>(new Set(["w4"]));
  return (
    <Wrapper className="block bg-background">
      <DataList<WorkItem>
        aria-label="Work"
        view="board"
        boardHeight="28rem"
        columns={[{ key: "title", header: "Task", mobile: "visible" }]}
        data={items}
        getRowId={(t) => t.id}
        getRowLabel={(t) => t.title}
        sections={WORK_LANES}
        getRowSection={(t) => t.status}
        sectionCountLabel={(n) => `${n} ${n === 1 ? "task" : "tasks"}`}
        boardCard={(t) => ({
          title: t.title,
          context: `${t.project} · ${t.company}`,
          done: done.has(t.id),
          onDoneChange: (next) =>
            setDone((prev) => {
              const out = new Set(prev);
              if (next) out.add(t.id);
              else out.delete(t.id);
              return out;
            }),
          due: new Date(Date.now() + t.due * DAY),
          priority: t.priority,
          assignee: { name: t.owner },
        })}
        rowActions={() => [
          { label: "Open", onSelect: () => {} },
          {
            label: "Change priority",
            items: [
              { label: "Urgent", onSelect: () => {} },
              { label: "High", onSelect: () => {} },
            ],
          },
          { type: "separator" },
          { label: "Cancel task", destructive: true, onSelect: () => {} },
        ]}
        onAddToSection={() => {}}
        addLabel="Add task"
        onMove={(task, _from, to) =>
          setItems((all) =>
            all.map((t) =>
              t.id === task.id ? { ...t, status: to as WorkItem["status"] } : t,
            ),
          )
        }
      />
    </Wrapper>
  );
}

/** The board view while loading: each lane shows skeleton cards; one lane is still fetching. */
export function dataListBoardLoading(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <DataList<WorkItem>
        aria-label="Work, loading"
        view="board"
        boardHeight="22rem"
        columns={[{ key: "title", header: "Task", mobile: "visible" }]}
        data={WORK.filter((t) => t.status !== "doing")}
        getRowId={(t) => t.id}
        getRowLabel={(t) => t.title}
        sections={WORK_LANES.map((lane) =>
          lane.id === "doing" ? { ...lane, loading: true } : lane,
        )}
        getRowSection={(t) => t.status}
        boardCard={(t) => ({ title: t.title, context: t.project })}
      />
    </Wrapper>
  );
}

const MEMBERS = [
  "Ada Lovelace",
  "Alan Turing",
  "Grace Hopper",
  "Katherine Johnson",
  "Linus Torvalds",
];

/** The searched member list a `submenu` slot renders: a `PanelSearch` row leads plain menu items. */
function AssignSubmenu({ onAssign }: { onAssign: (name: string) => void }) {
  const [query, setQuery] = React.useState("");
  const matches = MEMBERS.filter((m) =>
    m.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <PanelSearch>
        <PanelSearchField
          aria-label="Search members"
          placeholder="Search members"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          // Keep the menu's typeahead from swallowing the letters typed into the field.
          onKeyDown={(e) => e.stopPropagation()}
        />
      </PanelSearch>
      <PanelList>
        {matches.length === 0 ? (
          <p className="px-2 py-1.5 text-sm text-muted-foreground">
            No members found
          </p>
        ) : (
          matches.map((m) => (
            <DropdownMenuItem key={m} onClick={() => onAssign(m)}>
              {m}
            </DropdownMenuItem>
          ))
        )}
      </PanelList>
    </>
  );
}

/**
 * A row action whose submenu is custom content — here a searchable member list (`submenu`) — with
 * its static actions (`items`) in the footer below it.
 */
export function dataListRowActionSearchSubmenu(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        columns={columns}
        data={people.slice(0, 4)}
        getRowId={(p) => p.id}
        getRowLabel={(p) => p.name}
        rowActions={() => [
          { label: "Open", onSelect: () => {} },
          {
            label: "Assign",
            items: [
              {
                label: "Assign to me",
                icon: <UserCheck />,
                onSelect: () => {},
              },
              { label: "Unassign", icon: <UserMinus />, onSelect: () => {} },
            ],
            submenu: <AssignSubmenu onAssign={() => {}} />,
          },
          { type: "separator" },
          { label: "Remove", destructive: true, onSelect: () => {} },
        ]}
      />
    </Wrapper>
  );
}

const BLUR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'><rect width='4' height='3' fill='%23a8a29e'/></svg>";

/** A `thumbnail` that returns `{ src, placeholder, srcSet, sizes }`: a blur until each image loads. */
export function dataListThumbnailPlaceholder(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList<Family>
        {...common}
        columns={[
          {
            ...COLUMNS[0]!,
            thumbnail: (f) =>
              f.image
                ? { src: f.image, placeholder: BLUR, sizes: "32px" }
                : null,
          },
          ...COLUMNS.slice(1),
        ]}
      />
    </Wrapper>
  );
}

// ---- selection ranges, the selection bar, drag into -------------------------------------------

interface LibraryRow {
  id: string;
  name: string;
  kind: "folder" | "file";
  size: string;
  parent: string;
}

const LIBRARY: LibraryRow[] = [
  { id: "clients", name: "Clients", kind: "folder", size: "—", parent: "root" },
  {
    id: "projects",
    name: "Projects",
    kind: "folder",
    size: "—",
    parent: "root",
  },
  {
    id: "brief",
    name: "Brief.pdf",
    kind: "file",
    size: "2.4 MB",
    parent: "root",
  },
  {
    id: "notes",
    name: "Kickoff notes.md",
    kind: "file",
    size: "12 KB",
    parent: "root",
  },
  {
    id: "budget",
    name: "Budget.xlsx",
    kind: "file",
    size: "88 KB",
    parent: "root",
  },
  { id: "logo", name: "Logo.svg", kind: "file", size: "6 KB", parent: "root" },
];

const libraryColumns: DataListColumn<LibraryRow>[] = [
  {
    key: "name",
    header: "Name",
    render: (r) => (
      <span className="flex min-w-0 items-center gap-2">
        {r.kind === "folder" ? (
          <Folder
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground"
          />
        ) : (
          <FileText
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground"
          />
        )}
        <span className="truncate">{r.name}</span>
      </span>
    ),
  },
  { key: "size", header: "Size", align: "end", className: "tabular-nums" },
];

const libraryCommon = {
  columns: libraryColumns,
  getRowId: (r: LibraryRow) => r.id,
  getRowLabel: (r: LibraryRow) => r.name,
  getRowHref: (r: LibraryRow) => `#${r.id}`,
  "aria-label": "Files",
  selectable: true,
};

/**
 * Range and keyboard selection: Shift-click a second checkbox to select everything between it
 * and the last one toggled; with focus in the list, ⌘/Ctrl+A selects every row, Escape clears
 * and Space toggles the focused row.
 */
export function dataListSelectionKeyboard(): ReactNode {
  const [selected, setSelected] = React.useState<Set<string>>(
    new Set(["brief", "notes", "budget"]),
  );
  return (
    <Wrapper className="block">
      <DataList<LibraryRow>
        {...libraryCommon}
        data={LIBRARY}
        selectedIds={selected}
        onSelectionChange={setSelected}
      />
    </Wrapper>
  );
}

/**
 * `selectionActions` docks an `ActionBar` over the list while anything is selected: the count,
 * the host's actions and "Clear selection". On a phone the actions scroll sideways in the bar.
 */
export function dataListSelectionBar(): ReactNode {
  const [rows, setRows] = React.useState(LIBRARY);
  const [selected, setSelected] = React.useState<Set<string>>(
    new Set(["notes", "budget"]),
  );
  return (
    <Wrapper className={`block ${DOCKED_BAR_FRAME}`}>
      <DataList<LibraryRow>
        {...libraryCommon}
        data={rows}
        selectedIds={selected}
        onSelectionChange={setSelected}
        selectionActions={(ids, clear) => (
          <>
            <ActionBarButton>
              <FolderInput />
              Move
            </ActionBarButton>
            <ActionBarButton
              onClick={() => {
                setRows((current) => current.filter((r) => !ids.has(r.id)));
                clear();
              }}
            >
              <Trash2 />
              Move to Trash
            </ActionBarButton>
          </>
        )}
      />
    </Wrapper>
  );
}

/** The grid carries the same checkboxes: shown on hover or focus, always once one is checked. */
export function dataListGridSelection(): ReactNode {
  const [selected, setSelected] = React.useState<Set<string>>(
    new Set(["projects"]),
  );
  return (
    <Wrapper className="block">
      <DataList<LibraryRow>
        {...libraryCommon}
        data={LIBRARY}
        view="grid"
        selectedIds={selected}
        onSelectionChange={setSelected}
      />
    </Wrapper>
  );
}

/**
 * A hand-arranged list: drag a row by its top or bottom edge to place it, or use its Move up /
 * Move down actions (the keyboard and touch path). Folders stay before files.
 */
export function dataListReorder(): ReactNode {
  const [rows, setRows] = React.useState(() =>
    LIBRARY.filter((r) => r.parent === "root"),
  );
  const [log, setLog] = React.useState(
    "Drag a row by its top or bottom edge to place it.",
  );
  const place = (ids: string[], targetId: string, edge: "before" | "after") => {
    setRows((current) => {
      const moving = current.filter((r) => ids.includes(r.id));
      const rest = current.filter((r) => !ids.includes(r.id));
      const at = rest.findIndex((r) => r.id === targetId);
      rest.splice(edge === "before" ? at : at + 1, 0, ...moving);
      return rest;
    });
    setLog(
      `Placed ${ids.length === 1 ? "1 item" : `${ids.length} items`} ${edge} ${
        LIBRARY.find((r) => r.id === targetId)?.name ?? targetId
      }`,
    );
  };
  // Neighbours of the same kind: folders and files each keep their own run.
  const sibling = (row: LibraryRow, step: -1 | 1) => {
    const group = rows.filter((r) => r.kind === row.kind);
    return group[group.findIndex((r) => r.id === row.id) + step];
  };
  return (
    <Wrapper className="flex flex-col gap-3">
      <DataList<LibraryRow>
        {...libraryCommon}
        data={rows}
        // Folders stay first: a file never lands among them, nor a folder among the files.
        canReorderRow={({ ids, targetId }) => {
          const kindOf = (id: string) => rows.find((r) => r.id === id)?.kind;
          return ids.every((id) => kindOf(id) === kindOf(targetId));
        }}
        onReorderRow={({ ids, targetId, edge }) => place(ids, targetId, edge)}
        rowActions={(row) => {
          const up = sibling(row, -1);
          const down = sibling(row, 1);
          return [
            ...(up
              ? [
                  {
                    label: "Move up",
                    onSelect: () => place([row.id], up.id, "before"),
                  },
                ]
              : []),
            ...(down
              ? [
                  {
                    label: "Move down",
                    onSelect: () => place([row.id], down.id, "after"),
                  },
                ]
              : []),
          ];
        }}
      />
      <p className="text-xs text-muted-foreground" role="status">
        {log}
      </p>
    </Wrapper>
  );
}

/**
 * Drag rows onto a folder row, or onto a breadcrumb in the same `dragScope`; a selected row
 * carries the whole selection. A folder refuses itself, and the crumb of the folder already open
 * refuses everything. "Budget.xlsx" is view-only (`canMoveItem`): it opens but never drags.
 */
export function dataListDragInto(): ReactNode {
  const [rows, setRows] = React.useState(LIBRARY);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [log, setLog] = React.useState(
    "Drag a file onto a folder or onto Library.",
  );
  const move = ({ ids, targetId }: { ids: string[]; targetId: string }) => {
    setRows((current) =>
      current.map((r) => (ids.includes(r.id) ? { ...r, parent: targetId } : r)),
    );
    setSelected(new Set());
    setLog(
      `Moved ${ids.length === 1 ? "1 item" : `${ids.length} items`} to ${
        targetId === "root"
          ? "Library"
          : (LIBRARY.find((r) => r.id === targetId)?.name ?? targetId)
      }`,
    );
  };
  return (
    <Wrapper className="flex flex-col gap-3">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbDropTarget
              href="#library"
              targetId="root"
              dragScope="docs-library"
              onDropInto={move}
            >
              Library
            </BreadcrumbDropTarget>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Shared</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <DataList<LibraryRow>
        {...libraryCommon}
        data={rows.filter((r) => r.parent === "root")}
        selectedIds={selected}
        onSelectionChange={setSelected}
        dragScope="docs-library"
        canDropOnRow={(r) => r.kind === "folder"}
        canMoveItem={(r) => r.id !== "budget"}
        onDropInto={move}
      />
      <p className="text-xs text-muted-foreground" role="status">
        {log}
      </p>
    </Wrapper>
  );
}

/** Compact is one line per row: a custom title cell drops its meta line, merged values join the title. */
export function dataListCompactLine(): ReactNode {
  const [density, setDensity] = React.useState<"comfortable" | "compact">(
    "compact",
  );
  return (
    <Wrapper className="block">
      <DataList
        aria-label="People"
        columns={[
          {
            key: "name",
            header: "Name",
            render: (p) => (
              <div className="flex min-w-0 flex-col">
                <DataListSecondary className="text-xs text-muted-foreground">
                  {p.email}
                </DataListSecondary>
                <span className="truncate">{p.name}</span>
              </div>
            ),
          },
          ...columns.slice(1),
        ]}
        data={people}
        getRowId={(p) => p.id}
        density={density}
        onDensityChange={setDensity}
        toolbar={<ListToolbar aria-label="People view" />}
      />
    </Wrapper>
  );
}

/** API-66: the row's trailing fact and its ⋯ share the last cell; the ⋯ takes the date's place on
 *  hover or focus. No 48px column is kept for it. */
export function dataListTrailing(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        columns={columns
          .slice(0, 3)
          .map((column) => ({ ...column, sortable: false }))}
        data={people}
        getRowId={(p) => p.id}
        getRowLabel={(p) => p.name}
        selectable
        variant="sections"
        sections={[
          { id: "active", label: "Active" },
          { id: "invited", label: "Invited" },
          { id: "suspended", label: "Suspended" },
        ]}
        getRowSection={(p) => p.status}
        trailing={(p) => `${p.id} Dec`}
        trailingHeader="Updated"
        rowActions={() => [
          { label: "Edit", onSelect: () => {} },
          { label: "Remove", onSelect: () => {}, destructive: true },
        ]}
      />
    </Wrapper>
  );
}

/** The last column with a header and a sort, its ⋯ and a quick action in the fact's place on hover. */
export function dataListTrailingColumn(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        sortMode="client"
        columns={[
          ...columns.slice(0, 2),
          trailingColumn<Person>({
            key: "id",
            header: "Last touch",
            sortable: true,
            sortFirst: "desc",
            trailing: (p) => `${p.id} Dec`,
            getRowLabel: (p) => p.name,
            quickActions: (p) => (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Log activity with ${p.name}`}
              >
                <NotebookPen aria-hidden />
              </Button>
            ),
            actions: () => [
              { label: "Edit", onSelect: () => {} },
              { label: "Remove", onSelect: () => {}, destructive: true },
            ],
          }),
        ]}
        data={people}
        getRowId={(p) => p.id}
        getRowLabel={(p) => p.name}
      />
    </Wrapper>
  );
}

/** Columns that say what they are: the headers are read by assistive technology only. */
export function dataListHeaderHidden(): ReactNode {
  return (
    <Wrapper className="block">
      <DataList
        headerHidden
        variant="sections"
        aria-label="People"
        columns={columns.slice(0, 3)}
        data={people}
        getRowId={(p) => p.id}
      />
    </Wrapper>
  );
}

interface LeadTask {
  id: string;
  title: string;
  status: "queued" | "working" | "done";
  owner: string;
  due: string;
  section: string;
  group?: string;
}

const LEAD_TASKS: LeadTask[] = [
  {
    id: "t1",
    title: "Send the glare study to the client",
    status: "working",
    owner: "Priya",
    due: "Mon",
    section: "mine",
    group: "overdue",
  },
  {
    id: "t2",
    title: "Confirm the ceiling heights",
    status: "queued",
    owner: "Priya",
    due: "Tue",
    section: "mine",
    group: "overdue",
  },
  {
    id: "t3",
    title: "Quote the lobby pendants",
    status: "queued",
    owner: "Priya",
    due: "Fri",
    section: "mine",
    group: "week",
  },
  {
    id: "t4",
    title: "Book the site walk",
    status: "done",
    owner: "Anu",
    due: "Thu",
    section: "team",
  },
  {
    id: "t5",
    title: "Follow up on samples",
    status: "queued",
    owner: "Suggested",
    due: "Fri",
    section: "team",
  },
];

const LEAD_COLUMNS: DataListColumn<LeadTask>[] = [
  {
    key: "title",
    header: "Task",
    leading: (task) => <StatusGlyph state={task.status} />,
  },
  { key: "owner", header: "Owner" },
  { key: "due", header: "Due", align: "end" },
];

/** `selectionPlacement="lead"`: no box column. The box takes the status's place under the pointer, and
 *  everywhere once one is ticked or "Select tasks" is chosen. Quiet groups split a section. */
export function dataListLeadSelection(): ReactNode {
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [selecting, setSelecting] = React.useState(false);
  return (
    <Wrapper className="flex-col items-stretch bg-background">
      <Button
        variant="ghost"
        size="sm"
        className="self-end"
        onClick={() => {
          if (selecting) setSelected(new Set());
          setSelecting(!selecting);
        }}
      >
        {selecting ? "Done" : "Select tasks"}
      </Button>
      <DataList
        aria-label="Tasks"
        columns={LEAD_COLUMNS}
        data={LEAD_TASKS}
        getRowId={(task) => task.id}
        getRowLabel={(task) => task.title}
        getRowHref={(task) => `#${task.id}`}
        selectable
        selectionPlacement="lead"
        selecting={selecting}
        onSelectingChange={setSelecting}
        canSelectRow={(task) => task.owner !== "Suggested"}
        selectedIds={selected}
        onSelectionChange={setSelected}
        sections={[
          {
            id: "mine",
            label: "Assigned to you",
            groups: [
              { id: "overdue", label: "Overdue" },
              { id: "week", label: "This week" },
            ],
          },
          { id: "team", label: "Everyone else" },
        ]}
        getRowSection={(task) => task.section}
        getRowGroup={(task) => task.group}
      />
    </Wrapper>
  );
}
