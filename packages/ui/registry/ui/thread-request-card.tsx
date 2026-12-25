// @vegastack thread-request-card@0.205.10 sha256-SxyEfC4m+E0lJbNxYj6QD6pgkxqJwwbl5C2VVVV6H2E=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppLink } from "@/components/ui/link-provider";
import { AnswerStep, type RequestAnswer } from "@/components/ui/answer-menu";
import { StatusGlyph } from "@/components/ui/status-glyph";
import { AgentActivityMark } from "@/components/ui/agent-activity";
import { ThreadBlock } from "@/components/ui/thread-block";
import { useAnnouncer } from "@/components/ui/use-announcer";

/* ------------------------------------------------------------------------------------------------
 * ThreadRequestCard — an agent asking a person's permission, in a thread. It draws the answers the
 * server offers, with the server's words, and builds none of its own: a quiet "Decline ▾" first,
 * then Save as a draft, one "Always allow ▾" menu with its widths, and Allow once, filled, last.
 * Decline's word declines at once and whose arrow offers Decline with a note and Block in the same
 * widths as Always allow. Once answered it settles into a `RequestLine`.
 * ----------------------------------------------------------------------------------------------*/

/** The answer ids the server offers (S34). */
export type RequestAnswerId =
  | "once"
  | "always:place"
  | "always:kind"
  | "decline"
  | "block:place"
  | "block:kind"
  | "save_draft";

/** One answer, as the server's request view carries it. */
export interface ThreadRequestAnswer {
  id: RequestAnswerId;
  /** The answer's words ("Allow once", "Always allow in #sales", "Block all Slack posts"). */
  label: string;
  /** One line saying what it does ("Only this: post in #sales"). */
  line: string;
  kind: "primary" | "neutral" | "decline";
}

/** One fact under the title ("Channel" · "#sales"). */
export interface ThreadRequestFact {
  label: string;
  value: React.ReactNode;
}

/** How a settled request ended: ✓ `done` (allowed), ✗ `declined` (declined, blocked, withdrawn, cancelled). */
export type RequestLineStatus = "done" | "declined";

/** Props accepted by `RequestLine`. */
export interface RequestLineProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The server's settled words ("Allowed once by Priya", "Blocked by you", "Withdrawn"). */
  words: React.ReactNode;
  /** The glyph before them. @default "done" */
  status?: RequestLineStatus;
  /** A second line when an answer saved a permission ("Saved for your runs of Scout."). @default undefined */
  savedWords?: React.ReactNode;
  /** Where Agent permissions lives, linked after `savedWords`. @default undefined */
  savedHref?: string;
  /** What the allowed work is doing now. @default undefined */
  result?: "running" | "done" | "failed";
  /** The words after "Done" ("Posted in #sales"). @default undefined */
  resultWords?: React.ReactNode;
  /** A failed result can be tried again: Retry shows. @default false */
  retryable?: boolean;
  /** Tries the failed work again. @default undefined */
  onRetry?: () => void;
}

/**
 * A settled request as muted lines: a ✓ or ✗ with the server's words, then "Saved for … Agent
 * permissions" when the answer saved a permission, then the result — "Running" with the bolt,
 * "Done" with what happened, or "Couldn't finish" with Retry. No Undo, Revoke or expiry.
 *
 * @example
 * <RequestLine words="Always allowed by you" savedWords="Saved for your runs of Scout." savedHref="/settings/agent-permissions" result="done" resultWords="Posted in #sales" />
 */
