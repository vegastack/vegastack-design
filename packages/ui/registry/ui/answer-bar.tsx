// @vegastack answer-bar@0.205.10 sha256-KWIXu57niz0ne9SflkZ9YdWVlQCWP7OOHCTvwNzvk2Y=

"use client";

import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MetaStatus, type MetaLineStatus } from "@/components/ui/meta-line";

/* ------------------------------------------------------------------------------------------------
 * AnswerBar — the answers on a record opened from the Inbox: why it is here ("Needs you · Was due
 * Mon 7 Dec") and the answers as small pills, the first one primary. On web it sits at the top of
 * the record (a hairline box); on the phone it floats over the page's foot as glass, with the
 * first two answers and the rest under ⋯. The server decides the answers; the bar never infers
 * them and draws none when it is given none.
 * ----------------------------------------------------------------------------------------------*/

/** One answer the reader may give. */
export interface AnswerBarAnswer {
  /** What `onAnswer` receives. */
  id: string;
  /** The pill's words, as served ("Done", "Still on it", "Confirm 4 tasks"). */
  label: string;
}

/** Props for {@link AnswerBar}. */
export interface AnswerBarProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The answers, in the server's order; the first is primary. None draws nothing. */
  answers: readonly AnswerBarAnswer[];
  /** Called with the answer chosen. */
  onAnswer: (id: string) => void;
  /**
   * `top`: at the top of the record, the status whole, every answer as a pill, wrapping under the
   * status when they don't fit. `floating`: over the foot of a page, glass, the first two answers then ⋯.
   * @default "top"
   */
  placement?: "top" | "floating";
  /**
   * Why it is here, first on the bar: `{ state: "needs", word: "Needs you", reason }`.
   * @default undefined
   */
  status?: MetaLineStatus | null;
  /**
   * Holds every answer (the reader may see the ask but not answer it now).
   * @default false
   */
  disabled?: boolean;
  /**
   * The answer being sent: its pill shows progress and the others are held until it settles.
   * @default undefined
   */
  pending?: string | null;
  /** The ⋯ button's accessible name (floating). @default "More answers" */
  moreLabel?: string;
}

/** How many answers the floating bar shows before ⋯. */
const FLOATING_SHOWN = 2;

/**
 * AnswerBar — why a record needs you and the answers, as small pills: at the top of the record
 * on web, floating glass at the foot on the phone.
 *
 * @example
 * <AnswerBar
 *   status={{ state: "needs", word: "Needs you", reason: "Was due Mon 7 Dec. How is it going?" }}
 *   answers={[{ id: "done", label: "Done" }, { id: "still", label: "Still on it" }]}
 *   onAnswer={answer}
 * />
 */
export function AnswerBar({
  answers,
  onAnswer,
  placement = "top",
  status,
  disabled = false,
  pending,
  moreLabel = "More answers",
  className,
  ...props
}: AnswerBarProps) {
  if (!answers.length) return null;
  const floating = placement === "floating";
  const shown = floating ? answers.slice(0, FLOATING_SHOWN) : answers;
  const rest = floating ? answers.slice(FLOATING_SHOWN) : [];
  const busy = pending != null;
  return (
    <div
      role="group"
      aria-label={status?.word ?? "Answers"}
      data-slot="answer-bar"
      data-placement={placement}
      aria-busy={busy || undefined}
      className={cn(
        "flex min-w-0 items-center",
        floating
          ? "gap-2 rounded-capsule bg-popover/90 py-2 ps-4 pe-2 text-popover-foreground shadow-floating backdrop-blur-xl"
          : "min-h-12 flex-wrap gap-x-3 gap-y-2 corner-scope rounded-(--corner-inner) [--corner-outer:var(--corner-bubble)] [--inset:calc(var(--spacing)*1.5)] border border-thread-hairline px-3.5 py-2",
        className,
      )}
      {...props}
    >
      {status ? (
        <MetaStatus
          {...status}
          data-slot="answer-bar-status"
          // At the top the status is read whole: the answers wrap under it when both don't fit, and
          // its own words wrap when the bar is narrower than they are. Floating, it is one line that
          // gives way (truncates) to the answers.
          wrap={!floating}
          className={cn(
            "min-w-0 text-small",
            floating ? "flex-1" : "flex-auto",
          )}
        />
      ) : (
        <span className="flex-1" />
      )}
      <div
        data-slot="answer-bar-answers"
        className="flex max-w-full shrink-0 flex-wrap items-center gap-1.5"
      >
        {shown.map((answer, i) => (
          <Button
            key={answer.id}
            size="sm"
            shape="pill"
            variant={i === 0 ? "default" : "secondary"}
            disabled={disabled || (busy && pending !== answer.id)}
            loading={pending === answer.id}
            onClick={() => onAnswer(answer.id)}
          >
            {answer.label}
          </Button>
        ))}
        {rest.length ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={disabled || busy}
              render={
                <Button
                  size="icon-sm"
                  shape="pill"
                  variant="secondary"
                  disabled={disabled || busy}
                  aria-label={moreLabel}
                >
                  <MoreHorizontal />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="min-w-48">
              {rest.map((answer) => (
                <DropdownMenuItem
                  key={answer.id}
                  onClick={() => onAnswer(answer.id)}
                >
                  {answer.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </div>
  );
}
