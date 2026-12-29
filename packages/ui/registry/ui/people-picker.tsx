// @vegastack people-picker@0.223.1 sha256-rNWebwLEw0FhB2MqactQauxv8DFfElzra2+M+lXhItU=

"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn, FLOATING, mergeRefs } from "@vegastack/design";
import { fieldTriggerClasses } from "@/lib/field-trigger";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandActions,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  PanelList,
  PanelSearch,
  PanelSearchField,
} from "@/components/ui/panel-search";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { MembersStack } from "@/components/ui/members-stack";
import {
  agentOf,
  NoNameCards,
  AgentName,
  PersonName,
} from "@/components/ui/person-hover-card";
import { PersonOption } from "@/components/ui/select";
import { plainAgentName, plainName } from "@/lib/person-name";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAsyncSearch,
  type AsyncSearchLoader,
} from "@/components/ui/use-async-search";
import { IconTile } from "@/components/ui/icon-tile";

/* ------------------------------------------------------------------------------------------------
 * PeoplePicker — the ONE picker for people and groups. Every surface that chooses a person (an
 * assignee, an owner, a manager, a filter) or several people and groups (members of a group or a
 * space, a share invite) composes it, so a row reads the same everywhere: the avatar on the left,
 * the name (with "(you)" for the viewer), then their first group and email ("Sales ·
 * asha@acme.com"), a description, or "Group · N people" in a smaller truncated line, so two people
 * with the same name read apart. An agent (`kind: "agent"`) is its face, its name (`AgentName`)
 * and what it does; a picker that offers both lists them under "Agents" then "People"
 * (`PEOPLE_AND_AGENTS_GROUPS`), so the same picker lists a member's agents; an option it may not
 * take shows why (`disabledReason`) and can't be picked. Three hosts share the rows, the search and the loading skeleton:
 *
 * - `PeoplePicker` — a field: its own trigger (one height per size, the same as `Button` and
 *   `Select`, so it sits flush beside them) over a popover, single or `multiple`.
 * - `PeoplePickerContent` — the popover body alone, for a trigger the host owns (a record pill).
 * - `PeoplePickerMenu` — the same list inside a `DropdownMenu` submenu ("Assign ›").
 *
 * Only active people are listed: an option with `active: false` (invited and not yet joined) or
 * `status: "inactive"` (left the workspace) is left out unless the host passes `includeInactive`,
 * which then badges it. The host's
 * `search` should leave them out too — this is the second line, not the first.
 * ----------------------------------------------------------------------------------------------*/

/**
 * The two headings of a picker that offers agents and people, in their order: pass it as
 * `groupOrder` and give each option its `group` from it.
 */
export const PEOPLE_AND_AGENTS_GROUPS = ["Agents", "People"] as const;

/** A person or group offered by `PeoplePicker`. */
export interface PeoplePickerOption extends Person {
  /** A stable id, unique across people and groups. */
  id: string;
  /**
   * The muted second line instead of the group and email — a role; an agent's "what it does". A
   * group without one reads "Group · N people" from `memberCount`.
   * @default undefined
   */
  description?: string | null;
  /** A group's size, for its "Group · N people" line. @default undefined */
  memberCount?: number | null;
  /**
   * `false` for someone who cannot be chosen — deactivated, or invited and not yet joined. Left
   * out of the list unless `includeInactive`.
   * @default true
   */
  active?: boolean;
  /**
   * An icon in the avatar's place, for an option that is not a person ("Unassigned" in a filter).
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Why this option can't be picked ("Read only — can't be added"): it is listed, disabled,
   * with the reason as its second line.
   * @default undefined
   */
  disabledReason?: string | null;
  /**
   * A caution that does not stop the pick ("Can't see this space yet"): its second line, in the
   * warning ink, in place of the email or description. The host handles what picking it means.
   * @default undefined
   */
  hint?: string | null;
  /**
   * One more sentence under the second line ("Usually starts within 2 minutes"), muted unless
   * `noteTone` says otherwise. It never stops the pick, and a disabled option shows only its
   * reason.
   * @default undefined
   */
  note?: string | null;
  /** The note's ink: `"warning"` when it is a caution. @default "default" */
  noteTone?: "default" | "warning";
  /**
   * The heading this option is listed under ("People", "Agents"); options without one lead,
   * under `heading`. Groups follow `groupOrder`, else the order they first appear in.
   * @default undefined
   */
  group?: string | null;
}

/** A static footer action under the results — "Assign to me", "Unassign". */
export interface PeoplePickerAction {
  /** The action's label. */
  label: string;
  /** A leading icon. @default undefined */
  icon?: React.ReactNode;
  /** Disable the action when it would do nothing (already assigned to you). @default false */
  disabled?: boolean;
  /** Runs the action; a `PeoplePicker` closes after it. */
  onSelect: () => void;
}

