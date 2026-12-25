// @vegastack review-block@0.205.10 sha256-IPKGZDkmUKdlLmC0Y2T2DmVpF7VR7RJK8XjNpci/FqA=

"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import { ArrowRight, TriangleAlert } from "lucide-react";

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
 *
 * `layout="list"` is the To-confirm list of a recording's Tasks tab: "To confirm · 4 of 5
 * selected" with Select all, plain rows (checkbox, title, a muted detail line, the row's own
 * warning, the host's trailing columns) and one sticky bar — the host's lead (play), "4 selected",
 * Discard, Confirm 4.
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
  /** The kind's icon (task, page, table row); a list row shows it only when given (a project ring). @default undefined */
  icon?: React.ReactNode;
  /** The item's title. */
  title: string;
  /** An existing record's link: its title is a `RecordChip`. A new item has none. @default undefined */
  href?: string;
  /** The fields it sets or changes. */
  fields: readonly ReviewField[];
  /**
   * Why this row needs a second look ("Anu changed this task after it was suggested"): an amber
   * line under it, with a warning glyph by its title. It sits on the row, never above the list.
   * @default undefined
   */
  warning?: React.ReactNode;
  /** A muted line under the title in a list ("Change to an existing task · due date"). @default undefined */
  detail?: React.ReactNode;
  /** A list row's trailing columns (place, assignee, due), drawn by the host. @default undefined */
  trailing?: React.ReactNode;
  /**
   * A list row the viewer can't confirm though they can confirm others: no checkbox, out of the
   * count and of Select all. Say why in `detail`. @default false
   */
  locked?: boolean;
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
  /** The header's title. @default "Review changes" ("To confirm" in a list) */
  title?: React.ReactNode;
  /** The agent that proposed them. @default undefined */
  madeBy?: Agent | null;
  /**
   * `applying` and `discarding` hold the buttons (`aria-busy`), with the spinner on the one that
   * was pressed; `settled` shows how each went, or one line.
   * @default "open"
   */
  state?: "open" | "applying" | "discarding" | "settled";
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
  /** A slot before the buttons (a request card's Always allow and Decline when applying needs a permission). @default undefined */
  footer?: React.ReactNode;
  /** How each row went, once applied. @default undefined */
  results?: readonly ReviewResult[];
  /** Retries one row that failed. @default undefined */
  onRetry?: (index: number) => void;
  /**
   * `card` — the agent's change card in a thread. `list` — the To-confirm list: plain rows and
   * one sticky bar holding the actions (always pickable).
   * @default "card"
   */
  layout?: "card" | "list";
  /**
   * Where a list row's `trailing` goes below 640px: `hidden`, or `below` on a line of its own under
   * the title. @default "below"
   */
  narrowTrailing?: "hidden" | "below";
  /** The sticky bar's lead in a list: the recording's play button and time. @default undefined */
  barStart?: React.ReactNode;
  /**
   * The page's own column (`RecordLayoutMain`'s element, from a ref callback into state): a list's bar
   * then stands at that column's foot, after everything else on the page, instead of right under a
   * short list. It brings its own room and sticks there.
   * @default undefined
   */
  barContainer?: HTMLElement | null;
  /**
   * Whether this person may apply (confirm) the changes. `false` — someone who may read the
   * suggestions but not act on them — shows the rows with no picks, no Select all and no
   * Apply, Confirm, Edit or Discard.
   * @default true
   */
  canApply?: boolean;
}

function WarningLine({ children }: { children: React.ReactNode }) {
  return (
    <span
      data-slot="review-block-warning"
      className="block text-small text-tag-orange-text"
    >
      {children}
    </span>
  );
}

