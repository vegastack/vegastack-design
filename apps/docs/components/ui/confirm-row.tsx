// @vegastack confirm-row@0.166.1 sha256-6RepAH9uwJS5WoalKWMdSgqRdYvpOmUIwHB+KvBuZTY=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ValueChange } from "@/components/ui/value-change";

/* ---
`ConfirmRow` is one proposed change waiting for a person — from a request, a recording's draft or a
check-in — with Dismiss and Confirm and nothing else. Tapping the row edits it. Its one explanatory
line is the source's quote (or, for a row that changed or whose record is gone, the fact the person
needs). People who may not confirm see it read-only. `ConfirmStrip` lists rows in a card under
"3 to confirm", or "2 waiting" when the reader can only watch.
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
  /** @default "Retry" */
  retry: string;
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
  retry: "Retry",
};

const DIMMED: ReadonlySet<ConfirmRowState> = new Set([
  "dismissed",
  "superseded",
  "already",
]);

/** Props accepted by `ConfirmRow`. */
export interface ConfirmRowProps {
  /** The 20px icon: a lucide icon, a `StatusIcon` or a `StageDot`. @default undefined */
  icon?: React.ReactNode;
  /** What the change is about ("Stage", "Follow up with Vikram"). */
  title: React.ReactNode;
  /** The value it changes, drawn before → after. @default undefined */
  change?: { field: string; before?: React.ReactNode; after: React.ReactNode };
  /**
   * Where it came from: " · {label}" after the title, and the quote under it. The host leaves the
   * quote out for a reader who can't open the source. @default undefined
   */
  source?: { label: React.ReactNode; quote?: string };
  /** Where it stands. @default "pending" */
  state?: ConfirmRowState;
  /** The fact a `changed` or `gone` row's person needs to act, under the title. @default undefined */
  note?: React.ReactNode;
  /** The reader may not confirm: no buttons, and the row doesn't open. @default false */
  readOnly?: boolean;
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
 * dismissed, replaced and already-confirmed rows dim. Tapping the row calls `onOpen`.
 *
 * @example
 * <ConfirmRow
 *   icon={<StageDot hue="green" />}
 *   title="ABC Lighting"
 *   change={{ field: "Stage", before: "Proposal", after: "Won" }}
 *   source={{ label: "Call with Vikram", quote: "We're going ahead with the order." }}
 *   onConfirm={confirm}
 *   onDismiss={dismiss}
 *   onOpen={edit}
 * />
 */
export function ConfirmRow({
  icon,
  title,
  change,
  source,
  state = "pending",
  note,
  readOnly = false,
  onConfirm,
  onDismiss,
  onUndo,
  onOpen: onOpenProp,
  pending,
  labels: labelsProp,
  className,
}: ConfirmRowProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const onOpen = readOnly ? undefined : onOpenProp;
  const showNote = (state === "changed" || state === "gone") && note != null;
  const buttons =
    !readOnly &&
    (state === "pending" || state === "changed" || state === "gone");
  const busy = pending != null;
  return (
    <div
      data-slot="confirm-row"
      data-state={state}
      data-readonly={readOnly ? "" : undefined}
      className={cn(
        "flex min-h-10 min-w-0 items-start gap-2 rounded-item px-2 py-1.5",
        onOpen && "state-layer",
        DIMMED.has(state) && "opacity-60",
        className,
      )}
      onClick={
        onOpen
          ? (event) => {
              // A click on one of the row's own buttons is that button's.
              if ((event.target as Element).closest("button,a")) return;
              onOpen();
            }
          : undefined
      }
    >
      {icon != null ? (
        <span
          aria-hidden
          data-slot="confirm-row-icon"
          className="flex h-7 w-5 shrink-0 items-center justify-center text-muted-foreground"
        >
          {icon}
        </span>
      ) : null}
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
        className="flex min-h-7 min-w-0 flex-1 flex-col justify-center gap-0.5 rounded-block py-1"
      >
        <p className="min-w-0 text-sm">
          <span data-slot="confirm-row-title" className="font-medium">
            {title}
          </span>
          {change ? (
            <>
              {" "}
              <span className="text-muted-foreground">{change.field}</span>{" "}
              <ValueChange before={change.before} after={change.after} />
            </>
          ) : null}
          {source ? (
            <span
              data-slot="confirm-row-source"
              className="text-muted-foreground"
            >
              {" · "}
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
      <div
        data-slot="confirm-row-actions"
        className="flex min-h-7 shrink-0 items-center gap-1 text-xs text-muted-foreground"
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
            {state !== "gone" ? (
              <Button
                variant="outline"
                size="xs"
                loading={pending === "confirm"}
                disabled={busy}
                onClick={onConfirm}
              >
                {state === "changed" ? labels.confirmAgain : labels.confirm}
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

/** One row of a `ConfirmStrip`. */
export interface ConfirmStripRow extends Omit<ConfirmRowProps, "labels"> {
  /** A stable id. */
  id: string;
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
 */
export function ConfirmStrip({
  rows = [],
  count: countProp,
  readOnly: readOnlyProp = false,
  loading = false,
  error = false,
  onRetry,
  labels: labelsProp,
  className,
}: ConfirmStripProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const count = countProp ?? rows.length;
  const readOnly =
    readOnlyProp || (rows.length > 0 && rows.every((row) => row.readOnly));
  const headingId = React.useId();
  if (!loading && !error && count === 0) return null;
  return (
    <section
      data-slot="confirm-strip"
      data-state={loading ? "loading" : error ? "error" : undefined}
      // Named by what it shows: its header, its error line, or the loading words.
      aria-label={loading ? labels.loading : undefined}
      aria-labelledby={loading ? undefined : headingId}
      aria-busy={loading ? true : undefined}
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-card border border-border p-2",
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
          <h3 id={headingId} className="px-2 pt-1 text-sm font-medium">
            {readOnly ? labels.waiting(count) : labels.toConfirm(count)}
          </h3>
          <div className="flex flex-col">
            {rows.map(({ id, ...row }) => (
              <ConfirmRow
                key={id}
                {...row}
                readOnly={readOnly || row.readOnly}
                labels={labels}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