/** Finds people (and groups) for a query, one keyset page at a time — `useAsyncSearch`'s loader. */
export type PeoplePickerSearch = AsyncSearchLoader<PeoplePickerOption>;

/** The list props every host shares. */
export interface PeoplePickerListProps {
  /**
   * Finds people and groups for the typed query (`""` on open), debounced and race-safe; return
   * `nextCursor` to page on scroll. Leave out anyone who cannot be chosen.
   * @default undefined
   */
  search?: PeoplePickerSearch;
  /**
   * A fixed list instead of `search`, filtered here by name, email and description.
   * @default undefined
   */
  options?: readonly PeoplePickerOption[];
  /**
   * Options always listed first and never filtered out — "Unassigned" in a filter. Give each an
   * `icon`.
   * @default []
   */
  leadingOptions?: readonly PeoplePickerOption[];
  /** Ids shown with a check (the current choice). @default [] */
  selected?: readonly string[];
  /** Ids never offered (a member cannot manage themselves). @default [] */
  exclude?: readonly string[];
  /** The viewer's id: their row reads "(you)" and is listed first. @default undefined */
  viewerId?: string | null;
  /** List people with `active: false`, badged "Inactive". @default false */
  includeInactive?: boolean;
  /** Static actions in the footer under the results. @default [] */
  actions?: readonly PeoplePickerAction[];
  /** The search field's placeholder and accessible name. @default "Search people" */
  searchPlaceholder?: string;
  /**
   * The search text the list starts from instead of `""` — the character that opened a cell
   * editor (type-to-edit). `PeoplePicker` also opens with it, once, on mount.
   * @default undefined
   */
  defaultSearch?: string;
  /** Shown when nothing matches. @default "No people found" */
  emptyText?: string;
  /** A label over the rows without a `group` ("Your agents"). @default undefined */
  heading?: string;
  /**
   * The order of the options' `group` headings; a group not named here follows them, in the order
   * it first appears. Give it with `search`: results page in, and a group's first row can move.
   * @default []
   */
  groupOrder?: readonly string[];
  /** The viewer's marker after their name. @default "(you)" */
  youLabel?: string;
  /** A group's second line. @default (n) => `Group · ${n} ${n === 1 ? "person" : "people"}` */
  groupLabel?: (memberCount: number) => string;
  /** The badge on an inactive person (with `includeInactive`). @default "Inactive" */
  inactiveLabel?: string;
}

const defaultGroupLabel = (n: number) =>
  `Group · ${n} ${n === 1 ? "person" : "people"}`;

/** Someone who can't be chosen: invited and not yet joined, or left the workspace. */
const inactive = (o: PeoplePickerOption) =>
  o.active === false || o.status === "inactive";

const SKELETON_ROWS = 6;

/**
 * The rows in their headed groups: ungrouped rows first, under `heading`, then each `group` in
 * `groupOrder`, then any other group in the order it first appears. Rows keep their order inside
 * a group.
 */
function groupRows(
  rows: readonly PeoplePickerOption[],
  heading: string | undefined,
  groupOrder: readonly string[] = [],
): { heading: string | undefined; rows: PeoplePickerOption[] }[] {
  const ungrouped: PeoplePickerOption[] = [];
  const groups = new Map<string, PeoplePickerOption[]>();
  for (const row of rows) {
    // A group named like `heading` is the same list, not a second one under the same words.
    if (!row.group || row.group === heading) {
      ungrouped.push(row);
      continue;
    }
    const list = groups.get(row.group);
    if (list) list.push(row);
    else groups.set(row.group, [row]);
  }
  const rank = (name: string) => {
    const i = groupOrder.indexOf(name);
    return i < 0 ? groupOrder.length : i;
  };
  // A stable sort: groups not in `groupOrder` keep the order they first appeared in.
  const named = [...groups.keys()].sort((a, b) => rank(a) - rank(b));
  return [
    ...(ungrouped.length ? [{ heading, rows: ungrouped }] : []),
    ...named.map((name) => ({ heading: name, rows: groups.get(name)! })),
  ];
}

/** Whether an option's own words hold the text typed (lower case). */
const says = (o: PeoplePickerOption, q: string) =>
  [
    o.name,
    o.email,
    o.description,
    o.forPerson?.name,
    ...(o.groups ?? []).map((g) => g.name),
  ].some((text) => (text ?? "").toLowerCase().includes(q));

