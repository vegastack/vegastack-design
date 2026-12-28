"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { GitBranch } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/searchable-select` (dogfoods the registry).
import type { Person } from "@/components/ui/person-avatar";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { useAsyncSearch } from "@/components/ui/use-async-search";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

interface Repo {
  id: string;
  name: string;
  owner: string;
}

const REPOS: Repo[] = [
  { id: "design", name: "vegastack-design", owner: "vegastack" },
  { id: "platform", name: "engg-vegastack-platform", owner: "vegastack" },
  { id: "factory", name: "vegafactory", owner: "vegastack" },
  { id: "tokens", name: "vegastack-design-tokens", owner: "vegastack" },
  { id: "docs", name: "vegastack-docs", owner: "vegastack" },
];

/*
 * The control is `w-full` like every other form field — these examples constrain it with a
 * `max-w-*` PARENT, which is how a consumer sizes it inside a form column.
 */

/**
 * Default example — a Select-shaped trigger over a list; the selected row carries a check. Five
 * options: under the dropdown standard's threshold, so no search row (it shows from 9).
 */
export function searchableSelect(): ReactNode {
  const [value, setValue] = React.useState<Repo | null>(REPOS[0]!);
  return (
    <Wrapper>
      <div className="w-full max-w-72">
        <SearchableSelect<Repo>
          items={REPOS}
          value={value}
          onValueChange={setValue}
          isItemEqualToValue={(a, b) => a.id === b.id}
          itemToKey={(repo) => repo.id}
          itemToStringLabel={(repo) => repo.name}
          renderItem={(repo) => repo.name}
          placeholder="Select repository"
          searchLabel="Search repositories"
          searchPlaceholder="Search repositories"
          emptyMessage="No repositories match"
        />
      </div>
    </Wrapper>
  );
}

/** Empty state — nothing selected yet, so the trigger reads as a muted placeholder. */
export function searchableSelectEmpty(): ReactNode {
  const [value, setValue] = React.useState<Repo | null>(null);
  return (
    <Wrapper>
      <div className="w-full max-w-72">
        <SearchableSelect<Repo>
          items={REPOS}
          value={value}
          onValueChange={setValue}
          itemToKey={(repo) => repo.id}
          itemToStringLabel={(repo) => repo.name}
          renderItem={(repo) => repo.name}
          placeholder="Select repository"
          searchLabel="Search repositories"
        />
      </div>
    </Wrapper>
  );
}

/**
 * `clearable` — while a value is set the trigger's trailing slot swaps the chevron for a clear
 * control that reports `null`. It is a SIBLING of the trigger, never a child: an interactive
 * control may not contain another. The two share one trailing reserve, so the label's box does
 * not move between the states.
 */
export function searchableSelectClearable(): ReactNode {
  const [value, setValue] = React.useState<Repo | null>(REPOS[1]!);
  return (
    <Wrapper>
      <div className="flex w-full max-w-72 flex-col gap-2">
        <SearchableSelect<Repo>
          items={REPOS}
          value={value}
          onValueChange={setValue}
          isItemEqualToValue={(a, b) => a.id === b.id}
          itemToKey={(repo) => repo.id}
          itemToStringLabel={(repo) => repo.name}
          renderItem={(repo) => repo.name}
          placeholder="Select repository"
          searchLabel="Search repositories"
          clearable
          clearLabel="Clear repository"
        />
        <p className="text-xs text-muted-foreground">
          value:{" "}
          <code className="font-mono text-foreground">
            {value ? `"${value.name}"` : "null (cleared)"}
          </code>
        </p>
      </div>
    </Wrapper>
  );
}

/**
 * `renderItem` vs. `renderValue` — a row can be richer than the trigger face. Here every row shows
 * the owner beneath the name while the trigger stays a single line with a leading glyph.
 */
export function searchableSelectRich(): ReactNode {
  const [value, setValue] = React.useState<Repo | null>(REPOS[2]!);
  return (
    <Wrapper>
      <div className="w-full max-w-72">
        <SearchableSelect<Repo>
          items={REPOS}
          value={value}
          onValueChange={setValue}
          isItemEqualToValue={(a, b) => a.id === b.id}
          itemToKey={(repo) => repo.id}
          itemToStringLabel={(repo) => `${repo.owner}/${repo.name}`}
          renderItem={(repo) => (
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{repo.name}</span>
              <span className="truncate text-xs font-medium text-muted-foreground">
                {repo.owner}
              </span>
            </span>
          )}
          renderValue={(repo) => (
            <>
              <GitBranch
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span className="truncate">{repo.name}</span>
            </>
          )}
          placeholder="Select repository"
          searchLabel="Search repositories"
        />
      </div>
    </Wrapper>
  );
}