function RequestLine({
  words,
  status = "done",
  savedWords,
  savedHref,
  result,
  resultWords,
  retryable = false,
  onRetry,
  className,
  ...props
}: RequestLineProps) {
  return (
    <div
      data-slot="request-line"
      data-status={status}
      data-result={result}
      className={cn(
        "-mx-2 flex min-w-0 flex-col gap-0.5 px-2 py-1 text-sm text-muted-foreground animate-in fade-in-0 duration-state ease-enter",
        className,
      )}
      {...props}
    >
      <p className="flex min-w-0 items-start gap-2">
        <StatusGlyph
          status={status === "done" ? "done" : "failed"}
          label={null}
          className="mt-0.5"
        />
        <span data-slot="request-line-words" className="min-w-0 flex-1">
          {words}
        </span>
      </p>
      {savedWords != null ? (
        <p data-slot="request-line-saved" className="min-w-0 ps-6 text-xs">
          {savedWords}
          {savedHref ? (
            <>
              {" "}
              <AppLink
                href={savedHref}
                className="whitespace-nowrap text-foreground underline underline-offset-2"
              >
                Agent permissions
              </AppLink>
            </>
          ) : null}
        </p>
      ) : null}
      {result ? (
        <p
          data-slot="request-line-result"
          className={cn(
            "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs",
            // The spinner hangs in the status glyph's 16px column, so "Running" starts on the
            // words' edge like every other line of the request.
            result === "running" ? "ps-0" : "ps-6",
          )}
        >
          {result === "running" ? (
            <>
              <span className="flex w-4 shrink-0 justify-center">
                <AgentActivityMark state="working" />
              </span>
              {/* MOT-19: the live words carry the sweep until the run ends. */}
              <span className="shimmer-live">Working</span>
            </>
          ) : result === "done" ? (
            <span>
              Done{resultWords != null ? <> · {resultWords}</> : null}
            </span>
          ) : (
            <>
              <span>
                Couldn&apos;t finish
                {resultWords != null ? <> · {resultWords}</> : null}
              </span>
              {retryable && onRetry ? (
                <Button variant="outline" size="xs" onClick={onRetry}>
                  Try again
                </Button>
              ) : null}
            </>
          )}
        </p>
      ) : null}
    </div>
  );
}

const FAILED = "Couldn't send your answer. Try again.";
const DECLINE_WITH_NOTE = "Decline with a note";

/** Props accepted by `ThreadRequestCard`. */
export interface ThreadRequestCardProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title"
> {
  /** The header: the request's label ("Scout wants to post in Slack"). */
  label: React.ReactNode;
  /** What it would do ("Post the weekly summary in #sales"). */
  title: React.ReactNode;
  /** The facts under the title, in order. @default undefined */
  facts?: readonly ThreadRequestFact[];
  /** The connected app's logo (`ConnectionIcon`) when the request has one. @default undefined */
  icon?: React.ReactNode;
  /** The answers, in the server's order. */
  answers: readonly ThreadRequestAnswer[];
  /** The server lists Always allow first: it is the filled button, with `allowedThriceLine` under the title. @default false */
  alwaysFirst?: boolean;
  /** "You've allowed this 3 times", with `alwaysFirst`. @default undefined */
  allowedThriceLine?: React.ReactNode;
  /** The one sentence under the buttons when Always allow isn't offered. @default undefined */
  footnote?: React.ReactNode;
  /** `settled` draws the `RequestLine`. @default "open" */
  state?: "open" | "settled";
  /** The settled words, from the server. @default undefined */
  settledWords?: React.ReactNode;
  /** The settled glyph. @default "done" */
  settledStatus?: RequestLineStatus;
  /** "Saved for your runs of {agent}." @default undefined */
  savedWords?: React.ReactNode;
  /** The Agent permissions link after `savedWords`. @default undefined */
  savedHref?: string;
  /** The allowed work's result. @default undefined */
  result?: "running" | "done" | "failed";
  /** The words after the result. @default undefined */
  resultWords?: React.ReactNode;
  /** A failed result can be tried again. @default false */
  retryable?: boolean;
  /** Tries the failed work again. @default undefined */
  onRetry?: () => void;
  /**
   * An answer is on its way from somewhere the card didn't start it (another device, or a host that
   * sends answers itself): the buttons hold. @default false
   */
  pending?: boolean;
  /**
   * The server's sentence when an answer did not go through. Setting it frees the buttons; with
   * none, a rejected `onAnswer` shows "Couldn't send your answer. Try again." @default undefined
   */
  error?: string | null;
  /** Sends an answer; Decline with a note carries the note. Rejecting frees the buttons and says so. */
  onAnswer: (id: RequestAnswerId, note?: string) => void | Promise<unknown>;
}

/**
 * An agent's permission request in a thread, shaped to the server's request view: the label as the
 * header, the title and its facts, then the answers at the right edge: Decline ▾ (the word
 * declines at once; the arrow offers Decline with a note, then Block in the same widths), Save as a
 * draft and Always allow ▾ (its widths, each label over its line) as the server orders them, and
 * Allow once, filled, last. With `alwaysFirst` Always allow is the filled one, last; with no `once` it is filled. While an answer is on
 * its way the buttons hold (`aria-busy`); a failure frees them with a line. Settled, it is a
 * `RequestLine`.
 *
 * @example
 * <ThreadRequestCard label="Scout wants to post in Slack" title="Post the weekly summary in #sales"
 *   icon={<ConnectionIcon connectionKey="slack" />} answers={view.answers} onAnswer={answer} />
 */
