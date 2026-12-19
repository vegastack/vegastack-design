// @vegastack decisions-sent@0.183.0 sha256-8Z6N0sYAIIikfAx2GHaJV0XjdBhBReM24aHy1EXU7bA=

import * as React from "react";
import { cn } from "@vegastack/design";
import type { Decision } from "@/components/ui/decision-line";

/* ---
`DecisionsSent` is what smart input decided, after: the list under a sent message, one quiet row
each, a glyph and the words, "you chose" on the ones you set by hand, the glyph amber on an unsure
one. `FirstLine` puts it on a record's first activity line.
--- */

/** Props accepted by `DecisionsSent`. */
export interface DecisionsSentProps extends Omit<
  React.ComponentProps<"ul">,
  "children"
> {
  /** The decisions, as `DecisionLine` takes them. */
  decisions: readonly Decision[];
}

/**
 * `DecisionsSent` — the decisions under a sent message.
 *
 * @example
 * <DecisionsSent decisions={[{ id: "to", glyph: <User />, sentence: <>to <b>Priya</b></>, fill: "set" }]} />
 */
export function DecisionsSent({
  decisions,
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
            {d.sentence}
            {d.fill === "set" ? (
              <span className="text-muted-foreground/80"> · you chose</span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