/** Disabled — the whole control is inert and the trigger never opens. */
export function searchableSelectDisabled(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-72">
        <SearchableSelect<Repo>
          items={REPOS}
          value={REPOS[0]}
          itemToKey={(repo) => repo.id}
          itemToStringLabel={(repo) => repo.name}
          renderItem={(repo) => repo.name}
          searchLabel="Search repositories"
          disabled
        />
      </div>
    </Wrapper>
  );
}

/**
 * DS-22: inside a `Field` the trigger is named by `FieldLabel`, described by the rendered
 * description and error, and marked invalid — and it posts the repo's key under `name`.
 */
export function searchableSelectInsideField(): ReactNode {
  const [value, setValue] = React.useState<Repo | null>(null);
  return (
    <Wrapper>
      <Field data-invalid={value === null} className="w-full max-w-72">
        <FieldLabel>Repository</FieldLabel>
        <SearchableSelect<Repo>
          items={REPOS}
          value={value}
          onValueChange={setValue}
          itemToKey={(repo) => repo.id}
          itemToStringLabel={(repo) => repo.name}
          renderItem={(repo) => repo.name}
          searchLabel="Search repositories"
          placeholder="Select repository"
          name="repository"
          required
        />
        <FieldDescription>Where the release is cut from.</FieldDescription>
        <FieldError>
          {value === null ? "Choose a repository." : null}
        </FieldError>
      </Field>
    </Wrapper>
  );
}

/**
 * DS-17: the inline tier in a row — `size="sm"` and `variant="ghost"` sit at the row's height with
 * no border at rest; `contentClassName` widens the panel past the narrow trigger.
 */
export function searchableSelectInline(): ReactNode {
  const [value, setValue] = React.useState<Repo | null>(REPOS[1]!);
  return (
    <Wrapper className="items-stretch">
      <div className="flex w-full max-w-md min-w-0 items-center justify-between gap-3 rounded-card border px-3 py-2">
        {/* The row's own title stays whole; the picker gives way and truncates its value. */}
        <span className="shrink-0 text-sm">Release 2026.09</span>
        <SearchableSelect<Repo>
          items={REPOS}
          value={value}
          onValueChange={setValue}
          itemToKey={(repo) => repo.id}
          itemToStringLabel={(repo) => repo.name}
          renderItem={(repo) => repo.name}
          searchLabel="Search repositories"
          aria-label="Repository"
          size="sm"
          variant="ghost"
          contentClassName="min-w-64"
          clearable
        />
      </div>
    </Wrapper>
  );
}

const OWNERS = [
  "Ada Lovelace",
  "Grace Hopper",
  "Alan Turing",
  "Katherine Johnson",
  "Edsger Dijkstra",
  "Barbara Liskov",
  "Donald Knuth",
  "Margaret Hamilton",
].map((name, index) => ({ id: String(index + 1), name }));

/** Server search: a fake endpoint pages four at a time behind `useAsyncSearch`. */
export function searchableSelectServerSearch(): ReactNode {
  const [value, setValue] = React.useState<{ id: string; name: string } | null>(
    null,
  );
  const search = useAsyncSearch<{ id: string; name: string }>(
    (query, { cursor, signal }) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          const matches = OWNERS.filter((o) =>
            o.name.toLowerCase().includes(query.trim().toLowerCase()),
          );
          const start = Number(cursor ?? 0);
          resolve({
            items: matches.slice(start, start + 4),
            nextCursor: start + 4 < matches.length ? String(start + 4) : null,
          });
        }, 1200);
        signal.addEventListener("abort", () => {
          clearTimeout(timer);
          reject(new DOMException("aborted", "AbortError"));
        });
      }),
  );
  return (
    <Wrapper>
      <div className="w-full max-w-xs">
        <SearchableSelect
          remote
          items={search.items}
          onSearchChange={search.onSearchChange}
          loading={search.loading}
          settled={search.settled}
          error={search.error}
          loadMore={search.loadMore}
          leadingItems={[{ id: "me", name: "Me" }]}
          value={value}
          onValueChange={setValue}
          itemToKey={(o) => o.id}
          itemToStringLabel={(o) => o.name}
          isItemEqualToValue={(a, b) => a.id === b.id}
          renderItem={(o) => o.name}
          searchLabel="Search people"
          placeholder="Assign to"
          aria-label="Owner"
        />
      </div>
    </Wrapper>
  );
}

