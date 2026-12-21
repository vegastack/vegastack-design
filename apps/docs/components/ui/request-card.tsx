// @vegastack request-card@0.183.0 sha256-QfXBHsMCP1ASSECmqdAeLv5dTlfPMRf6Bn/mIYvKxI8=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Check, ChevronDown, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppLink } from "@/components/ui/link-provider";
import { AnswerStep, type RequestAnswer } from "@/components/ui/answer-menu";
import { useAnnouncer } from "@/components/ui/use-announcer";

/* ------------------------------------------------------------------------------------------------
 * RequestCard — something an agent asks a person in a thread or a task: a permission (the default),
 * a reminder, a blocked step or an agent's ask. It draws only the answers the server offers, in the
 * server's order and words, and builds none of its own. A permission groups its answers into two
 * small pills, `Allow ▾` and `Deny ▾`; the other kinds show each answer as a small pill. Transparent
 * with a hairline, no tint. A reader who can't answer sees who it waits for instead of the pills.
 * Once answered it settles into one muted line (and a second when a rule was saved).
 * ----------------------------------------------------------------------------------------------*/

/** What the card asks about. */
export type RequestCardKind =
  "permission" | "reminder" | "blocked" | "agent-ask";

/**
 * An answer's id, the server's. A permission's ids (S34) are `once`, `always:place`, `always:kind`,
 * `decline`, `block:place`, `block:kind` and `save_draft`; other kinds carry their own.
 */
export type RequestCardAnswerId =
  | "once"
  | "always:place"
  | "always:kind"
  | "decline"
  | "block:place"
  | "block:kind"
  | "save_draft"
  | (string & {});

/** One answer, as the server's request view carries it. */
export interface RequestCardAnswer {
  id: RequestCardAnswerId;
  /** The answer's words ("Allow once", "Always allow in #sales", "Block all Slack posts"). */
  label: string;
  /** One line saying what it does ("Only this: post in #sales"): read after the label by a screen reader. */
  line: string;
  /** `decline` answers form a permission's deny group; the rest its allow group. */
  kind: "primary" | "neutral" | "decline";
}

/** One fact under the title ("Channel" · "#sales"). */
export interface RequestCardFact {
  label: string;
  value: React.ReactNode;
}

const FAILED = "Couldn't send your answer. Try again.";
const DENY_WITH_NOTE = "Deny with a note";

/** The 13/20 type (`text-small`, TYP-21). */
const SMALL = "text-small";

/** Props accepted by `RequestCard`. */
export interface RequestCardProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title"
> {
  /** A ref to the card (or, settled, to its line). @default undefined */
  ref?: React.Ref<HTMLElement>;
  /** What it asks about: a permission groups its answers into Allow ▾ and Deny ▾. @default "permission" */
  kind?: RequestCardKind;
  /** The header line ("Quote check wants to post in #sales-quotes"). */
  label: React.ReactNode;
  /** What it would do, one muted line under the label (the message it would post). */
  title: React.ReactNode;
  /** The facts under the title, in order. @default undefined */
  facts?: readonly RequestCardFact[];
  /** The app's official `Logo` at the start; settled, the host passes it at the line's size. @default undefined */
  logo?: React.ReactNode;
  /**
   * One quiet line under the facts ("You've allowed this 3 times", "From an automatic run · When a
   * quote is ready to send"). @default undefined
   */
  hint?: React.ReactNode;
  /** The answers, in the server's order. Empty: nothing to press (not this reader's to answer). */
  answers: readonly RequestCardAnswer[];
  /**
   * This reader can't answer: an amber dot and these words ("Waiting for Priya", "Waiting for 1 more
   * answer before it continues") take the pills' place. @default undefined
   */
  waitingFor?: React.ReactNode;
  /** One muted sentence under the pills ("Posts to Slack ask every time in this workspace."). @default undefined */
  footnote?: React.ReactNode;
  /** The pills are off (no connection, or the host holds them). @default false */
  disabled?: boolean;
  /** `settled` draws the one-line result. @default "open" */
  state?: "open" | "settled";
  /** The settled words, from the server ("Allowed once by you", "Denied by you"). @default undefined */
  settledWords?: React.ReactNode;
  /** The settled glyph: ✓ `done` (allowed), ✗ `declined` (denied, blocked, withdrawn). @default "done" */
  settledStatus?: "done" | "declined";
  /** "Saved for your runs of {agent}.": a second line when the answer saved a rule. @default undefined */
  savedWords?: React.ReactNode;
  /** Where Agent permissions lives, linked after `savedWords`. @default undefined */
  savedHref?: string;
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
   * sends answers itself): the pills hold. @default false
   */
  pending?: boolean;
  /**
   * The server's sentence when an answer did not go through ("Already answered by Priya."). Setting
   * it frees the pills; with none, a rejected `onAnswer` shows "Couldn't send your answer. Try
   * again." @default undefined
   */
  error?: string | null;
  /** Sends an answer; Deny with a note carries the note. Rejecting frees the pills and says so. */
  onAnswer: (id: RequestCardAnswerId, note?: string) => void | Promise<unknown>;
}