/** The search, the rows and the paging behind every host. */
function usePeopleList(
  {
    search,
    options,
    leadingOptions = [],
    selected = [],
    exclude = [],
    viewerId,
    includeInactive = false,
    defaultSearch = "",
  }: PeoplePickerListProps,
  pinned: readonly PeoplePickerOption[] = [],
) {
  const remote = useAsyncSearch<PeoplePickerOption>(
    search ?? (() => Promise.resolve({ items: [] })),
    { enabled: search !== undefined, initialQuery: defaultSearch },
  );
  const [localQuery, setLocalQuery] = React.useState(defaultSearch);
  // The first request starts in an effect: until it has run, the list is loading, not empty.
  const [started, setStarted] = React.useState(false);
  if (remote.loading && !started) setStarted(true);
  const query = search ? remote.query : localQuery;
  const rows = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = search
      ? remote.items
      : (options ?? []).filter((o) => !q || says(o, q));
    const skip = new Set(exclude);
    const seen = new Set<string>();
    // A pinned choice sits under the heading its search result has, however the host stored it.
    const groupOf = new Map(found.map((o) => [o.id, o.group]));
    // The current choice leads while nothing is typed, so a chosen row is always there to untick.
    const list = [...leadingOptions, ...(q ? [] : pinned), ...found]
      .filter((o) => {
        if (seen.has(o.id) || skip.has(o.id)) return false;
        if (inactive(o) && !includeInactive) return false;
        seen.add(o.id);
        return true;
      })
      .map((o) => (groupOf.has(o.id) ? { ...o, group: groupOf.get(o.id) } : o));
    if (!viewerId || q) return list;
    const me = list.findIndex((o) => o.id === viewerId);
    if (me < 0) return list;
    // The viewer leads the people, after the leading options.
    const at = list.findIndex(
      (o) => !leadingOptions.some((l) => l.id === o.id),
    );
    if (me <= at) return list;
    const rest = list.filter((_, i) => i !== me);
    return [...rest.slice(0, at), list[me]!, ...rest.slice(at)];
  }, [
    leadingOptions,
    query,
    search,
    remote.items,
    options,
    exclude,
    pinned,
    includeInactive,
    viewerId,
  ]);
  return {
    rows,
    query,
    onSearchChange: search ? remote.onSearchChange : setLocalQuery,
    // Skeleton rows only while nothing is listed yet; a search over shown rows keeps them.
    loading:
      Boolean(search) &&
      (remote.loading || (!started && !remote.error)) &&
      rows.length === 0,
    // The rows answer what is typed.
    settled: !search || remote.settled,
    error: search ? remote.error : undefined,
    loadMore: remote.loadMore,
    checked: new Set(selected),
  };
}

/**
 * One row: a person's avatar, name (+ "(you)"), then their first group and email; an agent's face,
 * name and what it does; a group's tile, name and size; a project's tile, name and `description`.
 */
function PeoplePickerRow({
  option,
  checked = false,
  viewerId,
  youLabel = "(you)",
  groupLabel = defaultGroupLabel,
  inactiveLabel = "Inactive",
}: {
  option: PeoplePickerOption;
  /** The row is part of the choice: screen readers hear it (cmdk's aria-selected is the cursor). */
  checked?: boolean;
} & Pick<
  PeoplePickerListProps,
  "viewerId" | "youLabel" | "groupLabel" | "inactiveLabel"
>) {
  const group = option.kind === "team";
  const project = option.kind === "project";
  const agent = option.kind === "agent";
  const hint =
    !option.disabledReason && option.hint ? (
      <span data-slot="people-picker-hint" className="text-warning-text">
        {option.hint}
      </span>
    ) : null;
  const secondary =
    option.disabledReason ||
    hint ||
    (option.description ??
      (group
        ? option.memberCount != null
          ? groupLabel(option.memberCount)
          : null
        : agent || project
          ? null
          : [
              option.groups?.[0]?.name,
              option.email && option.email !== option.name
                ? option.email
                : null,
            ]
              .filter(Boolean)
              .join(" · ") || null));
  const note =
    !option.disabledReason && option.note ? (
      <span
        data-slot="people-picker-note"
        data-tone={option.noteTone ?? "default"}
        className={cn(
          // A sentence someone decides on: it wraps rather than losing its end.
          "block whitespace-normal",
          option.noteTone === "warning" && "text-warning-text",
        )}
      >
        {option.note}
      </span>
    ) : null;
  return (
    <PersonOption
      avatar={
        option.icon ? (
          <IconTile
            data-slot="people-picker-icon"
            icon={option.icon}
            size={24}
          />
        ) : (
          <PersonAvatar person={option} aria-hidden />
        )
      }
      name={
        // The row is the action: its names are text, with no card of their own.
        <NoNameCards>
          {agent ? (
            <AgentName agent={agentOf(option)} variant="row" />
          ) : (
            <PersonName
              person={{ ...option, status: "active" }}
              variant="row"
            />
          )}
          {option.id === viewerId && !group && !project ? (
            <>
              {" "}
              <span
                data-slot="people-picker-you"
                className="text-muted-foreground"
              >
                {youLabel}
              </span>
            </>
          ) : null}
          {checked ? <span className="sr-only">, selected</span> : null}
        </NoNameCards>
      }
      email={
        note ? (
          <>
            {secondary ? (
              <span className="block truncate">{secondary}</span>
            ) : null}
            {note}
          </>
        ) : (
          (secondary ?? undefined)
        )
      }
      badge={inactive(option) ? inactiveLabel : option.badge}
    />
  );
}

