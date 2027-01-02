"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/command-search` (dogfoods the registry) → auto-scanned.
import {
  CommandSearch,
  CommandSearchInput,
  CommandSearchResults,
  CommandSearchScopes,
  CommandSearchSections,
  type CommandSearchScope,
} from "@/components/ui/command-search";
import {
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { AgentFace } from "@/components/ui/agent-face";
import { Empty } from "@/components/ui/empty";
import { FileTile } from "@/components/ui/file-tile";
import { IconTile } from "@/components/ui/icon-tile";
import { MODULE_ICONS, MODULE_TONES } from "@/lib/module-icons";
import { ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { useAsyncSearch } from "@/components/ui/use-async-search";

const SCOPES: CommandSearchScope[] = [
  { value: "all", label: "All" },
  { value: "pages", label: "Pages" },
  { value: "tables", label: "Tables" },
  { value: "rows", label: "Rows" },
  { value: "files", label: "Files" },
  { value: "tasks", label: "Tasks" },
  { value: "meetings", label: "Meetings" },
  { value: "companies", label: "Companies" },
  { value: "projects", label: "Projects" },
  { value: "products", label: "Products" },
];

type Result = {
  id: string;
  type: "pages" | "tables" | "tasks";
  title: string;
  meta: string;
  archived?: boolean;
};

const INDEX: Result[] = [
  {
    id: "p1",
    type: "pages",
    title: "Spec v2",
    meta: "General › Library · edited 2d",
  },
  {
    id: "p2",
    type: "pages",
    title: "Chrome walk notes",
    meta: "General › Library · 5m",
  },
  {
    id: "p3",
    type: "pages",
    title: "Old launch plan",
    meta: "Archive · 1y",
    archived: true,
  },
  {
    id: "t1",
    type: "tables",
    title: "Fixtures",
    meta: "General · 17 rows · 1h",
  },
  {
    id: "k1",
    type: "tasks",
    title: "#70 Review the spec",
    meta: "Todo · due Fri · MK",
  },
  {
    id: "k2",
    type: "tasks",
    title: "#72 Ship the fixtures table",
    meta: "In progress · MK",
  },
];

const HEADINGS = { pages: "Pages", tables: "Tables", tasks: "Tasks" } as const;

/** A slow search: 700ms per answer, so the in-flight state is visible. */
function useDemoSearch(open: boolean, scope: string, archived: boolean) {
  return useAsyncSearch<Result>(
    (query, { signal }) =>
      new Promise((resolve, reject) => {
        const timer = window.setTimeout(() => {
          const q = query.trim().toLowerCase();
          resolve({
            items: q
              ? INDEX.filter(
                  (r) =>
                    r.title.toLowerCase().includes(q) &&
                    (scope === "all" || r.type === scope) &&
                    (archived || !r.archived),
                )
              : [],
          });
        }, 700);
        signal.addEventListener("abort", () => {
          window.clearTimeout(timer);
          reject(signal.reason);
        });
      }),
    { enabled: open, deps: [scope, archived] },
  );
}

/** Every row's mark, in every group: a file's tile, a record's tinted tile or an agent's face (S9). */
function ResultMark({ type }: { type: Result["type"] }) {
  if (type === "tasks")
    return (
      <IconTile
        icon={<MODULE_ICONS.tasks />}
        tone={MODULE_TONES.tasks}
        size={32}
      />
    );
  return <FileTile kind={type === "tables" ? "table" : "page"} size={32} />;
}

function Palette({
  defaultQuery = "",
  preview = false,
}: {
  defaultQuery?: string;
  preview?: boolean;
}): ReactNode {
  const [open, setOpen] = React.useState(false);
  const [scope, setScope] = React.useState("all");
  const [archived, setArchived] = React.useState(false);
  const [selected, setSelected] = React.useState("");
  const search = useDemoSearch(open, scope, archived);
  const { onSearchChange } = search;
  React.useEffect(() => {
    if (open && defaultQuery) onSearchChange(defaultQuery);
  }, [open, defaultQuery, onSearchChange]);
  const typed = search.query.trim() !== "";
  const highlighted = search.items.find((r) => r.id === selected);
  return (
    <Wrapper className="block">
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Open search
      </Button>
      <CommandSearch
        open={open}
        onOpenChange={setOpen}
        pending={typed && search.loading}
        value={selected}
        onValueChange={setSelected}
        preview={
          preview && highlighted ? (
            <div className="flex flex-col gap-1 text-sm">
              <p className="font-medium">{highlighted.title}</p>
              <p className="text-muted-foreground">{highlighted.meta}</p>
            </div>
          ) : undefined
        }
      >
        <CommandSearchInput
          value={search.query}
          onValueChange={search.onSearchChange}
        />
        <CommandSearchScopes
          scopes={SCOPES}
          value={scope}
          onValueChange={setScope}
          includeArchived={archived}
          onIncludeArchivedChange={setArchived}
        />
        <CommandSearchResults>
          {typed ? (
            <>
              {!search.loading && search.items.length === 0 ? (
                <CommandEmpty>
                  <Empty
                    tier="compact"
                    preset="no-results"
                    title={`Nothing matches “${search.query.trim()}”.`}
                    description="Try fewer words, or ask your Assistant."
                  />
                </CommandEmpty>
              ) : null}
              {(["pages", "tables", "tasks"] as const).map((type) => {
                const items = search.items.filter((r) => r.type === type);
                return items.length ? (
                  <CommandGroup key={type} heading={HEADINGS[type]}>
                    {items.map((r) => (
                      <CommandItem key={r.id} value={r.id}>
                        <ResultMark type={type} />
                        <ItemContent>
                          <ItemTitle>{r.title}</ItemTitle>
                          <ItemDescription>{r.meta}</ItemDescription>
                        </ItemContent>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ) : null;
              })}
            </>
          ) : (
            <CommandSearchSections
              recent={[
                <CommandItem key="assistant" value="recent-assistant">
                  <AgentFace
                    face={{ v: 1, preset: "squish", palette: "violet" }}
                    size={32}
                    label=""
                  />
                  Assistant
                </CommandItem>,
                ...INDEX.slice(0, 2).map((r) => (
                  <CommandItem key={r.id} value={`recent-${r.id}`}>
                    <ResultMark type={r.type} />
                    {r.title}
                  </CommandItem>
                )),
              ]}
              create={
                <>
                  <CommandItem value="new-page">
                    <IconTile icon={<Plus />} size={32} />
                    New page
                  </CommandItem>
                  <CommandItem value="new-task">
                    <IconTile icon={<Plus />} size={32} />
                    New task
                  </CommandItem>
                </>
              }
              places={
                <>
                  <CommandItem value="home">
                    <IconTile icon={<MODULE_ICONS.home />} size={32} />
                    Home
                  </CommandItem>
                  <CommandItem value="tasks">
                    <IconTile
                      icon={<MODULE_ICONS.tasks />}
                      tone={MODULE_TONES.tasks}
                      size={32}
                    />
                    Tasks
                  </CommandItem>
                </>
              }
            />
          )}
        </CommandSearchResults>
        <CommandFooter className="hidden sm:flex" aria-hidden />
      </CommandSearch>
    </Wrapper>
  );
}

/** The palette, results first: type to search (700ms), switch scope, or pick from More. */
export function commandSearch(): ReactNode {
  return <Palette />;
}

/** Nothing matches: the drawn empty at its compact size, inside `CommandEmpty`. */
export function commandSearchNoResults(): ReactNode {
  return <Palette defaultQuery="kestrel" />;
}

/** With a query already typed and a preview pane beside the results from 1280px. */
export function commandSearchPreview(): ReactNode {
  return <Palette defaultQuery="s" preview />;
}

/** The words the sample search reads as a rule. */
const UNDERSTOOD = /\b(failed|last week)\b/gi;

/** An open search row: the words it understood are underlined, and the line below says what they meant. */
export function commandSearchLine(): ReactNode {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("failed last week");
  const marks = Array.from(query.matchAll(UNDERSTOOD), (m) => ({
    start: m.index,
    end: m.index + m[0].length,
  }));
  return (
    <Wrapper className="block">
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Open search
      </Button>
      <CommandSearch open={open} onOpenChange={setOpen}>
        <CommandSearchInput
          variant="line"
          placeholder="Search everything"
          value={query}
          onValueChange={setQuery}
          marks={marks}
        />
        <CommandSearchResults>
          {marks.length === 2 ? (
            <p className="px-3 pt-3 pb-1 text-sm text-muted-foreground">
              Tasks that failed, 14 to 20 December
            </p>
          ) : null}
          <CommandGroup heading="2 tasks">
            {INDEX.filter((r) => r.type === "tasks").map((r) => (
              <CommandItem key={r.id} value={r.id}>
                <ResultMark type={r.type} />
                <ItemContent>
                  <ItemTitle>{r.title}</ItemTitle>
                  <ItemDescription>{r.meta}</ItemDescription>
                </ItemContent>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandSearchResults>
      </CommandSearch>
    </Wrapper>
  );
}