/**
 * Something an agent asks in a thread or a task, shaped to the server's request view: the app's logo,
 * the label, what it would do and its facts, a quiet hint, then the answers. A permission splits
 * its answers, in the server's order, into an allow group and a deny group: each group is one small
 * pill wearing its first answer's label, filled for the allow group, whose ▾ lists the group's
 * answers (Deny's adds Deny with a note, then the Block widths in destructive ink); a group of one
 * answer is a plain pill (an every-time ask). Other kinds show each answer as a small pill. A reader
 * who can't answer sees `waitingFor`. While an answer is on its way the pills hold (`aria-busy`); a
 * failure frees them with a line. Settled, one muted line: the server's words · the result, and
 * "Saved for … Agent permissions" under it when a rule was saved.
 *
 * @example
 * <RequestCard logo={<Logo provider="slack" name="Slack" />} label="Quote check wants to post in #sales-quotes"
 *   title="“Halo Q-212 checked: margin 21.4%.”" answers={view.answers} onAnswer={answer} />
 *
 * @example
 * <RequestCard label={label} title={title} answers={[]} waitingFor="Waiting for Priya" onAnswer={answer} />
 *
 * @example
 * <RequestCard state="settled" label={label} title={title} answers={[]} onAnswer={answer}
 *   settledWords="Allowed once by you" result="done" resultWords="Posted in #sales-quotes" />
 */
