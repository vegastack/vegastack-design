// @vegastack record-changes@0.234.0 sha256-Nd9FhNZ1b2GAd+mv6wGL7t12eqA4piPQWtkkrErUHYA=

import * as React from "react";
import { ChevronRight, Redo2, Undo2 } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { AppLink } from "@/components/ui/link-provider";

/* ------------------------------------------------------------------------------------------------
 * RecordChanges — the records an agent created or changed in a reply (tasks, deals, contacts,
 * products), one compact line each: the record's mark, its name, what happened, and Undo while it
 * can still be undone. An undone line strikes its name and offers Redo; a line that can no longer
 * be undone (someone has edited the record since) shows a chevron and opens the record. Transparent
 * with a hairline and inset dividers; never a slab. The host owns the undo itself (the run's
 * per-change Undo): this part only says what is possible.
 * ----------------------------------------------------------------------------------------------*/

/** One record the agent created or changed. */
export interface RecordChange {
  /** A stable id for the line. */
  id: string;
  /** The record's name ("Chase Halo's signed PO"). */
  record: React.ReactNode;
  /** What happened ("Task created · due Fri 11 Dec · Priya"). */
  summary: React.ReactNode;
  /** The record's mark, 24px: a neutral `IconTile`, a `PersonAvatar` size="sm". @default undefined */
  mark?: React.ReactNode;
  /** Undo the change; shown while it can still be undone. @default undefined */
  onUndo?: () => void;
  /** The change was undone: the name strikes through and `onRedo` shows. @default false */
  undone?: boolean;
  /** Redo an undone change. @default undefined */
  onRedo?: () => void;
  /** Opens the record (in the peek, through `LinkProvider`); the whole line is the link. @default undefined */
  href?: string;
}

/** The words `RecordChanges` says. */
export interface RecordChangesLabels {
  /** @default "Undo" */
  undo: string;
  /** @default "Redo" */
  redo: string;
  /** An undone line's second line. @default "Undone · was: {summary}" */
  undone: (summary: React.ReactNode) => React.ReactNode;
}

const DEFAULT_LABELS: RecordChangesLabels = {
  undo: "Undo",
  redo: "Redo",
  undone: (summary) => <>Undone · was: {summary}</>,
};

/** Props accepted by `RecordChanges`. */
export interface RecordChangesProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** The records, in the order the agent touched them. */
  changes: readonly RecordChange[];
  /** The words shown. @default English */
  labels?: Partial<RecordChangesLabels>;
}

/**
 * `RecordChanges` — the records an agent created or changed, one line each with Undo (Redo once
 * undone, a chevron that opens it once it can't be undone).
 *
 * @example
 * <RecordChanges changes={[
 *   { id: "t1", mark: <IconTile icon={<SquareCheck />} size={24} />, record: "Chase Halo's signed PO",
 *     summary: "Task created · due Fri 11 Dec · Priya", onUndo: () => undo("t1"), href: "/tasks/147" },
 * ]} />
 */
export function RecordChanges({
  changes,
  labels: labelsProp,
  className,
  ...props
}: RecordChangesProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  if (changes.length === 0) return null;
  return (
    <div
      role="list"
      data-slot="record-changes"
      className={cn(
        "flex max-w-140 min-w-0 flex-col rounded-card border border-thread-hairline py-1",
        className,
      )}
      {...props}
    >
      {changes.map((change) => (
        <RecordChangeLine key={change.id} change={change} labels={labels} />
      ))}
    </div>
  );
}

function RecordChangeLine({
  change,
  labels,
}: {
  change: RecordChange;
  labels: RecordChangesLabels;
}) {
  const {
    record,
    summary,
    mark,
    onUndo,
    undone = false,
    onRedo,
    href,
  } = change;
  const state = undone ? "undone" : onUndo ? "can-undo" : "settled";
  const titleClass = cn(
    "block min-w-0 truncate text-sm font-medium",
    undone && "text-muted-foreground line-through decoration-foreground/30",
  );
  return (
    <div
      role="listitem"
      data-slot="record-changes-line"
      data-state={state}
      className={cn(
        // The divider is inset to the text and hides on either side of a hovered or focused line, as a list's rows
        // do. Only a line after the first has one: the first never gains a ::before, which would
        // stand in the row as a flex item and push its mark and words aside.
        "group/change relative mx-1 flex min-h-11 min-w-0 items-center gap-3 rounded-item px-2.5 py-1.5",
        "not-first:before:absolute not-first:before:start-11.5 not-first:before:end-2.5 not-first:before:top-0 not-first:before:h-px not-first:before:bg-thread-hairline",
        href &&
          "hover:bg-state-hover not-first:hover:before:opacity-0 hover:[&+*]:before:opacity-0 has-[[data-slot=record-changes-record]:focus-visible]:layer-focus not-first:has-[[data-slot=record-changes-record]:focus-visible]:before:opacity-0 has-[[data-slot=record-changes-record]:focus-visible]:[&+*]:before:opacity-0",
      )}
    >
      {mark != null ? (
        <span
          data-slot="record-changes-mark"
          aria-hidden="true"
          className="flex size-6 shrink-0 items-center justify-center"
        >
          {mark}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col">
        {href ? (
          <AppLink
            href={href}
            data-slot="record-changes-record"
            // The whole line opens the record; the actions sit above the stretched link.
            className={cn(
              titleClass,
              // An undone name keeps its strike; an open one never underlines.
              !undone && "no-underline",
              "after:absolute after:inset-0 after:rounded-[inherit] focus-visible:bg-none",
            )}
          >
            {record}
          </AppLink>
        ) : (
          <span data-slot="record-changes-record" className={titleClass}>
            {record}
          </span>
        )}
        <span
          data-slot="record-changes-summary"
          className="block min-w-0 truncate text-small text-muted-foreground"
        >
          {undone ? labels.undone(summary) : summary}
        </span>
      </span>
      {undone && onRedo ? (
        <Button
          variant="ghost"
          size="sm"
          shape="pill"
          className="relative z-10 shrink-0 font-medium text-muted-foreground"
          onClick={onRedo}
        >
          <Redo2 data-icon="inline-start" aria-hidden="true" />
          {labels.redo}
        </Button>
      ) : !undone && onUndo ? (
        <Button
          variant="ghost"
          size="sm"
          shape="pill"
          className="relative z-10 shrink-0 font-medium text-muted-foreground"
          onClick={onUndo}
        >
          <Undo2 data-icon="inline-start" aria-hidden="true" />
          {labels.undo}
        </Button>
      ) : href ? (
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
      ) : null}
    </div>
  );
}