/** Several values, a description line, and a disabled option that says why. */
export function searchableSelectMultiple(): ReactNode {
  const [value, setValue] = React.useState<Repo[]>([REPOS[0]!]);
  return (
    <Wrapper>
      <div className="w-full max-w-xs">
        <SearchableSelect<Repo, true>
          multiple
          items={REPOS}
          value={value}
          onValueChange={setValue}
          itemToKey={(r) => r.id}
          itemToStringLabel={(r) => r.name}
          isItemEqualToValue={(a, b) => a.id === b.id}
          itemToDescription={(r) => r.owner}
          itemToDisabledReason={(r) =>
            r.id === "docs" ? "Archived — read only" : undefined
          }
          renderItem={(r) => r.name}
          searchLabel="Search repositories"
          placeholder="Select repositories"
          aria-label="Repositories"
        />
      </div>
    </Wrapper>
  );
}

/** Select all — a first row that selects every option, or clears them all; mixed while some are. */
export function searchableSelectSelectAll(): ReactNode {
  const [value, setValue] = React.useState<Repo[]>([REPOS[1]!]);
  return (
    <Wrapper>
      <div className="w-full max-w-xs">
        <SearchableSelect<Repo, true>
          multiple
          items={REPOS}
          value={value}
          onValueChange={setValue}
          itemToKey={(r) => r.id}
          itemToStringLabel={(r) => r.name}
          selectAll={{ label: (n) => `All ${n} repositories` }}
          searchLabel="Search repositories"
          placeholder="Select repositories"
          aria-label="Repositories"
        />
      </div>
    </Wrapper>
  );
}

interface Tag {
  id: string;
  name: string;
}

/**
 * Add an option — type a name no option has and the list ends with "Add “name”"; Enter (or a
 * click) adds it and selects it.
 */
export function searchableSelectCreate(): ReactNode {
  const [tags, setTags] = React.useState<Tag[]>([
    { id: "urgent", name: "Urgent" },
    { id: "review", name: "Needs review" },
  ]);
  const [value, setValue] = React.useState<Tag[]>([]);
  return (
    <Wrapper>
      <div className="w-full max-w-xs">
        <SearchableSelect<Tag, true>
          multiple
          items={tags}
          value={value}
          onValueChange={setValue}
          itemToKey={(tag) => tag.id}
          itemToStringLabel={(tag) => tag.name}
          onCreateOption={async (name) => {
            const tag = { id: name.toLowerCase(), name };
            setTags((all) => [...all, tag]);
            return tag;
          }}
          searchLabel="Search or add a tag"
          placeholder="Select tags"
          aria-label="Tags"
        />
      </div>
    </Wrapper>
  );
}

interface Member extends Person {
  id: string;
  email: string;
}

const MEMBERS: Member[] = [
  { id: "asha", name: "Asha Rao", email: "asha@acme.com", hue: "blue" },
  {
    id: "dev",
    name: "Dev Menon",
    email: "dev@acme.com",
    hue: "green",
    image: "/preview/avatar-2.svg",
  },
  { id: "lena", name: "Lena Ortiz", email: "lena@acme.com", hue: "purple" },
  { id: "yuki", name: "Yuki Tan", email: "yuki@acme.com", hue: "orange" },
];

/**
 * People — `itemToSecondaryLabel` gives each row the email line, and `itemToAvatar` leads each row
 * (and the selected value on the trigger) with the person's avatar: the photo, else initials on
 * their hue.
 */
export function searchableSelectPeople(): ReactNode {
  const [value, setValue] = React.useState<Member | null>(MEMBERS[0]!);
  return (
    <Wrapper>
      <div className="w-full max-w-72">
        <SearchableSelect<Member>
          items={MEMBERS}
          value={value}
          onValueChange={setValue}
          itemToKey={(p) => p.id}
          itemToStringLabel={(p) => p.name}
          itemToSecondaryLabel={(p) => p.email}
          itemToAvatar={(p) => p}
          placeholder="Assign someone"
          searchLabel="Search people"
        />
      </div>
    </Wrapper>
  );
}