function WarningGlyph() {
  // The line under the title says it; the glyph only marks the row.
  return (
    <TriangleAlert
      aria-hidden
      className="mt-0.75 size-3.5 shrink-0 text-tag-orange-text"
    />
  );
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
        <StatusGlyph state="done" size={14} label={null} />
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
 * muted, after in the body ink; a new item shows only after. Discard, Edit, Apply, in that order, at the right edge.
 * With `selectable`, each row has a checkbox and `applyLabel` names how many. Once applied, each row
 * reads "Applied <time>", "Couldn't apply" with why and Retry, or "Left out"; with no per-row results
 * it settles into one line.
 *
 * @example
 * <ReviewBlock items={changes} onApply={apply} onEdit={openSheet} onDiscard={discard} applyLabel="Apply 3 changes" />
 */
function ReviewBlock({
  items,
  title,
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
  layout = "card",
  barStart,
  barContainer,
  canApply = true,
  narrowTrailing,
  className,
  ...props
}: ReviewBlockProps) {
  if (layout === "list")
    return (
      <ReviewList
        items={items}
        title={title ?? "To confirm"}
        state={state}
        onApply={onApply}
        onDiscard={onDiscard}
        applyLabel={applyLabel}
        settledLine={settledLine}
        selected={selected}
        onSelectedChange={onSelectedChange}
        results={results}
        onRetry={onRetry}
        barStart={barStart}
        barContainer={barContainer}
        canApply={canApply}
        narrowTrailing={narrowTrailing}
        className={className}
        {...props}
      />
    );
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
  const discarding = state === "discarding";
  const busy = applying || discarding;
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
      title={title ?? "Review changes"}
      kindLabel="Change"
      meta={settled ? settledLine : undefined}
      madeBy={madeBy}
      aria-busy={busy || undefined}
      data-review-state={state}
      className={className}
      actions={
        settled || !canApply ? undefined : (
          <>
            {footer}
            <Button
              data-action="discard"
              variant="ghost"
              loading={discarding}
              disabled={busy}
              onClick={onDiscard}
            >
              Discard
            </Button>
            {onEdit ? (
              <Button
                data-action="edit"
                variant="outline"
                disabled={busy}
                onClick={onEdit}
              >
                Edit
              </Button>
            ) : null}
            <Button
              data-action="apply"
              loading={applying}
              disabled={busy || (selectable && picked.size === 0)}
              onClick={onApply}
            >
              {applyLabel}
            </Button>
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
              {selectable && canApply && !settled ? (
                <Checkbox
                  id={checkboxId}
                  aria-label={`Include ${item.title}`}
                  checked={picked.has(index)}
                  disabled={busy}
                  onCheckedChange={(on) => toggle(index, on === true)}
                  className="mt-0.5"
                />
              ) : null}
              {item.icon ? (
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex shrink-0 text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
                >
                  {item.icon}
                </span>
              ) : null}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                {item.href ? (
                  <RecordChip
                    value={item.title}
                    href={item.href}
                    variant="ghost"
                    // Hung outside the row, so a linked title starts where a new one does.
                    className="-my-0.5 -ms-1.5 max-w-[calc(100%+var(--spacing)*1.5)] self-start **:data-[slot=record-chip-trigger]:font-medium"
                  />
                ) : (
                  <span className="min-w-0 font-medium wrap-break-word text-foreground">
                    {item.title}
                  </span>
                )}
                {item.warning ? (
                  <WarningLine>{item.warning}</WarningLine>
                ) : null}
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

type ReviewListProps = Omit<
  ReviewBlockProps,
  "layout" | "madeBy" | "onEdit" | "footer" | "selectable" | "title"
> & { title: React.ReactNode };

/** The To-confirm list (`layout="list"`): plain rows and one sticky bar. */
function ReviewList({
  items,
  title,
  state = "open",
  onApply,
  onDiscard,
  applyLabel = "Apply",
  settledLine,
  selected,
  onSelectedChange,
  results,
  onRetry,
  barStart,
  barContainer,
  canApply = true,
  narrowTrailing = "below",
  className,
  ...props
}: ReviewListProps) {
  const headingId = React.useId();
  const sectionRef = React.useRef<HTMLElement>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const applyRef = React.useRef<HTMLButtonElement>(null);
  const applying = state === "applying";
  const discarding = state === "discarding";
  const busy = applying || discarding;
  const settled = state === "settled";
  const acting = canApply && !settled;
  // A locked row is never picked, whatever `selected` holds.
  const open = items.flatMap((item, index) => (item.locked ? [] : [index]));
  const picked = new Set(
    (selected ?? []).filter((index) => !items[index]?.locked),
  );
  // Settling removes the bar that held focus: focus goes to the heading, which the status below
  // reads out with the outcome.
  React.useEffect(() => {
    if (!settled) return;
    const active = document.activeElement;
    const lost = active === null || active === document.body;
    if (lost || sectionRef.current?.contains(active))
      headingRef.current?.focus({ preventScroll: true });
  }, [settled]);
  const set = (next: Set<number>) =>
    onSelectedChange?.([...next].sort((a, b) => a - b));
  const toggle = (index: number, on: boolean) => {
    const next = new Set(picked);
    if (on) next.add(index);
    else next.delete(index);
    set(next);
  };
  const themeScope = useInternalThemeScope();
  const bar = (
    <div
      // The slot is on whatever sticks, so an app's own `bottom` for it (over a tab bar) holds.
      data-slot={barContainer ? "review-block-bar-surface" : "review-block-bar"}
      // Narrow, the buttons drop under the lead when they can't stand beside it: a capsule has
      // no second row, so there the bar takes the card's corner.
      className={cn(
        "flex min-h-14 flex-wrap items-center justify-end gap-x-3 gap-y-2 rounded-card capsule-scope bg-background p-2 shadow-composer @md/review:flex-nowrap @md/review:rounded-capsule @md/review:py-0",
        !barContainer && "sticky bottom-3 z-10 mt-4",
      )}
    >
      {barStart != null ? (
        <div className="me-auto flex min-w-0 items-center gap-3">
          {barStart}
        </div>
      ) : null}
      {/* The header counts too, so a narrow bar leaves it out. */}
      <span className="hidden text-small text-muted-foreground tabular-nums @md/review:inline">
        {picked.size} selected
      </span>
      <div className="flex flex-wrap items-center justify-end gap-x-1 gap-y-2 @md/review:gap-x-3">
        <Button
          data-action="discard"
          variant="ghost"
          size="sm"
          loading={discarding}
          disabled={busy}
          onClick={onDiscard}
        >
          Discard
        </Button>
        <Button
          ref={applyRef}
          data-action="apply"
          size="sm"
          loading={applying}
          disabled={busy || picked.size === 0}
          onClick={onApply}
        >
          {applyLabel}
        </Button>
      </div>
    </div>
  );
  // At the page's foot: last whatever the page adds later, down at the end of a short column.
  const foot = (
    <div
      role="group"
      aria-labelledby={headingId}
      data-slot="review-block-bar"
      className={cn(
        "@container/review sticky bottom-3 z-10 order-last mt-auto w-full",
        themeScope,
      )}
    >
      {bar}
    </div>
  );
  return (
    <section
      ref={sectionRef}
      data-slot="review-block"
      data-layout="list"
      data-review-state={state}
      aria-labelledby={headingId}
      aria-busy={busy || undefined}
      className={cn("@container/review flex min-w-0 flex-col", className)}
      {...props}
    >
      <div className="mb-1 flex min-h-7 flex-wrap items-center gap-x-2 text-sm">
        <h3
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="shrink-0 font-medium outline-none"
        >
          {title}
        </h3>
        {settled ? (
          settledLine ? (
            <span className="text-muted-foreground">· {settledLine}</span>
          ) : null
        ) : !canApply ? null : (
          <span
            data-slot="review-block-count"
            className="text-muted-foreground tabular-nums"
          >
            · {picked.size} of {open.length}
            <span className="@max-3xs/review:sr-only"> selected</span>
          </span>
        )}
        <span className="flex-1" />
        {acting && onSelectedChange && picked.size < open.length ? (
          <Button
            variant="inline"
            data-action="select-all"
            disabled={busy}
            onClick={() => {
              set(new Set(open));
              // Select all leaves with everything picked: focus moves on to Confirm.
              requestAnimationFrame(() =>
                applyRef.current?.focus({ preventScroll: true }),
              );
            }}
            className="text-small"
          >
            Select all
          </Button>
        ) : null}
      </div>
      <ul data-slot="review-block-items" className="flex min-w-0 flex-col">
        {items.map((item, index) => {
          const result = results?.find((r) => r.index === index);
          return (
            <li
              key={item.id}
              data-slot="review-block-item"
              data-new={item.href ? undefined : ""}
              data-warning={item.warning ? "" : undefined}
              data-locked={item.locked ? "" : undefined}
              className={cn(
                "flex min-h-13 min-w-0 items-center gap-3 px-2 py-2 row-surface [--row-inset:calc(var(--spacing)*-2)] hover:bg-state-hover",
                narrowTrailing === "below" && "max-sm:flex-wrap max-sm:gap-y-1",
              )}
            >
              {!acting ? null : item.locked ? (
                <span aria-hidden="true" className="size-4 shrink-0" />
              ) : (
                <Checkbox
                  aria-label={`Include ${item.title}`}
                  checked={picked.has(index)}
                  disabled={busy}
                  onCheckedChange={(on) => toggle(index, on === true)}
                />
              )}
              {item.icon ? (
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0 text-muted-foreground [&_svg:not([class*='size-'])]:size-5"
                >
                  {item.icon}
                </span>
              ) : null}
              <span className="flex min-w-0 flex-1 flex-col">
                {/* Whole: a person reads what they confirm. */}
                <span className="flex min-w-0 items-start gap-1.5 text-sm">
                  <span className="min-w-0 wrap-break-word">{item.title}</span>
                  {item.warning ? <WarningGlyph /> : null}
                </span>
                {item.detail ? (
                  <span className="block text-small text-muted-foreground">
                    {item.detail}
                  </span>
                ) : null}
                {item.warning ? (
                  <WarningLine>{item.warning}</WarningLine>
                ) : null}
                {result ? (
                  <ResultLine result={result} onRetry={onRetry} />
                ) : null}
              </span>
              {item.trailing ? (
                <span
                  data-slot="review-block-trailing"
                  className={cn(
                    "flex shrink-0 items-center gap-3 text-small text-muted-foreground",
                    narrowTrailing === "below"
                      ? // Under the title, past the checkbox.
                        cn(
                          "max-sm:w-full max-sm:shrink max-sm:flex-wrap",
                          acting && "max-sm:ps-7",
                        )
                      : "max-sm:hidden",
                  )}
                >
                  {item.trailing}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
      <span
        data-slot="review-block-status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {settled
          ? settledLine
          : acting
            ? `${picked.size} of ${open.length} selected`
            : null}
      </span>
      {!acting ? null : barContainer ? createPortal(foot, barContainer) : bar}
    </section>
  );
}

export { ReviewBlock };
