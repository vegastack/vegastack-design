// @vegastack request-card@0.205.10 sha256-eo3k/RN14Bt6+swk1PkFiRlz496RQd4Mf6FOdA/EA9g=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ArrowRight, Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AppLink } from "@/components/ui/link-provider";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { StatusGlyph } from "@/components/ui/status-glyph";

/* ------------------------------------------------------------------------------------------------
 * RequestCard — something only a person decides, asked by an agent in a thread or a task. The title
 * is the change ("Make Ravi Kumar an Admin?"), the body shows what changes (`facts` with the old
 * value and the new, or `children`), and the answers are plain buttons side by side: no menu, no
 * Always, no Block. The same card as `DraftBlock`, transparent with a hairline. A reader who can't
 * answer sees who it waits for instead of the buttons. Once answered it settles into one line.
 * ----------------------------------------------------------------------------------------------*/

/** One answer, as the server's request view carries it. */
export interface RequestCardAnswer {
  /** The answer's id, the server's. */
  id: string;
  /** The answer's words ("Allow", "Don't allow"). */
  label: string;
  /** One line saying what it does ("Only this: post in #sales"): read after the label by a screen reader. @default undefined */
  line?: string;
  /** `primary` is the filled button, `neutral` a quiet fill, `decline` bare muted words. */
  kind: "primary" | "neutral" | "decline";
}

/** One line of what changes ("Role" · "Member" → "Admin"). */
export interface RequestCardFact {
  label: string;
  /** What it is now; `value` is then what it becomes. @default undefined */
  from?: React.ReactNode;
  value: React.ReactNode;
}

const FAILED = "Couldn't send your answer. Try again.";

/** The 13/20 type (`text-small`, TYP-21). */
const SMALL = "text-small";

/** The row of answers under a card: at its right edge, and sharing the width of a narrow one. */
export const cardAnswersClass =
  "flex min-w-0 flex-wrap items-center justify-end gap-2 px-4 pt-3 pb-4 @max-sm/ask-card:px-3 @max-sm/ask-card:pb-3";

/** Where an answer stands in its row: the no first, the yes last, at the right edge. */
const ANSWER_ORDER: Record<RequestCardAnswer["kind"], number> = {
  decline: 0,
  neutral: 1,
  primary: 2,
};

/**
 * One answer's shape. In a narrow card they share the row, and of three the yes has a whole row, the
 * last one; a lone no is a quiet fill beside its yes.
 */
export function cardAnswerClass(
  kind: RequestCardAnswer["kind"],
  count: number,
): string {
  return cn(
    "@max-sm/ask-card:h-11",
    kind === "primary" ? "px-4" : "px-3.5",
    kind === "primary" && count > 2
      ? "@max-sm/ask-card:w-full"
      : "@max-sm/ask-card:flex-1",
    kind === "decline" && "text-muted-foreground",
    kind === "decline" &&
      count < 3 &&
      "@max-sm/ask-card:bg-secondary @max-sm/ask-card:text-secondary-foreground",
  );
}

/** Props accepted by `RequestCard`. */
export interface RequestCardProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title"
> {
  /** A ref to the card (or, settled, to its line). @default undefined */
  ref?: React.Ref<HTMLElement>;
  /** The change, as the question it is ("Make Ravi Kumar an Admin?"). */
  title: React.ReactNode;
  /** What changes, one line each. @default undefined */
  facts?: readonly RequestCardFact[];
  /** What changes, when lines don't say it: a list of pages, the words of a reply. Under `facts`. @default undefined */
  children?: React.ReactNode;
  /** The mark before the title: the app's `ConnectionIcon`, a person, a plain icon; settled, the host passes it at the line's size. @default undefined */
  logo?: React.ReactNode;
  /** The answers, in any order: the card puts the no first and the yes last. Empty: nothing to press (not this reader's to answer). */
  answers: readonly RequestCardAnswer[];
  /**
   * This reader can't answer: an amber dot and these words ("Waiting for Priya", "Waiting for 1 more
   * answer before it continues") take the buttons' place. @default undefined
   */
  waitingFor?: React.ReactNode;
  /** The buttons are off (no connection, or the host holds them). @default false */
  disabled?: boolean;
  /** `settled` draws the one-line result. @default "open" */
  state?: "open" | "settled";
  /** The settled words, from the server ("Made Ravi Kumar an Admin at 09:12"). @default undefined */
  settledWords?: React.ReactNode;
  /** The settled mark when there is no `logo`: ✓ `done`, ✗ `declined`. @default "done" */
  settledStatus?: "done" | "declined";
  /** The way in at the settled line's end ("Open"). @default undefined */
  settledLink?: { href: string; label: string };
  /** What the allowed work is doing now: `running` pulses, `failed` reads in destructive ink. @default undefined */
  result?: "running" | "done" | "failed";
  /** The words after the result ("Posted in #sales-quotes", "the agent didn't do it."). @default undefined */
  resultWords?: React.ReactNode;
  /** A failed result can be tried again: Try again shows. @default false */
  retryable?: boolean;
  /** Tries the failed work again. @default undefined */
  onRetry?: () => void;
  /**
   * An answer is on its way from somewhere the card didn't start it (another device, or a host that
   * sends answers itself): the buttons hold. @default false
   */
  pending?: boolean;
  /**
   * The server's sentence when an answer did not go through ("Already answered by Priya."). Setting
   * it frees the buttons; with none, a rejected `onAnswer` shows "Couldn't send your answer. Try
   * again." @default undefined
   */
  error?: string | null;
  /** Sends an answer. Rejecting frees the buttons and says so. */
  onAnswer: (id: string) => void | Promise<unknown>;
}

