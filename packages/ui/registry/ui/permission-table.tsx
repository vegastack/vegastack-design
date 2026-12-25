// @vegastack permission-table@0.205.10 sha256-Q7Jikrnyhu5TcUxoYXVwtDQVy8TPTZLEB7+MNY/1/U4=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  ChevronRight,
  Ellipsis,
  ListFilterPlus,
  Lock,
  LockOpen,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PermissionMenu,
  type PermissionMenuOption,
} from "@/components/ui/permission-menu";
import { SearchInput } from "@/components/ui/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { Toggle } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ------------------------------------------------------------------------------------------------
 * PermissionTable — one titled table of targets, each answered with one of a caller-given set of
 * options through a `PermissionMenu` chip. A row with `children` is a group that folds, its targets
 * under it; a leaf row is one target. An answer that comes from elsewhere is muted with "From …"; a
 * row holding its own answer ends its menu with "Use the default"; a locked row is read-only with
 * who locked it; a `lockable` row shows a lock toggle in its own column so every answer lines up.
 * The rules at this level list under their row, each with its condition. The table keeps no answers
 * of its own: every change goes to `onChange` and the caller's rows come back.
 * ----------------------------------------------------------------------------------------------*/

/** One answer a row can take: its value, its label and an optional one-line description. */
export type PermissionTableOption<Value extends string = string> = Omit<
  PermissionMenuOption<Value>,
  "disabled"
>;

/** One rule at this level, listed under its row. */
export interface PermissionTableRule<Value extends string = string> {
  /** Stable key, passed back to the rule handlers. */
  key: string;
  /** The answer the rule gives. */
  value: Value;
  /** One-line summary of when it applies; null or omitted for an unconditional rule. @default undefined */
  condition?: string | null;
  /** The rule's note, after the condition: plain text, not Markdown (rule (f)). @default undefined */
  note?: string;
  /** Locked at this level: shows a lock, and "Unlock" when `onRuleLockChange` is set. @default false */
  locked?: boolean;
  /** Offers the rule's actions (Lock, Edit, Remove — whichever handlers are set). @default false */
  editable?: boolean;
}

/** One target, or a group of targets when it has `children`. */
export interface PermissionTableRow<Value extends string = string> {
  /** Stable key, passed back to every handler. */
  id: string;
  /** The target's name. Truncates, with the full text as its title. */
  label: string;
  /** A muted line under the label. @default undefined */
  hint?: string;
  /** The row's answer: its own, or the one it follows. */
  value: Value;
  /** The answer comes from elsewhere: shown muted with "From {inheritedFrom}". @default false */
  inherited?: boolean;
  /** Where an inherited answer comes from. @default undefined */
  inheritedFrom?: string;
  /**
   * The rows under it don't share one answer: the menu reads "Mixed" and checks none; picking an
   * answer sets it for the whole row. @default false
   */
  mixed?: boolean;
  /** Where the answer comes from once this row's own answer goes: describes "Use the default". @default undefined */
  defaultFrom?: string;
  /**
   * The target gets another answer than `value` because something above it decides: that answer
   * and why, shown in the warning ink under the label. @default undefined
   */
  overriddenBy?: { value: Value; reason: string };
  /** Read-only with a lock and who locked it. @default undefined */
  locked?: { by: string };
  /** Shows the lock toggle: `onChange(id, { locked })`. @default false */
  lockable?: boolean;
  /** One muted line naming the row's condition. @default undefined */
  condition?: string;
  /** Offers "Add a condition" when `onAddRule` is set. @default true */
  conditionEditable?: boolean;
  /** The answers its menu offers; the current one always shows. @default every option */
  allowedValues?: readonly Value[];
  /** A line under the row while its answer is `warning.value` (and not overridden). @default undefined */
  warning?: { value: Value; text: string };
  /** The targets under a group row. A row with `children` folds; one without is a leaf. @default undefined */
  children?: PermissionTableRow<Value>[];
  /** The rules at this level on the row. @default undefined */
  rules?: PermissionTableRule<Value>[];
  /** Extra row controls, drawn before the lock column (a pin toggle, say). @default undefined */
  actions?: React.ReactNode;
}

