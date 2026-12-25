// @vegastack list-page-01@0.205.10 sha256-kb8USdWE7iBNz031yQ/x/PHr8M3eCGza9NguTY7Ozs4=

"use client";

import * as React from "react";
import { TriangleAlert, UsersRound } from "lucide-react";

import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DataList,
  type DataListColumn,
  type DataListSection,
} from "@/components/ui/data-list";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { FilterRow, ListFacet } from "@/components/ui/filter-row";
import { ListToolbar } from "@/components/ui/list-toolbar";
import { RelativeTime } from "@/components/ui/relative-time";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  CURRENT_USER,
  COMPANIES,
  PAGE_SIZE,
  type Company,
} from "./sample-companies";

type View = "list" | "grid";
type Scope = "mine" | "reports";
type Status = Company["status"];

const STATUSES: Status[] = ["Active", "Prospect", "Paused"];
type Industry = Company["industry"];
const INDUSTRIES: Industry[] = ["Hospitality", "Retail", "Offices"];
const INDUSTRY_SECTIONS: DataListSection[] = INDUSTRIES.map((industry) => ({
  id: industry,
  label: industry,
}));
const STATUS_BADGE: Record<Status, BadgeVariant> = {
  Active: "success",
  Prospect: "info",
  Paused: "outline",
};

/** Props for {@link CompanyList}. */
export interface CompanyListProps {
  /**
   * Every company the list can show. Replace with your paged API.
   * @default the sample companies
   */
  companies?: Company[];
  /**
   * The first load is in flight.
   * @default false
   */
  loading?: boolean;
  /**
   * The first load failed: why, shown under "Couldn’t load companies" with "Try again".
   * @default undefined
   */
  error?: React.ReactNode;
  /**
   * Called by "Try again" after a failed load.
   * @default undefined
   */
  onRetry?: () => void;
  /**
   * The view to open with. Keep the last choice per person, e.g. in `sessionStorage`.
   * @default "list"
   */
  defaultView?: View;
  /**
   * A read-only list: no "New company" in the empty state.
   * @default false
   */
  readOnly?: boolean;
  /**
   * The page header's actions, e.g. the "New company" link.
   * @default undefined
   */
  actions?: React.ReactNode;
}

const companyHref = (company: Company) => `/companies/${company.id}`;

/**
 * The company list page: a `PageHeader` (title, create action, the Mine | My reports scope tabs under
 * the title) over one `DataList` whose `ListToolbar` holds the search, the Filter tool and the
 * Layout button (it shows, and switches to, the other view), and a `FilterRow` with the Status and
 * Industry facets under it.
 * Both views show the same records grouped by industry — a table, or a grid of `MediaCard` links —
 * loaded on scroll. Three empty tiers: nothing yet, no matches (with "Clear filters"), and a
 * failed load (with "Try again").
 *
 * @example
 * <CompanyList companies={companies} loading={isPending} error={error?.message} onRetry={refetch} />
 */
