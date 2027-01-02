// @vegastack filter-builder@0.249.0 sha256-bjs7YtQtmjKXODv364Da5MX7pefHiPb9zs9F5GT37Yk=

"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Ellipsis,
  Group,
  Plus,
  Search as SearchIcon,
  Trash2,
  Ungroup,
  X,
} from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NumberField } from "@/components/ui/number-field";
import { DatePicker } from "@/components/ui/date-picker";
import { FilterChip } from "@/components/ui/filter-row";
import {
  ListToolbarDrillHeader,
  ListToolbarSheetAction,
  ListToolbarSheetClear,
  ListToolbarSheetDone,
  useInListToolbarSheet,
} from "@/components/ui/list-toolbar";
import {
  PeoplePicker,
  type PeoplePickerOption,
} from "@/components/ui/people-picker";
import { SortableList } from "@/components/ui/sortable-list";
import {
  useAsyncSearch,
  type AsyncSearchLoader,
} from "@/components/ui/use-async-search";
import { parseCalendarDay, toCalendarDay } from "@/lib/date-time";
import {
  panelAddRowClasses,
  panelLabelClasses,
  panelRowClasses,
  panelRowListClasses,
  panelRowUnderGripClasses,
  panelRowWordsClasses,
  TEN_ROWS,
} from "@/lib/panel-row";
import { PanelSearch, PanelSearchField } from "@/components/ui/panel-search";
import {
  LIST_SEARCH_FROM,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type SelectSearchProps,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  FilterBuilderHeadContext,
  useKeyedHighlight,
} from "@/components/ui/list-toolbar-context";

/* ---
`FilterBuilder` (the `filter-bar-managed` item) is the condition builder a list's
advanced filters open: nested and/or groups with a configurable depth cap, condition rows whose
operator set and value editor are chosen by field type, add/remove at any level, and a
read-only chip summary rendered through the real `FilterChip`.

THE GRAMMAR IS HOST-INJECTED — the load-bearing decision. The component owns the tree
SHAPE (`FilterNode`: groups and conditions) and its editing surface; the host supplies a
`vocabulary` describing which fields exist, which operators each accepts, and which
editor type renders the value. The component never validates a field's semantics and
never serialises — the moment it did either, it would have adopted one app's AST.
(The platform's flat, implicitly-AND-ed filter params cannot express nesting; this tree
can, which is why it starts as a tree.)

Deliberately NOT done here:
- No `role="tree"`. Editing controls inside tree items are a known screen-reader trap;
  the structure is nested `<fieldset>`/`<legend>`, which announces group boundaries for
  free and keeps every control an ordinary form control.
- No URL/state serialisation, no persistence, no AI-suggested filters — all host-owned
  (G7), as the shipped `filter-bar` page already records.
- No filtering execution. The output is data; running it against rows is the host's job.
--- */

/** The filter tree: a group of conditions and sub-groups, or one condition. */
export type FilterNode<V = unknown> =
  | {
      type: "group";
      /** How this group's children combine. */
      op: "and" | "or";
      children: FilterNode<V>[];
    }
  | {
      type: "condition";
      /** `key` of a vocabulary field. */
      field: string;
      /** One of that field's declared operator values. */
      operator: string;
      /** The comparison value; omitted for operators with `requiresValue: false`. */
      value?: V;
    };

/** One operator a field supports. */
export interface FilterOperator {
  /** Stable operator value ("contains", "gt", "is-empty"). */
  value: string;
  /** Visible label ("contains", "greater than", "is empty"). */
  label: string;
  /**
   * Whether the operator takes a comparison value. `false` hides the value
   * editor and exempts the condition from the missing-value check — the same as
   * `valueShape: "none"`.
   * @default true
   */
  requiresValue?: boolean;
  /**
   * The shape of the value the operator compares against: `none` (no value — "is empty"),
   * `scalar` (one value — "is"), `list` (several — "is any of") or `range` (two bounds —
   * "between"). Switching to an operator of a different shape clears the value, so a scalar
   * never survives into a list operator. Defaults from `requiresValue`.
   * @default "scalar"
   */
  valueShape?: "none" | "scalar" | "list" | "range";
  /**
   * A `list` operator's words while its condition holds one value or none: "is" for "is any of",
   * "is not" for "is none of", so a condition on one value reads as plainly as it means.
   * @default undefined — always `label`
   */
  oneLabel?: string;
}

/** An operator's words for a condition's value: `oneLabel` while a list holds at most one. */
function operatorLabel(operator: FilterOperator, value: unknown): string {
  if (!operator.oneLabel) return operator.label;
  return Array.isArray(value) && value.length > 1
    ? operator.label
    : operator.oneLabel;
}

/** The value shape an operator declares, falling back to `requiresValue`. */
function valueShapeOf(
  operator: FilterOperator | undefined,
): NonNullable<FilterOperator["valueShape"]> {
  if (operator?.valueShape) return operator.valueShape;
  return operator?.requiresValue === false ? "none" : "scalar";
}

/** One field the host's grammar exposes. */
export interface FilterField<V = unknown> {
  /** Stable field key ("stage", "amount"). */
  key: string;
  /** Visible label ("Stage", "Amount"). */
  label: string;
  /**
   * The field's own icon, 16px, before its name in the field picker: the one its column header
   * shows, so a long list of fields can be scanned.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Editor type for the value — keys the `editors` registry. Opaque to the
   * component: any string works as long as an editor exists for it (a built-in
   * text editor is the fallback).
   */
  type: string;
  /** Operators this field accepts, in menu order. */
  operators: readonly FilterOperator[];
  /**
   * The choices of an option field — what `OptionValueEditor`/`OptionsValueEditor` offer and
   * what `describeFilter` and the chip summary print for a stored value.
   * @default undefined
   */
  options?: readonly {
    value: string;
    label: string;
    /**
     * What the option shows in place of its words: its coloured tag (`StatusChip`, a tag), as the
     * table and Filter's own list draw it.
     * @default undefined
     */
    render?: React.ReactNode;
  }[];
  /**
   * The unit a number field is measured in ("W", "°", "mm"), printed after its values.
   * @default undefined
   */
  unit?: string;
  /**
   * The people a `person` field offers (`PersonValueEditor`). A list here, or `search` for a
   * directory.
   * @default undefined
   */
  people?: readonly PeoplePickerOption[];
  /**
   * Finds people (a `person` field) or records (a `link` field) for a typed query, one keyset
   * page at a time. A person condition stores ids, so a `person` field searched this way (rather
   * than listed in `people`) needs `formatValue` for the chips and `describeFilter` to show names.
   * @default undefined
   */
  search?: AsyncSearchLoader<PeoplePickerOption | FilterRecordOption>;
  /**
   * Format a value for the read-only chip summary.

   * @default undefined
   */
  formatValue?: (value: V) => string;
}

/** What a value editor receives. */
export interface FilterValueEditorProps<V = unknown> {
  /** The condition's field definition. */
  field: FilterField<V>;
  /** The condition's current operator. */
  operator: string;
  /** Current value (may be undefined). */
  value: V | undefined;
  /** Commit a new value. */
  onValueChange: (value: V | undefined) => void;
  /** Accessible name for the editor control. */
  "aria-label": string;
  /** Whether the surrounding builder is disabled.
   * @default false
   */
  disabled?: boolean;
  /** Stable id for the editor control (used by the condition's error wiring).
   * @default undefined
   */
  id?: string;
  /** Set when the condition is missing a required value.
   * @default undefined
   */
  "aria-invalid"?: boolean;
  /** Points at the condition's "Value required" message when invalid.
   * @default undefined
   */
  "aria-describedby"?: string;
  /** The muted words of an empty value ("Choose a value").
   * @default the editor's own
   */
  placeholder?: string;
  /**
   * Set while the condition misses its value: the words that stand in the empty field in place
   * of `placeholder` ("Value required"). The builder turns an editor's empty words red — an
   * input's placeholder, a picker's `data-placeholder` or `data-empty` — so the field carries the
   * message and nothing moves.
   * @default undefined
   */
  valueRequired?: string;
  /**
   * The phone's Value page: the options themselves, in place (44px rows with a check), not a
   * field that opens a second list. Editors without a list ignore it.
   * @default false
   */
  inline?: boolean;
}

/** Props accepted by `FilterBuilder`. */
export interface FilterBuilderProps<V = unknown> {
  /** The host's field grammar. Order is menu order. */
  vocabulary: readonly FilterField<V>[];
  /**
   * Per-type value editors, keyed by `FilterField.type`. Types without an
   * entry fall back to a STRING-VALUED text `Input` — when `V` is not
   * `string`, every field type needs an entry here. Editors are host code — a
   * date field should render the host's date picker, not a text box. `range` and `list` keys
   * override the shape defaults; a `range` operator ("between") never falls back to the
   * field type's single-value editor — it gets `range`, else `NumberRangeEditor`. A
   * `<type>:range` or `<type>:list` key (`"date:range"`, `"person:list"`) wins over both for
   * that type alone.
   * @default undefined
   */
  editors?: Record<string, React.ComponentType<FilterValueEditorProps<V>>>;
  /** The controlled filter tree. Must be a `group` node at the root. */
  value: Extract<FilterNode<V>, { type: "group" }>;
  /** Fired with the next tree on every edit. */
  onValueChange: (value: Extract<FilterNode<V>, { type: "group" }>) => void;
  /**
   * Maximum group nesting depth (the root group is depth 1). New groups are made one level deep
   * whatever this says (TBH-5 A, "Turn into group" in a root condition's menu); a saved tree that
   * nests deeper still opens whole and stays editable. `1` means a flat list: no condition menu.
   * @default 3
   */
  maxDepth?: number;
  /**
   * `false` makes a flat list of conditions — the same as `maxDepth={1}`: no add-group control
   * and no reason. For rule editors ("required when …") that never nest.
   * @default true
   */
  allowGroups?: boolean;
  /**
   * The head's words at its start ("Show this question when"). The head shows while it has a title,
   * or from two conditions on, when "Match all | Match any" stands at its end.
   * @default undefined
   */
  title?: React.ReactNode;
  /**
   * The foot's end, after "Add condition": the host's own action ("Clear", "Remove all").
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * Replaces the rows and the foot — for a builder that has no field to offer yet ("A condition
   * needs an earlier question.").
   * @default undefined
   */
  emptyState?: React.ReactNode;
  /**
   * What the rule is for, read as the root fieldset's name ("Required when") and put before the
   * sentence summary. Falls back to `aria-label`.
   * @default undefined
   */
  prefix?: string;
  /**
   * The builder's own words, for another language or a domain's vocabulary.
   * @default English defaults
   */
  labels?: Partial<FilterBuilderLabels>;
  /**
   * The condition row's field picker: a `Select`, or a `Select search` for a long vocabulary.
   * @default "select"
   */
  fieldPicker?: "select" | "searchable";
  /**
   * Props for the `searchable` field picker — e.g. `remote` with `useAsyncSearch` to search the
   * fields on the server. Every field it offers must also be in `vocabulary`.
   * @default undefined
   */
  fieldPickerProps?: Partial<
    Omit<
      Omit<SelectSearchProps<FilterField<V>>, "search">,
      "value" | "onValueChange" | "multiple" | "id" | "aria-label"
    >
  >;
  /**
   * A row's own validation message, shown under the row and read as its value editor's
   * description. Runs on every render; return `undefined` for a valid row.
   * @default undefined
   */
  conditionError?: (
    condition: Extract<FilterNode<V>, { type: "condition" }>,
    path: number[],
  ) => string | undefined;
  /**
   * How the read-only summary reads: removable chips, or one sentence (`describeFilter`).
   * @default "chips"
   */
  summary?: "chips" | "sentence";
  /**
   * Maximum total conditions across the tree. The add affordances disable at
   * the cap.
   * @default 25
   */
  maxConditions?: number;
  /**
   * Disable every control.
   * @default false
   */
  disabled?: boolean;
  /**
   * Render the collapsed chip summary (via `FilterChip`) instead of the full
   * editing surface. Chips stay removable — removing one prunes that condition
   * from the tree — unless `disabled` is also set.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Accessible name for the builder.
   * @default "Filter conditions"
   */
  "aria-label"?: string;
  /** Extra classes for the root element.
   * @default undefined
   */
  className?: string;
  /**
   * Ref forwarded to the root element.

   * @default undefined
   */
  ref?: React.Ref<HTMLDivElement>;
}

/** Immutably replace the group at `path` (indexes into nested children). */
function updateGroup<V>(
  root: Extract<FilterNode<V>, { type: "group" }>,
  path: readonly number[],
  update: (
    group: Extract<FilterNode<V>, { type: "group" }>,
  ) => Extract<FilterNode<V>, { type: "group" }>,
): Extract<FilterNode<V>, { type: "group" }> {
  if (path.length === 0) return update(root);
  const [head, ...rest] = path;
  const child = root.children[head!];
  if (!child || child.type !== "group") return root;
  const children = [...root.children];
  children[head!] = updateGroup(child, rest, update);
  return { ...root, children };
}

function countConditions(node: FilterNode<unknown>): number {
  if (node.type === "condition") return 1;
  return node.children.reduce((sum, child) => sum + countConditions(child), 0);
}

function nodeAtPath<V>(
  root: FilterNode<V>,
  path: readonly number[],
): FilterNode<V> | undefined {
  let node: FilterNode<V> | undefined = root;
  for (const i of path)
    node = node?.type === "group" ? node.children[i] : undefined;
  return node;
}

function collectConditions<V>(
  node: FilterNode<V>,
  path: readonly number[] = [],
): {
  condition: Extract<FilterNode<V>, { type: "condition" }>;
  path: number[];
}[] {
  if (node.type === "condition") return [{ condition: node, path: [...path] }];
  return node.children.flatMap((child, index) =>
    collectConditions(child, [...path, index]),
  );
}

/**
 * The built-in fallback value editor: a text `Input`. STRING-VALUED — when `V`
 * is not `string`, register a typed editor for that field `type`; the fallback
 * would otherwise write strings into the tree.
 *
 * @example
 * editors={{ text: TextValueEditor }}
 */