/** Every word the table draws, so a product can phrase it in its own vocabulary. */
export interface PermissionTableLabels {
  /** The search box's placeholder. */
  searchPlaceholder: string;
  /** The search box's accessible name, given the table's title. */
  searchLabel: (title: string) => string;
  /** The table has no rows. */
  empty: string;
  /** A search matched nothing. */
  noMatch: (query: string) => string;
  /** The button past a group's first targets. */
  showAll: (count: number) => string;
  /** Under an inherited row's label. */
  inheritedFrom: (from: string) => string;
  /** A locked row's tooltip. */
  lockedBy: (by: string) => string;
  /** Under an overridden row's label, with the answer it gets. */
  overridden: (valueLabel: string, reason: string) => string;
  /** A mixed row's menu. */
  mixed: string;
  /** The reset item's label. */
  reset: string;
  /** The reset item's description, given `defaultFrom`. */
  resetDescription: (from: string) => string;
  /** The answer menu's accessible name. */
  valueLabel: (rowLabel: string, valueLabel: string) => string;
  /** The "Add a condition" button. */
  addCondition: string;
  /** The lock toggle's accessible name. */
  lockRow: (rowLabel: string) => string;
  /** A locked rule's lock icon. */
  ruleLocked: string;
  /** The rule list's accessible name. */
  rules: (rowLabel: string) => string;
  /** A rule's actions menu, given the rule's summary. */
  ruleOptions: (summary: string) => string;
  /** Rule actions. */
  lock: string;
  unlock: string;
  edit: string;
  remove: string;
  /** A group's fold toggle. */
  showGroup: (label: string) => string;
  hideGroup: (label: string) => string;
}

const DEFAULT_LABELS: PermissionTableLabels = {
  searchPlaceholder: "Search",
  searchLabel: (title) => `Search ${title}`,
  empty: "Nothing to set",
  noMatch: (query) => `No matches for “${query}”`,
  showAll: (count) => `Show all ${count}`,
  inheritedFrom: (from) => `From ${from}`,
  lockedBy: (by) => `Locked by ${by}`,
  overridden: (value, reason) => `Applies as ${value}: set by ${reason}`,
  mixed: "Mixed",
  reset: "Use the default",
  resetDescription: (from) => `Follows ${from}.`,
  valueLabel: (row, value) => `${row}: ${value}`,
  addCondition: "Add a condition",
  lockRow: (row) => `Lock ${row}`,
  ruleLocked: "Locked",
  rules: (row) => `Rules for ${row}`,
  ruleOptions: (summary) => `Rule options: ${summary}`,
  lock: "Lock",
  unlock: "Unlock",
  edit: "Edit",
  remove: "Remove",
  showGroup: (label) => `Show ${label}`,
  hideGroup: (label) => `Hide ${label}`,
};

/** Targets a group draws before "Show all", and the count past which search appears. */
const FIRST = 50;
/** Groups start open while the table holds this many targets or fewer. */
const OPEN_UP_TO = 12;

interface Shared<Value extends string> {
  options: readonly PermissionTableOption<Value>[];
  labels: PermissionTableLabels;
  onChange: PermissionTableProps<Value>["onChange"];
  onAddRule?: PermissionTableProps<Value>["onAddRule"];
  onEditRule?: PermissionTableProps<Value>["onEditRule"];
  onRemoveRule?: PermissionTableProps<Value>["onRemoveRule"];
  onUseDefault?: PermissionTableProps<Value>["onUseDefault"];
  onRuleLockChange?: PermissionTableProps<Value>["onRuleLockChange"];
  readOnly: boolean;
  /** Some row is lockable: every row keeps the lock column so the answers line up. */
  lockColumn: boolean;
}