export function CompanyList({
  companies = COMPANIES,
  loading = false,
  error,
  onRetry,
  defaultView = "list",
  readOnly = false,
  actions,
}: CompanyListProps) {
  const [view, setView] = React.useState<View>(defaultView);
  const [scope, setScope] = React.useState<Scope>("reports");
  // The field follows every keystroke; the list follows the settled (debounced) query.
  const [query, setQuery] = React.useState("");
  const [committedQuery, setCommittedQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<Status | null>(null);
  const [industryFilter, setIndustryFilter] = React.useState<Industry | null>(
    null,
  );
  const [pages, setPages] = React.useState(1);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const toolbarRef = React.useRef<HTMLDivElement>(null);

  const inScope = companies.filter(
    (c) => scope === "reports" || c.owner === CURRENT_USER,
  );
  const needle = committedQuery.trim().toLowerCase();
  const matching = inScope.filter(
    (c) =>
      (statusFilter === null || c.status === statusFilter) &&
      (industryFilter === null || c.industry === industryFilter) &&
      (needle === "" ||
        c.name.toLowerCase().includes(needle) ||
        c.city.toLowerCase().includes(needle)),
  );
  const shown = matching.slice(0, pages * PAGE_SIZE);
  const hasMore = shown.length < matching.length;

  function clearFilters() {
    setQuery("");
    setCommittedQuery("");
    setStatusFilter(null);
    setIndustryFilter(null);
    setPages(1);
    // The button that called this unmounts; keep focus in the filters.
    toolbarRef.current?.querySelector<HTMLInputElement>("input")?.focus();
  }

  // Stand-in for fetching the next page.
  function loadMore() {
    setLoadingMore(true);
    window.setTimeout(() => {
      setPages((n) => n + 1);
      setLoadingMore(false);
    }, 500);
  }

  const columns: DataListColumn<Company>[] = [
    {
      key: "name",
      header: "Company",
      mobile: "visible",
      render: (c) => (
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-medium">{c.name}</span>
          <span className="truncate text-xs text-muted-foreground">
            {c.city}
          </span>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      mobile: "merge",
      render: (c) => <Badge variant={STATUS_BADGE[c.status]}>{c.status}</Badge>,
    },
    {
      key: "projects",
      header: "Projects",
      mobile: "merge",
      className: "text-end tabular-nums",
      headerClassName: "text-end",
      render: (c) => c.projects,
    },
    {
      key: "updated",
      header: "Updated",
      mobile: "hidden",
      render: (c) => (
        <RelativeTime date={c.updatedAt} className="text-muted-foreground" />
      ),
    },
  ];

  const ready = !loading && error == null;

  let emptyState: React.ReactNode;
  if (error != null) {
    emptyState = (
      <Empty className="border border-dashed" role="alert">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TriangleAlert aria-hidden className="text-destructive-text" />
          </EmptyMedia>
          <EmptyTitle render={<h2 />}>Couldn’t load companies</EmptyTitle>
          <EmptyDescription>{error}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        </EmptyContent>
      </Empty>
    );
  } else {
    emptyState = (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UsersRound aria-hidden />
          </EmptyMedia>
          <EmptyTitle render={<h2 />}>
            {scope === "mine"
              ? "You have no companies yet"
              : "No companies yet"}
          </EmptyTitle>
          <EmptyDescription>
            Companies you add show up here, with their projects and status.
          </EmptyDescription>
        </EmptyHeader>
        {readOnly ? null : (
          <EmptyContent>
            <a href="/companies/new" className={buttonVariants()}>
              New company
            </a>
          </EmptyContent>
        )}
      </Empty>
    );
  }

  const toolbar = (
    <ListToolbar
      ref={toolbarRef}
      aria-label="Company filters"
      search={{
        value: query,
        onValueChange: setQuery,
        onValueCommitted: (value) => {
          setCommittedQuery(value);
          setPages(1);
        },
        placeholder: "Search companies…",
        "aria-label": "Search companies",
      }}
      filter={{ storageKey: "list-page-01:filters-open" }}
      filterRow={
        <FilterRow
          onClear={clearFilters}
          facets={
            <>
              <ListFacet<{ id: Status; name: Status }>
                label="Status"
                items={STATUSES.map((st) => ({ id: st, name: st }))}
                value={
                  statusFilter ? { id: statusFilter, name: statusFilter } : null
                }
                onValueChange={(item) => {
                  setStatusFilter(item ? item.id : null);
                  setPages(1);
                }}
                itemToKey={(item) => item.id}
                itemToStringLabel={(item) => item.name}
                searchLabel="Search statuses"
              />
              <ListFacet<{ id: Industry; name: Industry }>
                label="Industry"
                items={INDUSTRIES.map((ind) => ({ id: ind, name: ind }))}
                value={
                  industryFilter
                    ? { id: industryFilter, name: industryFilter }
                    : null
                }
                onValueChange={(item) => {
                  setIndustryFilter(item ? item.id : null);
                  setPages(1);
                }}
                itemToKey={(item) => item.id}
                itemToStringLabel={(item) => item.name}
                searchLabel="Search industries"
              />
            </>
          }
        />
      }
      layout={{
        value: view,
        options: ["grid", "list"],
        onValueChange: (next) => setView(next as View),
      }}
    />
  );

  return (
    <>
      <PageHeader
        title="Companies"
        description="Everyone you sell to, with their projects and status."
        actions={actions}
        tabs={
          <Tabs
            value={scope}
            onValueChange={(value) => {
              setScope(value as Scope);
              setPages(1);
            }}
          >
            <TabsList aria-label="Owner">
              <TabsTrigger value="mine">Mine</TabsTrigger>
              <TabsTrigger value="reports">My reports</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />
      <DataList<Company>
        aria-label="Companies"
        toolbar={toolbar}
        view={view}
        columns={columns}
        data={error != null ? [] : shown}
        getRowId={(c) => c.id}
        getRowLabel={(c) => c.name}
        getRowHref={companyHref}
        rowActions={(c) => [
          { label: "Edit", render: <a href={`${companyHref(c)}/edit`} /> },
          { type: "separator" },
          { label: "Archive", destructive: true, onSelect: () => {} },
        ]}
        sections={INDUSTRY_SECTIONS}
        getRowSection={(c) => c.industry}
        loading={loading}
        emptyState={emptyState}
        noResults={
          ready && inScope.length > 0 && matching.length === 0
            ? { onClear: clearFilters }
            : undefined
        }
        loadMore={
          ready && shown.length > 0
            ? { hasMore, loading: loadingMore, onLoadMore: loadMore }
            : undefined
        }
      />
    </>
  );
}