interface Product {
  id: string;
  name: string;
}

/** Product names as people enter them: long, and differing only at the end. */
const PRODUCTS: Product[] = [
  {
    id: "pearl-nd",
    name: "Alpha Trimless 73 Standard 8 W Ra>80 3000K 36° White Pearl black Non-dimmable",
  },
  {
    id: "pearl-dali",
    name: "Alpha Trimless 73 Standard 8 W Ra>80 3000K 36° White Pearl black DALI dimmable",
  },
  { id: "sku", name: "ALPHA-TRIMLESS-73-STD-8W-RA80-3000K-36D-WPB-ND-REV2" },
];

/**
 * API-35: `wrap` shows the whole value. The first trigger keeps the default single line and cuts the
 * name off; the second grows a line at a time, and its options wrap in the list too.
 */
export function searchableSelectWrap(): ReactNode {
  const [cut, setCut] = React.useState<Product | null>(PRODUCTS[0]!);
  const [whole, setWhole] = React.useState<Product | null>(PRODUCTS[0]!);
  return (
    <Wrapper className="flex-col items-stretch gap-6">
      <Field className="w-full max-w-72">
        <FieldLabel>Made from (default)</FieldLabel>
        <SearchableSelect<Product>
          items={PRODUCTS}
          value={cut}
          onValueChange={setCut}
          itemToKey={(p) => p.id}
          itemToStringLabel={(p) => p.name}
          searchLabel="Search products"
          placeholder="Choose a product"
        />
      </Field>
      <Field className="w-full max-w-72">
        <FieldLabel>Made from (wrap)</FieldLabel>
        <SearchableSelect<Product>
          items={PRODUCTS}
          value={whole}
          onValueChange={setWhole}
          itemToKey={(p) => p.id}
          itemToStringLabel={(p) => p.name}
          searchLabel="Search products"
          placeholder="Choose a product"
          wrap
        />
      </Field>
    </Wrapper>
  );
}

/** Every pick shown in full (`wrap`): a form's question, where the answer is the point. */
export function searchableSelectMultipleWrap(): ReactNode {
  const [value, setValue] = React.useState<Repo[]>(REPOS.slice(0, 3));
  return (
    <Wrapper>
      <div className="w-full max-w-xs">
        <SearchableSelect<Repo, true>
          multiple
          wrap
          clearable
          items={REPOS}
          value={value}
          onValueChange={setValue}
          itemToKey={(r) => r.id}
          itemToStringLabel={(r) => r.name}
          isItemEqualToValue={(a, b) => a.id === b.id}
          searchLabel="Search repositories"
          placeholder="Select repositories"
          aria-label="Repositories"
        />
      </div>
    </Wrapper>
  );
}

const rows = (n: number): Repo[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `repo-${i + 1}`,
    name: `Repository ${i + 1}`,
    owner: "team",
  }));

/**
 * TBH-7, the dropdown standard: 3 rows (no search), 10 rows (search from 9, ten whole rows, no
 * scroll), 50 rows (ten whole rows, then it scrolls), loading (ten rows' height) and a failed load.
 */
export function searchableSelectRowCounts(): ReactNode {
  const [failed, setFailed] = React.useState(true);
  const picker = (
    label: string,
    items: Repo[],
    extra?: Partial<React.ComponentProps<typeof SearchableSelect<Repo>>>,
  ) => (
    <div className="w-56">
      <SearchableSelect<Repo>
        items={items}
        isItemEqualToValue={(a, b) => a.id === b.id}
        itemToKey={(repo) => repo.id}
        itemToStringLabel={(repo) => repo.name}
        renderItem={(repo) => repo.name}
        placeholder={label}
        searchLabel="Search repositories"
        searchPlaceholder="Search repositories"
        emptyMessage="No repositories match"
        {...extra}
      />
    </div>
  );
  return (
    <Wrapper className="flex-wrap gap-3">
      {picker("3 rows", rows(3))}
      {picker("10 rows", rows(10))}
      {picker("50 rows", rows(50))}
      {picker("Loading", [], { loading: true })}
      {picker("Load failed", failed ? [] : rows(3), {
        error: failed ? "Couldn't load repositories" : undefined,
        onRetry: () => setFailed(false),
      })}
    </Wrapper>
  );
}
