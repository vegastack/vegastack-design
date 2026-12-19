// @vegastack period-summary@0.182.0 sha256-QrQJZL5DuJI4wkDjRnojzwMqZa1ucITkc/aR5wkBcbc=

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  deltaTone,
  type StatDeltaTone,
  type StatGoodDirection,
} from "@/components/ui/stat";

/* ------------------------------------------------------------------------------------------------
 * PeriodSummary — one plain line that says what changed in a period, worked out from the numbers
 * (no model call): a lead ("This week"), then each figure as its value, what it counts and its
 * change ("9 people active ↓ 2"), dots between them, an optional muted tail, and one action at the
 * right (Ask AI). No card, no border: it reads as a sentence over the page's tiles.
 *
 * In a narrow container (under 36rem) it stacks: the lead, one figure per line, then the action at
 * full width. Change colour is never the only signal: the arrow and the number carry it.
 *
 * Server-safe: no hooks.
 * ----------------------------------------------------------------------------------------------*/

/** One figure on the line. */
export interface PeriodSummaryItem {
  /**
   * A stable key.
   * @default the label
   */
  key?: string;
  /** The value, already formatted ("9", "+64 MB"). */
  value: React.ReactNode;
  /** What it counts, muted after the value ("people active"). */
  label: React.ReactNode;
  /**
   * The change after it, with its arrow ("↓ 2"), coloured by the metric's good direction: the
   * good way success, the other way destructive, `none` or no change neutral.
   * @default undefined
   */
  change?: {
    text: string;
    /** Which way the number moved. */
    direction: "up" | "down" | "flat";
    /** Which way is better for this metric. @default "none" */
    goodDirection?: StatGoodDirection;
  };
}

/** Props for `PeriodSummary`. */
export interface PeriodSummaryProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** The period it covers, first and bold ("This week", "Last 7 days"). */
  lead: React.ReactNode;
  /** The figures, in reading order. */
  items: readonly PeriodSummaryItem[];
  /**
   * A muted note after the figures ("Recordings start 3 Dec.").
   * @default undefined
   */
  tail?: React.ReactNode;
  /**
   * One action at the right (an Ask AI button); full width when the line stacks.
   * @default undefined
   */
  action?: React.ReactNode;
}

const CHANGE_TONE: Record<StatDeltaTone, string> = {
  positive: "text-success-text",
  negative: "text-destructive-text",
  neutral: "text-muted-foreground",
};

/**
 * What changed in a period, as one line of figures.
 *
 * @example
 * <PeriodSummary
 *   lead="This week"
 *   items={[
 *     { value: "9", label: "people active", change: { text: "↓ 2", direction: "down", goodDirection: "up" } },
 *     { value: "7", label: "tasks completed", change: { text: "↓ 3", direction: "down", goodDirection: "up" } },
 *     { value: "+64 MB", label: "stored" },
 *   ]}
 *   action={<Button variant="secondary" size="sm">Ask AI</Button>}
 * />
 */
export function PeriodSummary({
  lead,
  items,
  tail,
  action,
  className,
  ...props
}: PeriodSummaryProps) {
  return (
    <div
      data-slot="period-summary-frame"
      className={cn("@container/change-line min-w-0", className)}
    >
      <div
        data-slot="period-summary"
        className="flex min-w-0 flex-col gap-3 text-sm @[36rem]/change-line:flex-row @[36rem]/change-line:items-center @[36rem]/change-line:gap-4"
        {...props}
      >
        <p className="flex min-w-0 flex-1 flex-col gap-1 @[36rem]/change-line:flex-row @[36rem]/change-line:items-baseline @[36rem]/change-line:gap-x-4">
          <span
            data-slot="period-summary-lead"
            className="shrink-0 font-semibold"
          >
            {lead}
          </span>
          {/* The items wrap in their own column, so a second line starts under the first item,
              never under the lead (C9). */}
          <span className="flex min-w-0 flex-1 flex-col gap-1 @[36rem]/change-line:flex-row @[36rem]/change-line:flex-wrap @[36rem]/change-line:items-baseline @[36rem]/change-line:gap-x-4 @[36rem]/change-line:gap-y-1 @[36rem]/change-line:overflow-hidden">
            {items.map((item, i) => (
              <span
                key={
                  item.key ?? (typeof item.label === "string" ? item.label : i)
                }
                data-slot="period-summary-item"
                className="relative inline-flex min-w-0 flex-wrap items-baseline gap-x-1.5 @[36rem]/change-line:flex-nowrap @[36rem]/change-line:whitespace-nowrap"
              >
                {/* The dot sits in the gap before its item, outside the item's box: an item that
                  wraps to the start of a line has its dot beyond the line's clipped edge, so a
                  wrapped line never starts with "·". */}
                {i > 0 ? (
                  <span
                    aria-hidden
                    className="absolute end-full hidden w-4 text-center text-muted-foreground @[36rem]/change-line:inline"
                  >
                    ·
                  </span>
                ) : null}
                <span className="font-semibold whitespace-nowrap tabular-nums">
                  {item.value}
                </span>
                <span className="min-w-0 wrap-break-word text-muted-foreground">
                  {item.label}
                </span>
                {item.change ? (
                  <span
                    data-tone={deltaTone(
                      item.change.direction,
                      item.change.goodDirection,
                    )}
                    className={cn(
                      "text-xs font-medium whitespace-nowrap tabular-nums",
                      CHANGE_TONE[
                        deltaTone(
                          item.change.direction,
                          item.change.goodDirection,
                        )
                      ],
                    )}
                  >
                    {item.change.text}
                  </span>
                ) : null}
              </span>
            ))}
            {tail ? (
              <span
                data-slot="period-summary-tail"
                className="text-pretty text-muted-foreground"
              >
                {tail}
              </span>
            ) : null}
          </span>
        </p>
        {action ? (
          <div
            data-slot="period-summary-action"
            className="flex shrink-0 *:w-full @[36rem]/change-line:*:w-auto"
          >
            {action}
          </div>
        ) : null}
      </div>
    </div>
  );
}