export function TextValueEditor<V>({
  field,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  disabled,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  placeholder = "Choose a value",
  valueRequired,
}: FilterValueEditorProps<V>) {
  void field;
  return (
    <Input
      id={id}
      // The condition list's one row height: 28px beside its pickers (TBH-5).
      className="h-7 py-0.5 text-sm pointer-coarse:h-11 pointer-coarse:text-base"
      placeholder={valueRequired ?? placeholder}
      aria-label={ariaLabel}
      aria-invalid={ariaInvalid || undefined}
      aria-describedby={ariaDescribedBy}
      disabled={disabled}
      value={typeof value === "string" ? value : ""}
      onChange={(event) =>
        onValueChange((event.target.value || undefined) as V | undefined)
      }
    />
  );
}

/** The words `FilterBuilder` and `describeFilter` print. */
export interface FilterBuilderLabels {
  /** The "and" match type, in a sentence (`describeFilter`, a group's name). */
  matchAll: string;
  /** The "or" match type, in a sentence. */
  matchAny: string;
  /** The switch's "and". */
  matchAllShort?: string;
  /** The switch's "or". */
  matchAnyShort?: string;
  /** The switch's accessible name. */
  matchType?: string;
  /** A condition's or a group's menu item that copies it below itself. */
  duplicate?: string;
  /** A condition's menu item that makes it a group of one. */
  turnIntoGroup?: string;
  /** A group's menu item that puts its conditions back in the filter. */
  ungroup?: string;
  /** A group's remove button. */
  removeGroup?: string;
  /** A condition's menu button. */
  conditionActions?: string;
  /** A group's menu button. */
  groupActions?: string;
  /** The narrow page's row name for the operator. */
  condition?: string;
  /** The narrow page's row name for the value. */
  value?: string;
  /** The narrow page's remove action. */
  removeCondition?: string;
  /** The narrow page's back button. */
  back?: string;
  /** A phone sheet's Done on a condition's pages: back to the list of conditions. */
  done?: string;
  /** The add-condition button. */
  addCondition: string;
  /**
   * @deprecated Groups come from a condition's menu ("Turn into group"); nothing shows this.
   */
  addGroup: string;
  /** The read-only summary of an empty tree. */
  empty: string;
  /** A missing value's message. */
  valueRequired: string;
  /** The field picker's accessible name. */
  field: string;
  /** The searchable field picker's search field name. */
  searchFields: string;
  /** The operator picker's accessible name. */
  operator: string;
  /** A condition's remove button, from its field label. */
  remove: (label: string) => string;
  /** The foot's Clear (when the host passes no `actions`). */
  clear?: string;
  /** An empty value's muted words. */
  chooseValue?: string;
  /** The phone's row over the conditions, beside the Match switch. */
  conditions?: string;
}

const DEFAULT_LABELS: Required<FilterBuilderLabels> = {
  matchAll: "All conditions match",
  matchAny: "Any condition matches",
  matchAllShort: "Match all",
  matchAnyShort: "Match any",
  matchType: "Match type",
  duplicate: "Duplicate",
  turnIntoGroup: "Turn into group",
  ungroup: "Ungroup",
  removeGroup: "Remove group",
  conditionActions: "Condition actions",
  groupActions: "Group actions",
  condition: "Condition",
  value: "Value",
  removeCondition: "Remove",
  back: "Back",
  done: "Done",
  addCondition: "Add condition",
  addGroup: "Add condition group",
  empty: "No filters",
  valueRequired: "Value required",
  clear: "Clear",
  chooseValue: "Choose a value",
  conditions: "Conditions",
  field: "Field",
  searchFields: "Search fields",
  operator: "Operator",
  remove: (label) => `Remove ${label} condition`,
};

/**
 * A number range as text: `≥ 10 W`, `10–20 W`, `≤ 20 W`. A unit that is a symbol (`°`, `%`)
 * sits on the number; a word unit gets a space.
 *
 * @example
 * formatRange(10, 20, "W"); // "10–20 W"
 */
export function formatRange(min?: number, max?: number, unit?: string): string {
  const withUnit = (text: string) =>
    unit ? (/^[°%′″]/.test(unit) ? `${text}${unit}` : `${text} ${unit}`) : text;
  if (min != null && max != null) return withUnit(`${min}–${max}`);
  if (min != null) return withUnit(`≥ ${min}`);
  if (max != null) return withUnit(`≤ ${max}`);
  return "";
}

/** One stored value, printed for a person: option labels, units, ranges. */
function formatFilterValue<V>(
  field: FilterField<V> | undefined,
  value: unknown,
  listJoin: string,
): string {
  if (value === undefined || value === null || value === "") return "";
  if (field?.formatValue) return field.formatValue(value as V);
  const optionLabel = (v: unknown) =>
    v === FILTER_ME
      ? "me"
      : (field?.options?.find((o) => o.value === v)?.label ??
        field?.people?.find((p) => p.id === v)?.name ??
        String(v));
  if (Array.isArray(value)) return value.map(optionLabel).join(listJoin);
  if (typeof value === "boolean") return value ? "checked" : "unchecked";
  if (typeof value === "object") {
    // The R4 shapes: a link's record, a relative date, a date range; else a number range.
    if ("label" in value && "id" in value)
      return String((value as FilterLinkValue).label);
    if ("relative" in value)
      return describeRelativeDate(value as FilterRelativeDate);
    if ("from" in value || "to" in value) {
      const { from, to } = value as { from?: string; to?: string };
      return from && to
        ? `${from} – ${to}`
        : from
          ? `from ${from}`
          : `until ${to}`;
    }
    const { min, max } = value as { min?: number; max?: number };
    return formatRange(min, max, field?.unit);
  }
  if (typeof value === "number") {
    const unit = field?.unit;
    if (!unit) return String(value);
    return /^[°%′″]/.test(unit) ? `${value}${unit}` : `${value} ${unit}`;
  }
  return optionLabel(value);
}

/**
 * The filter tree as one sentence — "Required when Dimming is not Non-dimmable and Beam angle is
 * at least 30°". Nested groups read in parentheses. An empty tree reads as "".
 *
 * @example
 * describeFilter(tree, vocabulary, { prefix: "Shown when" });
 */
export function describeFilter<V>(
  tree: Extract<FilterNode<V>, { type: "group" }>,
  vocabulary: readonly FilterField<V>[],
  labels: { prefix?: string; and?: string; or?: string } = {},
): string {
  const and = labels.and ?? "and";
  const or = labels.or ?? "or";
  const byKey = new Map(vocabulary.map((f) => [f.key, f]));
  const read = (node: FilterNode<V>, nested: boolean): string => {
    if (node.type === "condition") {
      const field = byKey.get(node.field);
      const operator = field?.operators.find(
        (op) => op.value === node.operator,
      );
      const value = formatFilterValue(field, node.value, ` ${or} `);
      return [
        field?.label ?? node.field,
        operator ? operatorLabel(operator, node.value) : node.operator,
        value,
      ]
        .filter(Boolean)
        .join(" ");
    }
    const parts = node.children
      .map((child) => read(child, true))
      .filter(Boolean);
    const text = parts.join(` ${node.op === "and" ? and : or} `);
    return nested && parts.length > 1 ? `(${text})` : text;
  };
  const body = read(tree, false);
  if (!body) return "";
  return labels.prefix ? `${labels.prefix} ${body}` : body;
}

/**
 * A number value editor on `NumberField`. Commits a number, or `undefined` when cleared. The
 * field's `unit` shows as a suffix.
 *
 * @example
 * editors={{ number: NumberValueEditor }}
 */
export function NumberValueEditor<V>({
  field,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  disabled,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  placeholder = "Choose a value",
  valueRequired,
}: FilterValueEditorProps<V>) {
  return (
    <NumberField
      id={id}
      className="h-7 pointer-coarse:h-11"
      placeholder={valueRequired ?? placeholder}
      aria-label={ariaLabel}
      aria-invalid={ariaInvalid || undefined}
      aria-describedby={ariaDescribedBy}
      disabled={disabled}
      suffix={field.unit}
      value={typeof value === "number" ? value : null}
      onValueChange={(next) =>
        onValueChange((next ?? undefined) as V | undefined)
      }
    />
  );
}

/**
 * A range value editor: Minimum and Maximum `NumberField`s. Either bound may be empty
 * (`{ min }`, `{ max }`), and a minimum above the maximum is an error read on the Minimum field.
 *
 * @example
 * editors={{ range: NumberRangeEditor }}
 */
export function NumberRangeEditor<V>({
  field,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  disabled,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  valueRequired,
}: FilterValueEditorProps<V>) {
  const errorId = React.useId();
  const range = (value ?? {}) as { min?: number; max?: number };
  const inverted =
    range.min != null && range.max != null && range.min > range.max;
  const commit = (next: { min?: number; max?: number }) => {
    const clean: { min?: number; max?: number } = {};
    if (next.min != null) clean.min = next.min;
    if (next.max != null) clean.max = next.max;
    onValueChange(
      (clean.min == null && clean.max == null ? undefined : clean) as
        V | undefined,
    );
  };
  const describedBy = (extra?: string) =>
    [extra, ariaDescribedBy].filter(Boolean).join(" ") || undefined;
  return (
    <span
      role="group"
      aria-label={ariaLabel}
      data-slot="filter-range-editor"
      className="flex min-w-0 flex-wrap items-center gap-2"
    >
      <NumberField
        id={id}
        aria-label="Minimum"
        aria-invalid={inverted || ariaInvalid || undefined}
        aria-describedby={describedBy(inverted ? errorId : undefined)}
        disabled={disabled}
        placeholder={valueRequired}
        suffix={field.unit}
        className="w-28"
        value={range.min ?? null}
        onValueChange={(next) => commit({ ...range, min: next ?? undefined })}
      />
      <span aria-hidden="true" className="text-muted-foreground">
        –
      </span>
      <NumberField
        aria-label="Maximum"
        aria-invalid={inverted || ariaInvalid || undefined}
        aria-describedby={describedBy()}
        disabled={disabled}
        suffix={field.unit}
        className="w-28"
        value={range.max ?? null}
        onValueChange={(next) => commit({ ...range, max: next ?? undefined })}
      />
      {inverted ? (
        <span
          id={errorId}
          data-slot="filter-range-editor-error"
          className="basis-full text-xs text-destructive-text"
        >
          Minimum can't be more than maximum.
        </span>
      ) : null}
    </span>
  );
}

/** What `OptionValueEditor` and `OptionsValueEditor` take: the editor contract plus their words. */
export interface OptionValueEditorProps<
  V = unknown,
> extends FilterValueEditorProps<V> {
  /**
   * Shown while nothing is chosen.
   * @default "Choose a value"
   */
  placeholder?: string;
  /**
   * Accessible name of the search field in a searchable list (more than seven options, or
   * several values).
   * @default "Search options"
   */
  searchLabel?: string;
}

type FilterOption = { value: string; label: string; render?: React.ReactNode };

/** The `Select search` face both option editors share: an inline `sm` trigger. */
const optionPicker = {
  itemToKey: (o: FilterOption) => o.value,
  itemToStringLabel: (o: FilterOption) => o.label,
  renderItem: (o: FilterOption) => o.render ?? o.label,
  renderValue: (o: FilterOption) => o.render ?? o.label,
  size: "sm",
  // The condition list's value column: the cell's width, a long value ends in "…".
  containerClassName: "w-full min-w-0",
  className: "w-full min-w-0",
  contentClassName: "min-w-48",
} as const;

/**
 * One option from the field's `options`, on one picker whose search row shows from nine options.
 *
 * @example
 * editors={{ option: OptionValueEditor }}
 */
export function OptionValueEditor<V>({
  field,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  disabled,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  placeholder = "Choose a value",
  valueRequired,
  searchLabel = "Search options",
  inline,
}: OptionValueEditorProps<V>) {
  const options = field.options ?? [];
  // A chosen value the options no longer list stays chosen, read by its key; the picker lists it as
  // a row of its own (SearchableSelect).
  const missing =
    typeof value === "string" &&
    value !== "" &&
    !options.some((o) => o.value === value)
      ? { value, label: value }
      : null;
  // One picker at every count: its search row shows from nine options (TBH-7), and an option's
  // tag shows in the list and on the field.
  return (
    <Select<FilterOption>
      search
      {...optionPicker}
      items={options}
      value={options.find((o) => o.value === value) ?? missing}
      onValueChange={(next) => onValueChange(next?.value as V | undefined)}
      id={id}
      aria-label={ariaLabel}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      disabled={disabled}
      placeholder={valueRequired ?? placeholder}
      searchLabel={searchLabel}
      inline={inline}
      autoFocus={inline}
    />
  );
}

/**
 * Several options from the field's `options` (a `list` operator — "is any of"), on a
 * `Select search multiple`. Commits the chosen values in option order, or `undefined` when
 * none.
 *
 * @example
 * editors={{ options: OptionsValueEditor }}
 */
export function OptionsValueEditor<V>({
  field,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  disabled,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  placeholder = "Choose a value",
  valueRequired,
  searchLabel = "Search options",
  inline,
}: OptionValueEditorProps<V>) {
  const options = field.options ?? [];
  const selected = Array.isArray(value) ? (value as string[]) : [];
  // A chosen value the options no longer list (a refresh, a later page) stays chosen until the
  // person removes it: it reads by its stored key and is kept, by key, on every change.
  const known = new Map(options.map((o) => [o.value, o]));
  const current = selected.map((v) => known.get(v) ?? { value: v, label: v });
  // Up to two values show as their tags on the field (advA), as one value does; more as a count.
  const empty = valueRequired ?? placeholder;
  const words = (list: FilterOption[]) =>
    list.length === 0
      ? empty
      : list.length > 2
        ? `${list.length} selected`
        : list.map((o) => o.label).join(", ");
  return (
    <Select<FilterOption, true>
      search
      {...optionPicker}
      renderTriggerValue={words}
      renderTriggerContent={(list) =>
        list.length === 0 ? (
          <span
            data-placeholder=""
            className="min-w-0 truncate text-muted-foreground"
          >
            {empty}
          </span>
        ) : list.length <= 2 && list.some((o) => o.render != null) ? (
          <span className="flex min-w-0 items-center gap-1 overflow-hidden">
            {list.map((o) => (
              <span key={o.value} className="flex min-w-0 shrink items-center">
                {o.render ?? o.label}
              </span>
            ))}
          </span>
        ) : (
          <span className="min-w-0 truncate">{words(list)}</span>
        )
      }
      multiple
      items={options}
      value={current}
      onValueChange={(next) => {
        const keys = new Set(next.map((o) => o.value));
        const ordered = [
          ...options.filter((o) => keys.has(o.value)).map((o) => o.value),
          ...selected.filter((v) => !known.has(v) && keys.has(v)),
        ];
        onValueChange(
          (ordered.length > 0 ? ordered : undefined) as V | undefined,
        );
      }}
      id={id}
      aria-label={ariaLabel}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      disabled={disabled}
      placeholder={valueRequired ?? placeholder}
      searchLabel={searchLabel}
      inline={inline}
      autoFocus={inline}
    />
  );
}