/** The loading state: skeleton rows the shape of a person row, never a spinner. */
function PeoplePickerSkeleton({ rows = SKELETON_ROWS }: { rows?: number }) {
  return (
    <div
      aria-hidden
      data-slot="people-picker-skeleton"
      className="flex flex-col in-data-[slot=popover-positioner]:px-1.25 only:in-data-[slot=popover-positioner]:pt-1.25"
    >
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="flex h-12 shrink-0 items-center gap-2 px-2 pointer-coarse:px-3"
        >
          <Skeleton className="size-6 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className={cn("h-3", i % 2 ? "w-24" : "w-32")} />
            <Skeleton className="h-2.5 w-40 max-w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

type Paging = { hasMore: boolean; loading?: boolean; onLoadMore: () => void };

/**
 * Pages on scroll: the next page loads as the list nears its end — and at once while the list
 * does not fill its box (a page the host's `exclude` emptied), so every page stays reachable.
 */
function usePaging(paging: Paging, error: unknown, rows: number) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const near = (el: HTMLElement) =>
    el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  const ready = paging.hasMore && !paging.loading && !error;
  React.useEffect(() => {
    if (ready && ref.current && near(ref.current)) paging.onLoadMore();
  }, [ready, rows, paging]);
  return {
    ref,
    onScroll: (event: React.UIEvent<HTMLElement>) => {
      if (ready && near(event.currentTarget)) paging.onLoadMore();
    },
  };
}

/** Under the rows: skeleton rows while the next page loads, or the failure with Try again. */
function PeoplePickerTail({
  paging,
  error,
  rows,
}: {
  paging: Paging;
  error: React.ReactNode | undefined;
  rows: number;
}) {
  if (error)
    return (
      <div
        role="alert"
        data-slot="people-picker-error"
        // Enter and Space on Try again are the button's, never the list's (cmdk picks on Enter).
        onKeyDown={(event) => event.stopPropagation()}
        className="flex items-center justify-between gap-2 px-2 py-1.5 text-sm"
      >
        <span className="min-w-0 text-destructive-text">{error}</span>
        <Button
          type="button"
          size="xs"
          variant="outline"
          onClick={paging.onLoadMore}
        >
          Try again
        </Button>
      </div>
    );
  return paging.loading && rows > 0 ? <PeoplePickerSkeleton rows={2} /> : null;
}

/** What a footer action's `cmdk` value starts with: no person's id does. */
const ACTION_VALUE = "__people-picker-action";

/** Props for `PeoplePickerContent`. */
export interface PeoplePickerContentProps extends PeoplePickerListProps {
  /** Called with the picked person or group. */
  onSelect: (option: PeoplePickerOption) => void;
  /**
   * Chosen options listed first while nothing is typed (a multiple choice) — first in their group
   * when options are grouped. @default []
   */
  pinned?: readonly PeoplePickerOption[];
  /** Classes for the `Command` root. @default undefined */
  className?: string;
}

/**
 * `PeoplePickerContent` — the picker's popover body for a trigger the host owns: a search field,
 * the person and group rows (skeleton rows while the first page loads), paging on scroll, and a
 * footer of `actions`. Put it in a `PopoverContent` with no padding (`p-0`, `w-72`).
 *
 * @example
 * <Popover>
 *   <PopoverTrigger render={<RecordChip person={assignee} placeholder="Unassigned" />} />
 *   <PopoverContent className="w-72 p-0">
 *     <PeoplePickerContent
 *       search={searchMembers}
 *       selected={assignee ? [assignee.id] : []}
 *       viewerId={me.id}
 *       actions={[{ label: "Assign to me", icon: <UserCheck />, onSelect: assignMe }]}
 *       onSelect={assign}
 *     />
 *   </PopoverContent>
 * </Popover>
 */
export function PeoplePickerContent({
  onSelect,
  pinned,
  className,
  actions = [],
  searchPlaceholder = "Search people",
  emptyText = "No people found",
  heading,
  ...list
}: PeoplePickerContentProps) {
  const {
    rows,
    query,
    onSearchChange,
    loading,
    settled,
    error,
    loadMore,
    checked,
  } = usePeopleList(list, pinned);
  const field = React.useRef<HTMLInputElement>(null);
  const groups = groupRows(rows, heading, list.groupOrder);
  const q = query.trim().toLowerCase();
  // The first row as drawn that answers the words typed. A leading option ("Me") is always listed,
  // so once something is typed it counts only when its own words match. So does everyone while a
  // search runs: the rows still listed answer the words before it.
  const first = groups
    .flatMap((group) => group.rows)
    .find(
      (row) =>
        !row.disabledReason &&
        (!q ||
          says(row, q) ||
          (settled &&
            !list.leadingOptions?.some((leading) => leading.id === row.id))),
    );
  // The cursor stands on that row until the reader moves it, by a key or the pointer.
  const [moved, setMoved] = React.useState<string | null>(null);
  // True only while the reader's own key or pointer is being handled: the list falls back to its
  // first row by itself as well, and that move isn't theirs.
  const moving = React.useRef(false);
  const move = () => {
    moving.current = true;
    setTimeout(() => (moving.current = false));
  };
  const kept =
    moved !== null &&
    (moved.startsWith(ACTION_VALUE) || rows.some((row) => row.id === moved));
  const cursor = kept ? moved : (first?.id ?? "");
  // The list keeps a cursor of its own and reads ours only when it changes. A space, which it
  // trims, changes it, so a move of its own is taken back. Counted, as it can move twice at once.
  const [nudge, setNudge] = React.useState(0);
  // Enter typed right after a name waits for the people it finds, also when an arrow or the pointer
  // went over the rows still listed. It then takes the row the cursor is on. Anything else the
  // reader does, or a search that fails, lets it go.
  const awaiting = React.useRef(false);
  React.useEffect(() => {
    const drop = () => (awaiting.current = false);
    document.addEventListener("pointerdown", drop, true);
    return () => document.removeEventListener("pointerdown", drop, true);
  }, []);
  React.useEffect(() => {
    if (!awaiting.current || (!settled && !error)) return;
    awaiting.current = false;
    const found = rows.find((row) => row.id === cursor && !row.disabledReason);
    if (settled && found && document.activeElement === field.current)
      onSelect(found);
  });
  const paging = usePaging(loadMore, error, rows.length);
  // A host that loads this list only when its popover opens gets it around the moment the popover
  // takes the focus: after it, or just before it (a warm chunk), when the popover has already
  // settled on its own frame. Either way the focus moves on to the search field, once, so the
  // first words typed aren't lost. Not on touch, where it would raise the keyboard.
  React.useEffect(() => {
    const input = field.current;
    if (!input || window.matchMedia("(pointer: coarse)").matches) return;
    const stop = () => {
      document.removeEventListener("focusin", take);
      document.removeEventListener("pointerdown", stop, true);
    };
    const take = () => {
      const holder = document.activeElement;
      if (holder === document.body || !holder?.contains(input)) return;
      stop();
      if (holder !== input) input.focus({ preventScroll: true });
    };
    document.addEventListener("focusin", take);
    // Once the person presses something, the focus is theirs.
    document.addEventListener("pointerdown", stop, true);
    take();
    return stop;
  }, []);
  return (
    <Command
      shouldFilter={false}
      value={cursor + " ".repeat(nudge)}
      onValueChange={(next) => {
        if (moving.current) setMoved(next);
        else if (next !== cursor) setNudge((was) => (was + 1) % 3);
      }}
      onPointerMoveCapture={move}
      onKeyDownCapture={(event) => {
        awaiting.current = false;
        if (event.key !== "Enter") return move();
        if (
          settled ||
          (kept && (!q || moved.startsWith(ACTION_VALUE))) ||
          event.nativeEvent.isComposing ||
          // Safari's Enter that ends a composition.
          event.keyCode === 229 ||
          event.target !== field.current
        )
          return;
        event.preventDefault();
        event.stopPropagation();
        awaiting.current = q !== "" && !error;
      }}
      data-slot="people-picker-content"
      className={className}
    >
      <CommandInput
        ref={field}
        placeholder={searchPlaceholder}
        aria-label={searchPlaceholder}
        value={query}
        onValueChange={(next) => {
          awaiting.current = false;
          moving.current = false;
          setMoved(null);
          onSearchChange(next);
        }}
      />
      <CommandList
        ref={paging.ref}
        aria-busy={loading || loadMore.loading || undefined}
        onScroll={paging.onScroll}
      >
        {loading ? (
          <PeoplePickerSkeleton />
        ) : error ? null : (
          <CommandEmpty>{emptyText}</CommandEmpty>
        )}
        {groups.map((group, i) => (
          <CommandGroup
            key={group.heading ?? `__group-${i}`}
            heading={group.heading}
          >
            {group.rows.map((option) => (
              <CommandItem
                key={option.id}
                value={option.id}
                data-slot="people-picker-item"
                data-kind={option.kind ?? "person"}
                data-checked={checked.has(option.id) ? "true" : "false"}
                disabled={!!option.disabledReason}
                onSelect={() => onSelect(option)}
              >
                <PeoplePickerRow
                  option={option}
                  checked={checked.has(option.id)}
                  {...list}
                />
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        <PeoplePickerTail paging={loadMore} error={error} rows={rows.length} />
        {actions.length > 0 ? (
          <CommandActions>
            {actions.map((action) => (
              <CommandItem
                key={action.label}
                value={`${ACTION_VALUE} ${action.label}`}
                disabled={action.disabled}
                onSelect={action.onSelect}
              >
                {action.icon}
                {action.label}
              </CommandItem>
            ))}
          </CommandActions>
        ) : null}
      </CommandList>
    </Command>
  );
}

/** Props for `PeoplePickerMenu`. */
export interface PeoplePickerMenuProps extends Omit<
  PeoplePickerListProps,
  "actions"
> {
  /** Called with the picked person or group; the menu closes. */
  onSelect: (option: PeoplePickerOption) => void;
}

/**
 * `PeoplePickerMenu` — the picker inside a `DropdownMenu` submenu (a row action's `submenu`,
 * "Assign ›"): the same search, rows and skeleton as menu items. Its footer actions are the row
 * action's `items`, which the menu renders under the list.
 *
 * @example
 * { label: "Assign", submenu: <PeoplePickerMenu search={searchMembers} onSelect={assign} />, items: [assignToMe, unassign] }
 */
export function PeoplePickerMenu({
  onSelect,
  searchPlaceholder = "Search people",
  emptyText = "No people found",
  heading,
  ...list
}: PeoplePickerMenuProps) {
  const { rows, query, onSearchChange, loading, error, loadMore, checked } =
    usePeopleList(list);
  const paging = usePaging(loadMore, error, rows.length);
  const item = (option: PeoplePickerOption) => (
    <DropdownMenuItem
      key={option.id}
      data-slot="people-picker-item"
      data-kind={option.kind ?? "person"}
      disabled={checked.has(option.id) || !!option.disabledReason}
      onClick={() => onSelect(option)}
    >
      <PeoplePickerRow
        option={option}
        checked={checked.has(option.id)}
        {...list}
      />
    </DropdownMenuItem>
  );
  return (
    <>
      <PanelSearch>
        <PanelSearchField
          aria-label={searchPlaceholder}
          placeholder={searchPlaceholder}
          value={query}
          onChange={(event) => onSearchChange(event.currentTarget.value)}
          // Typing stays in the field; the menu's typeahead would otherwise take the keys.
          onKeyDown={(event) => {
            if (!["ArrowDown", "ArrowUp", "Escape", "Tab"].includes(event.key))
              event.stopPropagation();
          }}
        />
      </PanelSearch>
      <PanelList
        data-slot="people-picker-menu"
        ref={paging.ref}
        aria-busy={loading || loadMore.loading || undefined}
        onScroll={paging.onScroll}
      >
        {loading ? <PeoplePickerSkeleton /> : null}
        {groupRows(rows, heading, list.groupOrder).map((group, i) =>
          group.heading ? (
            <DropdownMenuGroup key={group.heading}>
              <DropdownMenuLabel>{group.heading}</DropdownMenuLabel>
              {group.rows.map(item)}
            </DropdownMenuGroup>
          ) : (
            <React.Fragment key={`__group-${i}`}>
              {group.rows.map(item)}
            </React.Fragment>
          ),
        )}
        {!loading && !error && rows.length === 0 ? (
          <p className="px-2 py-1.5 text-sm text-muted-foreground">
            {emptyText}
          </p>
        ) : null}
        <PeoplePickerTail paging={loadMore} error={error} rows={rows.length} />
      </PanelList>
    </>
  );
}

/** The selection type: one option (or `null`), or an array with `multiple`. */
export type PeoplePickerValue<Multiple extends boolean | undefined> =
  Multiple extends true ? PeoplePickerOption[] : PeoplePickerOption | null;

/** Props for `PeoplePicker`. */
export interface PeoplePickerProps<
  Multiple extends boolean | undefined = false,
> extends PeoplePickerListProps {
  /**
   * Choose several people and groups: rows toggle, the popover stays open, and the trigger reads
   * the chosen names.
   * @default false
   */
  multiple?: Multiple;
  /** The chosen option — or options, with `multiple` (controlled). */
  value: PeoplePickerValue<Multiple>;
  /** Called with the new choice. */
  onValueChange: (value: PeoplePickerValue<Multiple>) => void;
  /**
   * The trigger's height — the same as `Button` and `Select` at each size, so a picker sits flush
   * in a row with them ("Add people… | Can edit | Add").
   * @default "default"
   */
  size?: "sm" | "default" | "lg";
  /** `ghost` is the inline trigger: no border at rest. @default "outline" */
  variant?: "outline" | "ghost";
  /**
   * Draw the up and down arrows at the trigger's end. Off, it reads as a plain field to add to:
   * "Add people, a space or everyone" at the top of a Share dialog.
   * @default true
   */
  showChevron?: boolean;
  /** The trigger's text while nothing is chosen. @default "Select a person", or "Add people…" with `multiple` */
  placeholder?: string;
  /** Disable the trigger. @default false */
  disabled?: boolean;
  /** Open state (controlled). @default undefined */
  open?: boolean;
  /** Called when the popover opens or closes. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** The trigger's id, for a `<label htmlFor>`. @default undefined */
  id?: string;
  /** The trigger's accessible name when no label names it. @default the placeholder or the choice */
  "aria-label"?: string;
  /** Mark the trigger invalid. @default undefined */
  "aria-invalid"?: boolean;
  /** Ids of elements that describe the trigger. @default undefined */
  "aria-describedby"?: string;
  /** Popover alignment against the trigger. @default "start" */
  align?: "start" | "center" | "end";
  /** Classes for the trigger. @default undefined */
  className?: string;
  /** Classes for the popover. @default undefined */
  contentClassName?: string;
  /** Ref to the trigger button. @default undefined */
  ref?: React.Ref<HTMLButtonElement>;
}

/** The overlays a picker can sit in whose footers it keeps clear of. */
const OVERLAY_DIALOG = '[role="dialog"], [role="alertdialog"]';

/** The footers of the overlays a picker can sit in: their actions (Add, Save) must stay reachable. */
const OVERLAY_FOOTER =
  '[data-slot="dialog-footer"], [data-slot="alert-dialog-footer"], [data-slot="drawer-footer"]';

/**
 * A-104: how far the popover must stay above the bottom of the window so it never covers the
 * footer of the dialog the trigger sits in — `null` outside a dialog, or when the footer is not
 * below the trigger.
 */
function footerClearance(trigger: HTMLElement | null): number | null {
  const dialog = trigger?.closest(OVERLAY_DIALOG);
  if (!trigger || !dialog) return null;
  const footer = [...dialog.querySelectorAll<HTMLElement>(OVERLAY_FOOTER)].find(
    (el) => el.closest(OVERLAY_DIALOG) === dialog && !el.contains(trigger),
  );
  if (!footer) return null;
  const top = footer.getBoundingClientRect().top;
  if (top < trigger.getBoundingClientRect().bottom) return null;
  // The primitive's own edge padding (5px) kept between the popover and the footer too.
  return (
    Math.max(0, trigger.ownerDocument.documentElement.clientHeight - top) + 5
  );
}

/** "Asha Rao", "Asha Rao, Dev Menon", "Asha Rao, Dev Menon +2"; an agent "Scout, for Manoj". */
function namesOf(list: readonly PeoplePickerOption[]): string {
  const shown = list
    .slice(0, 2)
    .map((o) =>
      o.kind === "agent"
        ? plainAgentName(agentOf(o), o.forPerson)
        : plainName(o, list),
    )
    .join(", ");
  return list.length > 2 ? `${shown} +${list.length - 2}` : shown;
}

/**
 * `PeoplePicker` — choose a person, or several people and groups, from a searched list. The
 * trigger reads the choice with its avatar(s); the popover lists active people (and groups, when
 * `search` returns them) with the footer `actions`. Its height matches `Button` and `Select` at
 * every `size`.
 *
 * @example
 * const [owner, setOwner] = React.useState<PeoplePickerOption | null>(null);
 * <PeoplePicker value={owner} onValueChange={setOwner} search={searchMembers} viewerId={me.id} />
 *
 * @example
 * const [adding, setAdding] = React.useState<PeoplePickerOption[]>([]);
 * <PeoplePicker multiple value={adding} onValueChange={setAdding} search={searchPeopleAndTeams} />
 */
export function PeoplePicker<Multiple extends boolean | undefined = false>({
  multiple,
  value,
  onValueChange,
  size = "default",
  variant = "outline",
  showChevron = true,
  placeholder,
  disabled = false,
  open: openProp,
  onOpenChange,
  id,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  align = "start",
  className,
  contentClassName,
  ref,
  actions = [],
  defaultSearch,
  ...list
}: PeoplePickerProps<Multiple>) {
  const [openState, setOpenState] = React.useState(Boolean(defaultSearch));
  const open = openProp ?? openState;
  // The opening search applies to the first open only; a reopen starts empty.
  const [seed, setSeed] = React.useState(defaultSearch);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  const chosen: PeoplePickerOption[] = Array.isArray(value)
    ? value
    : value
      ? [value as PeoplePickerOption]
      : [];
  // The rows pinned on top are the choice as the popover opened, so a toggle never moves a row —
  // whoever opens it (the trigger, or a host's controlled `open`).
  const [pinned, setPinned] = React.useState<PeoplePickerOption[]>(() =>
    open ? chosen : [],
  );
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setPinned(chosen);
    else setSeed(undefined);
  }
  // A-104: in a dialog, the popover keeps clear of the dialog's footer — it opens on whichever side
  // of the trigger has more room above that footer (never sideways, over an Add beside it), and its
  // list scrolls inside the room it has. Outside a dialog it places as every popover does.
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const setTriggerRef = React.useMemo(
    () => mergeRefs<HTMLButtonElement>(triggerRef, ref),
    [ref],
  );
  const [clearance, setClearance] = React.useState<number | null>(null);
  // Live while open: the window resizing (a dialog recentres) or the dialog itself changing size
  // moves the footer, and the popover's room moves with it.
  React.useLayoutEffect(() => {
    const trigger = triggerRef.current;
    if (!open || !trigger) return;
    const update = () => setClearance(footerClearance(trigger));
    update();
    const dialog = trigger.closest(OVERLAY_DIALOG);
    const win = trigger.ownerDocument.defaultView;
    if (!dialog || !win) return;
    const observer = new win.ResizeObserver(update);
    observer.observe(dialog);
    win.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      win.removeEventListener("resize", update);
    };
  }, [open]);
  const text = placeholder ?? (multiple ? "Add people…" : "Select a person");
  const face = chosen.length > 0 ? namesOf(chosen) : text;

  const pick = (option: PeoplePickerOption) => {
    if (multiple) {
      const has = chosen.some((o) => o.id === option.id);
      onValueChange(
        (has
          ? chosen.filter((o) => o.id !== option.id)
          : [...chosen, option]) as PeoplePickerValue<Multiple>,
      );
      return;
    }
    setOpen(false);
    onValueChange(option as PeoplePickerValue<Multiple>);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            ref={setTriggerRef}
            id={id}
            variant="outline"
            size={size}
            aria-label={ariaLabel ?? (id ? undefined : face)}
            aria-invalid={ariaInvalid || undefined}
            aria-describedby={ariaDescribedBy}
            data-slot="people-picker"
            data-size={size}
            data-variant={variant}
            data-placeholder={chosen.length ? undefined : ""}
            className={cn(
              "min-w-0 justify-start gap-2 font-normal",
              size === "sm" && "text-sm",
              variant === "ghost"
                ? "w-fit border-transparent bg-transparent shadow-none hover:border-input dark:bg-transparent"
                : cn("w-full", fieldTriggerClasses),
              className,
            )}
          />
        }
      >
        {chosen.length > 0 ? (
          <MembersStack
            popover={false}
            people={chosen.slice(0, 3)}
            size={size === "sm" ? 20 : 24}
            className="shrink-0"
          />
        ) : null}
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-start",
            chosen.length === 0 && "text-muted-foreground",
          )}
        >
          {face}
        </span>
        {showChevron ? (
          <ChevronDown
            aria-hidden
            className="ms-auto -me-0.5 text-muted-foreground"
          />
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align={align}
        data-slot="people-picker-popover"
        {...(clearance === null
          ? {}
          : {
              collisionPadding: {
                top: FLOATING.collisionPadding,
                right: FLOATING.collisionPadding,
                left: FLOATING.collisionPadding,
                bottom: clearance,
              },
              collisionAvoidance: { side: "flip", fallbackAxisSide: "none" },
            })}
        className={cn(
          "w-(--anchor-width) max-w-(--available-width) min-w-72 gap-0 p-0",
          clearance !== null && "max-h-(--available-height)",
          contentClassName,
        )}
      >
        <PeoplePickerContent
          {...list}
          defaultSearch={seed}
          pinned={multiple ? pinned : []}
          selected={chosen.map((o) => o.id)}
          actions={actions.map((action) => ({
            ...action,
            onSelect: () => {
              setOpen(false);
              action.onSelect();
            },
          }))}
          onSelect={pick}
        />
      </PopoverContent>
    </Popover>
  );
}