const isGroup = <Value extends string>(row: PermissionTableRow<Value>) =>
  row.children !== undefined;

const countLeaves = <Value extends string>(
  rows: PermissionTableRow<Value>[],
): number =>
  rows.reduce(
    (n, row) => n + (isGroup(row) ? countLeaves(row.children ?? []) : 1),
    0,
  );

const anyLockable = <Value extends string>(
  rows: PermissionTableRow<Value>[],
): boolean =>
  rows.some(
    (row) =>
      Boolean(row.lockable) ||
      (row.children ? anyLockable(row.children) : false),
  );

const labelOf = <Value extends string>(
  options: readonly PermissionTableOption<Value>[],
  value: Value,
) => options.find((option) => option.value === value)?.label ?? value;

function AnswerControl<Value extends string>({
  row,
  shared,
}: {
  row: PermissionTableRow<Value>;
  shared: Shared<Value>;
}) {
  const { options, labels, onChange, onUseDefault, readOnly } = shared;
  const allowed = row.allowedValues ?? options.map((option) => option.value);
  const canReset =
    Boolean(onUseDefault) &&
    Boolean(row.rules?.length) &&
    !row.locked &&
    !readOnly;
  const menuOptions = options
    .filter(
      (option) => allowed.includes(option.value) || option.value === row.value,
    )
    .map((option) => ({
      ...option,
      disabled: !allowed.includes(option.value),
    }));
  const current = row.mixed ? labels.mixed : labelOf(options, row.value);
  return (
    <PermissionMenu<Value>
      variant="chip"
      value={row.value}
      valueLabel={row.mixed ? labels.mixed : undefined}
      options={menuOptions}
      readOnly={readOnly && !row.locked}
      locked={Boolean(row.locked)}
      lockedReason={row.locked ? labels.lockedBy(row.locked.by) : undefined}
      onValueChange={(value) => onChange(row.id, { value })}
      onReset={canReset ? () => onUseDefault?.(row.id) : undefined}
      resetLabel={labels.reset}
      resetDescription={
        row.defaultFrom ? labels.resetDescription(row.defaultFrom) : undefined
      }
      aria-label={labels.valueLabel(row.label, current)}
      // One trigger width, right-aligned, so every row's answer ends at the same x.
      className={cn(
        "min-w-24 justify-end",
        row.inherited && "text-muted-foreground",
      )}
    />
  );
}

function AddCondition<Value extends string>({
  row,
  shared,
}: {
  row: PermissionTableRow<Value>;
  shared: Shared<Value>;
}) {
  const { onAddRule, labels } = shared;
  if (!onAddRule || row.conditionEditable === false || row.locked) return null;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            size="icon-xs"
            variant="ghost"
            aria-label={`${labels.addCondition}: ${row.label}`}
            onClick={() => onAddRule(row.id)}
          />
        }
      >
        <ListFilterPlus aria-hidden />
      </TooltipTrigger>
      <TooltipContent>{labels.addCondition}</TooltipContent>
    </Tooltip>
  );
}