/**
 * Something only a person decides: the change as its title, what changes in its body, then the
 * server's answers as plain buttons at the card's right edge: the no first, the yes last, whatever
 * order they come in. In a narrow card the buttons share the width.
 * While an answer is on its way they hold (`aria-busy`); a failure frees them with a line. Settled,
 * one line: the server's words, how the allowed work went, and a way in.
 *
 * @example
 * <RequestCard logo={<Landmark />} title="Change where Orchid is paid?"
 *   facts={[{ label: "Account", from: "•••• 4417", value: "•••• 9902" }]}
 *   answers={view.answers} onAnswer={answer} />
 *
 * @example
 * <RequestCard title={title} answers={[]} waitingFor="Waiting for Priya" onAnswer={answer} />
 *
 * @example
 * <RequestCard state="settled" title={title} answers={[]} onAnswer={answer}
 *   settledWords="Made Ravi Kumar an Admin at 09:12" settledLink={{ href, label: "Open" }} />
 */
function RequestCard({
  ref,
  title,
  facts,
  children,
  logo,
  answers,
  waitingFor,
  disabled = false,
  state = "open",
  settledWords,
  settledStatus = "done",
  settledLink,
  result,
  resultWords,
  retryable = false,
  onRetry,
  pending = false,
  error,
  onAnswer,
  className,
  ...props
}: RequestCardProps) {
  const [sending, setSending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const id = React.useId();
  const busy = sending || pending;
  const held = busy || disabled;
  const inOrder = [...answers].sort(
    (a, b) => ANSWER_ORDER[a.kind] - ANSWER_ORDER[b.kind],
  );
  const { announce, Announcer } = useAnnouncer();
  // Whether focus was in the card when it settled: its buttons go away, and the settled line takes
  // focus instead of the page.
  const settledRef = React.useRef<HTMLDivElement>(null);
  const focusInside = React.useRef(false);

  // A new error from the server frees the buttons, as a rejected send does.
  const shownError = React.useRef(error);
  React.useEffect(() => {
    shownError.current = error;
    if (error) setSending(false);
  }, [error]);

  const settled = state === "settled";
  const wasSettled = React.useRef(settled);
  React.useEffect(() => {
    if (settled && !wasSettled.current) {
      setSending(false);
      if (typeof settledWords === "string") announce(settledWords);
      if (focusInside.current) settledRef.current?.focus();
    }
    wasSettled.current = settled;
  }, [settled, settledWords, announce]);

  const setRefs = (node: HTMLDivElement | null) => {
    settledRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as React.RefObject<HTMLElement | null>).current = node;
  };

  if (settled) {
    return (
      <>
        <div
          ref={setRefs}
          tabIndex={-1}
          data-slot="request-card-settled"
          data-status={settledStatus}
          data-result={result}
          className={cn(
            "flex min-h-11 min-w-0 items-center gap-2.5 rounded-card border border-chat-hairline py-1.5 ps-4 pe-1.5 text-sm outline-none animate-in fade-in-0 duration-state ease-enter",
            className,
          )}
          {...(props as React.HTMLAttributes<HTMLDivElement>)}
        >
          <span className="grid size-4 shrink-0 place-items-center text-muted-foreground [&>svg]:size-4">
            {logo ??
              (settledStatus === "declined" ? (
                <X aria-hidden="true" />
              ) : (
                <Check aria-hidden="true" />
              ))}
          </span>
          <span className="min-w-0 flex-1 wrap-break-word">
            <span data-slot="request-card-settled-words">{settledWords}</span>
            {result === "running" ? (
              <span
                data-slot="request-card-result"
                className="text-muted-foreground"
              >
                {" "}
                ·{" "}
                <StatusGlyph
                  state="working"
                  size={14}
                  label={null}
                  className="me-1 inline-block align-[-2px]"
                />
                Working
              </span>
            ) : result === "failed" ? (
              <span
                data-slot="request-card-result"
                className="text-destructive-text"
              >
                {" "}
                · Couldn&apos;t finish
                {resultWords != null ? <> · {resultWords}</> : null}
              </span>
            ) : result === "done" && resultWords != null ? (
              <span data-slot="request-card-result"> · {resultWords}</span>
            ) : null}
          </span>
          {result === "failed" && retryable && onRetry ? (
            <Button
              data-action="retry"
              variant="ghost"
              size="sm"
              className="text-small"
              onClick={onRetry}
            >
              Try again
            </Button>
          ) : null}
          {settledLink ? (
            <Button
              data-slot="request-card-settled-link"
              variant="ghost"
              size="sm"
              className="text-small"
              nativeButton={false}
              render={<AppLink href={settledLink.href} />}
            >
              {settledLink.label}
            </Button>
          ) : null}
        </div>
        <Announcer />
      </>
    );
  }

  const answer = async (answerId: string) => {
    if (held) return;
    setSending(true);
    setFailed(false);
    // The buttons hold from the press until the request settles (its new state replaces the card);
    // only a failed send lets go, and says so.
    try {
      await onAnswer(answerId);
      // The same sentence again changes nothing for the effect above: it frees them here.
      if (shownError.current) setSending(false);
    } catch {
      setFailed(true);
      setSending(false);
    }
  };
  const message = error ?? (failed ? FAILED : null);

  return (
    <>
      <section
        ref={ref as React.Ref<HTMLElement>}
        data-slot="request-card"
        data-keeps-place={waitingFor == null && answers.length ? "" : undefined}
        aria-labelledby={`${id}-title`}
        aria-busy={busy || undefined}
        onFocusCapture={() => {
          focusInside.current = true;
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            focusInside.current = false;
        }}
        className={cn(
          "@container/ask-card min-w-0 rounded-card border border-chat-hairline",
          className,
        )}
        {...props}
      >
        <div className="flex items-start gap-2.5 px-4 pt-3.5 pb-2">
          {logo != null ? (
            <span
              data-slot="request-card-logo"
              className="mt-0.5 grid size-5 shrink-0 place-items-center text-muted-foreground [&>svg]:size-4.5"
            >
              {logo}
            </span>
          ) : null}
          <h3
            id={`${id}-title`}
            data-slot="request-card-title"
            className="min-w-0 flex-1 text-chat font-semibold wrap-break-word pointer-coarse:text-base"
          >
            {title}
          </h3>
        </div>
        {facts?.length ? (
          <dl data-slot="request-card-facts" className="px-4 pb-1">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="flex min-w-0 items-baseline gap-3 py-1"
              >
                <dt
                  className={cn(
                    "w-24 shrink-0 text-muted-foreground pointer-coarse:text-chat",
                    SMALL,
                  )}
                >
                  {fact.label}
                </dt>
                <dd className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1 text-sm wrap-anywhere pointer-coarse:text-base">
                  {fact.from != null ? (
                    <>
                      <span className="text-muted-foreground tabular-nums">
                        {fact.from}
                      </span>
                      <ArrowRight
                        role="img"
                        aria-label="becomes"
                        className="size-3.5 shrink-0 text-muted-foreground rtl:rotate-180"
                      />
                      <span className="font-medium tabular-nums">
                        {fact.value}
                      </span>
                    </>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        {children}
        {message ? (
          <p
            role="alert"
            data-slot="request-card-error"
            className={cn("px-4 pt-2 text-destructive-text", SMALL)}
          >
            {message}
          </p>
        ) : null}
        {waitingFor != null ? (
          <p
            data-slot="request-card-waiting"
            className={cn(
              "flex items-center gap-2 px-4 pt-2 pb-4 text-muted-foreground",
              SMALL,
            )}
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-tag-orange"
            />
            {waitingFor}
          </p>
        ) : answers.length ? (
          <div data-slot="request-card-answers" className={cardAnswersClass}>
            {inOrder.map((a) => (
              <Button
                key={a.id}
                data-answer={a.id}
                shape="pill"
                variant={
                  a.kind === "primary"
                    ? "default"
                    : a.kind === "decline"
                      ? "ghost"
                      : "secondary"
                }
                disabled={held}
                className={cardAnswerClass(a.kind, answers.length)}
                aria-describedby={a.line ? `${id}-${a.id}` : undefined}
                onClick={() => void answer(a.id)}
              >
                {a.label}
                {a.line ? (
                  // What it does: its description, not its name.
                  <span
                    id={`${id}-${a.id}`}
                    aria-hidden="true"
                    className="sr-only"
                  >
                    {a.line}
                  </span>
                ) : null}
              </Button>
            ))}
          </div>
        ) : (
          <div className="pb-3" />
        )}
      </section>
      <Announcer />
    </>
  );
}

export { RequestCard };
