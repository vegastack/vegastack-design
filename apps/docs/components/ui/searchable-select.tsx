// @vegastack searchable-select@0.235.0 sha256-xZ4emjC/a+4Q/ApEk6uv83KzTJSZyllQ7jEkRJKlntc=

"use client";

import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { CheckIcon, ChevronDown, MinusIcon, SearchIcon, X } from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { fieldTriggerClasses } from "@/lib/field-trigger";
import {
  checkMarkClasses,
  panelSearchClasses,
  panelSearchFieldClasses,
} from "@/lib/panel-row";
import { useQuietFocus } from "@/lib/quiet-focus";
import {
  Combobox,
  ComboboxValue,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxStatus,
} from "@/components/ui/combobox";
import { Badge } from "@/components/ui/badge";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { Button } from "@/components/ui/button";
import { ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { LoadMore, type LoadMoreState } from "@/components/ui/load-more";
import { Spinner } from "@/components/ui/spinner";
import {
  Drawer,
  DrawerAction,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { layoutTierQuery } from "@/lib/page-layout";
import {
  LIST_SEARCH_FROM,
  OptionSkeletons,
  PersonOption,
  PickedChip,
  Select as PlainSelect,
  SelectContent as PlainSelectContent,
  SelectItem as PlainSelectItem,
  SelectTrigger as PlainSelectTrigger,
  SelectValue as PlainSelectValue,
  type PersonOptionProps,
} from "@/components/ui/select";

// Bundlers replace `process.env.NODE_ENV` at build time; declared here so consumers without
// @types/node still type-check the dev-only warning below.
declare const process: { env: { NODE_ENV?: string } };

const warned = new Set<string>();
/** Logs a development-only warning, once per message for the life of the page. */
function warnOnce(message: string) {
  if (process.env.NODE_ENV === "production" || warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

/* ------------------------------------------------------------------------------------------------
 * SearchableSelect — the ONE "Select-shaped Combobox" preset: a full-width trigger that reads like
 * a `Select`, a panel-search field inside the popup, a check on the selected row, and an optional
 * clear control. A data-fed picker (audit B8-02) composes it rather than restating the recipe.
 *
 * Three structural decisions worth knowing before changing anything here:
 *
 * 1. **Selection goes through Base UI's `value`/`onValueChange` and nothing else.** The previous
 *    region picker computed a toggle inside each item's `onClick` and left the root's
 *    `onValueChange` unwired, so keyboard Enter (which the ROOT handles) and a pointer click
 *    followed two different code paths. One path, or the two silently diverge.
 * 2. **The trigger is composed from `@base-ui/react/combobox`'s own `Combobox.Trigger`**, not our
 *    `ComboboxTrigger` wrapper: that wrapper always wraps its children in Base UI's
 *    `Combobox.Icon`, which is unconditionally `aria-hidden` (correct for an icon-only trigger,
 *    silently fatal for a text label).
 * 3. **The chevron and the clear control are SIBLINGS of the trigger, absolutely positioned inside
 *    the wrapper.** An interactive control may not contain another (axe `nested-interactive`), so
 *    the clear `Button` can never live inside the trigger button. They share one 36px trailing
 *    reserve (`pe-9`) and swap in place, so the trigger's text box does not move when a value is
 *    set — no width jump, no second magic padding.
 * ----------------------------------------------------------------------------------------------*/

/** The selection type: one item (or `null`), or an array with `multiple`. */
export type SearchableSelectValue<
  Item,
  Multiple extends boolean | undefined,
> = Multiple extends true ? Item[] : Item | null;

/** Props accepted by `SearchableSelect`. */
export interface SearchableSelectProps<
  Item,
  Multiple extends boolean | undefined = false,
> {
  /** The full option list. Passed to the Combobox root so filtering, label resolution and the empty
   * state all work from one source.
   */
  items: readonly Item[];
  /**
   * Pick several items. `value` becomes an array, rows toggle, the panel stays open while you
   * pick, and the trigger reads "{a}, {b}" or "{n} selected".
   * @default false
   */
  multiple?: Multiple;
  /** The selected item — or items, with `multiple` — or `null` when nothing is selected
   * (controlled). An item missing from `items` still shows its label.
   * @default null
   */
  value?: SearchableSelectValue<Item, Multiple>;
  /** Called with the new selection (`null`, or `[]` with `multiple`, when cleared).
   * @default undefined
   */
  onValueChange?: (value: SearchableSelectValue<Item, Multiple>) => void;
  /**
   * A second line under an option, read as its description.
   * @default undefined
   */
  itemToDescription?: (item: Item) => string | undefined;
  /**
   * The person contract, part one: a second, smaller muted line under the name — an email. With
   * it (or `itemToAvatar`) each row is drawn as ONE `PersonOption` — avatar, the
   * `itemToStringLabel` name, then this email — and `renderItem`/`renderValue` are not used. The
   * local search matches it as well as `itemToStringLabel`.
   * @default undefined
   */
  itemToSecondaryLabel?: (item: Item) => string | undefined;
  /**
   * The person contract, part two: the person an option stands for. Each row (and a single
   * selection on the trigger) leads with their `PersonAvatar` — the photo, else initials on their
   * hue — drawn once by the component; never return a `PersonOption` from `renderItem` as well.
   * @default undefined
   */
  itemToAvatar?: (item: Item) => Person | undefined;
  /**
   * A small muted outline badge right after a person option's name, on the same line — e.g.
   * "Inactive" for someone who is no longer an active member. Needs `itemToSecondaryLabel`.
   * @default undefined
   */
  itemToBadge?: (item: Item) => React.ReactNode;
  /**
   * Why an option is unavailable. Returning a reason disables the option — it stays reachable
   * and reads the reason as its description.
   * @default undefined
   */
  itemToDisabledReason?: (item: Item) => string | undefined;
  /**
   * The server filters: the list shows `items` as given and never filters locally. Pair with
   * `onSearchChange`, `loading`, `error` and `loadMore` (or spread `useAsyncSearch`).
   * @default false
   */
  remote?: boolean;
  /**
   * Called with the search text as it is typed. For a remote search set `loading` in this call, not
   * when the request starts: until then the list counts as complete (`onCreateOption`).
   * @default undefined
   */
  onSearchChange?: (query: string) => void;
  /**
   * Open on mount with this search text — the character that opened a cell editor
   * (type-to-edit). It filters like typed text and reaches `onSearchChange` once, on mount.
   * @default undefined
   */
  defaultSearch?: string;
  /**
   * A search is in flight: "Searching…" is announced, and the rows already shown stay. Turn it off
   * once they answer the words typed: until then Enter waits for them.
   * @default false
   */
  loading?: boolean;
  /**
   * A remote search: whether `items` answer the words typed so far (`useAsyncSearch` says so). While
   * `false`, Enter waits for what they find instead of taking a row shown before them.
   * @default !loading
   */
  settled?: boolean;
  /**
   * The last search failed: the message shows in the panel with a "Try again" button.
   * @default undefined
   */
  error?: React.ReactNode;
  /**
   * What "Try again" calls when there is no `loadMore`.
   * @default undefined
   */
  onRetry?: () => void;
  /**
   * Keyset paging inside the panel: the next page loads as the reader scrolls (or arrows) toward
   * the last option, with skeleton options while it loads. `loading` here is the next-page fetch.
   * @default undefined
   */
  loadMore?: LoadMoreState;
  /**
   * Items always listed first and never filtered out — "Me", "Unassigned", recent picks.
   * @default undefined
   */
  leadingItems?: readonly Item[];
  /**
   * Group the rows under headings, in first-seen order.
   * @default undefined
   */
  groupBy?: (item: Item) => string;
  /**
   * Headings listed first, in this order, ahead of the first-seen order of the rest — so a
   * pinned group stays on top even when a leading item belongs to another group.
   * @default undefined
   */
  groupOrder?: readonly string[];
  /**
   * What is announced while `loading`.
   * @default "Searching…"
   */
  loadingLabel?: string;
  /**
   * The retry button's label.
   * @default "Try again"
   */
  retryLabel?: string;
  /**
   * Replaces the trigger's text for every state, empty included — for a trigger that reads
   * "Status: Open" (ListFacet). It also becomes the trigger's fallback accessible name.
   * @default undefined
   */
  renderTriggerValue?: (selected: Item[]) => string;
  /**
   * Draws the trigger's text as nodes (a muted name before a value), while `renderTriggerValue`
   * still gives its accessible name. Only read with `renderTriggerValue`.
   * @default undefined
   */
  renderTriggerContent?: (selected: Item[]) => React.ReactNode;
  /**
   * Replace the whole trigger with your own element — a `RecordChip`, an inline pill — for a
   * picker that lives in a chip row: return the element to render as the trigger, built from
   * the current selection. The field chrome (border, chevron, clear control) goes with it; the
   * popup, search, keyboard and value contract stay the same. The element must be able to hold a
   * ref and take button props (Base UI merges them in).
   * @default undefined
   */
  renderTrigger?: (selected: Item[]) => React.ReactElement;
  /**
   * The trigger's text for a multiple selection of more than two.
   * @default (n) => `${n} selected`
   */
  countLabel?: (n: number) => string;
  /** Identity comparison between the `value` and an entry of `items`. Defaults to comparing
   * `itemToKey`, so the selected tick shows on async/dynamic options (fresh objects per fetch)
   * exactly as on static ones.
   * @default (a, b) => itemToKey(a) === itemToKey(b)
   */
  isItemEqualToValue?: (a: Item, b: Item) => boolean;
  /** The string the search query filters against (and the trigger's fallback accessible name). */
  itemToStringLabel: (item: Item) => string;
  /** A stable React key for an item. */
  itemToKey: (item: Item) => string;
  /**
   * Renders one row of the list. Not used with the person contract (`itemToSecondaryLabel` /
   * `itemToAvatar`), which draws the row itself; passing both warns in development.
   * @default itemToStringLabel
   */
  renderItem?: (item: Item) => React.ReactNode;
  /**
   * Renders the selected item on the trigger. Not used with the person contract, whose trigger
   * reads the avatar and the `itemToStringLabel` name; passing both warns in development.
   * @default renderItem
   */
  renderValue?: (item: Item) => React.ReactNode;
  /** Shown on the trigger when nothing is selected.
   * @default 'Select an option'
   */
  placeholder?: string;
  /**
   * Show the in-panel search field. By the dropdown standard (TBH-7) it shows by itself from nine
   * options on (more than 8), and always for a remote search or a list that creates; set it to
   * force it on or off.
   * @default true from 9 options, a remote search or `onCreateOption`
   */
  searchable?: boolean;
  /** Placeholder text for the in-panel search field.
   * @default 'Search…'
   */
  searchPlaceholder?: string;
  /**
   * Accessible name for the in-panel search field (it has no visible label) — "Search people",
   * never the field's own label, which names the trigger. Inside a `Field` this name is kept
   * over the Field label.
   * @default "Search"
   */
  searchLabel?: string;
  /** Shown inside the panel when the query matches nothing.
   * @default 'No results found'
   */
  emptyMessage?: string;
  /**
   * Lets the reader add what they typed: while the search text matches no option's label exactly
   * (ignoring case and surrounding spaces), the list ends with an "Add “text”" row. Typing never
   * highlights it, so a slip adds nothing: with no option left, Enter highlights it and a second
   * Enter adds; a click or the arrows and Enter add too. Choosing it calls this with the trimmed text; the option it
   * resolves with is then selected (added to the selection with `multiple`). A rejection selects
   * nothing — report the failure from here.
   * @default undefined — no add row
   */
  onCreateOption?: (query: string) => Promise<Item>;
  /**
   * The add row's text for the search text.
   * @default (query) => `Add “${query}”`
   */
  createLabel?: (query: string) => string;
  /**
   * With `multiple`: a "select all" row first in the list, with a checkbox that is checked when
   * every option is selected, mixed when some are and empty when none are. Choosing it (pointer,
   * Enter or Space) selects every option, or clears them all when every option is already
   * selected, through `onValueChange`. `label` gets the number of options it acts on. Hidden while
   * the search field has text. Without `multiple` it is ignored (a development warning).
   * @default undefined — no select-all row
   */
  selectAll?: { label: (total: number) => string };
  /** Shows a clear control on the trigger while a value is set, which reports `null`.
   * @default false
   */
  clearable?: boolean;
  /** Accessible name for the clear control, and the text of the clear option.
   * @default 'Clear selection'
   */
  clearLabel?: string;
  /**
   * Ends the list with a clear option (`clearLabel`) while a value is set, reached like any option
   * (arrows, Enter); choosing it reports `null` (`[]` with `multiple`). The in-list alternative to
   * `clearable`'s control on the trigger — a filter facet clears from its own dropdown, and keeps
   * that one way to clear (no × over its chevron).
   * @default false
   */
  clearOption?: boolean;
  /** Disable the control entirely.
   * @default false
   */
  disabled?: boolean;
  /** `id` forwarded to the trigger for label association. Inside a `Field` it is not needed —
   * the trigger reads its id, label, description and invalid state from the Field.
   * @default undefined
   */
  id?: string;
  /**
   * Submits the selection with a surrounding `<form>` under this name. The submitted value is
   * the item's `itemToKey`.
   * @default undefined
   */
  name?: string;
  /**
   * Requires a selection before the surrounding `<form>` submits.
   * @default false
   */
  required?: boolean;
  /**
   * Trigger height: `sm` (28px) is the inline tier shared with `Select size="sm"` and
   * `DatePicker size="sm"`, for table rows and toolbars.
   * @default 'default'
   */
  size?: "sm" | "default";
  /**
   * `ghost` is the inline trigger: content width, no border at rest, the border on hover, on
   * focus and while the panel is open — the same tier as `Select variant="ghost"`.
   * @default 'outline'
   */
  variant?: "outline" | "ghost";
  /**
   * The trigger sits flat in a surface that is already its box (a grid cell's editor): no border,
   * fill or shadow, and no open tint while the panel is open — the same tier as `DatePicker flat`.
   * Keyboard focus keeps the global cue. Off, the trigger is unchanged.
   * @default false
   */
  flat?: boolean;
  /**
   * Show the whole selected value: the trigger grows a line at a time from its fixed height
   * instead of cutting the value off, and a long option wraps in the list, above its description too,
   * rather than running out of the panel. For a long user-entered name — a product, a task, a company — in a dialog,
   * sheet or popover. A long unbroken word breaks anywhere. A multiple choice shows every pick as a chip. The person contract's one-line name
   * and email are unchanged.
   * @default false
   */
  wrap?: boolean;
  /** Additional classes merged onto the popup panel — e.g. `min-w-64` when an inline trigger is
   * narrower than its options.
   * @default undefined
   */
  contentClassName?: string;
  /**
   * Pixels between the trigger and the list with a search field, for a trigger that stands inside a frame of its own.
   * @default 6
   */
  contentSideOffset?: number;
  /**
   * A short list without a search field (a plain `Select`) opens over its trigger, its chosen
   * option on the trigger's line. `false` opens it below the trigger, from its start edge, so the
   * trigger stays in sight: for a chip whose words are the filter.
   * @default true
   */
  alignItemWithTrigger?: boolean;
  /** Open state of the panel (controlled).
   * @default undefined
   */
  open?: boolean;
  /**
   * The list alone, in place — no trigger, no popup: a page in a phone's sheet that is itself the
   * choice (a condition's Field or Value). Its rows are 44px on a finger; the search row follows
   * the same rule as the popup's.
   * @default false
   */
  inline?: boolean;
  /**
   * With `inline`: the list takes the keys when it mounts — its search field, else the chosen row,
   * else the first — so a page that loads it late still hands them over (TBH-5).
   * @default false
   */
  autoFocus?: boolean;
  /**
   * The phone sheet's title (drop390: ×, the title, Clear). Defaults to `aria-label`, else the
   * placeholder.
   * @default undefined
   */
  sheetTitle?: React.ReactNode;
  /** The phone sheet's Clear, while a value is set and the field can be cleared.
   * @default 'Clear'
   */
  sheetClearLabel?: string;
  /** Called when the panel opens or closes.
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Accessible name for the trigger. Inside a `Field` the `FieldLabel` names it. Standalone,
   * `role="combobox"` prohibits name-from-content, so a trigger with no label falls back to the
   * selected item's label, then the placeholder.
   * @default undefined
   */
  "aria-label"?: string;
  /**
   * Marks the trigger invalid — for a control whose error lives outside a `Field` (inside a
   * `Field` the trigger reads its invalid state from the Field).
   * @default undefined
   */
  "aria-invalid"?: boolean;
  /**
   * Ids of the elements that describe the trigger — an error message outside a `Field`.
   * @default undefined
   */
  "aria-describedby"?: string;
  /** Additional classes merged onto the trigger button.
   * @default undefined
   */
  className?: string;
  /** Additional classes merged onto the wrapping `<div>`.
   * @default undefined
   */
  containerClassName?: string;
  /** `data-slot` for the wrapper, so a wrapper component can carry its own testing/styling hook.
   * @default 'searchable-select'
   */
  "data-slot"?: string;
  /** `data-slot` written onto each row.
   * @default 'searchable-select-item'
   */
  itemSlot?: string;
  /** Ref forwarded to the trigger button — the component's focusable host (the panel is portaled).
   * @default undefined
   */
  ref?: React.Ref<HTMLButtonElement>;
  /**
   * Ref forwarded to the wrapping `<div>`. The wrapper exists because the clear control cannot
   * live inside the trigger button, so a wrapper component whose own public ref is its root
   * forwards it here rather than adding a second nesting level.
   * @default undefined
   */
  rootRef?: React.Ref<HTMLDivElement>;
}

/**
 * A plain-text face inside the trigger's flex value row gets its own box: a bare text node is an
 * anonymous flex item, which clips without an ellipsis (LAY-11).
 */
function textFace(node: React.ReactNode, wrap = false): React.ReactNode {
  return typeof node === "string" || typeof node === "number" ? (
    // With `wrap` the whole value shows on as many lines as it needs (never cut).
    <span className={wrap ? "min-w-0" : "min-w-0 truncate"}>{node}</span>
  ) : (
    node
  );
}

/** The add row's stand-in item (`onCreateOption`): never an `Item`, never selected. */
interface CreateRow {
  readonly [CREATE_ROW]: string;
}
const CREATE_ROW = Symbol("searchable-select-create");
const isCreateRow = (item: unknown): item is CreateRow =>
  typeof item === "object" && item !== null && CREATE_ROW in item;

/** The clear option's stand-in item (`clearOption`): never an `Item`, never selected. */
interface ClearRow {
  readonly [CLEAR_ROW]: true;
}
const CLEAR_ROW = Symbol("searchable-select-clear");
const CLEAR_ROW_ITEM: ClearRow = { [CLEAR_ROW]: true };
const isClearRow = (item: unknown): item is ClearRow =>
  typeof item === "object" && item !== null && CLEAR_ROW in item;

/** The select-all row's stand-in item (`selectAll`): never an `Item`, never in the value. */
interface SelectAllRow {
  readonly [SELECT_ALL_ROW]: true;
}
const SELECT_ALL_ROW = Symbol("searchable-select-select-all");
const SELECT_ALL_ROW_ITEM: SelectAllRow = { [SELECT_ALL_ROW]: true };
const isSelectAllRow = (item: unknown): item is SelectAllRow =>
  typeof item === "object" && item !== null && SELECT_ALL_ROW in item;

/** A row the list adds around the options: the select-all row, the add row or the clear option. */
type ActionRow = CreateRow | ClearRow | SelectAllRow;
const isActionRow = (item: unknown): item is ActionRow =>
  isCreateRow(item) || isClearRow(item) || isSelectAllRow(item);

/**
 * @deprecated Use `<Select search …>` with the same props (DS-2.29). Retires in R2.
 *
 * `SearchableSelect` — a searchable, single-select picker that looks like a `Select` and behaves
 * like a `Combobox`: a full-width trigger showing the current selection, a panel with a search
 * field at its head, filtered rows with a check on the selected one, and an optional clear control.
 * Controlled through `value` + `onValueChange`.
 *
 * Width is the parent's business (`w-full`, like every other form control) — constrain it with a
 * wrapper, never with a fixed width here.
 *
 * @example
 * <SearchableSelect
 *   items={projects}
 *   value={project}
 *   onValueChange={setProject}
 *   itemToKey={(p) => p.id}
 *   itemToStringLabel={(p) => p.name}
 *   searchLabel="Search projects"
 *   placeholder="Select project"
 *   clearable
 * />
 *
 * People — the person contract; the component draws avatar, name and email once:
 * <SearchableSelect
 *   items={people}
 *   value={owner}
 *   onValueChange={setOwner}
 *   itemToKey={(p) => p.id}
 *   itemToStringLabel={(p) => p.name}
 *   itemToSecondaryLabel={(p) => p.email}
 *   itemToAvatar={(p) => p}
 *   searchLabel="Search people"
 * />
 */
export function SearchableSelect<
  Item,
  Multiple extends boolean | undefined = false,
>({
  items,
  multiple,
  value: valueProp,
  onValueChange,
  itemToDescription,
  itemToSecondaryLabel,
  itemToAvatar,
  itemToBadge,
  itemToDisabledReason,
  remote = false,
  onSearchChange,
  loading = false,
  settled,
  error,
  onRetry,
  loadMore,
  leadingItems,
  groupBy,
  groupOrder,
  loadingLabel = "Searching…",
  retryLabel = "Try again",
  countLabel = (n) => `${n} selected`,
  renderTriggerValue,
  renderTriggerContent,
  renderTrigger,
  isItemEqualToValue,
  itemToStringLabel,
  itemToKey,
  renderItem,
  renderValue,
  placeholder = "Select an option",
  searchable: searchableProp,
  searchPlaceholder = "Search…",
  searchLabel = "Search",
  emptyMessage = "No results found",
  onCreateOption,
  createLabel = (query) => `Add “${query}”`,
  clearable = false,
  clearLabel = "Clear selection",
  clearOption = false,
  selectAll,
  disabled = false,
  id,
  name,
  required = false,
  size = "default",
  variant = "outline",
  flat = false,
  wrap = false,
  contentClassName,
  contentSideOffset,
  alignItemWithTrigger = true,
  open,
  onOpenChange,
  inline: inlineProp = false,
  autoFocus = false,
  sheetTitle,
  sheetClearLabel = "Clear",
  defaultSearch,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  className,
  containerClassName,
  "data-slot": slot = "searchable-select",
  itemSlot = "searchable-select-item",
  ref,
  rootRef,
}: SearchableSelectProps<Item, Multiple>) {
  // The person contract draws the row and the trigger itself — avatar, the plain name, the
  // email, each exactly once — so a custom row or face is never stacked on top of it.
  const isPerson =
    itemToSecondaryLabel !== undefined || itemToAvatar !== undefined;
  const conflict = isPerson
    ? [renderItem && "`renderItem`", renderValue && "`renderValue`"]
        .filter(Boolean)
        .join(" and ")
    : "";
  React.useEffect(() => {
    if (conflict)
      warnOnce(
        `SearchableSelect: ${conflict} ignored — the person contract (\`itemToSecondaryLabel\` / \`itemToAvatar\`) draws the avatar, the \`itemToStringLabel\` name and the email once. Remove the custom renderer.`,
      );
  }, [conflict]);
  const rowName = isPerson
    ? itemToStringLabel
    : (renderItem ?? itemToStringLabel);
  const face = isPerson
    ? itemToStringLabel
    : (renderValue ?? renderItem ?? itemToStringLabel);
  const isMultiple = multiple === true;
  React.useEffect(() => {
    if (selectAll && !isMultiple)
      warnOnce(
        "SearchableSelect: `selectAll` ignored — it needs `multiple`. Remove it, or pass `multiple`.",
      );
  }, [selectAll, isMultiple]);
  const value = (valueProp ?? (isMultiple ? [] : null)) as Item | Item[] | null;
  // 0 and false are values: only null and undefined mean nothing is chosen.
  const selectedList: Item[] = isMultiple
    ? (value as Item[])
    : value != null
      ? [value as Item]
      : [];
  const hasValue = selectedList.length > 0;
  const valueText = (list: Item[]) =>
    list.length > 2 && !wrap
      ? countLabel(list.length)
      : list.map(itemToStringLabel).join(", ");

  // Leading items come first and are never filtered; the rest follow without repeats.
  const leadingKeys = React.useMemo(
    () => new Set((leadingItems ?? []).map(itemToKey)),
    [leadingItems, itemToKey],
  );
  // The options, the one list every part of the picker reads: rows, search, the add row, Select
  // all, counts and the empty line. The host's options (leading ones first, no repeats), then —
  // in a list the picker holds itself — any chosen value they no longer hold, a row of its own:
  // so it stays registered (Base UI drops what it cannot find), can be taken off like any other,
  // and is never offered to be created again (TBH-5). A list searched on the host lists what the
  // host sends.
  const supplied = React.useMemo(() => {
    const lead = leadingItems ?? [];
    return [...lead, ...items.filter((i) => !leadingKeys.has(itemToKey(i)))];
  }, [items, leadingItems, leadingKeys, itemToKey]);
  const allItems = React.useMemo(() => {
    if (remote) return supplied;
    // Held by an option under the rows' own equality (`isItemEqualToValue(item, value)`, else
    // the key), so a value an option answers for is no second row.
    const keys = new Set(supplied.map(itemToKey));
    const held = (v: Item) =>
      isItemEqualToValue
        ? supplied.some((item) => isItemEqualToValue(item, v))
        : keys.has(itemToKey(v));
    const missing = selectedList.filter((v) => !held(v));
    return missing.length > 0 ? [...supplied, ...missing] : supplied;
    // `selectedList` is rebuilt each render from `value`; the value itself is the dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supplied, remote, value, itemToKey, isItemEqualToValue]);
  const grouped = React.useMemo(() => {
    if (!groupBy) return null;
    const order: string[] = [];
    const byGroup = new Map<string, Item[]>();
    for (const item of allItems) {
      const g = groupBy(item);
      if (!byGroup.has(g)) {
        byGroup.set(g, []);
        order.push(g);
      }
      byGroup.get(g)!.push(item);
    }
    const first = (groupOrder ?? []).filter((g) => byGroup.has(g));
    return [...first, ...order.filter((g) => !first.includes(g))].map((g) => ({
      value: g,
      items: byGroup.get(g)!,
    }));
  }, [allItems, groupBy, groupOrder]);
  // The add row (`onCreateOption`): the search text, trimmed, while no option's label is it.
  const [query, setQuery] = React.useState(defaultSearch ?? "");
  // A remote host searches for the opening text as if it had been typed. Once, on mount.
  React.useEffect(() => {
    if (defaultSearch) onSearchChange?.(defaultSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const created = query.trim();
  const createRow = React.useMemo<CreateRow | null>(
    () =>
      onCreateOption &&
      created &&
      !allItems.some(
        (item) =>
          itemToStringLabel(item).trim().toLowerCase() ===
          created.toLowerCase(),
      )
        ? { [CREATE_ROW]: created }
        : null,
    [onCreateOption, created, allItems, itemToStringLabel],
  );
  const clearRow = clearOption && hasValue ? CLEAR_ROW_ITEM : null;
  // TBH-7: one decision per opening. The search row shows from nine options, with an opening
  // text (`defaultSearch`), or while the list loads, pages, fails or searches remotely; it stays
  // until the list closes. A short list without it is the plain `Select` (below), which keeps
  // every key — arrows, type-ahead, Enter, Escape, focus back — that a list with no field needs.
  const [openState, setOpenState] = React.useState(Boolean(defaultSearch));
  const inlineRef = React.useRef<HTMLDivElement | null>(null);
  // An inline list places the keys itself as it mounts, whenever its page shows it.
  React.useEffect(() => {
    if (!inlineProp || !autoFocus) return;
    const root = inlineRef.current;
    const first = [
      "input:not([type=hidden]):not([tabindex='-1'])",
      "button[aria-pressed='true']",
      "button:not(:disabled)",
    ]
      .map((query) => root?.querySelector<HTMLElement>(query))
      .find(Boolean);
    first?.focus();
    // On mount only: later renders keep the keys where the person moved them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // drop390: on a phone — a phone's width and a finger — the list opens in a bottom sheet (×, the
  // title, Clear). A narrow window on a desk keeps the popup.
  const phoneWindow = useMediaQuery(layoutTierQuery(undefined, "tablet"));
  const finger = useMediaQuery("(pointer: coarse)");
  const sheet = phoneWindow && finger && !inlineProp && !renderTrigger;
  // A list a finger works in place: the sheet's, or a page's (`inline`).
  const touchList = sheet || inlineProp;
  // While someone types in the sheet it keeps the height it opened with (judge 2): fewer
  // matches never shrink it under the search line.
  const sheetBodyRef = React.useRef<HTMLDivElement | null>(null);
  const [heldHeight, setHeldHeight] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!sheet || !(open ?? openState)) {
      setHeldHeight(null);
      return;
    }
    const frame = requestAnimationFrame(() => {
      const height = sheetBodyRef.current?.offsetHeight;
      if (height) setHeldHeight(height);
    });
    return () => cancelAnimationFrame(frame);
  }, [sheet, open, openState]);
  const isOpen = open ?? openState;
  const handleOpenChange = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  const failing = [error, loadMore?.error].some(
    (e) => e != null && e !== false,
  );
  const autoSearch =
    remote ||
    onCreateOption != null ||
    loading ||
    loadMore != null ||
    failing ||
    Boolean(defaultSearch) ||
    allItems.length >= LIST_SEARCH_FROM;
  const plainCapable =
    !renderTrigger &&
    !selectAll &&
    !groupBy &&
    !(isMultiple && wrap) &&
    onCreateOption == null &&
    !remote;
  const plainNow =
    plainCapable &&
    (searchableProp === false || (searchableProp === undefined && !autoSearch));
  // Taken while closed, kept while open: the list never changes kind under the person.
  const plainRef = React.useRef(plainNow);
  if (!isOpen) plainRef.current = plainNow;
  const plain = plainRef.current;
  const searchable = searchableProp ?? true;
  // `selectAll`: the options it acts on (every listed option a reader could pick — not a disabled
  // one), and how many of them are selected. Shown only while the search field is empty.
  const selectable = React.useMemo(
    () =>
      isMultiple && selectAll
        ? allItems.filter((item) => itemToDisabledReason?.(item) === undefined)
        : [],
    [isMultiple, selectAll, allItems, itemToDisabledReason],
  );
  // The same equality the option rows use (`isItemEqualToValue(item, value)`, in Base UI's argument
  // order, else `itemToKey`), so the bulk state never disagrees with the rows' own ticks.
  const sameItem = (a: Item, b: Item) =>
    isItemEqualToValue
      ? isItemEqualToValue(a, b)
      : a === b || itemToKey(a) === itemToKey(b);
  const isSelected = (item: Item) =>
    selectedList.some((value) => sameItem(item, value));
  const selectedCount = selectable.filter(isSelected).length;
  const allSelected =
    selectable.length > 0 && selectedCount === selectable.length;
  const selectAllRow =
    isMultiple && selectAll && selectable.length > 0 && query.trim() === ""
      ? SELECT_ALL_ROW_ITEM
      : null;
  // Space toggles the select-all row while it is highlighted. Handled on the panel, so it works
  // from the search field (which bubbles here; preventing the default keeps the space out of an
  // empty field — the row is hidden once there is text anyway) and without one.
  const highlightedRef = React.useRef<unknown>(undefined);
  const onSpace = (event: React.KeyboardEvent) => {
    if (
      event.key !== " " ||
      !selectAllRow ||
      !isSelectAllRow(highlightedRef.current)
    )
      return;
    event.preventDefault();
    toggleAll();
  };
  const toggleAll = () => {
    // Selected options outside the list (or disabled ones) stay as they are; a select-all keeps
    // the current order and appends the rest.
    const kept = selectedList.filter(
      (value) => !selectable.some((item) => sameItem(item, value)),
    );
    const added = selectable.filter((item) => !isSelected(item));
    onValueChange?.(
      (allSelected
        ? kept
        : [...selectedList, ...added]) as SearchableSelectValue<Item, Multiple>,
    );
  };
  const listed = React.useMemo(() => {
    const rows: ActionRow[] = [
      ...(createRow ? [createRow] : []),
      ...(clearRow ? [clearRow] : []),
    ];
    const lead = selectAllRow ? [selectAllRow] : [];
    if (rows.length === 0 && lead.length === 0) return grouped ?? allItems;
    return grouped
      ? [
          ...(lead.length > 0 ? [{ value: "", items: lead }] : []),
          ...grouped,
          ...(rows.length > 0 ? [{ value: "", items: rows }] : []),
        ]
      : [...lead, ...allItems, ...rows];
  }, [selectAllRow, createRow, clearRow, grouped, allItems]);
  // Base UI's own matcher (`Intl.Collator`: case- and accent-insensitive), kept when the list
  // needs its own filter for the rows it adds.
  const match = BaseCombobox.useFilter();
  const filter = React.useMemo(() => {
    if (remote) return null;
    if (
      leadingKeys.size === 0 &&
      !itemToSecondaryLabel &&
      !createRow &&
      !clearRow &&
      !selectAllRow
    )
      return undefined;
    return (item: Item | ActionRow, query: string) => {
      if (isCreateRow(item)) return true;
      // The select-all row acts on the whole list, so a search hides it.
      if (isSelectAllRow(item)) return query.trim() === "";
      // The clear option sits under the unsearched list; a search shows only what matches.
      if (isClearRow(item)) return query.trim() === "";
      const q = query.trim();
      return (
        leadingKeys.has(itemToKey(item)) ||
        match.contains(item, q, itemToStringLabel) ||
        (itemToSecondaryLabel != null &&
          match.contains(item, q, (i) => itemToSecondaryLabel(i) ?? ""))
      );
    };
  }, [
    match,
    remote,
    createRow,
    clearRow,
    selectAllRow,
    leadingKeys,
    itemToKey,
    itemToStringLabel,
    itemToSecondaryLabel,
  ]);
  // Only the add row is left. Base UI highlights the first row as one types, before the new list is
  // known, so the row is taken as highlighted only once asked for: by Enter, an arrow or the pointer.
  const onlyCreate =
    createRow !== null &&
    !allItems.some((item) => (filter ? filter(item, query) : true));
  const [asked, setAsked] = React.useState(false);
  const unasked = onlyCreate && !asked;
  // Enter typed right after the words waits for what they find: the rows still shown answer the
  // words before them. It is pressed again, by us, once the new rows are in.
  // Anything else the reader does, or a search that fails, lets it go.
  const heldEnter = React.useRef(false);
  // A row the reader moved to by an arrow is theirs, whatever the search finds later.
  const movedTo = React.useRef(false);
  const searching =
    remote && created !== "" && !(settled ?? !(loading && !loadMore?.loading));
  const failed = error != null;
  const input = React.useRef<HTMLInputElement>(null);
  const waited = React.useRef(false);
  React.useEffect(() => {
    const drop = () => (heldEnter.current = false);
    document.addEventListener("pointerdown", drop, true);
    return () => document.removeEventListener("pointerdown", drop, true);
  }, []);
  React.useEffect(() => {
    if (searching) waited.current = true;
    if (failed) heldEnter.current = false;
    if (searching || failed || !waited.current) return;
    const press = (key: "ArrowDown" | "Enter") =>
      input.current?.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
    // Base UI highlights the first new row on the frame after it lands, unless nothing was listed
    // as the words were typed: then it is highlighted here, and a held Enter follows a frame later.
    let frame = requestAnimationFrame(() => {
      waited.current = false;
      const held = heldEnter.current;
      heldEnter.current = false;
      if (
        allItems.length === 0 ||
        !input.current ||
        document.activeElement !== input.current
      )
        return;
      if (highlightedRef.current === undefined && !movedTo.current) {
        press("ArrowDown");
        movedTo.current = false;
      }
      if (!held) return;
      heldEnter.current = true;
      frame = requestAnimationFrame(() => {
        if (!heldEnter.current) return;
        heldEnter.current = false;
        // A leading option ("Me") is listed whatever is typed: it isn't what the words found.
        const row = highlightedRef.current as Item | ActionRow | undefined;
        if (
          row !== undefined &&
          !isActionRow(row) &&
          (!leadingKeys.has(itemToKey(row)) ||
            match.contains(row, created, itemToStringLabel))
        )
          press("Enter");
      });
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searching, failed, allItems]);
  const holdEnter = (
    event: React.KeyboardEvent<HTMLInputElement> & {
      preventBaseUIHandler?: () => void;
    },
  ) => {
    heldEnter.current = false;
    if (event.key === "ArrowDown" || event.key === "ArrowUp")
      movedTo.current = true;
    if (
      !searching ||
      movedTo.current ||
      // The add row alone has its own rule (`askToCreate`).
      onlyCreate ||
      event.key !== "Enter" ||
      event.nativeEvent.isComposing ||
      event.keyCode === 229
    )
      return false;
    event.preventDefault();
    event.stopPropagation();
    event.preventBaseUIHandler?.();
    heldEnter.current = !failed;
    return true;
  };
  const askToCreate = (
    event: React.KeyboardEvent<HTMLInputElement> & {
      preventBaseUIHandler?: () => void;
    },
  ) => {
    if (
      !unasked ||
      event.nativeEvent.isComposing ||
      // Safari's Enter that ends a composition.
      event.keyCode === 229 ||
      !["Enter", "ArrowDown", "ArrowUp"].includes(event.key)
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    // Options may still arrive in the row's place: nothing is asked for until they have.
    if (loading) return event.preventBaseUIHandler?.();
    setAsked(true);
    // Base UI holds the row already, unless a pointer took it and left: then its own arrow does.
    if (highlightedRef.current !== undefined) event.preventBaseUIHandler?.();
    else if (event.key === "Enter") {
      event.preventBaseUIHandler?.();
      event.currentTarget.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "ArrowDown",
          bubbles: true,
          cancelable: true,
        }),
      );
    }
  };
  // Match by key, so a fresh object from a new fetch still reads as selected.
  const isEqual = React.useCallback(
    (a: Item | ActionRow, b: Item | ActionRow) =>
      isActionRow(a) || isActionRow(b)
        ? a === b
        : isItemEqualToValue
          ? isItemEqualToValue(a, b)
          : a === b || itemToKey(a) === itemToKey(b),
    [isItemEqualToValue, itemToKey],
  );
  // The add row's choice: the host makes the option, which is then the selection (or joins the
  // selection as it is when the option arrives). A newer pick (single) or a newer add supersedes
  // one still on its way, so a late answer never undoes what the reader did since.
  const selectionRef = React.useRef(selectedList);
  React.useLayoutEffect(() => {
    selectionRef.current = selectedList;
  });
  const createdRef = React.useRef(0);
  const create = (text: string) => {
    const ticket = ++createdRef.current;
    onCreateOption?.(text).then(
      (item) => {
        if (ticket !== createdRef.current) return;
        onValueChange?.(
          (isMultiple
            ? [...selectionRef.current, item]
            : item) as SearchableSelectValue<Item, Multiple>,
        );
      },
      () => {},
    );
  };
  const renderCreateRow = (row: CreateRow) => (
    <ComboboxItem
      key="searchable-select-create"
      value={row}
      data-slot={`${slot}-create`}
      className="wrap-anywhere"
      onPointerMove={() => setAsked(true)}
      onPointerLeave={() => setAsked(false)}
      {...(unasked && { "data-highlighted": undefined })}
    >
      {createLabel(row[CREATE_ROW])}
    </ComboboxItem>
  );
  const renderClearRow = () => (
    <ComboboxItem
      key="searchable-select-clear"
      value={CLEAR_ROW_ITEM}
      data-slot={`${slot}-clear-option`}
      className="text-muted-foreground"
    >
      {clearLabel}
    </ComboboxItem>
  );
  // The select-all row: Base UI never holds it in the value, so its selected state is ours — the
  // box and `aria-selected` say "all". The box is drawn, not a `Checkbox`: it is decorative (the
  // row is the one control), and importing the checkbox engine would put it in every picker's first
  // load. It wears `Checkbox`'s own look: a `border-input` square, `primary` fill when checked, a
  // minus on the empty box when mixed.
  const renderSelectAllRow = () => (
    <ComboboxItem
      key="searchable-select-select-all"
      value={SELECT_ALL_ROW_ITEM}
      data-slot={`${slot}-select-all`}
      data-state={
        allSelected
          ? "checked"
          : selectedCount > 0
            ? "indeterminate"
            : "unchecked"
      }
      aria-selected={allSelected}
    >
      <span
        aria-hidden
        // `data-icon-tone` on the box (and its mark) stands it down from the row's svg ink and its
        // highlight ink, so the checked mark keeps `primary-foreground` on the fill.
        data-icon-tone=""
        data-slot={`${slot}-select-all-box`}
        data-checked={allSelected ? "" : undefined}
        data-indeterminate={selectedCount > 0 && !allSelected ? "" : undefined}
        className="pointer-events-none flex size-4 shrink-0 items-center justify-center rounded-mark border border-control-boundary transition-colors dark:bg-input/30 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary"
      >
        {allSelected ? (
          <CheckIcon data-icon-tone="" className="size-3.5 text-current" />
        ) : selectedCount > 0 ? (
          <MinusIcon data-icon-tone="" className="size-3.5 text-current" />
        ) : null}
      </span>
      {selectAll!.label(selectable.length)}
    </ComboboxItem>
  );
  const renderRow = (item: Item | ActionRow) =>
    isSelectAllRow(item)
      ? renderSelectAllRow()
      : isCreateRow(item)
        ? renderCreateRow(item)
        : isClearRow(item)
          ? renderClearRow()
          : renderOption(item);

  const optionInner = (item: Item) => {
    const reason = itemToDisabledReason?.(item);
    const description = reason ?? itemToDescription?.(item);
    const secondary = itemToSecondaryLabel?.(item);
    const person = itemToAvatar?.(item);
    const main = isPerson ? (
      <PersonOption
        name={rowName(item)}
        email={secondary}
        avatar={person ? <PersonAvatar person={person} /> : undefined}
        badge={itemToBadge?.(item)}
      />
    ) : (
      rowName(item)
    );
    const inner =
      description !== undefined ? (
        <ItemContent>
          {/* `wrap`: the whole name, on the lines it needs, so names that differ at the end do. */}
          <ItemTitle
            className={wrap ? "wrap-anywhere whitespace-normal" : undefined}
          >
            {main}
          </ItemTitle>
          <ItemDescription>{description}</ItemDescription>
        </ItemContent>
      ) : (
        main
      );
    return inner;
  };
  const renderOption = (item: Item) => {
    const reason = itemToDisabledReason?.(item);
    const inner = optionInner(item);
    const Row = plain ? PlainSelectItem : ComboboxItem;
    // drop390: on a phone a list of several choices draws a box before each option, not a check
    // at its end.
    const boxed = touchList && isMultiple && !plain;
    return (
      <Row
        key={itemToKey(item)}
        value={item}
        data-slot={itemSlot}
        disabled={reason !== undefined}
        className={cn(
          wrap && "wrap-anywhere",
          boxed &&
            "gap-3 pe-3 pointer-coarse:pe-3 [&>[data-slot=combobox-item-indicator]]:hidden",
          // A finger's list: a status's name reads at the rows' 16px, as every option's does.
          touchList && "[&_[data-slot=status-chip]]:text-base",
        )}
      >
        {boxed ? (
          <span
            aria-hidden
            data-checked={isSelected(item) ? "" : undefined}
            className={checkMarkClasses}
          >
            {isSelected(item) ? (
              // Its own ink: the row tints a bare glyph muted.
              <CheckIcon className="text-primary-foreground" />
            ) : null}
          </span>
        ) : null}
        {inner}
      </Row>
    );
  };
  // A failed search or a failed page: the message and Try again under the list, and no paging.
  const failure = [error, loadMore?.error].find(
    (e) => e != null && e !== false,
  );
  // A first load that failed is one row — the reason muted at the start, Try again at the end —
  // never "No results" over it (judge 22). A failed next page keeps the footer under the rows.
  const failedFirst = failure !== undefined && allItems.length === 0;
  const showFooter = failure !== undefined && !failedFirst;
  // DS-22: the trigger is named by its label. Inside a `Field`, Base UI's Combobox gives the
  // trigger `aria-labelledby` (and the description ids and `aria-invalid`), and a `<label for>`
  // names it natively; an `aria-label` would override either, so only a trigger with neither
  // falls back to the value, then the placeholder.
  const [trigger, setTrigger] = React.useState<HTMLButtonElement | null>(null);
  const triggerRef = React.useMemo(() => mergeRefs(setTrigger, ref), [ref]);
  const quietFocus = useQuietFocus<React.FocusEvent<HTMLElement>>();
  const [labelled, setLabelled] = React.useState(false);
  React.useLayoutEffect(() => {
    setLabelled(
      Boolean(
        trigger?.getAttribute("aria-labelledby") || trigger?.labels?.length,
      ),
    );
  });
  const triggerLabel =
    ariaLabel ??
    (labelled
      ? undefined
      : renderTriggerValue
        ? renderTriggerValue(selectedList)
        : hasValue
          ? valueText(selectedList)
          : placeholder);
  // One way to clear: `clearable`'s × on the trigger, or `clearOption`'s row in the list.
  const showClear = clearable && !clearOption && hasValue && !renderTrigger;
  // What the built-in trigger shows: the placeholder, one value's face, or several.
  const triggerFace = (selected: Item | Item[] | null) => {
    const list = Array.isArray(selected)
      ? selected
      : selected
        ? [selected]
        : [];
    if (renderTriggerValue)
      return (
        <span className={valueClass}>
          {renderTriggerContent
            ? renderTriggerContent(list)
            : renderTriggerValue(list)}
        </span>
      );
    if (list.length === 0)
      return (
        // Marked as the trigger is, so a field that turns its empty words red (a filter's
        // "Value required") reaches them.
        <span
          data-placeholder=""
          className={cn(valueClass, "text-muted-foreground")}
        >
          {placeholder}
        </span>
      );
    // A flex child only truncates with `min-w-0` (LAY-11).
    const person = isMultiple ? undefined : itemToAvatar?.(list[0]!);
    return (
      <>
        {person ? (
          <PersonAvatar person={person} className="data-[size=sm]:size-5" />
        ) : null}
        <span
          className={cn(
            valueClass,
            // A rendered face (icon + name) lays out on one line: svg is a block
            // box, so inline flow would stack it above the name.
            isMultiple && wrap && "flex flex-wrap gap-1",
            !isMultiple &&
              !isPerson &&
              (renderValue ?? renderItem) &&
              "flex items-center gap-2",
          )}
        >
          {!isMultiple
            ? textFace(face(list[0]!), wrap)
            : wrap
              ? list.map((item, i) => (
                  <PickedChip
                    key={itemToKey(item)}
                    last={i === list.length - 1}
                  >
                    {itemToStringLabel(item)}
                  </PickedChip>
                ))
              : valueText(list)}
        </span>
      </>
    );
  };
  const ghost = variant === "ghost";
  // One truncated line, or with `wrap` the whole value (LAY-11: `min-w-0` either way).
  const valueClass = wrap ? "min-w-0" : "min-w-0 truncate";

  // The built-in trigger's look, the popup's and the sheet's alike.
  const triggerButtonClass = cn(
    "w-full justify-start pe-9 font-normal",
    size === "sm" && "text-sm",
    // A finger's field reads at 16px, as Input's does; `sm` stays 14px.
    size !== "sm" && "pointer-coarse:text-base",
    !ghost && !flat && fieldTriggerClasses,
    ghost &&
      "border-transparent bg-transparent shadow-none hover:border-input dark:border-transparent dark:bg-transparent dark:hover:border-input",
    flat &&
      "border-transparent bg-transparent shadow-none hover:border-transparent data-flat:aria-expanded:bg-none dark:border-transparent dark:bg-transparent",
    // `wrap`: the trigger's fixed height becomes its minimum, and the value runs onto
    // as many lines as it needs; one line still measures the fixed height.
    wrap &&
      cn(
        "h-auto text-start whitespace-normal wrap-anywhere",
        size === "sm" ? "min-h-7 py-0.5" : "min-h-8 py-1",
      ),
    className,
  );
  // The list itself — search row, states, rows, paging — the same in the popup, a phone's sheet
  // and an inline page (TBH-7, drop390).
  // The list's states, one way in both heads (the searchable Combobox and the plain Select).
  const failedRow = (
    <div
      role="alert"
      data-slot={`${slot}-failed`}
      // On the rows' edges: the reason where their words start, Try again where they end.
      className="flex min-h-9 items-center gap-2 py-1.25 ps-3.25 pe-1.25 text-sm text-muted-foreground pointer-coarse:min-h-11 pointer-coarse:ps-4.25 pointer-coarse:text-base"
    >
      <span className="min-w-0 flex-1">{failure}</span>
      <Button
        variant="secondary"
        size="xs"
        // A finger's 44px target with 16px words, the target itself (no overhang).
        className="pointer-coarse:h-11 pointer-coarse:px-3 pointer-coarse:text-base pointer-coarse:after:inset-0"
        onClick={loadMore?.onLoadMore ?? onRetry}
      >
        {retryLabel}
      </Button>
    </div>
  );
  const pagingTail =
    loadMore &&
    (items.length > 0 || loadMore.hasMore) &&
    failure === undefined ? (
      <LoadMore
        hasMore={loadMore.hasMore}
        loading={loadMore.loading}
        onLoadMore={loadMore.onLoadMore}
        rootMargin="0px 0px 96px 0px"
        skeleton={
          items.length > 0 ? (
            <OptionSkeletons
              count={2}
              twoLine={Boolean(itemToSecondaryLabel)}
            />
          ) : null
        }
      />
    ) : null;
  const loadingRows = (
    <div
      aria-hidden
      data-slot={`${slot}-loading`}
      className={cn(
        // The list's own 5px inset, so the loading panel is the loaded one's height.
        "flex flex-col px-1.25 pb-1.25",
        !leadingItems?.length && "pt-1.25",
      )}
    >
      <OptionSkeletons twoLine={Boolean(itemToSecondaryLabel)} />
    </div>
  );
  const failureFooter = showFooter ? (
    <LoadMore
      hasMore
      error={failure}
      retryLabel={retryLabel}
      onLoadMore={loadMore?.onLoadMore ?? onRetry ?? (() => {})}
      className="border-t border-border p-1.25"
    />
  ) : null;
  const listBody = (
    <>
      {searchable ? (
        <div data-slot={`${slot}-search`} className={panelSearchClasses}>
          <SearchIcon aria-hidden />
          <BaseCombobox.Input
            ref={input}
            data-slot="combobox-input"
            className={panelSearchFieldClasses}
            aria-label={searchLabel}
            // Inside a `Field`, Base UI hands the Field label's id to the combobox input as
            // `aria-labelledby`, which outranks `aria-label`: the search box answered to the
            // trigger's name ("Assignee"). The trigger is the control the Field names; an
            // explicit `undefined` wins Base UI's prop merge (API-26's recipe on the toggle).
            aria-labelledby={undefined}
            placeholder={searchPlaceholder}
            onKeyDown={(event) => {
              if (!holdEnter(event)) askToCreate(event);
            }}
            {...(unasked && { "aria-activedescendant": undefined })}
          />
        </div>
      ) : null}
      {/* The polite status region (API-27): mounted for the panel's life, only its text
              changes, and a sibling of the list (never inside the listbox). Screen-reader only: the
              skeleton rows below are the visible loading state. */}
      <ComboboxStatus data-slot={`${slot}-status`}>
        {loading ? loadingLabel : null}
      </ComboboxStatus>
      {failedFirst ? (
        failedRow
      ) : loading ? null : (
        <ComboboxEmpty
          // In a sheet or a page there is no popup to open it up: a 44px row of its own.
          className={
            touchList
              ? "h-auto min-h-11 items-center justify-start px-4.25 text-start text-base empty:hidden"
              : undefined
          }
        >
          {emptyMessage}
        </ComboboxEmpty>
      )}
      {/* The listbox carries a name of its own: Base UI labels it from nothing here, and an
              unnamed listbox is axe `aria-input-field-name` (serious). Its `aria-labelledby`,
              when Base UI writes one, still outranks this. */}
      <ComboboxList aria-label={ariaLabel ?? placeholder}>
        <ComboboxCollection>
          {grouped
            ? (group: { value: string; items: (Item | ActionRow)[] }) => (
                <ComboboxGroup
                  key={
                    group.value ||
                    (group.items.some(isSelectAllRow)
                      ? "searchable-select-select-all"
                      : "searchable-select-actions")
                  }
                  items={group.items}
                >
                  {group.value ? (
                    <ComboboxLabel>{group.value}</ComboboxLabel>
                  ) : null}
                  <ComboboxCollection>{renderRow}</ComboboxCollection>
                </ComboboxGroup>
              )
            : renderRow}
        </ComboboxCollection>
        {/* Infinite paging: a sentinel after the last option, inside the scrolling list, loads
                the next page as it nears the panel's edge, with skeleton options while it does. */}
        {/* With no rows (a page the host filtered empty) the tail still pages on, under the
                panel's own loading skeleton, so every match stays reachable. */}
        {/* After any failure nothing pages by itself: only Try again asks again. */}
        {pagingTail}
      </ComboboxList>
      {/* Loading with no rows yet (first open, or a new query that cleared them): skeleton
              rows the height of real options (two lines with `itemToSecondaryLabel`), under any
              `leadingItems`, so the panel is never blank. With rows already on screen they stay
              and a small spinner at the search field's end marks the fetch. The status region
              above carries the announcement. */}
      {loading && items.length === 0 ? loadingRows : null}
      {loading && items.length > 0 && !loadMore?.loading ? (
        <Spinner
          aria-hidden
          data-slot={`${slot}-searching`}
          className="pointer-events-none absolute end-3 top-2.75 size-3.5 text-muted-foreground pointer-coarse:top-3.75"
        />
      ) : null}
      {failureFooter}
    </>
  );
  // The one Combobox root: around the popup's trigger and panel, or (`inline`) around the list a
  // sheet or a page shows by itself.
  const comboboxRoot = (
    children: React.ReactNode,
    rootInline = false,
    rootOpen?: boolean,
  ) => (
    <Combobox
      items={listed as Item[]}
      multiple={isMultiple}
      value={value}
      onValueChange={(next: Item | ActionRow | (Item | ActionRow)[] | null) => {
        const picked = Array.isArray(next) ? next : [next];
        if (picked.some(isSelectAllRow)) {
          toggleAll();
          return;
        }
        if (picked.some(isClearRow)) {
          // A clear supersedes an option still on its way (`onCreateOption`).
          createdRef.current++;
          onValueChange?.(
            (isMultiple ? [] : null) as SearchableSelectValue<Item, Multiple>,
          );
          return;
        }
        const row = picked.find(isCreateRow);
        if (row) {
          create(row[CREATE_ROW]);
          return;
        }
        if (!isMultiple) createdRef.current++;
        onValueChange?.(next as SearchableSelectValue<Item, Multiple>);
      }}
      filter={filter}
      onInputValueChange={
        onSearchChange || onCreateOption || selectAll
          ? (text: string) => {
              heldEnter.current = false;
              movedTo.current = false;
              setQuery(text);
              setAsked(false);
              onSearchChange?.(text);
            }
          : undefined
      }
      isItemEqualToValue={isEqual}
      onItemHighlighted={(item: Item | ActionRow | undefined) => {
        highlightedRef.current = item;
      }}
      itemToStringLabel={(item: Item | ActionRow) =>
        isCreateRow(item)
          ? item[CREATE_ROW]
          : isClearRow(item)
            ? clearLabel
            : isSelectAllRow(item)
              ? (selectAll?.label(selectable.length) ?? "")
              : itemToStringLabel(item)
      }
      open={rootOpen ?? open}
      inline={rootInline}
      defaultOpen={defaultSearch ? true : undefined}
      // The query starts empty (or at `defaultSearch`), never at the selection's label. Left
      // unset, Base UI seeds it with the label of the value at mount and only the in-panel
      // search field clears it, so a list with no search field (`searchable={false}`) kept
      // filtering by that first label after another pick: reopened, it listed only the old one.
      defaultInputValue={defaultSearch ?? ""}
      onOpenChange={handleOpenChange}
      autoHighlight
      disabled={disabled}
      // In a sheet or a page the form's own control is the one kept in the form (below).
      name={rootInline ? undefined : name}
      required={rootInline ? undefined : required}
      // A form posts the item's key, not "[object Object]".
      itemToStringValue={(item: Item | ActionRow) =>
        isActionRow(item) ? "" : itemToKey(item)
      }
    >
      {children}
    </Combobox>
  );
  const popupTrigger = (
    <>
      {renderTrigger ? (
        <BaseCombobox.Trigger
          id={id}
          ref={triggerRef}
          disabled={disabled}
          aria-label={triggerLabel}
          aria-invalid={ariaInvalid || undefined}
          aria-describedby={ariaDescribedBy}
          onFocus={quietFocus}
          data-placeholder={hasValue ? undefined : ""}
          data-slot={`${slot}-trigger`}
          render={renderTrigger(selectedList)}
        />
      ) : (
        <BaseCombobox.Trigger
          id={id}
          ref={triggerRef}
          disabled={disabled}
          aria-label={triggerLabel}
          aria-invalid={ariaInvalid || undefined}
          aria-describedby={ariaDescribedBy}
          onFocus={quietFocus}
          // The styling hook for "nothing selected yet", so a wrapper can tint the trigger from
          // the outside without reaching through to the value span.
          data-placeholder={hasValue ? undefined : ""}
          render={
            <Button
              variant="outline"
              size={size === "sm" ? "sm" : "default"}
              // `pe-9` is the trailing reserve the chevron AND the clear control share, so the
              // label's box is identical whether or not something is selected. The `sm` tier
              // keeps the 14px text of `Select size="sm"`, so an inline row reads as one type.
              // The field look's touch-screen type size reads the tier from here.
              data-size={size}
              className={triggerButtonClass}
              data-slot={`${slot}-trigger`}
              data-flat={flat ? "" : undefined}
            />
          }
        >
          <ComboboxValue>{triggerFace}</ComboboxValue>
        </BaseCombobox.Trigger>
      )}
    </>
  );
  // A short list in a sheet or on a page: the options themselves, 44px rows with a check — plain
  // buttons, so Tab, Enter and Space are all the keys they need. A long one keeps its search.
  const clearAll = () => {
    createdRef.current++;
    onValueChange?.(
      (isMultiple ? [] : null) as SearchableSelectValue<Item, Multiple>,
    );
  };
  const pickRow = (item: Item) => {
    if (isMultiple) {
      const next = isSelected(item)
        ? selectedList.filter((v) => !sameItem(v, item))
        : [...selectedList, item];
      onValueChange?.(next as SearchableSelectValue<Item, Multiple>);
      return;
    }
    createdRef.current++;
    onValueChange?.(item as SearchableSelectValue<Item, Multiple>);
    if (sheet) handleOpenChange(false);
  };
  const shortRows = (
    <div
      role="group"
      aria-label={ariaLabel ?? placeholder}
      data-slot={`${slot}-rows`}
      // On a page its rows start where the page's do; in a sheet, 5px in as every list.
      className={cn("flex min-w-0 flex-col", !inlineProp && "p-1.25")}
    >
      {/* Announced as the popup's status is; the skeleton rows below are what is seen. */}
      <span role="status" className="sr-only">
        {loading ? loadingLabel : null}
      </span>
      {failedFirst ? failedRow : null}
      {loading && !loadMore?.loading ? loadingRows : null}
      {(failedFirst || (loading && !loadMore?.loading) ? [] : allItems).map(
        (item) => {
          const on = isSelected(item);
          return (
            <Button
              key={itemToKey(item)}
              variant="ghost"
              aria-pressed={on}
              data-slot={itemSlot}
              disabled={disabled || itemToDisabledReason?.(item) !== undefined}
              onClick={() => pickRow(item)}
              // 44px rows of 16px words (drop390); a 44px row needs no touch overhang past it.
              className="h-auto min-h-11 w-full min-w-0 justify-start gap-3 rounded-item px-3 py-2 text-start text-base font-normal aria-pressed:bg-transparent hover:aria-pressed:bg-state-hover pointer-coarse:after:inset-0 [&_[data-slot=status-chip]]:text-base"
            >
              {isMultiple ? (
                <span
                  aria-hidden
                  data-checked={on ? "" : undefined}
                  className={checkMarkClasses}
                >
                  {on ? (
                    <CheckIcon className="text-primary-foreground" />
                  ) : null}
                </span>
              ) : null}
              <span className="flex min-w-0 flex-1 items-center gap-2 [&_svg:not([class*='size-'])]:size-5">
                {optionInner(item)}
              </span>
              {on && !isMultiple ? (
                <CheckIcon aria-hidden className="size-5 shrink-0" />
              ) : null}
            </Button>
          );
        },
      )}
      {pagingTail}
      {failureFooter}
      {allItems.length === 0 && !loading && !failedFirst ? (
        <p className="flex min-h-11 items-center px-3 text-base text-muted-foreground">
          {emptyMessage}
        </p>
      ) : null}
    </div>
  );
  // The form's values where no Base UI root holds them (a sheet, `inline`): always mounted in the
  // form, one input per chosen value under `name` (none when nothing is chosen, as Select posts),
  // and while nothing is chosen one nameless input that `required` refuses. Out of sight and out
  // of the tab order; a refused submit hands the keys to the trigger or the list.
  const focusOwner = () =>
    trigger ??
    inlineRef.current?.querySelector<HTMLElement>(
      "input, button:not(:disabled), [tabindex='0']",
    ) ??
    undefined;
  const formValue = (
    <>
      {name != null
        ? selectedList.map((item) => (
            <input
              key={itemToKey(item)}
              type="hidden"
              name={name}
              value={itemToKey(item)}
              disabled={disabled}
            />
          ))
        : null}
      {required && !hasValue ? (
        <input
          aria-hidden
          tabIndex={-1}
          data-slot={`${slot}-required`}
          value=""
          required
          disabled={disabled}
          // Not readOnly: a read-only field skips `required`. Nothing types in it.
          onChange={() => {}}
          onFocus={() => focusOwner()?.focus()}
          onInvalid={() => focusOwner()?.focus()}
          className="pointer-events-none absolute inset-0 -z-10 opacity-0"
        />
      ) : null}
    </>
  );
  if (inlineProp || sheet) {
    const body = plain
      ? shortRows
      : comboboxRoot(listBody, true, inlineProp ? true : isOpen);
    if (inlineProp)
      return (
        <div
          ref={inlineRef}
          data-slot={slot}
          data-inline=""
          className={cn("relative min-w-0", containerClassName)}
        >
          {body}
          {formValue}
        </div>
      );
    // drop390: the head's Clear while anything is chosen, unless the field must hold a value.
    const canClear = hasValue && !required;
    return (
      <div
        ref={rootRef}
        data-slot={slot}
        data-size={size}
        data-variant={variant}
        className={cn(
          "relative min-w-0",
          ghost ? "w-fit" : "w-full",
          containerClassName,
        )}
      >
        <Drawer showSwipeHandle open={isOpen} onOpenChange={handleOpenChange}>
          <DrawerTrigger
            id={id}
            ref={triggerRef}
            disabled={disabled}
            aria-label={triggerLabel}
            aria-invalid={ariaInvalid || undefined}
            aria-describedby={ariaDescribedBy}
            data-placeholder={hasValue ? undefined : ""}
            data-slot={`${slot}-trigger`}
            render={
              <Button
                variant="outline"
                size={size === "sm" ? "sm" : "default"}
                // The field look's touch-screen type size reads the tier from here.
                data-size={size}
                className={triggerButtonClass}
              />
            }
          >
            {triggerFace(value)}
          </DrawerTrigger>
          <DrawerContent showCloseButton data-slot={`${slot}-sheet`}>
            <DrawerHeader>
              <DrawerTitle>
                {sheetTitle ?? ariaLabel ?? placeholder}
              </DrawerTitle>
              {canClear ? (
                <DrawerAction>
                  <Button
                    variant="ghost"
                    data-slot={`${slot}-sheet-clear`}
                    className="h-11 px-3 text-base font-normal"
                    onClick={clearAll}
                  >
                    {sheetClearLabel}
                  </Button>
                </DrawerAction>
              ) : null}
            </DrawerHeader>
            <DrawerBody
              ref={sheetBodyRef}
              gap={0}
              className="p-0"
              style={heldHeight ? { minHeight: heldHeight } : undefined}
            >
              {body}
            </DrawerBody>
          </DrawerContent>
        </Drawer>
        <ChevronDown
          aria-hidden
          className={cn(
            "pointer-events-none absolute end-2.25 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
            disabled && "opacity-50",
          )}
        />
        {formValue}
      </div>
    );
  }
  return (
    <div
      ref={rootRef}
      data-slot={slot}
      data-size={size}
      data-variant={variant}
      data-wrap={wrap ? "" : undefined}
      className={cn(
        "relative min-w-0",
        ghost ? "w-fit" : "w-full",
        containerClassName,
      )}
    >
      {plain ? (
        <PlainSelect<Item | ActionRow, Multiple>
          // The labels come from here, so a closed list mounts nothing to read them from.
          items={[...allItems, ...(clearRow ? [clearRow] : [])].map((item) => ({
            value: item,
            label: isClearRow(item)
              ? clearLabel
              : itemToStringLabel(item as Item),
          }))}
          value={value as never}
          multiple={multiple}
          onValueChange={(next: unknown) => {
            const picked = (Array.isArray(next) ? next : [next]) as (
              Item | ActionRow | null
            )[];
            if (picked.some((p) => p != null && isClearRow(p))) {
              onValueChange?.(
                (isMultiple ? [] : null) as SearchableSelectValue<
                  Item,
                  Multiple
                >,
              );
              return;
            }
            onValueChange?.(next as SearchableSelectValue<Item, Multiple>);
          }}
          isItemEqualToValue={isEqual}
          itemToStringLabel={(item: Item | ActionRow) =>
            isClearRow(item) ? clearLabel : itemToStringLabel(item as Item)
          }
          itemToStringValue={(item: Item | ActionRow) =>
            isActionRow(item) ? "" : itemToKey(item)
          }
          open={open}
          onOpenChange={handleOpenChange}
          disabled={disabled}
          name={name}
          required={required}
        >
          <PlainSelectTrigger
            id={id}
            ref={triggerRef}
            size={size === "sm" ? "sm" : "default"}
            variant={ghost ? "ghost" : "outline"}
            aria-label={triggerLabel}
            aria-invalid={ariaInvalid || undefined}
            aria-describedby={ariaDescribedBy}
            onFocus={quietFocus}
            data-placeholder={hasValue ? undefined : ""}
            data-slot={`${slot}-trigger`}
            className={cn(
              ghost ? "w-fit" : "w-full",
              flat &&
                "border-transparent bg-transparent shadow-none hover:border-transparent dark:border-transparent dark:bg-transparent",
              // The × stands where the chevron is; one control at that end.
              showClear && "[&>svg:last-child]:invisible",
              className,
            )}
          >
            <PlainSelectValue>
              {(selected: Item | Item[] | null) => triggerFace(selected)}
            </PlainSelectValue>
          </PlainSelectTrigger>
          <PlainSelectContent
            className={contentClassName}
            {...(alignItemWithTrigger
              ? null
              : {
                  alignItemWithTrigger: false,
                  align: "start" as const,
                  sideOffset: contentSideOffset ?? 6,
                })}
            emptyLabel={emptyMessage}
            // Select's own status, beside the listbox and announced: skeleton rows while the
            // first rows load, the reason and Try again after a failure (API-38).
            loading={loading && !loadMore?.loading}
            error={failure}
            onRetry={loadMore?.onLoadMore ?? onRetry}
            loadingLabel={loadingLabel}
            retryLabel={retryLabel}
          >
            {/* While it loads afresh no row from before can be taken. */}
            {loading && !loadMore?.loading ? null : allItems.map(renderOption)}
            {pagingTail}
            {clearRow ? (
              <PlainSelectItem
                value={clearRow}
                data-slot={`${slot}-clear-option`}
              >
                {clearLabel}
              </PlainSelectItem>
            ) : null}
          </PlainSelectContent>
        </PlainSelect>
      ) : (
        comboboxRoot(
          <>
            {popupTrigger}
            <ComboboxContent
              align="start"
              sideOffset={contentSideOffset}
              onKeyDown={selectAllRow ? onSpace : undefined}
              className={cn(
                "w-(--anchor-width) p-0",
                // A person list (name over email) gets room so neither line truncates.
                itemToSecondaryLabel &&
                  "min-w-[min(100vw,var(--available-width,100vw),--spacing(72))]",
                contentClassName,
              )}
            >
              {listBody}
            </ComboboxContent>
          </>,
        )
      )}
      {showClear ? (
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={clearLabel}
          disabled={disabled}
          data-slot={`${slot}-clear`}
          className="absolute inset-y-0 end-1.5 my-auto rounded-segment"
          onClick={() => {
            // DS-22: this control unmounts the moment the value clears, which would drop focus
            // to <body>; hand it to the trigger first. No announcement — the change is visible.
            trigger?.focus();
            // A clear supersedes an option still on its way (`onCreateOption`).
            createdRef.current++;
            onValueChange?.(
              (isMultiple ? [] : null) as SearchableSelectValue<Item, Multiple>,
            );
          }}
        >
          <X />
        </Button>
      ) : renderTrigger || plain ? null : (
        <ChevronDown
          aria-hidden
          className={cn(
            "pointer-events-none absolute end-2.25 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
            disabled && "opacity-50",
          )}
        />
      )}
    </div>
  );
}

// The person row is defined with `Select` (DS-2.29), so a plain select never loads this picker.
export { PersonOption, type PersonOptionProps } from "@/components/ui/select";