function RuleLine<Value extends string>({
  row,
  rule,
  shared,
  readOnly,
}: {
  row: PermissionTableRow<Value>;
  rule: PermissionTableRule<Value>;
  shared: Shared<Value>;
  readOnly: boolean;
}) {
  const { labels, options, onEditRule, onRemoveRule, onRuleLockChange } =
    shared;
  const actions: { label: string; run: () => void; destructive?: boolean }[] =
    [];
  // A lock holds against every level below it, never against whoever may edit it: `editable` is
  // the caller's word on that.
  if (rule.editable && !readOnly) {
    if (onRuleLockChange)
      actions.push({
        label: rule.locked ? labels.unlock : labels.lock,
        run: () => onRuleLockChange(row.id, rule.key, !rule.locked),
      });
    if (onEditRule)
      actions.push({
        label: labels.edit,
        run: () => onEditRule(row.id, rule.key),
      });
    if (onRemoveRule)
      actions.push({
        label: labels.remove,
        run: () => onRemoveRule(row.id, rule.key),
        destructive: true,
      });
  }
  const answer = labelOf(options, rule.value);
  return (
    <li
      data-slot="permission-table-rule"
      data-locked={rule.locked ? "" : undefined}
      className="flex min-h-7 min-w-0 items-center gap-2 text-xs"
    >
      <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-1.5">
        <span className="shrink-0 font-medium text-foreground">{answer}</span>
        {rule.condition ? (
          <span className="min-w-0 truncate text-muted-foreground">
            {rule.condition}
          </span>
        ) : null}
        {rule.note ? (
          <span className="min-w-0 truncate text-muted-foreground">
            · {rule.note}
          </span>
        ) : null}
      </span>
      {rule.locked ? (
        <Lock
          aria-label={labels.ruleLocked}
          role="img"
          className="size-3.5 shrink-0 text-muted-foreground"
        />
      ) : null}
      {actions.length === 1 ? (
        <Button
          size="xs"
          variant="ghost"
          className="shrink-0 text-muted-foreground"
          onClick={actions[0]!.run}
        >
          {actions[0]!.label}
        </Button>
      ) : actions.length > 1 ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                size="icon-xs"
                variant="ghost"
                aria-label={labels.ruleOptions(
                  rule.condition ? `${answer} ${rule.condition}` : answer,
                )}
              />
            }
          >
            <Ellipsis aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {actions.map((action) => (
              <DropdownMenuItem
                key={action.label}
                variant={action.destructive ? "destructive" : undefined}
                onClick={action.run}
              >
                {action.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </li>
  );
}

function Row<Value extends string>({
  row,
  shared,
}: {
  row: PermissionTableRow<Value>;
  shared: Shared<Value>;
}) {
  const { labels, options, onChange, readOnly, lockColumn } = shared;
  const sub = [
    row.hint,
    row.inherited && row.inheritedFrom
      ? labels.inheritedFrom(row.inheritedFrom)
      : null,
  ].filter(Boolean);
  const editable = !readOnly && !row.locked;
  return (
    <div
      data-slot="permission-table-row"
      data-group={isGroup(row) ? "" : undefined}
      data-inherited={row.inherited ? "" : undefined}
      data-locked={row.locked ? "" : undefined}
      data-mixed={row.mixed ? "" : undefined}
      className="flex min-w-0 flex-col gap-1"
    >
      <div className="flex min-h-10 min-w-0 items-center gap-2 py-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <span
            data-slot="permission-table-label"
            title={row.label}
            className={cn(
              "min-w-0 truncate text-sm text-foreground",
              isGroup(row) && "font-medium",
            )}
          >
            {row.label}
          </span>
          {row.overriddenBy ? (
            <span
              data-slot="permission-table-override"
              className="min-w-0 truncate text-xs text-warning-text"
            >
              {labels.overridden(
                labelOf(options, row.overriddenBy.value),
                row.overriddenBy.reason,
              )}
            </span>
          ) : null}
          {sub.length ? (
            <span className="min-w-0 truncate text-xs text-muted-foreground">
              {sub.join(" · ")}
            </span>
          ) : null}
          {row.condition ? (
            <span
              data-slot="permission-table-condition"
              className="min-w-0 truncate text-xs text-muted-foreground"
            >
              {row.condition}
            </span>
          ) : null}
        </div>
        {row.actions ? (
          <span
            data-slot="permission-table-actions"
            className="flex shrink-0 items-center gap-1"
          >
            {row.actions}
          </span>
        ) : null}
        {lockColumn ? (
          <span
            data-slot="permission-table-lock"
            className="flex w-8 shrink-0 justify-center"
          >
            {row.lockable && !readOnly ? (
              <Toggle
                size="sm"
                pressed={Boolean(row.locked)}
                onPressedChange={(locked) => onChange(row.id, { locked })}
                aria-label={labels.lockRow(row.label)}
              >
                {row.locked ? <Lock aria-hidden /> : <LockOpen aria-hidden />}
              </Toggle>
            ) : null}
          </span>
        ) : null}
        <AnswerControl row={row} shared={shared} />
        {readOnly ? null : (
          <span
            data-slot="permission-table-more"
            className="flex w-6 shrink-0 justify-end"
          >
            {editable ? <AddCondition row={row} shared={shared} /> : null}
          </span>
        )}
      </div>
      {row.warning && row.value === row.warning.value && !row.overriddenBy ? (
        <p
          data-slot="permission-table-warning"
          className="flex min-w-0 items-start gap-1.5 text-xs text-foreground"
        >
          <TriangleAlert
            aria-hidden
            className="mt-px size-3.5 shrink-0 text-warning-text"
          />
          <span className="min-w-0">{row.warning.text}</span>
        </p>
      ) : null}
      {row.rules && row.rules.length > 0 ? (
        <ul
          data-slot="permission-table-rules"
          aria-label={labels.rules(row.label)}
          className="flex min-w-0 flex-col border-s border-border ps-3"
        >
          {row.rules.map((rule) => (
            <RuleLine
              key={rule.key}
              row={row}
              rule={rule}
              shared={shared}
              readOnly={readOnly || (Boolean(row.locked) && !row.lockable)}
            />
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/**
 * The rows a search keeps: a row whose label matches keeps everything under it; a group whose
 * label doesn't match keeps only the descendants that do.
 */
function narrow<Value extends string>(
  rows: PermissionTableRow<Value>[],
  query: string,
): PermissionTableRow<Value>[] {
  return rows.flatMap((row) => {
    if (row.label.toLowerCase().includes(query)) return [row];
    if (!row.children) return [];
    const children = narrow(row.children, query);
    return children.length ? [{ ...row, children }] : [];
  });
}

/** One level of rows: groups fold (at any depth); a leaf beside groups lines up with their labels. */
function RowItems<Value extends string>({
  rows,
  query,
  defaultOpen,
  shared,
}: {
  rows: PermissionTableRow<Value>[];
  query: string;
  defaultOpen: boolean;
  shared: Shared<Value>;
}) {
  const hasGroups = rows.some(isGroup);
  return rows.map((row) =>
    isGroup(row) ? (
      <Group
        key={row.id}
        row={row}
        query={query}
        defaultOpen={defaultOpen}
        shared={shared}
      />
    ) : (
      <li
        key={row.id}
        // Past the groups' ›, so every label at this level starts at one x.
        className={cn("min-w-0", hasGroups && "ps-7")}
      >
        <Row row={row} shared={shared} />
      </li>
    ),
  );
}

function Group<Value extends string>({
  row,
  query,
  defaultOpen,
  shared,
}: {
  row: PermissionTableRow<Value>;
  query: string;
  defaultOpen: boolean;
  shared: Shared<Value>;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  // Folded during a search: the query it was folded at. Any change to the query opens it again.
  const [foldedAt, setFoldedAt] = React.useState<string | null>(null);
  const [seenQuery, setSeenQuery] = React.useState(query);
  if (seenQuery !== query) {
    setSeenQuery(query);
    setFoldedAt(null);
  }
  const [all, setAll] = React.useState(false);
  const panelId = React.useId();
  const { labels } = shared;
  // `row` arrives already narrowed to the search (`narrow`).
  const children = row.children ?? [];
  const shown = query ? foldedAt !== query : open;
  const visible = all || query ? children : children.slice(0, FIRST);
  return (
    <li
      data-slot="permission-table-group"
      data-state={shown ? "open" : "closed"}
      className="flex min-w-0 flex-col"
    >
      <div className="flex min-w-0 items-start gap-1">
        {row.children?.length ? (
          <Button
            size="icon-xs"
            variant="ghost"
            aria-expanded={shown}
            aria-controls={shown ? panelId : undefined}
            aria-label={
              shown ? labels.hideGroup(row.label) : labels.showGroup(row.label)
            }
            data-disclosure=""
            className="mt-2 shrink-0 aria-expanded:bg-transparent"
            onClick={() =>
              query
                ? setFoldedAt(shown ? query : null)
                : setOpen((value) => !value)
            }
          >
            <ChevronRight
              aria-hidden
              className={cn(
                "transition-transform rtl:rotate-180",
                shown && "rotate-90 rtl:rotate-90",
              )}
            />
          </Button>
        ) : (
          <span aria-hidden className="size-6 shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <Row row={row} shared={shared} />
        </div>
      </div>
      {shown && children.length > 0 ? (
        <ul
          id={panelId}
          data-slot="permission-table-children"
          aria-label={row.label}
          className="flex min-w-0 flex-col ps-7"
        >
          <RowItems
            rows={visible}
            query={query}
            defaultOpen={defaultOpen}
            shared={shared}
          />
          {!all && !query && children.length > FIRST ? (
            <li>
              <Button
                size="xs"
                variant="ghost"
                className="text-muted-foreground"
                onClick={() => setAll(true)}
              >
                {labels.showAll(children.length)}
              </Button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </li>
  );
}

/** Props accepted by `PermissionTable`. */
export interface PermissionTableProps<
  Value extends string = string,
> extends Omit<React.ComponentPropsWithRef<"section">, "title" | "onChange"> {
  /** The table's heading. */
  title: string;
  /** An icon before the title. @default undefined */
  icon?: React.ReactNode;
  /** A muted line after the title. @default undefined */
  meta?: string;
  /** One muted line under the header. @default undefined */
  note?: string;
  /** The answers, in order, with their words. Each row offers these (narrowed by `allowedValues`). */
  options: readonly PermissionTableOption<Value>[];
  /** Group rows with their targets, or leaf rows alone; drawn in the order given. */
  rows: PermissionTableRow<Value>[];
  /** A row's answer or lock changed: `{ value }` from its menu, `{ locked }` from its lock toggle. */
  onChange(rowId: string, change: { value?: Value; locked?: boolean }): void;
  /** "Add a condition" on a row. Omit to hide it. @default undefined */
  onAddRule?(rowId: string): void;
  /** Edit one rule. @default undefined */
  onEditRule?(rowId: string, ruleKey: string): void;
  /** Remove one rule. @default undefined */
  onRemoveRule?(rowId: string, ruleKey: string): void;
  /** Lock or unlock one rule. Omit where this level has no locks. @default undefined */
  onRuleLockChange?(rowId: string, ruleKey: string, locked: boolean): void;
  /**
   * "Use the default", the last item of a row's menu while it holds its own rules: drop them so
   * the row follows `defaultFrom` again. @default undefined
   */
  onUseDefault?(rowId: string): void;
  /** Every answer as text, with no menus or toggles. @default false */
  readOnly?: boolean;
  /** A search box over the targets. @default true past 50 targets */
  searchable?: boolean;
  /** Groups start open. @default true at 12 targets or fewer */
  defaultExpanded?: boolean;
  /** The table's words, merged over the defaults. @default undefined */
  labels?: Partial<PermissionTableLabels>;
}

/**
 * `PermissionTable` — targets in folding groups, each answered with one of `options`, with
 * inherited, mixed, locked and overridden states, rules under their rows and an optional search.
 *
 * @example
 * <PermissionTable
 *   title="Documents"
 *   options={[
 *     { value: "edit", label: "Can edit", description: "Change and share" },
 *     { value: "view", label: "Can view", description: "Read only" },
 *     { value: "none", label: "No access" },
 *   ]}
 *   rows={rows}
 *   onChange={(rowId, change) => save(rowId, change)}
 *   onUseDefault={(rowId) => clearOwn(rowId)}
 * />
 */
export function PermissionTable<Value extends string = string>({
  title,
  icon,
  meta,
  note,
  options,
  rows,
  onChange,
  onAddRule,
  onEditRule,
  onRemoveRule,
  onRuleLockChange,
  onUseDefault,
  readOnly = false,
  searchable,
  defaultExpanded,
  labels: labelOverrides,
  className,
  ...props
}: PermissionTableProps<Value>) {
  const titleId = React.useId();
  const [search, setSearch] = React.useState("");
  const query = search.trim().toLowerCase();
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const total = countLeaves(rows);
  const canSearch = searchable ?? total > FIRST;
  const shared: Shared<Value> = {
    options,
    labels,
    onChange,
    onAddRule,
    onEditRule,
    onRemoveRule,
    onUseDefault,
    onRuleLockChange,
    readOnly,
    lockColumn: anyLockable(rows),
  };
  const shownRows = query ? narrow(rows, query) : rows;
  return (
    <section
      data-slot="permission-table"
      aria-labelledby={titleId}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <header
          data-slot="permission-table-header"
          className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2"
        >
          <div className="flex min-w-0 flex-1 basis-48 items-center gap-2">
            {icon ? (
              <span
                data-slot="permission-table-icon"
                className="inline-flex shrink-0"
              >
                {icon}
              </span>
            ) : null}
            <h3
              id={titleId}
              data-slot="permission-table-title"
              className="min-w-0 truncate text-sm font-semibold text-foreground"
            >
              {title}
            </h3>
            {meta ? (
              <span
                data-slot="permission-table-meta"
                className="min-w-0 truncate text-xs text-muted-foreground"
              >
                {meta}
              </span>
            ) : null}
          </div>
          {canSearch ? (
            <SearchInput
              aria-label={labels.searchLabel(title)}
              placeholder={labels.searchPlaceholder}
              value={search}
              onValueChange={setSearch}
              className="w-full sm:w-56"
            />
          ) : null}
        </header>
        {note ? (
          <p
            data-slot="permission-table-note"
            className="min-w-0 text-xs text-muted-foreground"
          >
            {note}
          </p>
        ) : null}
      </div>
      {rows.length === 0 ? (
        <p
          data-slot="permission-table-empty"
          className="text-sm text-muted-foreground"
        >
          {labels.empty}
        </p>
      ) : shownRows.length === 0 ? (
        <p
          data-slot="permission-table-empty"
          className="text-sm text-muted-foreground"
        >
          {labels.noMatch(search.trim())}
        </p>
      ) : (
        <ul className="flex min-w-0 flex-col divide-y divide-border">
          <RowItems
            rows={shownRows}
            query={query}
            defaultOpen={defaultExpanded ?? total <= OPEN_UP_TO}
            shared={shared}
          />
        </ul>
      )}
    </section>
  );
}

/** Props accepted by `PermissionTableSkeleton`. */
export interface PermissionTableSkeletonProps extends React.ComponentPropsWithRef<"div"> {
  /** How many placeholder rows. @default 4 */
  rows?: number;
}

/**
 * `PermissionTableSkeleton` — the table's shape while it loads: a title and rows with an answer.
 *
 * @example
 * <PermissionTableSkeleton rows={3} />
 */
export function PermissionTableSkeleton({
  rows = 4,
  className,
  ...props
}: PermissionTableSkeletonProps) {
  return (
    <div
      data-slot="permission-table-skeleton"
      aria-hidden
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <Skeleton className="h-4 w-32" />
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex h-9 items-center gap-3">
          <Skeleton className="h-3.5 flex-1" />
          <Skeleton className="h-6 w-20" />
        </div>
      ))}
    </div>
  );
}