function ThreadRequestCard({
  label,
  title,
  facts,
  icon,
  answers,
  alwaysFirst = false,
  allowedThriceLine,
  footnote,
  state = "open",
  settledWords,
  settledStatus = "done",
  savedWords,
  savedHref,
  result,
  resultWords,
  retryable,
  onRetry,
  pending = false,
  error,
  onAnswer,
  className,
  ...props
}: ThreadRequestCardProps) {
  const [sending, setSending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [noting, setNoting] = React.useState(false);
  const busy = sending || pending;
  const { announce, Announcer } = useAnnouncer();
  // Where focus goes back to when the note step closes, and whether focus was in the card when it
  // settled (its buttons go away; the settled line takes focus instead of the page).
  const declineMoreRef = React.useRef<HTMLButtonElement>(null);
  const settledRef = React.useRef<HTMLDivElement>(null);
  const focusInside = React.useRef(false);
  const [returnFocus, setReturnFocus] = React.useState(false);

  // A new error from the server frees the buttons, as a rejected send does.
  React.useEffect(() => {
    if (error) setSending(false);
  }, [error]);

  const settled = state === "settled";
  const wasSettled = React.useRef(settled);
  React.useEffect(() => {
    if (settled && !wasSettled.current) {
      setSending(false);
      setNoting(false);
      if (typeof settledWords === "string") announce(settledWords);
      if (focusInside.current) settledRef.current?.focus();
    }
    wasSettled.current = settled;
  }, [settled, settledWords, announce]);

  React.useEffect(() => {
    if (!returnFocus || noting) return;
    declineMoreRef.current?.focus();
    setReturnFocus(false);
  }, [returnFocus, noting]);

  const closeNote = () => {
    setNoting(false);
    setReturnFocus(true);
  };

  if (settled) {
    return (
      <>
        <RequestLine
          ref={settledRef}
          tabIndex={-1}
          words={settledWords}
          status={settledStatus}
          savedWords={savedWords}
          savedHref={savedHref}
          result={result}
          resultWords={resultWords}
          retryable={retryable}
          onRetry={onRetry}
          className={cn("outline-none", className)}
          {...(props as React.ComponentProps<"div">)}
        />
        <Announcer />
      </>
    );
  }

  const answer = async (id: RequestAnswerId, note?: string) => {
    if (busy) return;
    setSending(true);
    setFailed(false);
    // The buttons hold from the press until the request settles (its new state replaces the
    // card); only a failed send lets go, and says so.
    try {
      await onAnswer(id, note);
    } catch {
      setFailed(true);
      setSending(false);
    }
  };
  const message = error ?? (failed ? FAILED : null);

  const always = answers.filter((a) => a.id.startsWith("always:"));
  const blocks = answers.filter((a) => a.id.startsWith("block:"));
  const decline = answers.find((a) => a.id === "decline");
  // The first of Allow once and Always allow, in the server's order, is the filled button.
  const lead = answers.find(
    (a) => a.id === "once" || a.id.startsWith("always:"),
  );
  const filledAlways = lead?.id.startsWith("always:") ?? false;

  const groupOf = (a: ThreadRequestAnswer) =>
    a.id.startsWith("always:")
      ? "always"
      : a.id === "decline" || a.id.startsWith("block:")
        ? "decline"
        : a.id;
  // The no first, the filled yes last, at the right edge; the server's order between them.
  const filled = filledAlways ? "always" : "once";
  const placeOf = (a: ThreadRequestAnswer) =>
    groupOf(a) === "decline" ? 0 : groupOf(a) === filled ? 2 : 1;

  const groups: React.ReactNode[] = [];
  const drawn = new Set<string>();
  for (const a of [...answers].sort((x, y) => placeOf(x) - placeOf(y))) {
    const group = groupOf(a);
    if (drawn.has(group)) continue;
    drawn.add(group);
    if (group === "once") {
      groups.push(
        <Button
          key="once"
          data-answer="once"
          variant={filledAlways ? "outline" : "default"}
          disabled={busy}
          onClick={() => void answer("once")}
        >
          {a.label}
        </Button>,
      );
    } else if (group === "always") {
      groups.push(
        <DropdownMenu key="always" density="compact">
          <DropdownMenuTrigger
            render={
              <Button
                data-answer="always"
                variant={filledAlways ? "default" : "outline"}
                disabled={busy}
              />
            }
          >
            Always allow
            <ChevronDown
              aria-hidden="true"
              data-icon="inline-end"
              strokeWidth={1.5}
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {always.map((choice) => (
              <DropdownMenuItem
                key={choice.id}
                onClick={() => void answer(choice.id)}
              >
                <AnswerRow label={choice.label} hint={choice.line} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>,
      );
    } else if (group === "save_draft") {
      groups.push(
        <Button
          key="save_draft"
          data-answer="save_draft"
          variant="outline"
          disabled={busy}
          onClick={() => void answer("save_draft")}
        >
          {a.label}
        </Button>,
      );
    } else if (group === "decline") {
      groups.push(
        <ButtonGroup
          key="decline"
          aria-label={decline?.label ?? "Decline"}
          className="max-sm:*:first:flex-1"
        >
          {decline ? (
            <Button
              data-answer="decline"
              variant="ghost"
              disabled={busy}
              // The word and its arrow read as one "Decline ▾": no end padding between them.
              className="pe-1 text-muted-foreground"
              onClick={() => void answer("decline")}
            >
              {decline.label}
            </Button>
          ) : null}
          <DropdownMenu density="compact">
            <DropdownMenuTrigger
              render={
                <Button
                  ref={declineMoreRef}
                  data-answer="decline-more"
                  size="icon"
                  variant="ghost"
                  disabled={busy}
                  aria-label="More ways to decline"
                  className="w-6 text-muted-foreground"
                />
              }
            >
              <ChevronDown aria-hidden="true" strokeWidth={1.5} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {decline ? (
                <DropdownMenuItem onClick={() => setNoting(true)}>
                  <AnswerRow label={DECLINE_WITH_NOTE} />
                </DropdownMenuItem>
              ) : null}
              {blocks.map((choice) => (
                <DropdownMenuItem
                  key={choice.id}
                  onClick={() => void answer(choice.id)}
                >
                  <AnswerRow label={choice.label} hint={choice.line} />
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>,
      );
    }
  }

  const noteStep: RequestAnswer | null =
    noting && decline
      ? {
          id: "decline",
          label: DECLINE_WITH_NOTE,
          line: decline.line,
          kind: "decline",
          needs: "note",
          confirm: decline.label,
        }
      : null;

  return (
    <>
      <ThreadBlock
        data-slot="thread-request-card"
        data-keeps-place=""
        aria-busy={busy || undefined}
        onFocusCapture={() => {
          focusInside.current = true;
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            focusInside.current = false;
        }}
        icon={icon}
        title={label}
        className={className}
        actions={
          noteStep ? (
            <div
              data-slot="thread-request-note"
              className="w-full"
              onKeyDown={(event) => {
                if (event.key !== "Escape" || event.defaultPrevented) return;
                event.preventDefault();
                event.stopPropagation();
                closeNote();
              }}
            >
              <AnswerStep
                answer={noteStep}
                submitting={busy}
                error={message}
                onBack={closeNote}
                onSubmit={(input) => void answer("decline", input.note)}
              />
            </div>
          ) : (
            groups
          )
        }
        footnote={
          noteStep ? undefined : message ? (
            <span role="alert" className="text-destructive-text">
              {message}
            </span>
          ) : (
            footnote
          )
        }
        {...props}
      >
        <div className="flex min-w-0 flex-col gap-1">
          <p
            data-slot="thread-request-title"
            className="min-w-0 font-medium wrap-break-word text-foreground"
          >
            {title}
          </p>
          {alwaysFirst && allowedThriceLine != null ? (
            <p
              data-slot="thread-request-allowed"
              className="text-xs text-muted-foreground"
            >
              {allowedThriceLine}
            </p>
          ) : null}
          {facts?.length ? (
            <dl
              data-slot="thread-request-facts"
              className="mt-1 grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-xs"
            >
              {facts.map((fact) => (
                <React.Fragment key={fact.label}>
                  <dt className="text-muted-foreground">{fact.label}</dt>
                  <dd className="min-w-0 wrap-break-word text-foreground">
                    {fact.value}
                  </dd>
                </React.Fragment>
              ))}
            </dl>
          ) : null}
        </div>
      </ThreadBlock>
      <Announcer />
    </>
  );
}

/** A compact menu row: the words, and the hint as a quiet second line. */
function AnswerRow({
  label,
  hint,
}: {
  label: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="min-w-0 truncate">{label}</span>
      {hint != null ? (
        <span className="line-clamp-2 max-w-64 min-w-0 text-xs text-pretty text-muted-foreground">
          {hint}
        </span>
      ) : null}
    </span>
  );
}

export { ThreadRequestCard, RequestLine };