function RequestCard({
  ref,
  kind = "permission",
  label,
  title,
  facts,
  logo,
  hint,
  answers,
  waitingFor,
  footnote,
  disabled = false,
  state = "open",
  settledWords,
  settledStatus = "done",
  savedWords,
  savedHref,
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
  const [noting, setNoting] = React.useState(false);
  const lineId = React.useId();
  const busy = sending || pending;
  const held = busy || disabled;
  const { announce, Announcer } = useAnnouncer();
  // Where focus goes back to when the note step closes, and whether focus was in the card when it
  // settled (its pills go away; the settled line takes focus instead of the page).
  const denyRef = React.useRef<HTMLButtonElement>(null);
  const settledRef = React.useRef<HTMLDivElement>(null);
  const focusInside = React.useRef(false);
  const [returnFocus, setReturnFocus] = React.useState(false);

  React.useEffect(() => {
    if (disabled) setNoting(false);
  }, [disabled]);

  // A new error from the server frees the pills, as a rejected send does.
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
    denyRef.current?.focus();
    setReturnFocus(false);
  }, [returnFocus, noting]);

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
          data-kind={kind}
          data-status={settledStatus}
          data-result={result}
          className={cn(
            "grid min-w-0 gap-1 text-muted-foreground outline-none animate-in fade-in-0 duration-state ease-enter",
            SMALL,
            className,
          )}
          {...(props as React.HTMLAttributes<HTMLDivElement>)}
        >
          <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            {logo != null ? (
              <span className="flex shrink-0 items-center">{logo}</span>
            ) : null}
            {settledStatus === "declined" ? (
              <X aria-hidden="true" className="size-3.5 shrink-0" />
            ) : (
              <Check aria-hidden="true" className="size-3.5 shrink-0" />
            )}
            <span data-slot="request-card-settled-words" className="min-w-0">
              {settledWords}
            </span>
            {result ? (
              <>
                <span aria-hidden="true">·</span>
                {result === "running" ? (
                  <span
                    data-slot="request-card-result"
                    className="animate-pulse"
                  >
                    Working
                  </span>
                ) : result === "done" ? (
                  <span data-slot="request-card-result">
                    Done
                    {resultWords != null ? <> · {resultWords}</> : null}
                  </span>
                ) : (
                  <>
                    <span
                      data-slot="request-card-result"
                      className="text-destructive-text"
                    >
                      Couldn&apos;t finish
                      {resultWords != null ? <> · {resultWords}</> : null}
                    </span>
                    {retryable && onRetry ? (
                      <Button
                        data-action="retry"
                        variant="ghost"
                        size="sm"
                        shape="pill"
                        className="text-foreground"
                        onClick={onRetry}
                      >
                        Try again
                      </Button>
                    ) : null}
                  </>
                )}
              </>
            ) : null}
          </p>
          {savedWords != null ? (
            <p
              data-slot="request-card-saved"
              className={cn("min-w-0", logo != null ? "ps-7" : "ps-5.5")}
            >
              {savedWords}
              {savedHref ? (
                <>
                  {" "}
                  <AppLink
                    href={savedHref}
                    className="font-medium whitespace-nowrap text-foreground hover:underline"
                  >
                    Agent permissions
                  </AppLink>
                </>
              ) : null}
            </p>
          ) : null}
        </div>
        <Announcer />
      </>
    );
  }

  const answer = async (id: RequestCardAnswerId, note?: string) => {
    if (held) return;
    setSending(true);
    setFailed(false);
    // The pills hold from the press until the request settles (its new state replaces the card);
    // only a failed send lets go, and says so.
    try {
      await onAnswer(id, note);
    } catch {
      setFailed(true);
      setSending(false);
    }
  };
  const message = error ?? (failed ? FAILED : null);

  const decline = answers.find((a) => a.id === "decline");
  // Turned off (offline, the right to answer gone) the note step closes: the pills stand, held.
  const noteStep: RequestAnswer | null =
    noting && decline && !disabled
      ? {
          id: "decline",
          label: DENY_WITH_NOTE,
          line: decline.line,
          kind: "decline",
          needs: "note",
          confirm: decline.label,
        }
      : null;

  const pills =
    kind === "permission" ? (
      <PermissionPills
        answers={answers}
        held={held}
        denyRef={denyRef}
        onAnswer={(id) => void answer(id)}
        onNote={() => setNoting(true)}
      />
    ) : (
      answers.map((a) => (
        <Button
          key={a.id}
          data-answer={a.id}
          size="sm"
          shape="pill"
          variant={
            a.kind === "primary"
              ? "default"
              : a.kind === "decline"
                ? "ghost"
                : "secondary"
          }
          disabled={held}
          className={cn(a.kind === "decline" && "text-muted-foreground")}
          aria-describedby={`${lineId}-${a.id}`}
          onClick={() => void answer(a.id)}
        >
          {a.label}
          {/* What it does: its description, not its name (a menu's choices carry it too). */}
          <span id={`${lineId}-${a.id}`} aria-hidden="true" className="sr-only">
            {a.line}
          </span>
        </Button>
      ))
    );

  return (
    <>
      <section
        ref={ref as React.Ref<HTMLElement>}
        data-slot="request-card"
        data-kind={kind}
        aria-busy={busy || undefined}
        onFocusCapture={() => {
          focusInside.current = true;
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            focusInside.current = false;
        }}
        className={cn(
          "flex min-w-0 items-start gap-3 rounded-card border border-chat-hairline bg-transparent px-4 py-3.5",
          className,
        )}
        {...props}
      >
        {logo != null ? (
          <span data-slot="request-card-logo" className="mt-0.5 flex shrink-0">
            {logo}
          </span>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col">
          <p
            data-slot="request-card-label"
            className="min-w-0 text-sm font-medium wrap-break-word text-foreground"
          >
            {label}
          </p>
          <p
            data-slot="request-card-title"
            className={cn(
              "mt-0.5 min-w-0 wrap-break-word text-muted-foreground",
              SMALL,
            )}
          >
            {title}
          </p>
          {facts?.length ? (
            <dl
              data-slot="request-card-facts"
              className={cn(
                "mt-1 grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5",
                SMALL,
              )}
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
          {hint != null ? (
            <p
              data-slot="request-card-hint"
              className={cn("mt-1 text-muted-foreground", SMALL)}
            >
              {hint}
            </p>
          ) : null}
          {waitingFor != null ? (
            <p
              data-slot="request-card-waiting"
              className={cn(
                "mt-3 flex items-center gap-2 text-muted-foreground",
                SMALL,
              )}
            >
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-tag-orange"
              />
              {waitingFor}
            </p>
          ) : noteStep ? (
            <div
              data-slot="request-card-note"
              className="mt-3 w-full"
              onKeyDown={(event) => {
                if (event.key !== "Escape" || event.defaultPrevented) return;
                event.preventDefault();
                event.stopPropagation();
                setNoting(false);
                setReturnFocus(true);
              }}
            >
              <AnswerStep
                answer={noteStep}
                submitting={busy}
                error={message}
                onBack={() => {
                  setNoting(false);
                  setReturnFocus(true);
                }}
                onSubmit={(input) => void answer("decline", input.note)}
              />
            </div>
          ) : answers.length ? (
            <div
              data-slot="request-card-answers"
              className="mt-3 flex flex-wrap items-center gap-2"
            >
              {pills}
            </div>
          ) : null}
          {!noteStep && message ? (
            <p
              role="alert"
              data-slot="request-card-error"
              className={cn("mt-2 text-destructive-text", SMALL)}
            >
              {message}
            </p>
          ) : null}
          {!noteStep && footnote != null ? (
            <p
              data-slot="request-card-footnote"
              className={cn("mt-2 text-muted-foreground", SMALL)}
            >
              {footnote}
            </p>
          ) : null}
        </div>
      </section>
      <Announcer />
    </>
  );
}

/**
 * A permission's two groups, in the server's order: the allow group (every answer that isn't a
 * decline) and the deny group (`decline` and the Block widths). A group of several is one pill with
 * ▾ that wears its first answer's label; a group of one is a plain pill that answers at once.
 */
function PermissionPills({
  answers,
  held,
  denyRef,
  onAnswer,
  onNote,
}: {
  answers: readonly RequestCardAnswer[];
  held: boolean;
  denyRef: React.Ref<HTMLButtonElement>;
  onAnswer: (id: RequestCardAnswerId) => void;
  onNote: () => void;
}) {
  const lineId = React.useId();
  const allow = answers.filter((a) => a.kind !== "decline");
  const deny = answers.filter((a) => a.kind === "decline");
  // The groups keep the server's order between them too: whichever comes first is drawn first.
  const allowFirst =
    !deny.length ||
    (allow.length > 0 &&
      answers.indexOf(allow[0]!) < answers.indexOf(deny[0]!));
  const groups = (
    [
      ["allow", allow],
      ["deny", deny],
    ] as const
  ).filter(([, group]) => group.length > 0);
  if (!allowFirst) groups.reverse();

  return groups.map(([which, group]) => {
    const first = group[0]!;
    const filled = which === "allow";
    const variant = filled ? "default" : "secondary";
    if (group.length === 1) {
      return (
        <Button
          key={which}
          ref={which === "deny" ? denyRef : undefined}
          data-answer={first.id}
          data-group={which}
          size="sm"
          shape="pill"
          variant={variant}
          disabled={held}
          className="px-3"
          aria-describedby={`${lineId}-${which}`}
          onClick={() => onAnswer(first.id)}
        >
          {first.label}
          {/* What it does: its description, not its name (a menu's choices carry it too). */}
          <span
            id={`${lineId}-${which}`}
            aria-hidden="true"
            className="sr-only"
          >
            {first.line}
          </span>
        </Button>
      );
    }
    const blocks = group.filter((a) => a.id.startsWith("block:"));
    const plain = group.filter((a) => !a.id.startsWith("block:"));
    const hasDecline = plain.some((a) => a.id === "decline");
    return (
      <DropdownMenu key={which} modal={false}>
        <DropdownMenuTrigger
          render={
            <Button
              ref={which === "deny" ? denyRef : undefined}
              data-answer={which}
              data-group={which}
              size="sm"
              shape="pill"
              variant={variant}
              disabled={held}
              className="ps-3 pe-2"
            />
          }
        >
          {first.label}
          <ChevronDown
            aria-hidden="true"
            data-icon="inline-end"
            className="opacity-70"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" className="w-64">
          {plain.map((choice) => (
            <DropdownMenuItem
              key={choice.id}
              data-answer={choice.id}
              onClick={() => onAnswer(choice.id)}
            >
              {choice.label}
              <span className="sr-only">: {choice.line}</span>
            </DropdownMenuItem>
          ))}
          {hasDecline ? (
            <DropdownMenuItem data-answer="decline-note" onClick={onNote}>
              {DENY_WITH_NOTE}
            </DropdownMenuItem>
          ) : null}
          {blocks.length && plain.length ? <DropdownMenuSeparator /> : null}
          {blocks.map((choice) => (
            <DropdownMenuItem
              key={choice.id}
              data-answer={choice.id}
              variant="destructive"
              onClick={() => onAnswer(choice.id)}
            >
              {choice.label}
              <span className="sr-only">: {choice.line}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  });
}

export { RequestCard };
