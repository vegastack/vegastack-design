// @vegastack review-block@0.178.0 sha256-ic1FZvntSvartqZNnF4AdUrlltvzE4sEJNC4SmzU2vw=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ArrowRight } from "lucide-react";

import type { Agent } from "@/components/ui/person-hover-card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RecordChip } from "@/components/ui/record-chip";
import { StatusGlyph } from "@/components/ui/status-glyph";
import { ThreadBlock } from "@/components/ui/thread-block";

/* ------------------------------------------------------------------------------------------------
 * ReviewBlock — tasks, pages or table rows an agent wants to create or change, for the person to
 * review: each item a row with its kind's icon, its title and, per field, before → after. Apply,
 * Edit, Discard. As a list the person picks from (a check-in's), each row has a checkbox and Apply
 * names how many; after it applies each row says how it went.
 * ----------------------------------------------------------------------------------------------*/

/** One field an item changes: before (struck through) → after. A new item has no `before`. */
export interface ReviewField {
  /** The field's name ("Status"). */
  label: string;
  /** Its value now. @default undefined */
  before?: React.ReactNode;
  /** Its value after the change. */
  after: React.ReactNode;
}

/** One item to create or change. */
export interface ReviewItem {
  /** A stable key. */
  id: string;
  /** The kind's icon (task, page, table row). */
  icon: React.ReactNode;
  /** The item's title. */
  title: string;
  /** An existing record's link: its title is a `RecordChip`. A new item has none. @default undefined */
  href?: string;
  /** The fields it sets or changes. */
  fields: readonly ReviewField[];
}

/** How one item went once applied. */
export interface ReviewResult {
  /** The item's index in `items`. */
  index: number;
  /** `done` "Applied <time>", `failed` "Couldn't apply" with why, `left_out` "Left out". */
  status: "done" | "failed" | "left_out";
  /** When it applied, already formatted ("14:02"). @default undefined */
  at?: string;
  /** Why it failed. @default undefined */
  error?: string;
}

/** Props accepted by `ReviewBlock`. */
export interface ReviewBlockProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title" | "results"
> {
  /** The items, in order. */
  items: readonly ReviewItem[];
  /** The header's title. @default "Review changes" */
  title?: React.ReactNode;
  /** The agent that proposed them. @default undefined */
  madeBy?: Agent | null;
  /** `applying` holds the buttons (`aria-busy`); `settled` shows how each went, or one line. @default "open" */
  state?: "open" | "applying" | "settled";
  /** Applies the changes (the selected ones, in a list the person picks from). */
  onApply: () => void;
  /** Opens the caller's review sheet. @default undefined */
  onEdit?: () => void;
  /** Throws them away. */
  onDiscard: () => void;
  /** Apply's words ("Apply 3 changes", "Apply 2 of 3"). @default "Apply" */
  applyLabel?: string;
  /** The settled line ("Applied 3 changes"). @default undefined */
  settledLine?: React.ReactNode;
  /** A checkbox on each row: the person picks what applies. @default false */
  selectable?: boolean;
  /** The picked rows' indexes, with `selectable`. @default undefined */
  selected?: readonly number[];
  /** Called with the picked rows' indexes. @default undefined */
  onSelectedChange?: (indexes: number[]) => void;
  /** A slot after the buttons (a request card's Always allow and Decline when applying needs a permission). @default undefined */
  footer?: React.ReactNode;
  /** How each row went, once applied. @default undefined */
  results?: readonly ReviewResult[];
  /** Retries one row that failed. @default undefined */
  onRetry?: (index: number) => void;
}

function ResultLine({
  result,
  onRetry,
}: {
  result: ReviewResult;
  onRetry?: (index: number) => void;
}) {
  if (result.status === "done")
    return (
      <p
        data-slot="review-block-result"
        data-status="done"
        className="flex items-center gap-1.5 text-xs text-muted-foreground"
      >
        <StatusGlyph status="done" size={14} label={null} />
        Applied{result.at ? ` ${result.at}` : ""}
      </p>
    );
  if (result.status === "left_out")
    return (
      <p
        data-slot="review-block-result"
        data-status="left_out"
        className="flex items-center gap-1.5 text-xs text-muted-foreground"
      >
        <StatusGlyph status="skipped" size={14} label={null} />
        Left out
      </p>
    );
  return (
    <div
      data-slot="review-block-result"
      data-status="failed"
      className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
    >
      <span role="alert" className="text-destructive-text">
        Couldn&apos;t apply{result.error ? `: ${result.error}` : ""}
      </span>
      {onRetry ? (
        <Button
          variant="outline"
          size="xs"
          onClick={() => onRetry(result.index)}
        >
          Try again
        </Button>
      ) : null}
    </div>
  );
}

