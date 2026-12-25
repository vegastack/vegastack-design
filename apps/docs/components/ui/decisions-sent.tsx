// @vegastack decisions-sent@0.205.10 sha256-UphBv1I2tUtNrcyOUorAoRTsfF17umTKPjqxBDwmmyU=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import type { Decision } from "@/components/ui/decision-line";
import { underlineValueClass } from "@/components/ui/underline";

/* ---
`DecisionsSent` is what smart input decided, after: the list under a sent message, one quiet row
each, a glyph and the words, "you chose" on the ones you set by hand, the glyph amber on an unsure
one. While they can still change, `onSelect` makes each phrase a button with its value dotted, for the
picker that changes it. `FirstLine` puts it on a record's first activity line.
--- */

/** Props accepted by `DecisionsSent`. */
export interface DecisionsSentProps extends Omit<
  React.ComponentProps<"ul">,
  "children" | "onSelect"
> {
  /** The decisions, as `DecisionLine` takes them. */
  decisions: readonly Decision[];
  /**
   * Change a decision that can still change: each phrase becomes a button with its value dotted. The
   * second argument is that button, for the picker that opens under it. Leave it out once the
   * decisions are settled, and the rows are plain words again.
   * @default undefined
   */
  onSelect?: (id: string, element: HTMLElement) => void;
}

/**
 * `DecisionsSent` — the decisions under a sent message.
 *
 * @example
 * <DecisionsSent decisions={[{ id: "to", glyph: <User />, sentence: <>to <b>Priya</b></>, fill: "set" }]} />
 */
export function DecisionsSent({
  decisions,
  onSelect,
  className,
  ...props
}: DecisionsSentProps) {
  if (!decisions.length) return null;
  return (
    <ul
      data-slot="decisions-sent"
      {...props}
      className={cn(
        "grid gap-0.5 text-sm leading-5 text-muted-foreground",
        onSelect && "pointer-coarse:gap-2",
        className,
      )}
    >
      {decisions.map((d) => (
        <li key={d.id} data-fill={d.fill} className="flex items-start gap-2">
          <span
            aria-hidden
            className={cn(
              "mt-0.75 flex size-3.5 shrink-0 [&_svg]:size-3.5",
              d.fill === "check"
                ? "text-tag-orange-text"
                : "text-muted-foreground/80",
            )}
          >
            {d.glyph}
          </span>
          <span className="min-w-0 [&_b]:font-medium [&_b]:text-foreground [&_strong]:font-medium [&_strong]:text-foreground">
            {onSelect ? (
              <Button
                variant="inline"
                aria-haspopup="dialog"
                onClick={(event) => onSelect(d.id, event.currentTarget)}
                className={cn(
                  // Running text, not a box: it wraps with the row and keeps its baseline. Its touch
                  // target stops where the next row's starts.
                  "inline text-start whitespace-normal [font:inherit] text-inherit pointer-coarse:after:-inset-y-1",
                  underlineValueClass(
                    d.fill === "check" || d.fill === "set" ? d.fill : "sure",
                  ),
                )}
              >
                {d.sentence}
              </Button>
            ) : (
              d.sentence
            )}
            {d.fill === "set" ? (
              <span className="text-muted-foreground"> · you chose</span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
