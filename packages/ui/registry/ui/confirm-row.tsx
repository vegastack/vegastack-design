// @vegastack confirm-row@0.205.10 sha256-gmy1tJX3WLOHgoKX8vTpYV8EqszRaO7JQyJVvEYxI8E=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { ValueChange } from "@/components/ui/value-change";

/* ---
`ConfirmRow` is one proposed change waiting for a person — from a request, a recording's draft or a
check-in — with Dismiss and Confirm and nothing else. Tapping the row edits it. Its one explanatory
line is the source's quote (or, for a row that changed or whose record is gone, the fact the person
needs). People who may not confirm see it read-only. `ConfirmStrip` lists rows in a card under
"3 to confirm", or "2 waiting" when the reader can only watch.

Every addition is optional, so a row without them renders exactly as it did. `changes` draws one 12px
line per property (a cleared value reads "→ none") with an optional × each; `checked` and
`onCheckedChange` put a checkbox first, named by the title, and a strip whose rows use it offers
"Confirm selected (n)"; `meta` is a 12px line the host fills with its own one-click pickers;
`actionsOnHover` keeps Dismiss and Confirm out of sight at rest from `md` up on a fine pointer;
`ConfirmBox` frames a new project or milestone: its own row on top, its rows inside without their own
Confirm, a subtask indented one step with `depth={1}`. The phone draws the same shape.
--- */

/** Where a proposed change stands. */
export type ConfirmRowState =
  | "pending"
  | "confirmed"
  | "dismissed"
  | "changed"
  | "gone"
  | "superseded"
  | "already";

/** The words of `ConfirmRow` and `ConfirmStrip`. */
export interface ConfirmRowLabels {
  /** @default "Confirm" */
  confirm: string;
  /** A changed row's confirm. @default "Confirm again" */
  confirmAgain: string;
  /** @default "Dismiss" */
  dismiss: string;
  /** @default "Confirmed" */
  confirmed: string;
  /** @default "Dismissed" */
  dismissed: string;
  /** @default "Undo" */
  undo: string;
  /** @default "Replaced by a newer row" */
  superseded: string;
  /** @default "Already confirmed" */
  already: string;
  /** The strip's header. @default (n) => `${n} to confirm` */
  toConfirm: (count: number) => string;
  /** The read-only strip's header. @default (n) => `${n} waiting` */
  waiting: (count: number) => string;
  /** The strip's name while it loads. @default "Loading changes to confirm" */
  loading: string;
  /** The strip's error line. @default "Couldn't load these changes." */
  error: string;
  /** @default "Try again" */
  retry: string;
  /** A cleared value, after the arrow. @default "none" */
  none: string;
  /** A change line's × name. @default (field) => `Remove ${field}` */
  removeChange: (field: string) => string;
  /** The strip's action for ticked rows. @default (n) => `Confirm selected (${n})` */
  confirmSelected: (count: number) => string;
}

const DEFAULT_LABELS: ConfirmRowLabels = {
  confirm: "Confirm",
  confirmAgain: "Confirm again",
  dismiss: "Dismiss",
  confirmed: "Confirmed",
  dismissed: "Dismissed",
  undo: "Undo",
  superseded: "Replaced by a newer row",
  already: "Already confirmed",
  toConfirm: (n) => `${n} to confirm`,
  waiting: (n) => `${n} waiting`,
  loading: "Loading changes to confirm",
  error: "Couldn't load these changes.",
  retry: "Try again",
  none: "none",
  removeChange: (field) => `Remove ${field}`,
  confirmSelected: (n) => `Confirm selected (${n})`,
};

/**
 * Settled rows read in the muted ink, before → after included: readable on every surface (AA),
 * never dimmed with opacity, and the state's word at the end says which way it settled.
 */
const SETTLED: ReadonlySet<ConfirmRowState> = new Set([
  "dismissed",
  "superseded",
  "already",
]);

/**
 * Dismiss and Confirm out of sight at rest from `md` up on a fine pointer; the row's hover, focus
 * anywhere in it, or a picker open in it brings them back. Below `md` and on touch they always show.
 * Opacity, not `hidden`, so the buttons stay in the tab order and focusing one reveals it.
 */
const HOVER_ACTIONS =
  "transition-opacity md:pointer-fine:[[data-slot=confirm-row]:not(:hover,:focus-within,:has([data-popup-open]))>&]:opacity-0";