/**
 * Changes an agent proposes, for review: one row per item — its kind's icon, its title (a
 * `RecordChip` for an existing record) and per field "before → after", before struck through and
 * muted, after in the body ink; a new item shows only after. Apply, Edit, Discard, in that order.
 * With `selectable`, each row has a checkbox and `applyLabel` names how many. Once applied, each row
 * reads "Applied <time>", "Couldn't apply" with why and Retry, or "Left out"; with no per-row results
 * it settles into one line.
 *
 * @example
 * <ReviewBlock items={changes} onApply={apply} onEdit={openSheet} onDiscard={discard} applyLabel="Apply 3 changes" />
 */
function ReviewBlock({
  items,
  title = "Review changes",
  madeBy,
  state = "open",
  onApply,
  onEdit,
  onDiscard,
  applyLabel = "Apply",
  settledLine,
  selectable = false,
  selected,
  onSelectedChange,
  footer,
  results,
  onRetry,
  className,
  ...props
}: ReviewBlockProps) {
  if (state === "settled" && !results?.length) {
    return (
      <ThreadBlock
        state="settled"
        settledLine={settledLine ?? "Applied"}
        className={className}
        {...props}
      />
    );
  }
  const applying = state === "applying";
  const settled = state === "settled";
  const picked = new Set(selected ?? []);
  const resultOf = (index: number) =>
    results?.find((result) => result.index === index);
  const toggle = (index: number, on: boolean) => {
    const next = new Set(picked);
    if (on) next.add(index);
    else next.delete(index);
    onSelectedChange?.([...next].sort((a, b) => a - b));
  };
  return (
    <ThreadBlock
      title={title}
      kindLabel="Change"
      meta={settled ? settledLine : undefined}
      madeBy={madeBy}
      aria-busy={applying || undefined}
      data-review-state={state}
      className={className}
      actions={
        settled ? undefined : (
          <>
            <Button
              data-action="apply"
              loading={applying}
              disabled={applying || (selectable && picked.size === 0)}
              onClick={onApply}
            >
              {applyLabel}
            </Button>
            {onEdit ? (
              <Button
                data-action="edit"
                variant="outline"
                disabled={applying}
                onClick={onEdit}
              >
                Edit
              </Button>
            ) : null}
            <Button
              data-action="discard"
              variant="ghost"
              disabled={applying}
              onClick={onDiscard}
            >
              Discard
            </Button>
            {footer}
          </>
        )
      }
      {...props}
    >
      <ul
        data-slot="review-block-items"
        className="flex min-w-0 flex-col divide-y divide-chat-hairline"
      >
        {items.map((item, index) => {
          const result = resultOf(index);
          const checkboxId = `review-${item.id}`;
          return (
            <li
              key={item.id}
              data-slot="review-block-item"
              data-new={item.href ? undefined : ""}
              className="flex min-w-0 items-start gap-2 py-2 first:pt-0 last:pb-0"
            >
              {selectable && !settled ? (
                <Checkbox
                  id={checkboxId}
                  aria-label={`Include ${item.title}`}
                  checked={picked.has(index)}
                  disabled={applying}
                  onCheckedChange={(on) => toggle(index, on === true)}
                  className="mt-0.5"
                />
              ) : null}
              <span
                aria-hidden="true"
                className="mt-0.5 inline-flex shrink-0 text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
              >
                {item.icon}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                {item.href ? (
                  <RecordChip
                    value={item.title}
                    href={item.href}
                    variant="ghost"
                    className="max-w-full self-start"
                  />
                ) : (
                  <span className="min-w-0 font-medium wrap-break-word text-foreground">
                    {item.title}
                  </span>
                )}
                {item.fields.length ? (
                  <dl className="flex min-w-0 flex-col gap-0.5 text-xs">
                    {item.fields.map((field) => (
                      <div
                        key={field.label}
                        data-slot="review-block-field"
                        className="flex min-w-0 flex-wrap items-baseline gap-x-1.5"
                      >
                        <dt className="text-muted-foreground">{field.label}</dt>
                        <dd className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
                          {field.before != null ? (
                            <>
                              <del
                                data-slot="review-block-before"
                                className="text-muted-foreground"
                              >
                                {field.before}
                              </del>
                              <ArrowRight
                                aria-label="to"
                                role="img"
                                strokeWidth={1.5}
                                className="size-3 shrink-0 self-center text-muted-foreground rtl:rotate-180"
                              />
                            </>
                          ) : null}
                          <ins
                            data-slot="review-block-after"
                            className="text-foreground no-underline"
                          >
                            {field.after}
                          </ins>
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {result ? (
                  <ResultLine result={result} onRetry={onRetry} />
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </ThreadBlock>
  );
}

export { ReviewBlock };