/**
 * A condition's value control. It is left (`onLeave`) when the focus is neither in it nor in a
 * picker it opened: those are portals, inside its React tree but not its DOM, so its `focus`
 * events say where they are. A picker is up (`onPicking`) while one of its controls is expanded or
 * the focus is in one of its portals. Both are read from where the focus is, at each focus and a
 * task after a blur or a picker's closing: a closing picker can take its focused element away
 * with no blur, and its focus guards take the focus on the way out.
 */
function FilterValueBox({
  onLeave,
  onPicking,
  missing,
  children,
}: {
  onLeave: () => void;
  onPicking: (up: boolean) => void;
  /** The value is wanted and empty and the condition shows it: its empty words turn red. */
  missing: boolean;
  children: React.ReactNode;
}) {
  const box = React.useRef<HTMLSpanElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  /** The last element of its own portals that had the focus. */
  const portalFocus = React.useRef<Element | null>(null);
  const latest = React.useRef({ onLeave, onPicking });
  React.useEffect(() => {
    latest.current = { onLeave, onPicking };
  });
  const settle = React.useCallback(() => {
    const node = box.current;
    if (!node) return;
    const active = document.activeElement;
    const was = portalFocus.current;
    const inPortal =
      active != null &&
      was != null &&
      was.isConnected &&
      (active === was ||
        (was.closest("[data-base-ui-portal]")?.contains(active) ?? false));
    if (!inPortal) portalFocus.current = null;
    const inside = active != null && node.contains(active);
    latest.current.onPicking(
      inPortal || node.querySelector('[aria-expanded="true"]') != null,
    );
    if (!inside && !inPortal) latest.current.onLeave();
  }, []);
  const later = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      settle();
    }, 0);
  }, [settle]);
  React.useEffect(() => {
    const node = box.current;
    if (!node || typeof MutationObserver === "undefined") return;
    // A picker opening or closing; closed with the focus gone elsewhere, the value was left.
    const observer = new MutationObserver(later);
    observer.observe(node, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-expanded"],
    });
    return () => {
      observer.disconnect();
      if (timer.current) clearTimeout(timer.current);
      // Gone with its picker (a phone's Value page): its condition reads as it is again.
      latest.current.onPicking(false);
    };
  }, [later]);
  return (
    <span
      ref={box}
      data-slot="filter-builder-value"
      data-missing={missing ? "" : undefined}
      // "Value required" stands in the empty field in place of its placeholder, in the error
      // colour, whatever the editor: an input's placeholder, a picker's empty words
      // (`data-placeholder`, a date's `data-empty`). No line of its own, so nothing ever moves.
      className="flex min-w-0 *:w-full *:min-w-0 data-missing:[&_[data-empty]]:text-destructive-text data-missing:[&_[data-placeholder]]:text-destructive-text data-missing:[&_input::placeholder]:text-destructive-text"
      onFocus={(event) => {
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
        if (!event.currentTarget.contains(event.target))
          portalFocus.current = event.target;
        settle();
      }}
      onBlur={later}
    >
      {children}
    </span>
  );
}

/**
 * `FilterBuilder` — the stateful nested and/or filter builder
 * (`filter-bar-managed`). The host injects the grammar (`vocabulary` +
 * `editors`); the component owns the tree editing surface: group op pickers,
 * per-field operator menus, per-type value editors, add/remove at any level
 * with depth and condition caps, a missing-value check, and a read-only
 * `FilterChip` summary.
 *
 * Removing a condition moves focus to the next condition in the same group, or
 * to the group's add-condition button when it was the last — keyboard users
 * never fall back to the top of the page.
 *
 * @example
 * const [tree, setTree] = React.useState<FilterNode<string> & { type: "group" }>({
 *   type: "group", op: "and", children: [],
 * });
 * <FilterBuilder
 *   vocabulary={[
 *     { key: "stage", label: "Stage", type: "text",
 *       operators: [{ value: "is", label: "is" }] },
 *   ]}
 *   value={tree}
 *   onValueChange={setTree}
 * />
 */
