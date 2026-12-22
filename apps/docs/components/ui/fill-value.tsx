// @vegastack fill-value@0.185.0 sha256-HTetmV9fisi+cd8/j8GoCjM2NkcTXLbibEYClMb21to=

import * as React from "react";
import { cn } from "@vegastack/design";
import { CircleAlert, Lock } from "lucide-react";
import { underlineClass } from "@/components/ui/underline";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ---
`FillValue` is a field's value drawn by who decided it (smart-input.md › Fields that fill
themselves): smart input and sure (dotted), unsure (amber, "Check this"), you (plain with a lock:
never decided again), nothing fits (the muted placeholder), or a plain value with no smart input
at all (`plain`, or `aiOff`). One surface: the same field you would fill by hand.
--- */

/** Who filled a field: sure, check, set (you), empty, or plain (no smart input). */
export type Fill = "sure" | "check" | "set" | "empty" | "plain";

/**
 * What a part reads of a smart input suggestion (structurally, so any picker can take one): its
 * band, whether it's in the field already, its label and its workspace fact.
 */
export type SuggestionMark = {
  key: string;
  label: string;
  band: "sure" | "check";
  reason: string | null;
  inField: boolean;
};

/**
 * The fill a suggestion puts on its field: its band when it is in the field, else none.
 *
 * @example
 * <FillValue fill={fillOf(suggestion)}>{assignee.name}</FillValue>
 */
export function fillOf(
  suggestion: SuggestionMark | null | undefined,
): Fill | undefined {
  return suggestion?.inField ? suggestion.band : undefined;
}

/** Props accepted by `FillValue`. */
export interface FillValueProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** Who filled it. @default "plain" */
  fill?: Fill;
  /** The value. @default undefined */
  children?: React.ReactNode;
  /** Its picker is open (the underline's wash). @default false */
  open?: boolean;
  /** What an empty field shows. @default "None" */
  placeholder?: React.ReactNode;
  /** In a chip: the amber alert icon instead of "Check this". @default false */
  compact?: boolean;
  /** Smart input is off for this person: every value is plain. @default false */
  aiOff?: boolean;
  /**
   * Why the value shows (a workspace fact), in a tooltip on the value. Never model prose.
   * @default undefined
   */
  reason?: string | null;
}

/**
 * `FillValue` — a field's value, by who decided it.
 *
 * @example
 * <FillValue fill="sure">Priya Nair</FillValue>
 *
 * @example
 * <FillValue fill="check" compact>Fri 25 Dec</FillValue>
 */
export function FillValue({
  fill = "plain",
  children,
  open = false,
  placeholder = "None",
  compact = false,
  aiOff = false,
  reason,
  className,
  ...props
}: FillValueProps) {
  const shown: Fill = aiOff && fill !== "empty" ? "plain" : fill;
  const slot = {
    "data-slot": "fill-value",
    "data-fill": shown,
    ...props,
  };
  if (shown === "empty")
    return (
      <span {...slot} className={cn("text-muted-foreground", className)}>
        {placeholder}
      </span>
    );
  if (shown === "plain")
    return (
      <span {...slot} className={cn("min-w-0 truncate", className)}>
        {children}
      </span>
    );
  const value = (
    <span className={cn("min-w-0 truncate", underlineClass(shown, open))}>
      {children}
    </span>
  );
  const why =
    shown === "check"
      ? reason
        ? `Check this · ${reason}`
        : "Check this"
      : reason;
  return (
    <span
      {...slot}
      className={cn(
        "inline-flex min-w-0 flex-wrap items-center gap-x-1.5",
        className,
      )}
    >
      {why ? (
        <Tooltip>
          <TooltipTrigger render={<span className="inline-flex min-w-0" />}>
            {value}
          </TooltipTrigger>
          <TooltipContent>{why}</TooltipContent>
        </Tooltip>
      ) : (
        value
      )}
      {shown === "set" ? (
        <Lock
          role="img"
          aria-label="You set this"
          className="size-3 shrink-0 text-muted-foreground/70"
        />
      ) : null}
      {shown === "check" ? (
        compact ? (
          <CircleAlert
            role="img"
            aria-label="Check this"
            className="size-3.5 shrink-0 text-tag-orange-text"
          />
        ) : (
          <span className="shrink-0 font-medium text-tag-orange-text">
            Check this
          </span>
        )
      ) : null}
    </span>
  );
}
