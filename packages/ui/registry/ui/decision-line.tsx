// @vegastack decision-line@0.205.10 sha256-PINcrhlUrALEmIKNNbwrNbfO8tmPZEu0mIgcSpMRqwg=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { CircleAlert, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FillReason, type Fill } from "@/components/ui/fill-value";
import { underlineValueClass } from "@/components/ui/underline";

/* ---
`DecisionLine` is one quiet line of what smart input decided, under the sentence (a dialog) or
above the composer: a glyph, then each decision as a short phrase with its value dotted ("for
**Priya** · due **Fri 25 Dec**"). At most `max` show, the rest behind "+n more"; an unsure one
ends the line in amber "Check this". A decision with `onAccept` is a button that puts it in its
field. `reason` says why in a tooltip, by pointer, keyboard and touch (a finger holds a value it could
tap into its field). It fades in when the pause settles (150 ms), and values cross-fade, never jump.
--- */

/** One decision on the line. */
export interface Decision {
  id: string;
  /** A glyph for the decision (a field's icon). @default undefined */
  glyph?: React.ReactNode;
  /** The phrase, with its value: `<>for <b>Priya</b></>`, or the value alone. */
  sentence: React.ReactNode;
  /** Who decided it: `check` turns the line's end amber. */
  fill: Fill;
  /** Why it was suggested (a workspace fact), in a tooltip. Never model prose. @default undefined */
  reason?: string | null;
}

/** Props accepted by `DecisionLine`. */
export interface DecisionLineProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** What smart input decided, in the order the line reads them. */
  decisions: readonly Decision[];
  /** How many show before "+n more". @default 3 */
  max?: number;
  /** A word before the decisions ("Suggested:"). @default undefined */
  label?: React.ReactNode;
  /**
   * Put a decision in its field: each value becomes a button. The second argument is that button, so
   * a picker opened from it can hang under the value.
   * @default undefined
   */
  onAccept?: (id: string, element: HTMLElement) => void;
  /** Dismiss every waiting decision: a ✕ ends the line. @default undefined */
  onDismiss?: () => void;
}

/**
 * `DecisionLine` — what smart input decided, in one quiet line.
 *
 * @example
 * <DecisionLine
 *   decisions={[
 *     { id: "assignee", sentence: <>for <b>Priya</b></>, fill: "sure" },
 *     { id: "due", sentence: <>due <b>Fri 25 Dec</b></>, fill: "check" },
 *   ]}
 * />
 */
export function DecisionLine({
  decisions,
  max = 3,
  label,
  onAccept,
  onDismiss,
  className,
  ...props
}: DecisionLineProps) {
  const [expanded, setExpanded] = React.useState(false);
  if (!decisions.length) return null;
  const shown = expanded ? decisions : decisions.slice(0, max);
  const more = decisions.length - shown.length;
  const check = decisions.some((d) => d.fill === "check");
  return (
    <div
      role="group"
      aria-label="What smart input decided"
      data-slot="decision-line"
      {...props}
      className={cn(
        "flex min-w-0 items-start gap-2 text-small text-muted-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:duration-quick",
        className,
      )}
    >
      <Sparkles
        aria-hidden
        className="mt-0.75 size-3.5 shrink-0 text-tag-purple-text"
      />
      <span className="min-w-0 text-pretty">
        {label ? <span>{label} </span> : null}
        {shown.map((d, i) => (
          <React.Fragment key={d.id}>
            {i > 0 ? <span aria-hidden> · </span> : null}
            <DecisionPhrase decision={d} onAccept={onAccept} />
          </React.Fragment>
        ))}
        {more > 0 ? (
          <>
            {" "}
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="rounded-inline whitespace-nowrap text-muted-foreground hover:text-foreground"
            >
              · +{more} more
            </button>
          </>
        ) : null}
        {check ? (
          <span className="font-medium whitespace-nowrap text-tag-orange-text">
            {" "}
            ·{" "}
            <CircleAlert
              aria-hidden
              className="inline size-3.5 align-[-2px]"
            />{" "}
            Check this
          </span>
        ) : null}
      </span>
      {onDismiss ? (
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Dismiss suggestions"
          onClick={onDismiss}
          className="ms-auto shrink-0 text-muted-foreground"
        >
          <X aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}

/** One decision: its glyph and phrase; the value dotted (its `<b>`/`<strong>`, or the whole phrase). */
function DecisionPhrase({
  decision,
  onAccept,
}: {
  decision: Decision;
  onAccept?: DecisionLineProps["onAccept"];
}) {
  const look = cn(
    "[&_b]:font-medium [&_strong]:font-medium",
    decision.fill === "check"
      ? "[&_b]:text-tag-orange-text [&_strong]:text-tag-orange-text"
      : "[&_b]:text-foreground [&_strong]:text-foreground",
  );
  const inner = (
    <>
      {decision.glyph ? (
        <span
          aria-hidden
          className="me-1 inline-flex align-[-2px] [&_svg]:size-3.5"
        >
          {decision.glyph}
        </span>
      ) : null}
      <span
        className={cn(
          look,
          underlineValueClass(
            decision.fill === "check" || decision.fill === "set"
              ? decision.fill
              : "sure",
          ),
        )}
      >
        {decision.sentence}
      </span>
    </>
  );
  const { fill, reason } = decision;
  const why = [
    fill === "check" ? "Check this" : null,
    reason ?? (onAccept ? "Press to use it" : null),
  ]
    .filter(Boolean)
    .join(" · ");
  if (!onAccept) {
    const phrase = <span data-fill={fill}>{inner}</span>;
    // The line's own end says "Check this": a value that says no more takes no tab stop.
    return reason ? <FillReason why={why}>{phrase}</FillReason> : phrase;
  }
  const accept = (
    <button
      type="button"
      data-fill={decision.fill}
      onClick={(event) => onAccept(decision.id, event.currentTarget)}
      className="inline rounded-inline p-0 text-start align-baseline [font:inherit]"
    >
      {inner}
    </button>
  );
  return (
    <FillReason around="control" why={why}>
      {accept}
    </FillReason>
  );
}