/** A row's clicks that belong to a control inside it, not to opening the row. */
const OWN_CONTROLS = [
  "button",
  "a",
  "input",
  "select",
  "textarea",
  "label",
  "[contenteditable=true]",
  "[role=button]:not([data-slot=confirm-row-body])",
  "[role=checkbox]",
  "[role=switch]",
  "[role=radio]",
  "[role=combobox]",
  "[role=slider]",
  "[role=textbox]",
  "[role=menuitem]",
  "[role=option]",
].join(",");

/**
 * Inside a `ConfirmBox` its rows wait for the box: no Confirm and no checkbox of their own, and a
 * read-only box makes them read-only too.
 */
const ConfirmBoxContext = React.createContext<{ readOnly: boolean } | null>(
  null,
);

/** A box's header row takes the id the box's group is named by. */
/** A `ConfirmStrip` is itself a surface: a box inside it is the nested level (BRD-14, C25). */
const ConfirmStripNestContext = React.createContext(false);

const ConfirmBoxTitleContext = React.createContext<string | undefined>(
  undefined,
);

/** Absent as `ValueChange` reads it: nothing, a boolean, or an empty string. */
function absent(value: React.ReactNode): boolean {
  return value == null || typeof value === "boolean" || value === "";
}

/** One line of a row's `changes`: a property's before → after. */
export interface ConfirmRowChange {
  /** A stable key; required when two lines share a field. @default field */
  id?: string;
  /** The property's own label ("Due", "Assignee"). */
  field: string;
  /** The value now. Absent for an addition ("Blocked by + #161"). @default undefined */
  before?: React.ReactNode;
  /** The proposed value. Absent while `before` is present clears it: "→ none". @default undefined */
  after?: React.ReactNode;
  /** Drop this line from the proposal: an × after it. Hidden when the row is read-only. @default undefined */
  onRemove?: () => void;
}

/** What `meta` as a function receives. */
export interface ConfirmRowMetaContext {
  /** The row is read-only: draw values as text, not pickers. */
  readOnly: boolean;
}

/** Props accepted by `ConfirmRow`. */
export interface ConfirmRowProps {
  /** The 20px icon: a lucide icon, a `StatusIcon` or a `StageDot`. @default undefined */
  icon?: React.ReactNode;
  /** What the change is about ("Stage", "Follow up with Vikram"). */
  title: React.ReactNode;
  /** The value it changes, drawn before → after. @default undefined */
  change?: { field: string; before?: React.ReactNode; after: React.ReactNode };
  /**
   * Several values it changes, one 12px line each under the title, each with an optional ×.
   * @default undefined
   */
  changes?: readonly ConfirmRowChange[];
  /**
   * A 12px line under the title for the host's own one-click fields (assignee, due date, place).
   * A function receives `{ readOnly }` so it can draw text instead of pickers. @default undefined
   */
  meta?:
    React.ReactNode | ((context: ConfirmRowMetaContext) => React.ReactNode);
  /**
   * Where it came from: " · {label}" after the title, and the quote under it. The host leaves the
   * quote out for a reader who can't open the source. The quote is plain text the host prepares
   * for this reader, not Markdown (Text Edit › Restricted mentions, rule (f)). @default undefined
   */
  source?: { label: React.ReactNode; quote?: string };
  /** Where it stands. @default "pending" */
  state?: ConfirmRowState;
  /** The fact a `changed` or `gone` row's person needs to act, under the title. @default undefined */
  note?: React.ReactNode;
  /** The reader may not confirm: no buttons, and the row doesn't open. @default false */
  readOnly?: boolean;
  /**
   * Ticked: a leading checkbox named by the title, on a `pending` or `changed` row the reader may
   * confirm. Needs `onCheckedChange`. @default undefined
   */
  checked?: boolean;
  /** Tick or untick it; its presence shows the checkbox. @default undefined */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * Dismiss and Confirm show on hover or focus from `md` up on a fine pointer, and always below
   * `md` or on touch. @default false
   */
  actionsOnHover?: boolean;
  /** Indent steps: `1` draws a subtask under its task. @default 0 */
  depth?: 0 | 1;
  /** The Confirm button's words for this row ("Create project and 2 tasks"). @default labels.confirm */
  confirmLabel?: string;
  /** Confirm it. @default undefined */
  onConfirm?: () => void;
  /** Dismiss it. @default undefined */
  onDismiss?: () => void;
  /** Undo a confirm: a link beside "Confirmed". @default undefined */
  onUndo?: () => void;
  /** Edit it: tapping the row. @default undefined */
  onOpen?: () => void;
  /** The action in flight: its button shows a spinner and both are off. @default undefined */
  pending?: "confirm" | "dismiss";
  /** The component's words. @default English */
  labels?: Partial<ConfirmRowLabels>;
  /** Classes for the row. @default undefined */
  className?: string;
}