export function FilterBuilder<V = unknown>({
  vocabulary,
  editors,
  value,
  onValueChange,
  maxDepth: maxDepthProp = 3,
  allowGroups = true,
  prefix,
  title,
  actions,
  emptyState,
  labels: labelsProp,
  fieldPicker = "select",
  fieldPickerProps,
  conditionError,
  summary = "chips",
  maxConditions = 25,
  disabled = false,
  readOnly = false,
  "aria-label": ariaLabel = "Filter conditions",
  className,
  ref,
}: FilterBuilderProps<V>) {
  const idBase = React.useId();
  const maxDepth = allowGroups ? maxDepthProp : 1;
  const labels = {
    ...DEFAULT_LABELS,
    ...labelsProp,
  } as Required<FilterBuilderLabels>;
  const opLabel = { and: labels.matchAll, or: labels.matchAny };
  const rootName = prefix ?? ariaLabel;
  // DS-28: "Value required" shows only once the value control was touched (blurred) or the
  // enclosing form was submitted — a freshly added row is not an error yet.
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [touched, setTouched] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [submitted, setSubmitted] = React.useState(false);
  // The value whose picker is up (a calendar, a list): its "Value required" waits until it closes.
  const [picking, setPicking] = React.useState<string | null>(null);
  const markTouched = React.useCallback((key: string) => {
    setTouched((prev) => (prev.has(key) ? prev : new Set(prev).add(key)));
  }, []);
  React.useEffect(() => {
    const form = rootRef.current?.closest("form");
    if (!form) return;
    const onSubmit = () => setSubmitted(true);
    form.addEventListener("submit", onSubmit, true);
    return () => form.removeEventListener("submit", onSubmit, true);
  }, []);
  const mergedRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  // After a removal, focus the element with this id once the tree re-renders.
  // Armed for exactly one commit: if the controlled host rejects the change
  // (no re-render follows), the id expires instead of yanking focus on some
  // unrelated later render.
  const pendingFocusId = React.useRef<string | null>(null);
  const focusTimers = React.useRef<number[]>([]);
  const armFocus = React.useCallback((id: string) => {
    pendingFocusId.current = id;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        pendingFocusId.current = null;
      }),
    );
  }, []);
  React.useEffect(() => {
    if (pendingFocusId.current) {
      const id = pendingFocusId.current;
      pendingFocusId.current = null;
      const place = () => {
        const target = document.getElementById(id);
        // A disabled/absent target would silently drop focus to <body>.
        if (!target || target.matches(":disabled")) return;
        if (document.activeElement === target) return;
        // A closing menu hands focus back to its trigger, which a regrouped row has lost: the
        // hand-over repeats once the menu is gone, unless the person has moved on in the builder.
        const current = document.activeElement;
        if (
          current &&
          current !== document.body &&
          rootRef.current?.contains(current) &&
          !current.matches('[data-slot="filter-builder-row-menu"]')
        )
          return;
        target.focus();
      };
      const first = document.getElementById(id);
      if (first && !first.matches(":disabled")) first.focus();
      focusTimers.current.forEach(clearTimeout);
      // The repeat is for the closing menu only: the person's next key or press ends it, so it
      // never pulls focus out of a menu they have just opened.
      const stop = () => {
        focusTimers.current.forEach(clearTimeout);
        focusTimers.current = [];
        document.removeEventListener("pointerdown", stop, true);
        document.removeEventListener("keydown", stop, true);
      };
      document.addEventListener("pointerdown", stop, true);
      document.addEventListener("keydown", stop, true);
      focusTimers.current = [60, 200].map((ms, i) =>
        window.setTimeout(() => {
          place();
          if (i === 1) stop();
        }, ms),
      );
    }
  });
  React.useEffect(() => () => focusTimers.current.forEach(clearTimeout), []);

  const totalConditions = countConditions(value);
  const atConditionCap = totalConditions >= maxConditions;
  const fieldByKey = React.useMemo(
    () => new Map(vocabulary.map((field) => [field.key, field])),
    [vocabulary],
  );

  const switchHost = React.useContext(FilterBuilderHeadContext);
  // The narrow form (a phone's sheet, adv390): one summary row per condition, each opening its
  // own page with Field, Condition and the value.
  const [narrow, setNarrow] = React.useState(false);
  const inSheet = useInListToolbarSheet();
  React.useLayoutEffect(() => {
    const node = rootRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const read = () => setNarrow(node.getBoundingClientRect().width < 448);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const [editing, setEditingState] = React.useState<readonly number[] | null>(
    null,
  );
  // The narrow edit page's own next page: the field list, the conditions, or the value.
  const [editStep, setEditStep] = React.useState<
    "field" | "operator" | "value" | null
  >(null);
  // Into each phone page goes the focus: its first row or search field (TBH-5).
  const focusPage = React.useRef(false);
  const setEditing = (path: readonly number[] | null) => {
    setEditStep(null);
    setEditingState(path);
    if (path) focusPage.current = true;
  };
  const openStep = (step: "field" | "operator" | "value") => {
    setEditStep(step);
    focusPage.current = true;
  };
  React.useEffect(() => {
    if (!focusPage.current) return;
    const page = rootRef.current?.querySelector<HTMLElement>(
      '[data-slot="filter-builder-edit"]',
    );
    if (!page) return;
    // A list on the page places the keys itself as it mounts (now, or when it has loaded); the
    // page only takes over for its other editors, and gives an empty page's keys to Back.
    focusPage.current = false;
    if (
      page.contains(document.activeElement) &&
      document.activeElement !== page
    )
      return;
    // While its list loads, Back holds the keys; the list takes them when it mounts, if it has
    // anything to take them. In a phone's sheet Back is the sheet head's ‹.
    const backButton =
      page.querySelector<HTMLElement>(
        '[data-slot="filter-builder-edit-back"]',
      ) ??
      page
        .closest('[data-slot="drawer-content"]')
        ?.querySelector<HTMLElement>('[data-slot="list-toolbar-sheet-back"]') ??
      null;
    if (page.querySelector('[aria-busy="true"]')) {
      backButton?.focus();
      return;
    }
    const target =
      page.querySelector<HTMLElement>(
        editStep
          ? '[data-slot="filter-builder-edit-step"] :is(input, button:not(:disabled), [tabindex="0"])'
          : '[data-slot="filter-builder-edit-row"]:not(:disabled)',
      ) ?? backButton;
    target?.focus();
  });

  const rowId = (path: readonly number[]) => `${idBase}-row-${path.join("-")}`;
  const addId = (path: readonly number[]) => `${idBase}-add-${path.join("-")}`;
  const editRowId = (path: readonly number[], step: string) =>
    `${idBase}-edit-${path.join("-")}-${step}`;

  if (readOnly) {
    const conditions = collectConditions(value);
    return (
      <div
        ref={ref}
        data-slot="filter-builder"
        data-read-only=""
        data-disabled={disabled ? "" : undefined}
        role="group"
        aria-label={ariaLabel}
        // `inert` (not just pointer-events) — a frozen summary must not be
        // keyboard-editable either.
        inert={disabled || undefined}
        className={cn(
          "flex flex-wrap items-center gap-1.5",
          disabled && "opacity-50",
          className,
        )}
      >
        {conditions.length === 0 ? (
          <span className="text-xs text-muted-foreground">{labels.empty}</span>
        ) : summary === "sentence" ? (
          <p data-slot="filter-builder-sentence" className="text-sm">
            {describeFilter(value, vocabulary, {
              prefix,
            })}
          </p>
        ) : (
          conditions.map(({ condition, path }) => {
            const field = fieldByKey.get(condition.field);
            const operator = field?.operators.find(
              (op) => op.value === condition.operator,
            );
            const formatted =
              condition.value === undefined
                ? undefined
                : formatFilterValue(field, condition.value, ", ");
            const label = field?.label ?? condition.field;
            return (
              <FilterChip
                key={path.join("-")}
                label={label}
                value={[
                  operator
                    ? operatorLabel(operator, condition.value)
                    : condition.operator,
                  formatted,
                ]
                  .filter(Boolean)
                  .join(" ")}
                removeLabel={`Remove ${label} filter`}
                onRemove={() => {
                  const parentPath = path.slice(0, -1);
                  const index = path[path.length - 1]!;
                  onValueChange(
                    updateGroup(value, parentPath, (g) => ({
                      ...g,
                      children: g.children.filter((_, i) => i !== index),
                    })),
                  );
                }}
              />
            );
          })
        )}
      </div>
    );
  }

  // TBH-5 A: groups are made one level deep (from a condition's own menu, in the root). A saved
  // filter with groups inside groups still opens whole and stays editable.
  const groupsAllowed = maxDepth > 1;
  const totalShown = countConditions(value);

  const replaceAt = (
    path: readonly number[],
    make: (
      node: FilterNode<V>,
    ) => FilterNode<V> | readonly FilterNode<V>[] | null,
  ) => {
    const parentPath = path.slice(0, -1);
    const index = path[path.length - 1]!;
    onValueChange(
      updateGroup(value, parentPath, (g) => {
        const node = g.children[index];
        if (!node) return g;
        const made = make(node);
        const children = [...g.children];
        children.splice(
          index,
          1,
          ...(made == null
            ? []
            : Array.isArray(made)
              ? made
              : [made as FilterNode<V>]),
        );
        return { ...g, children };
      }),
    );
  };

  const addCondition = (path: readonly number[]) => {
    // Read inside the handler and guard: a compiled memo must never dereference an empty
    // vocabulary while rendering.
    // The first field not used yet, so a second condition doesn't repeat the first (TBH-5).
    const used = new Set(
      collectConditions(value).map((c) => c.condition.field),
    );
    const first = vocabulary.find((f) => !used.has(f.key)) ?? vocabulary[0];
    if (!first) return;
    const at = nodeAtPath(value, path);
    armFocus(rowId([...path, at?.type === "group" ? at.children.length : 0]));
    onValueChange(
      updateGroup(value, path, (g) => ({
        ...g,
        children: [
          ...g.children,
          {
            type: "condition",
            field: first.key,
            operator: first.operators[0]?.value ?? "",
          },
        ],
      })),
    );
  };

  const matchSwitch = (
    group: Extract<FilterNode<V>, { type: "group" }>,
    path: readonly number[],
  ) => (
    <ToggleGroup
      data-slot="filter-builder-match"
      aria-label={labels.matchType}
      variant="segmented"
      spacing={0.5}
      deselectable={false}
      disabled={disabled}
      value={[group.op]}
      onValueChange={(next) => {
        const op = next[0];
        if ((op === "and" || op === "or") && op !== group.op)
          onValueChange(updateGroup(value, path, (g) => ({ ...g, op })));
      }}
      className="shrink-0"
    >
      <ToggleGroupItem value="and">{labels.matchAllShort}</ToggleGroupItem>
      <ToggleGroupItem value="or">{labels.matchAnyShort}</ToggleGroupItem>
    </ToggleGroup>
  );

  /** The one menu of a condition or a group: Duplicate, then Turn into group or Ungroup. */
  // A condition's or group's actions, one list for the desktop menu and the phone's edit page.
  const rowActions = (
    node: FilterNode<V>,
    path: readonly number[],
    parentOp: "and" | "or",
  ) => {
    const depth = path.length; // a root child is depth 1
    const canGroup = groupsAllowed && node.type === "condition" && depth === 1;
    const atCap =
      atConditionCap || totalConditions + countConditions(node) > maxConditions;
    return [
      {
        key: "duplicate",
        label: labels.duplicate,
        icon: <Copy aria-hidden />,
        disabled: atCap,
        run: () => {
          armFocus(rowId([...path.slice(0, -1), path[path.length - 1]! + 1]));
          replaceAt(path, (n) => [n, n]);
        },
      },
      ...(canGroup
        ? [
            {
              key: "group",
              label: labels.turnIntoGroup,
              icon: <Group aria-hidden />,
              disabled: false,
              run: () => {
                // The keys stay on the condition, now the group's first.
                armFocus(rowId([...path, 0]));
                replaceAt(path, (n) => ({
                  type: "group" as const,
                  // The group reads the other way from the filter round it.
                  op: parentOp === "and" ? ("or" as const) : ("and" as const),
                  children: [n],
                }));
              },
            },
          ]
        : []),
      ...(node.type === "group"
        ? [
            {
              key: "ungroup",
              label: labels.ungroup,
              icon: <Ungroup aria-hidden />,
              disabled: false,
              run: () => {
                armFocus(rowId(path));
                replaceAt(path, (n) => (n.type === "group" ? n.children : n));
              },
            },
          ]
        : []),
    ];
  };

  const rowMenu = (
    node: FilterNode<V>,
    path: readonly number[],
    parentOp: "and" | "or",
    label: string,
  ) => {
    const actions = rowActions(node, path, parentOp);
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={label}
              data-slot="filter-builder-row-menu"
              disabled={disabled}
              className="text-muted-foreground"
            />
          }
        >
          <Ellipsis aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {actions.map((action) => (
            <DropdownMenuItem
              key={action.key}
              disabled={action.disabled}
              onClick={action.run}
            >
              {action.icon}
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const conditionParts = (
    child: Extract<FilterNode<V>, { type: "condition" }>,
    childPath: number[],
    page?: { onChosen: () => void },
  ) => {
    const field = fieldByKey.get(child.field);
    const operator = field?.operators.find((op) => op.value === child.operator);
    const shape = valueShapeOf(operator);
    const needsValue = field != null && shape !== "none";
    const touchKey = `${childPath.join("-")}-`;
    const valueEmpty =
      child.value === undefined ||
      child.value === ("" as unknown) ||
      (Array.isArray(child.value) && child.value.length === 0);
    // A value wanted and left empty turns the condition invalid; "Value required" then stands in
    // the empty field, so nothing moves.
    const missingValue =
      needsValue &&
      valueEmpty &&
      // An open picker holds a left value's red back; a submitted form shows it regardless.
      (submitted || (touched.has(touchKey) && picking !== touchKey));
    // "between" is always two boxes: a host's `range` editor, else Minimum–Maximum. A single-value
    // editor registered for the field's type never answers a range — it would store one number
    // where the operator needs two bounds.
    const Editor: React.ComponentType<FilterValueEditorProps<V>> | null = field
      ? ((shape !== "scalar"
          ? editors?.[`${field.type}:${shape}`]
          : undefined) ??
        (shape === "range"
          ? (editors?.range ?? NumberRangeEditor<V>)
          : ((shape === "list" ? editors?.list : undefined) ??
            editors?.[field.type] ??
            (shape === "list" && field.options
              ? OptionsValueEditor<V>
              : field.options
                ? OptionValueEditor<V>
                : TextValueEditor<V>))))
      : null;
    const rowError = conditionError?.(child, childPath);
    const invalid = missingValue || rowError !== undefined;
    const editorId = `${rowId(childPath)}-value`;
    const errorId = `${rowId(childPath)}-error`;
    const path = childPath.slice(0, -1);
    const index = childPath[childPath.length - 1]!;
    const patchCondition = (
      patch: Partial<Extract<FilterNode<V>, { type: "condition" }>>,
    ) =>
      onValueChange(
        updateGroup(value, path, (g) => {
          const children = [...g.children];
          children[index] = { ...child, ...patch };
          return { ...g, children };
        }),
      );
    const changeField = (nextKey: string | undefined) => {
      const nextField = nextKey ? fieldByKey.get(nextKey) : undefined;
      if (!nextField || nextField.key === child.field) return;
      // Changing field resets operator (and value when the editor type changes — a date value in
      // a text field is garbage).
      patchCondition({
        field: nextField.key,
        operator: nextField.operators[0]?.value ?? "",
        value: nextField.type === field?.type ? child.value : undefined,
      });
    };
    // A row error (`conditionError`) is about the row, not only its value — and with a no-value
    // operator there is no editor to carry it — so the field picker reads it.
    const rowErrorProps =
      rowError !== undefined
        ? { "aria-invalid": true, "aria-describedby": errorId }
        : {};
    const searchFields =
      fieldPicker === "searchable" || vocabulary.length >= LIST_SEARCH_FROM;
    const fieldControl = searchFields ? (
      <Select<FilterField<V>>
        search
        items={vocabulary}
        itemToKey={(f) => f.key}
        itemToStringLabel={(f) => f.label}
        renderItem={(f) => fieldName(f, true)}
        renderValue={(f) => fieldName(f)}
        searchLabel={labels.searchFields}
        searchPlaceholder={labels.searchFields}
        placeholder={labels.field}
        size="sm"
        containerClassName="w-full min-w-0"
        className="w-full"
        contentClassName="min-w-56"
        {...fieldPickerProps}
        value={field ?? null}
        isItemEqualToValue={(a, b) => a.key === b.key}
        onValueChange={(next) => changeField(next?.key)}
        id={rowId(childPath)}
        aria-label={labels.field}
        {...rowErrorProps}
        disabled={disabled}
      />
    ) : (
      <Select
        items={fieldNames(vocabulary)}
        value={field ? child.field : null}
        onValueChange={(nextKey) => changeField(String(nextKey))}
        disabled={disabled}
      >
        <SelectTrigger
          id={rowId(childPath)}
          size="sm"
          aria-label={labels.field}
          {...rowErrorProps}
          className="w-full min-w-0"
        >
          <SelectValue placeholder={labels.field} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="start">
          {vocabulary.map((f) => (
            <SelectItem key={f.key} value={f.key}>
              {fieldName(f, true)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
    const changeOperator = (nextValue: string) => {
      const nextOperator = field?.operators.find(
        (op) => op.value === nextValue,
      );
      patchCondition({
        operator: nextValue,
        // A value of another shape is garbage for the new operator — a scalar under "is any
        // of", a list under "is" — and an operator that takes no value must not leave a stale
        // one in the tree for the host to serialise.
        value:
          valueShapeOf(nextOperator) === valueShapeOf(operator)
            ? child.value
            : undefined,
      });
    };
    // One condition is nothing to choose: its words stand where the menu would, plain and muted,
    // in the menu's box (its clear 1px border, 10px in) so the row keeps its height and line.
    const operatorControl =
      field?.operators.length === 1 ? (
        <span
          data-slot="filter-builder-operator"
          data-single=""
          title={operatorLabel(field.operators[0]!, child.value)}
          className="flex h-7 w-full min-w-0 items-center border border-transparent ps-2.5 pe-2 text-sm text-muted-foreground"
        >
          <span className="min-w-0 truncate">
            {operatorLabel(field.operators[0]!, child.value)}
          </span>
        </span>
      ) : (
        <Select
          items={Object.fromEntries(
            (field?.operators ?? []).map((op) => [
              op.value,
              operatorLabel(op, child.value),
            ]),
          )}
          value={field ? child.operator : null}
          onValueChange={(next) => changeOperator(String(next))}
          disabled={disabled || field == null}
        >
          <SelectTrigger
            size="sm"
            aria-label={labels.operator}
            // A long condition still cut at this width reads whole on hover.
            title={operator ? operatorLabel(operator, child.value) : undefined}
            className="w-full min-w-0"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} align="start">
            {(field?.operators ?? []).map((op) => (
              <SelectItem key={op.value} value={op.value}>
                {operatorLabel(op, child.value)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    const valueControl =
      needsValue && Editor && field ? (
        <FilterValueBox
          missing={missingValue}
          onLeave={() => markTouched(touchKey)}
          onPicking={(up) =>
            setPicking((was) => (up ? touchKey : was === touchKey ? null : was))
          }
        >
          <Editor
            field={field}
            operator={child.operator}
            value={child.value}
            onValueChange={(next) => {
              patchCondition({ value: next });
              // The phone's Value page: one choice made, back to the condition (as its Condition
              // page does); several stay open to add more.
              if (page && shape === "scalar" && field.options) page.onChosen();
            }}
            inline={page != null}
            aria-label={`${field.label} value`}
            disabled={disabled}
            id={editorId}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? errorId : undefined}
            placeholder={labels.chooseValue}
            valueRequired={missingValue ? labels.valueRequired : undefined}
          />
          {/* "Value required" reads in the field itself; this copy is what the editor's
              `aria-describedby` names. Out of the flow: it takes no line and no grid cell. */}
          {missingValue ? (
            <span
              id={errorId}
              data-slot="filter-builder-condition-error"
              className="sr-only"
            >
              {labels.valueRequired}
            </span>
          ) : null}
        </FilterValueBox>
      ) : null;
    // A host's own message (`conditionError`) has no field to stand in, so it shows under the row.
    const error =
      !missingValue && rowError !== undefined ? (
        <span
          id={errorId}
          data-slot="filter-builder-condition-error"
          className="block text-xs text-destructive-text"
        >
          {rowError}
        </span>
      ) : null;
    return {
      field,
      operator,
      value: child.value,
      invalid,
      missingValue,
      changeField,
      changeOperator,
      needsValue,
      fieldControl,
      operatorControl,
      valueControl,
      error,
      label: field?.label ?? labels.field,
    };
  };

  /** Remove a node and move focus to its neighbour, or to the group's Add condition. */
  const removeAt = (
    group: Extract<FilterNode<V>, { type: "group" }>,
    path: readonly number[],
    index: number,
  ) => {
    const siblings = group.children.map((_, i) => i).filter((i) => i !== index);
    const next =
      siblings.find((i) => i > index) ??
      siblings.filter((i) => i < index).pop();
    armFocus(
      next !== undefined
        ? // Indexes shift down after removal for rows past the removed one.
          `${rowId([...path, next > index ? next - 1 : next])}`
        : addId(path),
    );
    // Paths shift after a removal, so the touched marks of this group's rows would point at the
    // wrong rows; drop them.
    setTouched((prev) => {
      const prefix = `${path.join("-")}-`;
      return new Set([...prev].filter((key) => !key.startsWith(prefix)));
    });
    onValueChange(
      updateGroup(value, path, (g) => ({
        ...g,
        children: g.children.filter((_, i) => i !== index),
      })),
    );
  };

  const addButton = (path: readonly number[], quiet: boolean) => (
    <Button
      id={addId(path)}
      variant="ghost"
      size="sm"
      data-slot="filter-builder-add"
      className={cn(
        // Phone (adv390): a 44px row whose plus and words stand on the line of the conditions'
        // icons and words above (12px in, an 18px plus over their 16px icons, 10px to the words so
        // they start where the conditions' words do, 16px regular).
        // TBH-5 at 1440: 12px medium, as Add sort.
        "w-fit px-1.5 font-medium pointer-coarse:h-11 pointer-coarse:min-w-0 pointer-coarse:flex-1 pointer-coarse:basis-auto pointer-coarse:justify-start pointer-coarse:gap-2.5 pointer-coarse:px-3 pointer-coarse:text-base pointer-coarse:font-normal pointer-coarse:after:inset-0",
        // Narrow (the summary rows): as large as the rows, with a mouse too (judge 14). It grows
        // along a foot's row, never shrinks its 44px in a group's column (`basis-auto`).
        narrow &&
          "h-11 min-w-0 flex-1 basis-auto justify-start gap-2.5 px-3 text-base font-normal after:inset-0 [&>svg]:size-4.5",
        quiet && "text-muted-foreground",
      )}
      disabled={disabled || atConditionCap || vocabulary.length === 0}
      onClick={() => addCondition(path)}
    >
      <Plus aria-hidden className="size-4 pointer-coarse:size-4.5" />{" "}
      {labels.addCondition}
    </Button>
  );

  const capReason = atConditionCap ? (
    <span
      data-slot="filter-builder-cap-reason"
      className="text-xs text-muted-foreground"
    >
      {maxConditions === 1
        ? "A filter can hold 1 condition at most"
        : `A filter can hold ${maxConditions} conditions at most`}
    </span>
  ) : null;

  /* ---------------------------------------------------------------- wide: the condition list */

  const renderRows = (
    group: Extract<FilterNode<V>, { type: "group" }>,
    path: readonly number[],
  ): React.ReactNode =>
    group.children.map((child, index) => {
      const childPath = [...path, index];
      if (child.type === "group") {
        const depth = childPath.length + 1;
        return (
          <fieldset
            key={childPath.join("-")}
            data-slot="filter-builder-group"
            data-depth={depth}
            data-op={child.op}
            disabled={disabled}
            className={cn(
              "flex min-w-0 flex-col gap-1 rounded-block p-1.5",
              // A saved group inside a group (deeper than new ones go) is outlined, not a second
              // tile: two stacked fills would sink the fields' edges into the grey.
              // Light: half the tile's step (#f8), so the fields' edges stay; dark keeps the tile.
              depth > 2
                ? "border border-border"
                : "bg-state-tile/50 dark:bg-state-tile",
            )}
          >
            <legend className="sr-only">
              {`Condition group (${opLabel[child.op]})`}
            </legend>
            <div className="flex min-w-0 items-center gap-1">
              <Select
                items={{ and: labels.matchAllShort, or: labels.matchAnyShort }}
                value={child.op}
                onValueChange={(next) => {
                  if (next === "and" || next === "or")
                    onValueChange(
                      updateGroup(value, childPath, (g) => ({
                        ...g,
                        op: next,
                      })),
                    );
                }}
                disabled={disabled}
              >
                <SelectTrigger
                  id={rowId(childPath)}
                  size="sm"
                  variant="ghost"
                  aria-label={labels.matchType}
                  className="w-fit text-muted-foreground"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} align="start">
                  <SelectItem value="and">{labels.matchAllShort}</SelectItem>
                  <SelectItem value="or">{labels.matchAnyShort}</SelectItem>
                </SelectContent>
              </Select>
              <span className="ms-auto flex items-center">
                {rowMenu(child, childPath, group.op, labels.groupActions)}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground"
                  aria-label={labels.removeGroup}
                  disabled={disabled}
                  onClick={() => removeAt(group, path, index)}
                >
                  <X aria-hidden />
                </Button>
              </span>
            </div>
            {renderRows(child, childPath)}
            {addButton(childPath, true)}
          </fieldset>
        );
      }
      const parts = conditionParts(child, childPath);
      return (
        <div
          key={childPath.join("-")}
          data-slot="filter-builder-condition"
          data-invalid={parts.invalid ? "" : undefined}
          className="grid min-w-0 grid-cols-[minmax(0,10rem)_minmax(0,8rem)_minmax(0,1fr)_auto] items-center gap-x-1.5 gap-y-1"
        >
          {parts.fieldControl}
          {parts.operatorControl}
          {parts.valueControl ?? <span aria-hidden />}
          {/* Visible at rest (RULES.md: × in Filter is always shown); the menu only where groups are. */}
          <span className="flex items-center">
            {groupsAllowed
              ? rowMenu(child, childPath, group.op, labels.conditionActions)
              : null}
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label={labels.remove(parts.label)}
              disabled={disabled}
              onClick={() => removeAt(group, path, index)}
            >
              <X aria-hidden />
            </Button>
          </span>
          {/* A host's message, under the value and the ×, inside the row's four columns: a fifth
              would narrow the value and move the ×. */}
          {parts.error ? (
            <span className="col-span-2 col-start-3">{parts.error}</span>
          ) : null}
        </div>
      );
    });

  /* ------------------------------------------------- narrow: summaries, one page per condition */

  const nodeAt = (path: readonly number[]): FilterNode<V> | undefined => {
    let node: FilterNode<V> | undefined = value;
    for (const i of path)
      node = node?.type === "group" ? node.children[i] : undefined;
    return node;
  };

  const renderSummaries = (
    group: Extract<FilterNode<V>, { type: "group" }>,
    path: readonly number[],
  ): React.ReactNode =>
    group.children.map((child, index) => {
      const childPath = [...path, index];
      if (child.type === "group")
        return (
          <div
            key={childPath.join("-")}
            data-slot="filter-builder-group"
            data-depth={childPath.length + 1}
            className={cn(
              // Its tile 8px inside the panel, and a group inside it 8px inside that (judge 14).
              "mx-2 flex min-w-0 flex-col rounded-block py-1",
              childPath.length > 1
                ? "border border-border"
                : "bg-state-tile/50 dark:bg-state-tile",
            )}
          >
            <div className="flex min-h-11 items-center justify-between gap-2 ps-1.5 pe-1">
              {/* The group's own Match switch, as on the desktop (the phone can change it). */}
              {matchSwitch(child, childPath)}
              {rowMenu(child, childPath, group.op, labels.groupActions)}
            </div>
            {renderSummaries(child, childPath)}
            {addButton(childPath, true)}
          </div>
        );
      const field = fieldByKey.get(child.field);
      const operator = field?.operators.find(
        (op) => op.value === child.operator,
      );
      const formatted =
        child.value === undefined
          ? undefined
          : formatFilterValue(field, child.value, ", ");
      return (
        <Button
          key={childPath.join("-")}
          id={rowId(childPath)}
          variant="ghost"
          data-slot="filter-builder-summary"
          disabled={disabled}
          onClick={() => setEditing(childPath)}
          className="h-11 w-full pointer-coarse:after:inset-0 min-w-0 justify-start gap-3 rounded-item px-3 text-start text-base font-normal [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
        >
          {field?.icon}
          <span className="min-w-0 flex-1 truncate">
            {[
              field?.label ?? labels.field,
              operator ? operatorLabel(operator, child.value) : undefined,
              formatted,
            ]
              .filter(Boolean)
              .join(" ")}
            {formatted == null && valueShapeOf(operator) !== "none" ? (
              <span className="text-muted-foreground">
                {" "}
                {labels.chooseValue}
              </span>
            ) : null}
          </span>
          <ChevronRight aria-hidden />
        </Button>
      );
    });

  const editPage = (path: readonly number[]) => {
    const node = nodeAt(path);
    if (!node || node.type !== "condition") return null;
    const parentPath = path.slice(0, -1);
    const parent = nodeAt(parentPath);
    // Back from a step: the edit page again, with the focus on the row that opened the step.
    const back = () => {
      const from = editStep;
      // A host that searches the fields itself starts from no words next time, as the page does.
      if (from === "field" && fieldPicker === "searchable")
        fieldPickerProps?.onSearchChange?.("");
      // Back from the Value page is leaving the value, as moving out of it is on the wide row:
      // left empty, the condition's page reads "Value required".
      if (from === "value") markTouched(`${path.join("-")}-`);
      setEditStep(null);
      if (from) armFocus(editRowId(path, from));
    };
    const parts = conditionParts(node, [...path], { onChosen: back });
    // A phone sheet's Done on a condition's pages (A7): back to the list of conditions, where Done
    // closes the sheet.
    const toList = () => {
      setEditStep(null);
      armFocus(rowId(path));
      setEditing(null);
    };
    // adv390: in a phone's sheet each page's ‹ and name are the sheet's one head; elsewhere a
    // 44px back row heads the page.
    const backTo = (label: string, onBack: () => void) =>
      inSheet ? (
        <ListToolbarDrillHeader
          title={label}
          onBack={onBack}
          backLabel={labels.back}
          sheetAction={
            <ListToolbarSheetDone onDone={toList}>
              {labels.done}
            </ListToolbarSheetDone>
          }
        />
      ) : (
        <Button
          variant="ghost"
          aria-label={labels.back}
          data-slot="filter-builder-edit-back"
          className="h-11 w-full pointer-coarse:after:inset-0 justify-start gap-2 px-3 text-base font-medium [&_svg]:size-5 [&_svg]:text-muted-foreground"
          onClick={onBack}
        >
          <ChevronLeft aria-hidden />
          <span className="min-w-0 truncate">{label}</span>
        </Button>
      );
    // adv390: each line is a row — its name, then the value muted and a chevron — that opens its
    // own page.
    const row = (
      step: "field" | "operator" | "value",
      label: string,
      shown: React.ReactNode,
    ) =>
      // A field with one condition has no page of choices behind its Condition row: the row reads
      // as plain words, with no chevron and no stop for the keys, at the same height and inset.
      step === "operator" && parts.field?.operators.length === 1 ? (
        <div
          data-slot="filter-builder-edit-row"
          data-step={step}
          data-single=""
          className="flex h-11 w-full min-w-0 items-center justify-between gap-3 px-3 text-base"
        >
          <span className="shrink-0">{label}</span>
          <span className="min-w-0 truncate text-muted-foreground">
            {shown}
          </span>
        </div>
      ) : (
        <Button
          id={editRowId(path, step)}
          variant="ghost"
          data-slot="filter-builder-edit-row"
          data-step={step}
          disabled={disabled}
          onClick={() => openStep(step)}
          className="h-11 w-full pointer-coarse:after:inset-0 min-w-0 justify-between gap-3 rounded-item px-3 text-base font-normal [&_svg]:size-5 [&_svg]:text-muted-foreground"
        >
          <span className="shrink-0">{label}</span>
          <span className="flex min-w-0 items-center gap-1 text-muted-foreground">
            <span className="min-w-0 truncate">{shown}</span>
            <ChevronRight aria-hidden />
          </span>
        </Button>
      );
    // Each step is the same list as everywhere (`Select search`, inline): 44px rows with a check,
    // a search row from nine and, for fields, the host's own search and paging (TBH-7).
    const stepPage = (
      step: "field" | "operator" | "value",
      title: string,
      content: React.ReactNode,
    ) => (
      <div
        data-slot="filter-builder-edit"
        data-step={step}
        className="flex min-w-0 flex-col"
      >
        {backTo(title, back)}
        <div data-slot="filter-builder-edit-step" className="min-w-0">
          {content}
        </div>
        {step === "value" && parts.error ? (
          <span className="px-3">{parts.error}</span>
        ) : null}
      </div>
    );
    if (editStep === "field")
      return stepPage(
        "field",
        labels.field,
        <Select<FilterField<V>>
          search
          inline
          autoFocus
          items={vocabulary}
          itemToKey={(f) => f.key}
          itemToStringLabel={(f) => f.label}
          renderItem={(f) => fieldName(f, true)}
          searchLabel={labels.searchFields}
          searchPlaceholder={labels.searchFields}
          {...(fieldPicker === "searchable" ? fieldPickerProps : undefined)}
          value={parts.field ?? null}
          isItemEqualToValue={(a, b) => a.key === b.key}
          onValueChange={(next) => {
            if (!next) return;
            parts.changeField(next.key);
            back();
          }}
          aria-label={labels.field}
        />,
      );
    if (editStep === "operator")
      return stepPage(
        "operator",
        labels.condition,
        <Select<FilterOperator>
          search
          inline
          autoFocus
          items={parts.field?.operators ?? []}
          itemToKey={(op) => op.value}
          itemToStringLabel={(op) => operatorLabel(op, parts.value)}
          renderItem={(op) => operatorLabel(op, parts.value)}
          value={parts.operator ?? null}
          isItemEqualToValue={(a, b) => a.value === b.value}
          onValueChange={(next) => {
            if (!next) return;
            parts.changeOperator(next.value);
            back();
          }}
          aria-label={labels.condition}
        />,
      );
    if (editStep === "value" && parts.valueControl)
      return stepPage(
        "value",
        // The value's page is named by its field ("Status"), as Filter's own value pages are.
        parts.field?.label ?? labels.value,
        <div className="pb-2 *:w-full">{parts.valueControl}</div>,
      );
    const formatted =
      node.value === undefined
        ? undefined
        : formatFilterValue(parts.field, node.value, ", ");
    const parentOp = parent?.type === "group" ? parent.op : "and";
    return (
      <div data-slot="filter-builder-edit" className="flex min-w-0 flex-col">
        {backTo(parts.label, () => {
          armFocus(rowId(path));
          setEditing(null);
        })}
        {row("field", labels.field, parts.field?.label ?? labels.field)}
        {row(
          "operator",
          labels.condition,
          parts.operator ? operatorLabel(parts.operator, parts.value) : "",
        )}
        {parts.needsValue
          ? row(
              "value",
              labels.value,
              formatted ??
                (parts.missingValue ? (
                  // As on the wide row: the empty value's words, in the error colour.
                  <span
                    data-slot="filter-builder-value-required"
                    className="text-destructive-text"
                  >
                    {labels.valueRequired}
                  </span>
                ) : (
                  labels.chooseValue
                )),
            )
          : null}
        {parts.error ? <span className="px-3">{parts.error}</span> : null}
        {/* The desktop row menu's actions, as rows (Duplicate, Turn into group). */}
        {rowActions(node, path, parentOp).map((action) => (
          <Button
            key={action.key}
            variant="ghost"
            data-slot="filter-builder-edit-action"
            disabled={disabled || action.disabled}
            className="h-11 w-full pointer-coarse:after:inset-0 justify-start gap-3 px-3 text-base font-normal [&_svg]:size-5 [&_svg]:text-muted-foreground"
            onClick={() => {
              setEditing(null);
              action.run();
            }}
          >
            {action.icon}
            {action.label}
          </Button>
        ))}
        <Button
          variant="ghost"
          data-slot="filter-builder-edit-remove"
          className="h-11 w-full pointer-coarse:after:inset-0 justify-start gap-3 px-3 text-base font-normal text-destructive-text [&_svg]:size-5 [&_svg]:text-destructive-text"
          disabled={disabled}
          onClick={() => {
            setEditing(null);
            if (parent?.type === "group")
              removeAt(parent, parentPath, path[path.length - 1]!);
          }}
        >
          <Trash2 aria-hidden className="text-destructive-text" />
          {labels.removeCondition}
        </Button>
      </div>
    );
  };

  // adv390: on a phone the switch is a row of its own — "Conditions" at the start — never squeezed
  // into the sheet's head.
  const switchInHost = switchHost != null && !narrow;
  const head =
    title != null || (totalShown > 1 && !switchInHost) ? (
      <div
        data-slot="filter-builder-head"
        className={cn(
          "flex min-h-10 min-w-0 shrink-0 items-center gap-2 px-3.5 py-1.5",
          !narrow && "border-b border-border",
          narrow && "min-h-13 px-3",
        )}
      >
        {title != null ? (
          <span className="min-w-0 flex-1 truncate text-sm font-medium">
            {title}
          </span>
        ) : narrow && totalShown > 1 ? (
          <span className="min-w-0 flex-1 truncate text-base">
            {labels.conditions}
          </span>
        ) : null}
        {totalShown > 1 ? (
          <span
            className={cn(title != null ? "" : "ms-auto", narrow && "ms-auto")}
          >
            {matchSwitch(value, [])}
          </span>
        ) : null}
      </div>
    ) : null;

  const editingNode = editing ? nodeAt(editing) : undefined;

  return (
    <div
      ref={mergedRef}
      data-slot="filter-builder"
      data-empty={value.children.length === 0 ? "" : undefined}
      data-narrow={narrow ? "" : undefined}
      // In a panel with a height of its own the head and foot stay and only the rows scroll.
      className={cn("flex max-h-full min-h-0 min-w-0 flex-col", className)}
    >
      {switchInHost && totalShown > 1 && title == null
        ? createPortal(matchSwitch(value, []), switchHost)
        : null}
      {narrow && editingNode?.type === "condition" ? (
        editPage(editing!)
      ) : (
        <fieldset
          data-slot="filter-builder-group"
          data-depth={1}
          data-op={value.op}
          disabled={disabled}
          // `contents`: a fieldset's own box never lets its rows shrink inside a capped panel, so
          // the root's flex column lays out the head, the scrolling rows and the foot directly.
          // The fieldset keeps its group, name and `disabled` (TBH-5).
          className="contents"
        >
          <legend className="sr-only">{rootName}</legend>
          {head}
          {emptyState != null ? (
            <div
              data-slot="filter-builder-empty"
              className="px-3.5 py-3 text-sm text-muted-foreground"
            >
              {emptyState}
            </div>
          ) : (
            <>
              {value.children.length > 0 ? (
                <div
                  data-slot="filter-builder-rows"
                  className={cn(
                    "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain",
                    // Rows 32 apart: 28px fields, 4px between (TBH-5).
                    narrow ? "gap-0.5 py-1" : "gap-1 p-2",
                  )}
                >
                  {narrow ? renderSummaries(value, []) : renderRows(value, [])}
                </div>
              ) : null}
              <div
                data-slot="filter-builder-foot"
                className={cn(
                  "flex min-h-10 min-w-0 shrink-0 flex-wrap items-center gap-2 px-2 py-1",
                  // Phone: Add condition starts where the condition rows do, so its plus stands
                  // in their icons' column.
                  narrow && "px-0",
                  !narrow &&
                    value.children.length > 0 &&
                    "border-t border-border",
                )}
              >
                {addButton([], false)}
                {capReason}
                {actions != null ? (
                  <span
                    data-slot="filter-builder-actions"
                    className="ms-auto flex items-center gap-1"
                  >
                    {actions}
                  </span>
                ) : totalShown > 0 ? (
                  // With a condition set, Clear is always there, muted, at the end (TBH-5).
                  <Button
                    variant="ghost"
                    size="sm"
                    data-slot="filter-builder-clear"
                    disabled={disabled}
                    // A finger's 44px target, the target itself: nothing reaches past the sheet.
                    className="ms-auto px-2 font-normal text-muted-foreground pointer-coarse:h-11 pointer-coarse:px-3 pointer-coarse:text-base pointer-coarse:after:inset-0"
                    onClick={() => {
                      armFocus(addId([]));
                      onValueChange({ ...value, children: [] });
                    }}
                  >
                    {labels.clear}
                  </Button>
                ) : null}
              </div>
            </>
          )}
        </fieldset>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * R4 value editors: date, person, checkbox, link
 * ----------------------------------------------------------------------------------------------*/

/** The person value meaning "whoever is reading" — `PersonValueEditor`'s "Me". */
export const FILTER_ME = "@me";

/** The relative dates `DateValueEditor` offers, in its menu's order. */
export type FilterRelativeDateKind =
  "today" | "tomorrow" | "this_week" | "next_week" | "last_days" | "next_days";

/** A relative date a `DateValueEditor` stores instead of a day. */
export interface FilterRelativeDate {
  /**
   * Today, tomorrow, this or next week (Monday to Sunday in the reader's week), or the last or
   * next `days` days. A kind the editor doesn't offer (a host's own) still shows, in words.
   */
  relative: FilterRelativeDateKind | (string & {});
  /**
   * How many days `last_days` or `next_days` covers.
   * @default 7
   */
  days?: number;
}

const RELATIVE_DATE_LABELS: Record<FilterRelativeDateKind, string> = {
  today: "Today",
  tomorrow: "Tomorrow",
  this_week: "This week",
  next_week: "Next week",
  last_days: "Last N days",
  next_days: "Next N days",
};

/** A relative date's kind the editor doesn't know, in words: "last_month" reads "Last month". */
function relativeKindWords(kind: string) {
  const words = kind.replace(/[_-]+/g, " ").trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** A relative date in a filter's sentence: "today", "next week", "the next 3 days". */
function describeRelativeDate(value: FilterRelativeDate) {
  const days = value.days ?? 7;
  switch (value.relative) {
    case "last_days":
      return days === 1 ? "the last day" : `the last ${days} days`;
    case "next_days":
      return days === 1 ? "the next day" : `the next ${days} days`;
    default:
      return relativeKindWords(value.relative).toLowerCase();
  }
}

/**
 * What a date condition holds: an ISO calendar day ("2026-10-24"), a relative date, or — for a
 * `range` operator ("between") — `{ from, to }` days.
 */
export type FilterDateValue =
  string | FilterRelativeDate | { from?: string; to?: string };

/** One record a `link` field's `search` finds. */
export interface FilterRecordOption {
  /** The record's id — what the condition stores. */
  value: string;
  /** Its name. */
  label: string;
  /**
   * The record kind's icon, from the host.
   * @default undefined
   */
  icon?: React.ReactNode;
}

/** What a `link` condition holds: the record's id and the name it was chosen by. */
export interface FilterLinkValue {
  id: string;
  label: string;
}

/** The value shape of the condition's operator (an editor gets the operator's value only). */
function shapeFor<V>(field: FilterField<V>, operator: string) {
  return valueShapeOf(field.operators.find((op) => op.value === operator));
}

const DATE_MODES = [
  "on",
  "today",
  "tomorrow",
  "this_week",
  "next_week",
  "last_days",
  "next_days",
] as const;
/** A kind of date in the menu; a host's own relative kind keeps its string. */
type DateMode = (typeof DATE_MODES)[number] | (string & {});
const counted = (mode: DateMode): mode is "last_days" | "next_days" =>
  mode === "last_days" || mode === "next_days";

/**
 * A date value editor. A single-day operator ("is", "before", "after") offers a day from the
 * calendar or a relative date — Today, Tomorrow, This week, Next week, Last or Next N days; a `range` operator ("between")
 * takes two days. Days are ISO calendar days, so a reader's time zone never moves them.
 *
 * @example
 * editors={{ date: DateValueEditor }}
 */
export function DateValueEditor<V>({
  field,
  operator,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  disabled,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  valueRequired,
}: FilterValueEditorProps<V>) {
  const commit = (next: FilterDateValue | undefined) =>
    onValueChange(next as V | undefined);
  const day = (iso: string | undefined) =>
    iso ? parseCalendarDay(iso) : undefined;
  if (shapeFor(field, operator) === "range") {
    const range = (value ?? {}) as { from?: string; to?: string };
    const set = (next: { from?: string; to?: string }) =>
      commit(next.from || next.to ? next : undefined);
    return (
      <span
        role="group"
        aria-label={ariaLabel}
        data-slot="filter-date-range-editor"
        className="flex min-w-0 flex-wrap items-center gap-2"
      >
        <DatePicker
          id={id}
          size="sm"
          aria-label="From"
          aria-invalid={ariaInvalid || undefined}
          aria-describedby={ariaDescribedBy}
          disabled={disabled}
          placeholder={valueRequired}
          value={day(range.from)}
          onValueChange={(date) =>
            set({ ...range, from: date ? toCalendarDay(date) : undefined })
          }
        />
        <span aria-hidden="true" className="text-muted-foreground">
          –
        </span>
        <DatePicker
          size="sm"
          aria-label="To"
          aria-invalid={ariaInvalid || undefined}
          aria-describedby={ariaDescribedBy}
          disabled={disabled}
          value={day(range.to)}
          onValueChange={(date) =>
            set({ ...range, to: date ? toCalendarDay(date) : undefined })
          }
        />
      </span>
    );
  }
  const relative =
    value != null && typeof value === "object" && "relative" in value
      ? (value as FilterRelativeDate)
      : null;
  const mode: DateMode = relative ? relative.relative : "on";
  // A kind the editor doesn't offer (the host's own) stays chosen and reads in words.
  const known = (DATE_MODES as readonly string[]).includes(mode);
  const modes: readonly DateMode[] = known ? DATE_MODES : [...DATE_MODES, mode];
  const modeLabels: Record<string, string> = {
    on: "Exact date",
    ...RELATIVE_DATE_LABELS,
    ...(known ? null : { [mode]: relativeKindWords(mode) }),
  };
  const choose = (chosen: DateMode) => {
    // The kind already chosen: the day or the count it holds stays.
    if (chosen === mode) return;
    if (counted(chosen))
      commit({ relative: chosen, days: relative?.days ?? 7 });
    else commit({ relative: chosen });
  };
  // One box (advA): the day, or the relative date, on its trigger; the relative dates stand in
  // the calendar's rail, so a narrow condition (a group's, a phone's) still reads whole.
  return (
    <span
      role="group"
      aria-label={ariaLabel}
      data-slot="filter-date-editor"
      data-kind={mode}
      className="flex w-full min-w-0 items-center gap-1.5"
    >
      <DatePicker
        id={id}
        size="sm"
        aria-label={`${ariaLabel}: ${mode === "on" ? "Exact date" : modeLabels[mode]}`}
        aria-invalid={ariaInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        disabled={disabled}
        placeholder={valueRequired ?? "Choose a date"}
        className="min-w-0 flex-1"
        value={
          mode === "on" && typeof value === "string" ? day(value) : undefined
        }
        valueLabel={mode === "on" ? undefined : modeLabels[mode]}
        onValueChange={(date) => commit(date ? toCalendarDay(date) : undefined)}
        actions={modes
          .filter((m) => m !== "on")
          .map((m) => ({
            label: modeLabels[m]!,
            selected: m === mode,
            onSelect: () => choose(m),
          }))}
      />
      {counted(mode) ? (
        <NumberField
          aria-label="Days"
          aria-invalid={ariaInvalid || undefined}
          aria-describedby={ariaDescribedBy}
          disabled={disabled}
          min={1}
          // The count's own box, without − and +, so "Next N days" beside it reads whole in a
          // group's narrower value (arrow keys still step it).
          hideControls
          // The condition list's one row height (28px, TBH-5) and an Input's ground (none of its
          // own: a group's tile shows through), as the text value beside it.
          className="h-7 w-12 shrink-0 bg-transparent pointer-coarse:h-11"
          inputClassName="text-sm pointer-coarse:text-base"
          value={relative?.days ?? 7}
          onValueChange={(days) =>
            commit({ relative: mode, days: Math.max(1, days ?? 1) })
          }
        />
      ) : null}
    </span>
  );
}

/**
 * A person value editor on `PeoplePicker`: the field's `people` (or its `search`), with "Me" first
 * — stored as `FILTER_ME`, so a saved view means whoever opens it. A `list` operator ("is any
 * of") picks several.
 *
 * @example
 * editors={{ person: PersonValueEditor }}
 */
export function PersonValueEditor<V>({
  field,
  operator,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  disabled,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  valueRequired,
  meLabel = "Me",
}: FilterValueEditorProps<V> & {
  /**
   * The name of the "whoever is reading" option.
   * @default "Me"
   */
  meLabel?: string;
}) {
  const me: PeoplePickerOption = { id: FILTER_ME, name: meLabel };
  // The condition stores ids; the options chosen from a `search` are remembered for their names.
  const [seen, setSeen] = React.useState<Record<string, PeoplePickerOption>>(
    {},
  );
  const optionOf = (personId: string): PeoplePickerOption =>
    personId === FILTER_ME
      ? me
      : (field.people?.find((p) => p.id === personId) ??
        seen[personId] ?? { id: personId, name: personId });
  const remember = (options: readonly PeoplePickerOption[]) =>
    setSeen((current) => ({
      ...current,
      ...Object.fromEntries(options.map((o) => [o.id, o])),
    }));
  const common = {
    options: field.people,
    search: field.search as AsyncSearchLoader<PeoplePickerOption> | undefined,
    leadingOptions: [me],
    size: "sm" as const,
    disabled,
    id,
    "aria-label": ariaLabel,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    placeholder: valueRequired,
  };
  if (shapeFor(field, operator) === "list") {
    const ids = Array.isArray(value) ? (value as string[]) : [];
    return (
      <PeoplePicker
        {...common}
        multiple
        value={ids.map(optionOf)}
        onValueChange={(next) => {
          remember(next);
          onValueChange(
            (next.length > 0 ? next.map((o) => o.id) : undefined) as
              V | undefined,
          );
        }}
      />
    );
  }
  return (
    <PeoplePicker
      {...common}
      value={typeof value === "string" ? optionOf(value) : null}
      onValueChange={(next) => {
        if (next) remember([next]);
        onValueChange((next?.id ?? undefined) as V | undefined);
      }}
    />
  );
}

/**
 * A checkbox value editor: Checked or Unchecked, stored as `true` or `false`.
 *
 * @example
 * editors={{ checkbox: CheckboxValueEditor }}
 */
export function CheckboxValueEditor<V>({
  value,
  onValueChange,
  "aria-label": ariaLabel,
  disabled,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  valueRequired,
  checkedLabel = "Checked",
  uncheckedLabel = "Unchecked",
}: FilterValueEditorProps<V> & {
  /** @default "Checked" */
  checkedLabel?: string;
  /** @default "Unchecked" */
  uncheckedLabel?: string;
}) {
  return (
    <Select
      items={{ true: checkedLabel, false: uncheckedLabel }}
      value={typeof value === "boolean" ? String(value) : null}
      onValueChange={(next) =>
        onValueChange(
          (next == null ? undefined : next === "true") as V | undefined,
        )
      }
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        size="sm"
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        className="w-full min-w-0"
      >
        <SelectValue placeholder={valueRequired ?? "Choose a value"} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="true">{checkedLabel}</SelectItem>
        <SelectItem value="false">{uncheckedLabel}</SelectItem>
      </SelectContent>
    </Select>
  );
}

/**
 * A link value editor: searches the field's records through the host's `search` (keyset paged,
 * debounced, race-safe) and stores the one chosen as `{ id, label }`, shown as a `RecordChip`.
 *
 * @example
 * editors={{ link: LinkValueEditor }}
 */
export function LinkValueEditor<V>({
  field,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  disabled,
  id,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  placeholder = "Find a record…",
  valueRequired,
  searchLabel = "Search records",
}: FilterValueEditorProps<V> & {
  /** @default "Find a record…" */
  placeholder?: string;
  /** @default "Search records" */
  searchLabel?: string;
}) {
  const loader = React.useCallback<AsyncSearchLoader<FilterRecordOption>>(
    async (query, context) =>
      field.search
        ? ((await field.search(query, context)) as {
            items: FilterRecordOption[];
            nextCursor?: string | null;
          })
        : { items: [] },
    [field],
  );
  // A condition switched to another link field searches that field's records, from page one.
  const search = useAsyncSearch(loader, { deps: [field.key] });
  const chosen = value as FilterLinkValue | undefined;
  const current: FilterRecordOption | null = chosen
    ? { value: chosen.id, label: chosen.label }
    : null;
  return (
    <Select<FilterRecordOption>
      search
      {...optionPicker}
      remote
      items={search.items}
      onSearchChange={search.onSearchChange}
      loading={search.loading}
      settled={search.settled}
      error={search.error}
      loadMore={search.loadMore}
      value={current}
      onValueChange={(next) =>
        onValueChange(
          (next ? { id: next.value, label: next.label } : undefined) as
            V | undefined,
        )
      }
      // Plain content: the option row and the trigger are the only interactive parts.
      renderItem={(option) => (
        <span className="flex min-w-0 items-center gap-1.5">
          {option.icon ? (
            <span
              aria-hidden
              className="flex shrink-0 text-muted-foreground [&_svg]:size-3.5"
            >
              {option.icon}
            </span>
          ) : null}
          <span className="min-w-0 truncate">{option.label}</span>
        </span>
      )}
      id={id}
      aria-label={ariaLabel}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      disabled={disabled}
      placeholder={valueRequired ?? placeholder}
      searchLabel={searchLabel}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * R4: SortBuilder and GroupByPicker
 * ----------------------------------------------------------------------------------------------*/

/** One sort key: a vocabulary field and a direction. */
export interface SortBuilderEntry {
  key: string;
  dir: "asc" | "desc";
}

/** A field `SortBuilder` can sort by. */
/** Every field reads "Ascending" and "Descending" (TBH-6), so a field brings no words of its own. */
export type SortField = Pick<FilterField, "key" | "label" | "icon">;

/** Props accepted by `SortBuilder`. */
export interface SortBuilderProps {
  /** The fields that can sort — the same vocabulary `FilterBuilder` takes. */
  vocabulary: readonly SortField[];
  /** The sort keys, first one first. */
  value: readonly SortBuilderEntry[];
  /** Called with the next keys. */
  onChange: (value: SortBuilderEntry[]) => void;
  /**
   * The most keys.
   * @default 3
   */
  max?: number;
  /**
   * Show the keys as removable `FilterChip`s instead of the editor.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Disable every control.
   * @default false
   */
  disabled?: boolean;
  /**
   * Accessible name of the list, and the header's title.
   * @default "Sort"
   */
  "aria-label"?: string;
  /**
   * Show the header row: the title, and "Clear" while any key is set. Off where the surface
   * already has a title (a drill-in's header).
   * @default true
   */
  header?: boolean;
  /**
   * The component's words.
   * @default English
   */
  labels?: Partial<SortBuilderLabels>;
  /** Extra classes for the root.
   * @default undefined
   */
  className?: string;
}

/** The words `SortBuilder` shows. */
export interface SortBuilderLabels {
  /** The header's "remove every key" action. */
  clear: string;
  /** The append action. */
  addSort: string;
  /** The note that replaces the append action at `max`. */
  limit: (max: number) => string;
  /** A sort's direction options. */
  ascending: string;
  /** A sort's direction options. */
  descending: string;
  /** The field list's search row. */
  searchFields?: string;
  /** No field matches the search. */
  noMatch?: string;
  /** Back from the field list to the sorts. */
  back?: string;
  /** The field picker's name, where one sort at a time (`max` 1) changes field in place. */
  field?: string;
}

const SORT_BUILDER_LABELS: Required<SortBuilderLabels> = {
  clear: "Clear",
  addSort: "Add sort",
  limit: (max) => `Up to ${max} sorts`,
  ascending: "Ascending",
  descending: "Descending",
  searchFields: "Search fields",
  noMatch: "No fields match",
  back: "Back",
  field: "Sort by",
};

/**
 * Row ids that stay with a ROW, not with the field it shows: changing a row's field keeps its id
 * (so its picker keeps focus), a move or a remove carries the ids along, and a list replaced from
 * outside gets fresh ones.
 */
function useRowIds(count: number) {
  const ids = React.useRef<string[]>([]);
  const next = React.useRef(0);
  const fresh = () => `row-${(next.current += 1)}`;
  if (ids.current.length !== count)
    ids.current = Array.from(
      { length: count },
      (_, i) => ids.current[i] ?? fresh(),
    );
  return {
    ids: ids.current,
    move: (from: number, to: number) => {
      const list = [...ids.current];
      const [moved] = list.splice(from, 1);
      list.splice(to, 0, moved!);
      ids.current = list;
    },
    remove: (index: number) => {
      ids.current = ids.current.filter((_, i) => i !== index);
    },
  };
}

function remaining<T extends { key: string }>(
  vocabulary: readonly T[],
  taken: readonly string[],
  keep?: string,
) {
  return vocabulary.filter((f) => f.key === keep || !taken.includes(f.key));
}

/**
 * A field's name, with its icon when it has one: on one line in a trigger, wrapping in a list
 * (`wrap`), where two long names must stay apart.
 */
function fieldName(
  field: Pick<FilterField, "key" | "label" | "icon">,
  wrap = false,
): React.ReactNode {
  if (!field.icon) return field.label;
  return (
    <span
      key={field.key}
      className="flex min-w-0 items-center gap-2 [&>svg]:flex-none [&>svg]:text-muted-foreground [&>svg:not([class*='size-'])]:size-4"
    >
      {field.icon}
      <span className={wrap ? "min-w-0 wrap-anywhere" : "truncate"}>
        {field.label}
      </span>
    </span>
  );
}

/** What a field `Select` prints for its value, by key. */
function fieldNames(
  fields: readonly Pick<FilterField, "key" | "label" | "icon">[],
): Record<string, React.ReactNode> {
  return Object.fromEntries(fields.map((f) => [f.key, fieldName(f)]));
}

/** "Add sort", "Add level": the last row, its + under the grips and its words under the fields'. */
const ADD_ROW = cn(panelRowClasses, panelAddRowClasses);

/** Two rows or more have grips; the words stand on one line with and without them. */
const rowWords = (rows: number) =>
  rows > 1 ? panelRowUnderGripClasses : panelRowWordsClasses;

/** A field picker row control both builders share: a `Select` over the fields still free. */
function FieldSelect({
  fields,
  value,
  onChange,
  disabled,
  label,
  className,
}: {
  fields: readonly Pick<FilterField, "key" | "label" | "icon">[];
  value: string;
  onChange: (key: string) => void;
  disabled?: boolean;
  label: string;
  className?: string;
}) {
  return (
    <Select
      items={fieldNames(fields)}
      value={value}
      onValueChange={(next) => {
        if (next != null) onChange(String(next));
      }}
      disabled={disabled}
    >
      {/* A menu row, not a boxed field: the menus' 28px row type, a chevron at the end. */}
      <SelectTrigger
        size="sm"
        variant="ghost"
        aria-label={label}
        data-slot="field-select"
        className={cn(panelRowClasses, "w-fit min-w-36 state-layer", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {fields.map((f) => (
          <SelectItem key={f.key} value={f.key}>
            {fieldName(f, true)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/**
 * `SortBuilder` — up to three sort keys, first one first: a field and a direction per row, drag
 * (or the keyboard move mode) to reorder on `SortableList`, × to remove, "Add sort" to append the
 * next free field. `readOnly` shows
 * the keys as removable `FilterChip`s. It edits data; the host sorts.
 *
 * @example
 * <SortBuilder
 *   vocabulary={[{ key: "due", label: "Due" }, { key: "qty", label: "Qty" }]}
 *   value={[{ key: "due", dir: "asc" }]}
 *   onChange={setSort}
 * />
 */
export function SortBuilder({
  vocabulary,
  value,
  onChange,
  max = 3,
  readOnly = false,
  disabled = false,
  "aria-label": ariaLabel = "Sort",
  header = true,
  labels: labelsProp,
  className,
}: SortBuilderProps) {
  const labels = {
    ...SORT_BUILDER_LABELS,
    ...labelsProp,
  } as Required<SortBuilderLabels>;
  const labelOf = (key: string) =>
    vocabulary.find((f) => f.key === key)?.label ?? key;
  // One pair of words for every field type (TBH-6): Ascending, Descending.
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  // After a sort is picked, the keys go to its direction (the next thing to set).
  const focusDirection = React.useRef<string | null>(null);
  // The new row arrives with the host's next `value`, maybe a render later: the wish waits for
  // that row and is spent once it lands, never on a timer. The person comes first: a press or a
  // focus anywhere before the row lands drops the wish, and so does leaving.
  const dropFocusWish = React.useRef<(() => void) | null>(null);
  const wishFocus = (key: string) => {
    dropFocusWish.current?.();
    focusDirection.current = key;
    const drop = () => {
      focusDirection.current = null;
      document.removeEventListener("pointerdown", drop, true);
      document.removeEventListener("focusin", drop, true);
      dropFocusWish.current = null;
    };
    document.addEventListener("pointerdown", drop, true);
    document.addEventListener("focusin", drop, true);
    dropFocusWish.current = drop;
  };
  React.useEffect(() => () => dropFocusWish.current?.(), []);
  React.useEffect(() => {
    const key = focusDirection.current;
    if (!key) return;
    const label = `${labelOf(key)} direction`;
    const direction = rootRef.current?.querySelector<HTMLElement>(
      `[data-slot="sort-builder-direction"][aria-label="${CSS.escape(label)}"]`,
    );
    if (!direction) return;
    dropFocusWish.current?.();
    direction.focus();
  });
  const taken = value.map((entry) => entry.key);
  const free = remaining(vocabulary, taken);
  const rows = useRowIds(value.length);
  const [picking, setPicking] = React.useState(false);
  // Escape or Back from the picker: the keys return to "Add sort".
  const focusAdd = React.useRef(false);
  const stopPicking = () => {
    focusAdd.current = true;
    setPicking(false);
  };
  React.useEffect(() => {
    if (!focusAdd.current) return;
    focusAdd.current = false;
    rootRef.current
      ?.querySelector<HTMLElement>('[data-slot="sort-builder-add"]')
      ?.focus();
  });
  const atMax = value.length >= max || free.length === 0;
  const listing =
    !disabled && (value.length === 0 || (picking && !atMax)) && max > 0;
  // In a phone's sheet (sort390) the sheet's title says "Sort", so the list draws no title of its
  // own, and Clear stands at the head's end while a sort is set.
  const inSheet = useInListToolbarSheet();
  const sheetClear =
    inSheet && !readOnly && !disabled && !listing && value.length > 0;
  if (readOnly)
    return (
      <div
        data-slot="sort-builder"
        data-read-only=""
        data-disabled={disabled ? "" : undefined}
        role="group"
        aria-label={ariaLabel}
        // A frozen summary is not keyboard-editable either (as FilterBuilder's).
        inert={disabled || undefined}
        className={cn(
          "flex flex-wrap gap-1.5",
          disabled && "opacity-50",
          className,
        )}
      >
        {value.map((entry, index) => (
          <FilterChip
            key={entry.key}
            label={labelOf(entry.key)}
            icon={
              entry.dir === "asc" ? (
                <ArrowUpNarrowWide aria-hidden />
              ) : (
                <ArrowDownWideNarrow aria-hidden />
              )
            }
            value={entry.dir === "asc" ? labels.ascending : labels.descending}
            removeLabel={`Remove sort by ${labelOf(entry.key)}`}
            onRemove={() => onChange(value.filter((_, i) => i !== index))}
          />
        ))}
      </div>
    );
  const items = value.map((entry, index) => ({
    ...entry,
    index,
    id: rows.ids[index]!,
    label: labelOf(entry.key),
  }));
  const add = (key: string) => {
    // `max` holds on every way in: a full list takes no more.
    if (value.length >= max) return;
    wishFocus(key);
    onChange([...value, { key, dir: "asc" }]);
    setPicking(false);
  };
  // TBH-6: with no sort the menu is the field list — one click sorts. "Add sort" opens the same
  // list in place, of the fields still free.
  if (listing)
    return (
      <div
        ref={rootRef}
        data-slot="sort-builder"
        data-picking={value.length > 0 ? "" : undefined}
        className={cn("flex min-w-0 flex-col", className)}
      >
        {value.length > 0 && inSheet ? (
          // A phone's sheet: "‹ Add sort" is the sheet's one head.
          <ListToolbarDrillHeader
            title={labels.addSort}
            backLabel={labels.back}
            onBack={stopPicking}
          />
        ) : value.length > 0 ? (
          <Button
            variant="ghost"
            aria-label={labels.back}
            data-slot="sort-builder-back"
            onClick={stopPicking}
            className="h-7 w-full min-w-0 justify-start gap-1.5 rounded-item px-2 text-sm font-medium pointer-coarse:h-11 pointer-coarse:text-base [&_svg]:text-muted-foreground"
          >
            <ChevronLeft aria-hidden />
            <span className="min-w-0 truncate">{labels.addSort}</span>
          </Button>
        ) : null}
        <FieldPickList
          fields={free}
          onPick={add}
          searchLabel={labels.searchFields}
          noMatch={labels.noMatch}
          onEscape={value.length > 0 ? stopPicking : undefined}
          // In a sheet "‹ Add sort" is the sheet's head: the search starts the page, no line over it.
          top={value.length === 0 || inSheet}
        />
      </div>
    );
  return (
    <div
      ref={rootRef}
      data-slot="sort-builder"
      className={cn("flex min-w-0 flex-col", className)}
    >
      {sheetClear ? (
        <ListToolbarSheetAction>
          <ListToolbarSheetClear onClear={() => onChange([])}>
            {labels.clear}
          </ListToolbarSheetClear>
        </ListToolbarSheetAction>
      ) : null}
      {header && !inSheet ? (
        <div
          data-slot="sort-builder-header"
          className="flex h-7 items-center px-2 text-sm font-medium pointer-coarse:h-11"
        >
          {ariaLabel}
        </div>
      ) : null}
      {/* One surface: the grip (and its column) shows only once two keys can move; the field's
          name is plain words, the direction a quiet picker, the × there at rest. */}
      <SortableList
        aria-label={ariaLabel}
        items={items}
        disabled={disabled}
        flush
        className={panelRowListClasses}
        onReorder={({ from, to }) => {
          const next = [...value];
          const [moved] = next.splice(from.index, 1);
          next.splice(to.index, 0, moved!);
          rows.move(from.index, to.index);
          onChange(next);
        }}
        renderItem={(item) => {
          const field = vocabulary.find((f) => f.key === item.key);
          return (
            <span className="flex min-w-0 items-center gap-1">
              {max === 1 ? (
                // One sort at a time: its field is a picker, so another field replaces it at once,
                // keeping the direction.
                <FieldSelect
                  fields={vocabulary}
                  value={item.key}
                  onChange={(key) => {
                    if (key !== item.key) onChange([{ key, dir: item.dir }]);
                  }}
                  disabled={disabled}
                  label={labels.field}
                  className="min-w-0 flex-1 pointer-coarse:text-base"
                />
              ) : (
                <span
                  data-slot="sort-builder-field"
                  className={cn(
                    "flex h-7 min-w-0 flex-1 items-center gap-2 pointer-coarse:h-11",
                    items.length > 1 ? "ps-0.5 pointer-coarse:ps-0" : "ps-2",
                    "[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground pointer-coarse:[&>svg]:size-5",
                  )}
                >
                  {/* sort390: a phone's rows are the field's name alone; 1440 keeps its icon. */}
                  {inSheet ? null : field?.icon}
                  <span className="min-w-0 truncate text-sm pointer-coarse:text-base">
                    {item.label}
                  </span>
                </span>
              )}
              <Select
                items={{
                  asc: labels.ascending,
                  desc: labels.descending,
                }}
                value={item.dir}
                onValueChange={(dir) =>
                  onChange(
                    value.map((e, i) =>
                      i === item.index
                        ? { ...e, dir: dir === "desc" ? "desc" : "asc" }
                        : e,
                    ),
                  )
                }
                disabled={disabled}
              >
                <SelectTrigger
                  size="sm"
                  variant="ghost"
                  aria-label={`${item.label} direction`}
                  data-slot="sort-builder-direction"
                  className={cn(
                    panelRowClasses,
                    "w-fit shrink-0 gap-1 state-layer",
                    // sort390: the direction in grey under the field's name in ink.
                    inSheet && "text-muted-foreground",
                  )}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} align="end">
                  <SelectItem value="asc">{labels.ascending}</SelectItem>
                  <SelectItem value="desc">{labels.descending}</SelectItem>
                </SelectContent>
              </Select>
              {/* The condition list's ×: a 15px glyph in a 28px target (44 on touch). */}
              <Button
                variant="ghost"
                size="icon-sm"
                data-slot="sort-builder-remove"
                aria-label={`Remove sort by ${item.label}`}
                disabled={disabled}
                className="shrink-0 text-muted-foreground pointer-coarse:size-11"
                onClick={() => {
                  rows.remove(item.index);
                  onChange(value.filter((_, i) => i !== item.index));
                }}
              >
                <X aria-hidden className="size-3.75 pointer-coarse:size-4.5" />
              </Button>
            </span>
          );
        }}
      />
      {disabled ? null : (
        <div
          data-slot="sort-builder-foot"
          // A line from the popover's edge to edge over Add sort; a phone's sheet draws none
          // (sort390), Add sort is one more row under the sorts.
          className={cn(
            "flex items-center gap-2",
            !inSheet &&
              "-mx-1.25 mt-1.25 border-t border-border px-1.25 pt-1.25",
          )}
        >
          {!atMax ? (
            <Button
              variant="ghost"
              size="sm"
              // Phone: a 44px row of 16px words with an 18px plus (sort390). At 1440 12px medium,
              // as Add condition (TBH-6).
              className="h-7 w-fit gap-1.5 px-1.25 font-medium pointer-coarse:h-11 pointer-coarse:px-1.5 pointer-coarse:font-normal pointer-coarse:w-full pointer-coarse:justify-start pointer-coarse:gap-3 pointer-coarse:text-base"
              data-slot="sort-builder-add"
              onClick={() => setPicking(true)}
            >
              <Plus aria-hidden className="size-4 pointer-coarse:size-4.5" />{" "}
              {labels.addSort}
            </Button>
          ) : value.length >= max ? (
            <span
              data-slot="sort-builder-limit"
              className="flex h-7 items-center px-2 text-sm text-muted-foreground pointer-coarse:h-11"
            >
              {labels.limit(max)}
            </span>
          ) : null}
          {/* One key's own × clears it already: Clear from two keys on (RULES.md). */}
          {value.length > 1 && !inSheet ? (
            <Button
              variant="ghost"
              size="sm"
              data-slot="sort-builder-clear"
              className="ms-auto h-7 px-2 font-normal text-muted-foreground pointer-coarse:h-11 pointer-coarse:text-base"
              onClick={() => onChange([])}
            >
              {labels.clear}
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}

/**
 * A searchable list of fields, one press picks: the search row every list draws, then the fields
 * with their icons, ten whole rows before it scrolls (TBH-7).
 */
function FieldPickList({
  fields,
  onPick,
  searchLabel,
  noMatch,
  onEscape,
  top,
}: {
  fields: readonly Pick<FilterField, "key" | "label" | "icon">[];
  onPick: (key: string) => void;
  searchLabel: string;
  noMatch: string;
  onEscape?: () => void;
  /** The list opens the panel: its search row meets the panel's top edge. */
  top: boolean;
}) {
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const keyed = useKeyedHighlight(true);
  const listId = React.useId();
  const input = React.useRef<HTMLInputElement | null>(null);
  const needle = query.trim().toLowerCase();
  const shown = fields.filter(
    (f) => needle === "" || f.label.toLowerCase().includes(needle),
  );
  React.useEffect(() => setActive(0), [query]);
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);
  const activeId = shown[active] ? `${listId}-${shown[active].key}` : undefined;
  React.useEffect(() => {
    if (activeId)
      document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);
  return (
    <div data-slot="sort-builder-fields" className="flex min-w-0 flex-col">
      <PanelSearch
        className={cn(
          // The list scrolls on its own: the search stands still, 5px over the first row.
          "static -mx-1.25 mb-1.25",
          top ? "-mt-1.25" : "mt-1.25 border-t",
        )}
      >
        <PanelSearchField
          ref={input}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder={searchLabel}
          aria-label={searchLabel}
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          className="[&::-webkit-search-cancel-button]:hidden"
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              keyed.set();
              setActive((i) => Math.min(i + 1, shown.length - 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              keyed.set();
              setActive((i) => Math.max(i - 1, 0));
            } else if (
              event.key === "Enter" &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              const field = shown[active];
              if (field) onPick(field.key);
            } else if (event.key === "Escape" && onEscape) {
              // Back to the sorts, not out of the menu.
              event.preventDefault();
              event.stopPropagation();
              onEscape();
            }
          }}
        />
      </PanelSearch>
      <div
        id={listId}
        role="listbox"
        aria-label={searchLabel}
        tabIndex={-1}
        className={cn(
          "relative flex min-w-0 flex-col overflow-y-auto scrollbar-shown overscroll-contain",
          TEN_ROWS,
        )}
      >
        {shown.map((field, index) => (
          <div
            key={field.key}
            id={`${listId}-${field.key}`}
            role="option"
            aria-selected={index === active}
            data-slot="sort-builder-field-option"
            data-highlighted={index === active && keyed.shown ? "" : undefined}
            onPointerMove={() => setActive(index)}
            onClick={() => onPick(field.key)}
            className="flex h-7 min-w-0 shrink-0 cursor-default items-center gap-2 rounded-item px-2 text-sm data-highlighted:bg-state-hover pointer-coarse:touch-row pointer-coarse:active:bg-state-hover [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
          >
            {/* A box that states its size: the icon stays 16px under a finger too, as in
                Filter's list (a touch row's own glyph is 20px). */}
            {field.icon ? (
              <span className="flex size-4 shrink-0 items-center justify-center">
                {field.icon}
              </span>
            ) : null}
            <span className="min-w-0 flex-1 truncate">{field.label}</span>
          </div>
        ))}
        {shown.length === 0 ? (
          <p className="flex h-7 shrink-0 items-center px-2 text-sm text-muted-foreground pointer-coarse:h-11">
            {noMatch}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** The words `GroupByPicker` shows. */
export interface GroupByPickerLabels {
  /** The add button while no level is set. */
  groupBy: string;
  /** The add button once a level is set: the next, inner level. */
  addLevel: string;
}

const GROUP_BY_LABELS: GroupByPickerLabels = {
  groupBy: "Group by",
  addLevel: "Add level",
};

/** Props accepted by `GroupByPicker`. */
export interface GroupByPickerProps {
  /** The fields that can group — the same vocabulary `FilterBuilder` takes. */
  vocabulary: readonly Pick<FilterField, "key" | "label">[];
  /** The grouping fields, outermost first. */
  value: readonly string[];
  /** Called with the next fields. */
  onChange: (value: string[]) => void;
  /**
   * The most levels.
   * @default 2
   */
  max?: number;
  /**
   * Show the levels as removable `FilterChip`s instead of the editor.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Disable every control.
   * @default false
   */
  disabled?: boolean;
  /**
   * Accessible name of the list.
   * @default "Group by"
   */
  "aria-label"?: string;
  /**
   * The component's words: the add button reads "Group by" with no level set, then "Add level".
   * @default English
   */
  labels?: Partial<GroupByPickerLabels>;
  /** Extra classes for the root.
   * @default undefined
   */
  className?: string;
}

/**
 * `GroupByPicker` — up to two grouping levels, outermost first: a field per row, drag to reorder,
 * × to remove, "Group by" (then "Add level") for the next free field. `readOnly` shows them as `FilterChip`s. The
 * host groups.
 *
 * @example
 * <GroupByPicker
 *   vocabulary={[{ key: "status", label: "Status" }, { key: "owner", label: "Owner" }]}
 *   value={["status"]}
 *   onChange={setGroups}
 * />
 */
export function GroupByPicker({
  vocabulary,
  value,
  onChange,
  max = 2,
  readOnly = false,
  disabled = false,
  "aria-label": ariaLabel = "Group by",
  labels: labelsProp,
  className,
}: GroupByPickerProps) {
  const labels = { ...GROUP_BY_LABELS, ...labelsProp };
  const labelOf = (key: string) =>
    vocabulary.find((f) => f.key === key)?.label ?? key;
  const free = remaining(vocabulary, value);
  const rows = useRowIds(value.length);
  if (readOnly)
    return (
      <div
        data-slot="group-by-picker"
        data-read-only=""
        data-disabled={disabled ? "" : undefined}
        role="group"
        aria-label={ariaLabel}
        // A frozen summary is not keyboard-editable either (as FilterBuilder's).
        inert={disabled || undefined}
        className={cn(
          "flex flex-wrap gap-1.5",
          disabled && "opacity-50",
          className,
        )}
      >
        {value.map((key) => (
          <FilterChip
            key={key}
            label="Group"
            value={labelOf(key)}
            removeLabel={`Remove grouping by ${labelOf(key)}`}
            onRemove={() => onChange(value.filter((k) => k !== key))}
          />
        ))}
      </div>
    );
  const items = value.map((key, index) => ({
    key,
    index,
    id: rows.ids[index]!,
    label: labelOf(key),
  }));
  const atMax = value.length >= max || free.length === 0;
  return (
    <div
      data-slot="group-by-picker"
      className={cn("flex min-w-0 flex-col", className)}
    >
      {/* The same row grid as SortBuilder: the grip only once two levels can move. */}
      <SortableList
        aria-label={ariaLabel}
        items={items}
        disabled={disabled}
        flush
        className={panelRowListClasses}
        onReorder={({ from, to }) => {
          const next = [...value];
          const [moved] = next.splice(from.index, 1);
          next.splice(to.index, 0, moved!);
          rows.move(from.index, to.index);
          onChange(next);
        }}
        onRemove={(item) => {
          rows.remove(item.index);
          onChange(value.filter((_, i) => i !== item.index));
        }}
        removeLabel={(label) => `Remove grouping by ${label}`}
        renderItem={(item) => (
          <FieldSelect
            fields={remaining(vocabulary, value, item.key)}
            value={item.key}
            disabled={disabled}
            label={`Group level ${item.index + 1}`}
            className={cn("w-full", rowWords(items.length))}
            onChange={(key) =>
              onChange(value.map((k, i) => (i === item.index ? key : k)))
            }
          />
        )}
      />
      {disabled || atMax ? null : (
        <Button
          variant="ghost"
          size="sm"
          className={ADD_ROW}
          data-slot="group-by-picker-add"
          onClick={() => {
            // Guarded, not `free[0]!.key`: the React Compiler hoists an unguarded
            // property read into render, which crashes once every field is grouped.
            const next = free[0];
            if (next) onChange([...value, next.key]);
          }}
        >
          <Plus /> {value.length === 0 ? labels.groupBy : labels.addLevel}
        </Button>
      )}
    </div>
  );
}