/**
 * `ConfirmRow` — a proposed change: the icon, the title with its before → after and " · source",
 * the quote under it, and Dismiss · Confirm at the end. Confirmed reads "Confirmed" with Undo;
 * dismissed, replaced and already-confirmed rows settle into the muted ink. Tapping the row calls `onOpen`.
 *
 * @example
 * <ConfirmRow
 *   icon={<StageDot hue={stageColor("Won", { stages: pipeline }).hue} />}
 *   title="ABC Lighting"
 *   change={{ field: "Stage", before: "Proposal", after: "Won" }}
 *   source={{ label: "Call with Vikram", quote: "We're going ahead with the order." }}
 *   onConfirm={confirm}
 *   onDismiss={dismiss}
 *   onOpen={edit}
 * />
 *
 * @deprecated Use `ScanReview` for a scan's fields, or `RequestCard` for an ask. Kept while the web app's meetings and sales pages import it.
 */
export function ConfirmRow({
  icon,
  title,
  change,
  changes,
  meta,
  source,
  state = "pending",
  note,
  readOnly: readOnlyProp = false,
  checked,
  onCheckedChange,
  actionsOnHover = false,
  depth = 0,
  confirmLabel,
  onConfirm,
  onDismiss,
  onUndo,
  onOpen: onOpenProp,
  pending,
  labels: labelsProp,
  className,
}: ConfirmRowProps) {
  const box = React.useContext(ConfirmBoxContext);
  const inBox = box != null;
  const readOnly = readOnlyProp || (box?.readOnly ?? false);
  const boxTitleId = React.useContext(ConfirmBoxTitleContext);
  const ownTitleId = React.useId();
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const onOpen = readOnly ? undefined : onOpenProp;
  const showNote = (state === "changed" || state === "gone") && note != null;
  const buttons =
    !readOnly &&
    (state === "pending" || state === "changed" || state === "gone");
  const busy = pending != null;
  const selectable =
    !readOnly &&
    !inBox &&
    onCheckedChange != null &&
    (state === "pending" || state === "changed");
  const titleId = boxTitleId ?? (selectable ? ownTitleId : undefined);
  const metaNode = typeof meta === "function" ? meta({ readOnly }) : meta;
  const hasChanges = changes != null && changes.length > 0;
  const nested = hasChanges || metaNode != null;
  const body = (
    <div
      data-slot="confirm-row-body"
      // The row's keyboard handle: its text is one button that opens it, as a tap on the row does.
      {...(onOpen
        ? {
            role: "button",
            tabIndex: 0,
            onKeyDown: (event: React.KeyboardEvent) => {
              if (event.target !== event.currentTarget) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpen();
              }
            },
          }
        : {})}
      className={cn(
        "flex min-h-7 min-w-0 flex-1 flex-col justify-center gap-0.5 rounded-block py-1",
      )}
    >
      <p className="min-w-0 text-sm">
        <span
          id={titleId}
          data-slot="confirm-row-title"
          className="font-medium"
        >
          {title}
        </span>
        {change ? (
          <>
            {" "}
            <span className="text-muted-foreground">{change.field}</span>{" "}
            {/* The change is an inline box, which a line may break after whatever follows it, so
                the source's dot rides in one unbreakable span with it. */}
            <span className="whitespace-nowrap">
              <ValueChange before={change.before} after={change.after} />
              {source ? (
                <span aria-hidden className="text-muted-foreground">
                  {"\u00a0·"}
                </span>
              ) : null}
            </span>
          </>
        ) : null}
        {source ? (
          <span
            data-slot="confirm-row-source"
            className="text-muted-foreground"
          >
            {/* The dot binds to the word before it, so a wrap never starts a line with "·". */}
            {change ? " " : "\u00a0· "}
            {source.label}
          </span>
        ) : null}
      </p>
      {showNote ? (
        <p
          data-slot="confirm-row-note"
          className="text-xs text-muted-foreground"
        >
          {note}
        </p>
      ) : null}
      {source?.quote ? (
        <p
          data-slot="confirm-row-quote"
          className="text-xs italic text-muted-foreground"
        >
          {source.quote}
        </p>
      ) : null}
    </div>
  );
  return (
    <div
      data-slot="confirm-row"
      data-state={state}
      data-readonly={readOnly ? "" : undefined}
      data-actions={actionsOnHover ? "hover" : undefined}
      data-depth={depth > 0 ? depth : undefined}
      className={cn(
        // The text keeps at least 15rem; below that the actions wrap under it, at the trailing edge, so a
        // phone row never squeezes its text around a status word (the states stack alike).
        "flex min-h-10 min-w-0 flex-wrap items-start gap-x-2 rounded-item px-2 py-1.5",
        depth > 0 && "ms-7",
        onOpen && "state-layer",
        // The proposed value is a value, not an outcome: it stays in the ink (a stage's one hue is
        // its icon's, R17), so "Won" is ink text beside its green dot, never green text.
        SETTLED.has(state)
          ? "text-muted-foreground [&_[data-slot=value-change-after]]:text-muted-foreground [&_[data-slot=value-change-before]]:text-muted-foreground"
          : "[&_[data-slot=value-change-after]]:text-foreground",
        className,
      )}
      onClick={
        onOpen
          ? (event) => {
              const target = event.target as Element;
              // A click inside a picker's popup bubbles here through its portal; it isn't the row's.
              if (!event.currentTarget.contains(target)) return;
              // A click on one of the row's own controls is that control's.
              if (target.closest(OWN_CONTROLS)) return;
              onOpen();
            }
          : undefined
      }
    >
      {/* The checkbox and icon stay on the text's first line: only the actions wrap (C1, C2). */}
      <div
        data-slot="confirm-row-main"
        className="flex min-w-0 flex-1 basis-60 items-start gap-x-2"
      >
        {selectable ? (
          <span
            data-slot="confirm-row-select"
            className="flex h-7 shrink-0 items-center"
          >
            <Checkbox
              checked={checked ?? false}
              disabled={busy}
              onCheckedChange={(next) => onCheckedChange(next)}
              aria-labelledby={titleId}
            />
          </span>
        ) : null}
        {icon != null ? (
          <span
            aria-hidden
            data-slot="confirm-row-icon"
            className="flex h-7 w-5 shrink-0 items-center justify-center text-muted-foreground"
          >
            {icon}
          </span>
        ) : null}
        {nested ? (
          <div
            data-slot="confirm-row-content"
            className="flex min-w-0 flex-1 flex-col gap-0.5"
          >
            {body}
            {hasChanges ? (
              <ul data-slot="confirm-row-changes" className="flex flex-col">
                {changes.map((line) => (
                  <li
                    key={line.id ?? line.field}
                    data-slot="confirm-row-change"
                    className="flex min-h-6 min-w-0 items-center gap-1 text-xs"
                  >
                    <span className="min-w-0">
                      <span className="text-muted-foreground">
                        {line.field}
                      </span>{" "}
                      <ValueChange
                        before={line.before}
                        after={
                          absent(line.after) && !absent(line.before) ? (
                            <span className="text-muted-foreground">
                              {labels.none}
                            </span>
                          ) : (
                            line.after
                          )
                        }
                      />
                    </span>
                    {line.onRemove && !readOnly ? (
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={labels.removeChange(line.field)}
                        onClick={line.onRemove}
                      >
                        <XIcon />
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
            {metaNode != null ? (
              <div
                data-slot="confirm-row-meta"
                className="flex min-h-6 min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 pb-1 text-xs text-muted-foreground"
              >
                {metaNode}
              </div>
            ) : null}
          </div>
        ) : (
          body
        )}
      </div>
      <div
        data-slot="confirm-row-actions"
        className={cn(
          // Empty (a read-only row with no status), it takes no line of its own when it wraps.
          "ms-auto flex min-h-7 shrink-0 items-center gap-1 text-xs text-muted-foreground empty:hidden",
          // A borderless last action hangs its padding past the edge, so its words end where a
          // status word or an outlined Confirm ends (C3): one trailing edge down the list.
          "*:last:data-[variant=ghost]:-me-2 *:last:data-[variant=link]:-me-1",
          buttons && actionsOnHover && HOVER_ACTIONS,
        )}
      >
        {buttons ? (
          <>
            <Button
              variant="ghost"
              size="xs"
              loading={pending === "dismiss"}
              disabled={busy}
              onClick={onDismiss}
            >
              {labels.dismiss}
            </Button>
            {state !== "gone" && !inBox ? (
              <Button
                variant="outline"
                size="xs"
                loading={pending === "confirm"}
                disabled={busy}
                onClick={onConfirm}
              >
                {state === "changed"
                  ? labels.confirmAgain
                  : (confirmLabel ?? labels.confirm)}
              </Button>
            ) : null}
          </>
        ) : state === "confirmed" ? (
          <>
            <span>{labels.confirmed}</span>
            {onUndo && !readOnly ? (
              <Button
                variant="link"
                size="xs"
                className="px-1"
                onClick={onUndo}
              >
                {labels.undo}
              </Button>
            ) : null}
          </>
        ) : state === "dismissed" ? (
          <span>{labels.dismissed}</span>
        ) : state === "superseded" ? (
          <span>{labels.superseded}</span>
        ) : state === "already" ? (
          <span>{labels.already}</span>
        ) : null}
      </div>
    </div>
  );
}

/** Props accepted by `ConfirmBox`. */
export interface ConfirmBoxProps extends Omit<
  ConfirmRowProps,
  "className" | "depth"
> {
  /**
   * The box's rows: `ConfirmRow`s, a subtask with `depth={1}`. They show no Confirm of their own,
   * and a read-only box makes them read-only. @default undefined
   */
  children?: React.ReactNode;
  /** Classes for the frame. @default undefined */
  className?: string;
}

/**
 * `ConfirmBox` — a new project or milestone and what comes with it: a framed group whose header is
 * the box's own confirm row and whose rows follow inside. Its rows wait for it, so they have
 * Dismiss but no Confirm or checkbox; the box's Confirm (named by `confirmLabel`) confirms it all.
 *
 * @example
 * <ConfirmBox
 *   icon={<Flag />}
 *   title="Showroom refit"
 *   confirmLabel="Create project and 2 tasks"
 *   onConfirm={confirmAll}
 *   onDismiss={dismiss}
 * >
 *   <ConfirmRow icon={<SquareCheck />} title="Order the track lights" onDismiss={dismissTask} />
 *   <ConfirmRow depth={1} icon={<CornerDownRight />} title="Get three quotes" onDismiss={dismissSub} />
 * </ConfirmBox>
 */
export function ConfirmBox({
  children,
  className,
  state = "pending",
  readOnly = false,
  ...row
}: ConfirmBoxProps) {
  const titleId = React.useId();
  const context = React.useMemo(() => ({ readOnly }), [readOnly]);
  const nested = React.useContext(ConfirmStripNestContext);
  return (
    <div
      role="group"
      aria-labelledby={titleId}
      data-slot="confirm-box"
      // Inside a strip it is one step on (`bg-raised`), never the strip's own tone twice.
      data-surface={nested ? "nested" : ""}
      data-state={state}
      className={cn(
        "flex min-w-0 flex-col rounded-block p-1",
        nested ? "bg-raised" : "bg-card",
        className,
      )}
    >
      <ConfirmBoxTitleContext.Provider value={titleId}>
        <ConfirmRow {...row} state={state} readOnly={readOnly} />
      </ConfirmBoxTitleContext.Provider>
      {children != null ? (
        <div
          data-slot="confirm-box-rows"
          className="mt-1 flex flex-col border-t border-border pt-1"
        >
          <ConfirmBoxContext.Provider value={context}>
            {children}
          </ConfirmBoxContext.Provider>
        </div>
      ) : null}
    </div>
  );
}

/** One row inside a `ConfirmStrip`'s box: a task, or with `depth={1}` its subtask. */
export interface ConfirmStripChildRow extends Omit<ConfirmRowProps, "labels"> {
  /** A stable id. */
  id: string;
}

/** One row of a `ConfirmStrip`. */
export interface ConfirmStripRow extends Omit<ConfirmRowProps, "labels"> {
  /** A stable id. */
  id: string;
  /**
   * Rows inside: this row becomes a `ConfirmBox` with them in it, in order (a subtask follows its
   * task with `depth={1}`). @default undefined
   */
  rows?: readonly ConfirmStripChildRow[];
}

/** Props accepted by `ConfirmStrip`. */
export interface ConfirmStripProps {
  /** The rows. @default [] */
  rows?: readonly ConfirmStripRow[];
  /** How many wait to be confirmed; at 0 the strip renders nothing. @default rows.length */
  count?: number;
  /** The reader may only watch: every row read-only and the header "{n} waiting". @default false */
  readOnly?: boolean;
  /** Skeleton rows while they load. @default false */
  loading?: boolean;
  /** They failed to load: one line with Retry. @default false */
  error?: boolean;
  /** Retry after an error. @default undefined */
  onRetry?: () => void;
  /**
   * Confirm the ticked rows: "Confirm selected (n)" in the header while any row is `checked`.
   * Receives their ids. @default undefined
   */
  onConfirmSelected?: (ids: string[]) => void;
  /** "Confirm selected" is in flight: its spinner. @default false */
  confirmingSelected?: boolean;
  /** The component's words. @default English */
  labels?: Partial<ConfirmRowLabels>;
  /** Classes for the card. @default undefined */
  className?: string;
}

/**
 * `ConfirmStrip` — the rows waiting to be confirmed, in a bordered card under "3 to confirm" (or
 * "2 waiting" when the reader may only watch); nothing at all when none wait.
 *
 * @example
 * <ConfirmStrip rows={rows} />
 *
 * @deprecated Use `ScanReview` for a scan's fields, or `RequestCard` for an ask. Kept while the web app's meetings and sales pages import it.
 */
export function ConfirmStrip({
  rows = [],
  count: countProp,
  readOnly: readOnlyProp = false,
  loading = false,
  error = false,
  onRetry,
  onConfirmSelected,
  confirmingSelected = false,
  labels: labelsProp,
  className,
}: ConfirmStripProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const count = countProp ?? rows.length;
  const readOnly =
    readOnlyProp || (rows.length > 0 && rows.every((row) => row.readOnly));
  const headingId = React.useId();
  // Only rows that draw a checkbox count: a box's own rows wait for the box.
  const selectedIds = readOnly
    ? []
    : rows
        .filter(
          (row) =>
            row.checked &&
            row.onCheckedChange != null &&
            !row.readOnly &&
            row.pending == null &&
            (row.state == null ||
              row.state === "pending" ||
              row.state === "changed"),
        )
        .map((row) => row.id);
  if (!loading && !error && count === 0) return null;
  const heading = readOnly ? labels.waiting(count) : labels.toConfirm(count);
  return (
    <section
      data-slot="confirm-strip"
      data-surface=""
      data-state={loading ? "loading" : error ? "error" : undefined}
      // Named by what it shows: its header, its error line, or the loading words.
      aria-label={loading ? labels.loading : undefined}
      aria-labelledby={loading ? undefined : headingId}
      aria-busy={loading ? true : undefined}
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-card bg-card p-2",
        className,
      )}
    >
      {loading ? (
        <>
          <Skeleton className="m-1 h-4 w-24" />
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="flex min-h-10 items-center gap-2 px-2">
              <Skeleton className="size-4 shrink-0 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-6 w-28 shrink-0" />
            </div>
          ))}
        </>
      ) : error ? (
        <div className="flex min-h-10 items-center gap-2 px-2 text-sm text-destructive-text">
          <span id={headingId} className="min-w-0 flex-1">
            {labels.error}
          </span>
          {onRetry ? (
            <Button variant="ghost" size="xs" onClick={onRetry}>
              {labels.retry}
            </Button>
          ) : null}
        </div>
      ) : (
        <>
          {onConfirmSelected && selectedIds.length > 0 ? (
            <div
              data-slot="confirm-strip-header"
              className="flex min-w-0 items-center gap-2 pe-1 pt-1"
            >
              <h3
                id={headingId}
                className="min-w-0 flex-1 px-2 text-sm font-medium"
              >
                {heading}
              </h3>
              <Button
                size="xs"
                loading={confirmingSelected}
                onClick={() => onConfirmSelected(selectedIds)}
              >
                {labels.confirmSelected(selectedIds.length)}
              </Button>
            </div>
          ) : (
            <h3 id={headingId} className="px-2 pt-1 text-sm font-medium">
              {heading}
            </h3>
          )}
          <div className="flex flex-col">
            <ConfirmStripNestContext.Provider value>
              {rows.map(({ id, rows: inside, ...row }) =>
                inside ? (
                  <ConfirmBox
                    key={id}
                    {...row}
                    readOnly={readOnly || row.readOnly}
                    labels={labels}
                    className={cn("my-1", row.className)}
                  >
                    {inside.map(({ id: insideId, ...child }) => (
                      <ConfirmRow key={insideId} {...child} labels={labels} />
                    ))}
                  </ConfirmBox>
                ) : (
                  <ConfirmRow
                    key={id}
                    {...row}
                    readOnly={readOnly || row.readOnly}
                    labels={labels}
                  />
                ),
              )}
            </ConfirmStripNestContext.Provider>
          </div>
        </>
      )}
    </section>
  );
}
