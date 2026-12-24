// @vegastack work-log@0.196.0 sha256-hOjss92phWjNoIGCs6agZJ2IHJGWyQmjVun3YChz9cU=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronUp,
  Circle,
  Mail,
  PencilLine,
  Search,
  Send,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
  InlineChip,
  markdownAsShown,
  useInlineChipResolver,
  useShownText,
  type InlineChipKind,
  type InlineChipResolver,
} from "@/components/ui/inline-chip";
import { StatusGlyph } from "@/components/ui/status-glyph";

/* ------------------------------------------------------------------------------------------------
 * The agent at work (DS-2.39, the design's `kit/worklog.tsx`): one turn's work as a header and its
 * steps.
 *
 * Header: a dotted bolt in the text's colour while it works (an amber ring when it needs you), the live
 * step in present tense with the `text-working` sweep, swapped with `motion-swap` as the work moves
 * on; a quiet timer from 5 seconds ("12s", then "1m 04s"); a chevron. When the turn settles the ring
 * goes and the header becomes the server's past-tense summary. The steps are closed until the person
 * presses the line, live or settled: nothing opens by itself.
 *
 * Steps: a mark joined to the next by a thin connector (the bolt while live, a small check once done,
 * the kind icon before it starts), the verb (foreground while live,
 * muted and past tense once done), the record it touched as a plain `InlineChip`, and the result as
 * plain muted text. Colour means state only, and working isn't one: amber for needs you, red for a step
 * that didn't finish (why, and its Try again, stand under it). No `font-pixel`, no
 * working word (decision 65: the working line is the live step itself).
 *
 * The data stays the AI SDK's `UIMessage` parts, typed structurally so the registry needs no `ai`
 * dependency. Every word comes from the server (`providerMetadata.vegastack`); the client never
 * guesses a step's label. A turn with a task list (`data-tasklist`) shows its tasks as the steps.
 * ----------------------------------------------------------------------------------------------*/

/** The kinds of step a work log draws, each with its icon. */
export type WorkStepKind =
  "search" | "read" | "check" | "update" | "draft" | "send" | "run";

/** How much of a turn's work shows: the reader setting (Summary by default). */
export type ChatDetail = "summary" | "normal" | "verbose";

/** The server's words for one part, under `providerMetadata.vegastack` (or a tool's call/result metadata). */
export interface ChatWords {
  /** The muted verb: "Searched", "Opened", "Couldn't call". */
  verb?: string;
  /** What the step was about, in the body ink: "regent-lighting.in". */
  subject?: string;
  /** Quiet words after the subject: "12 results", "1 retried". */
  meta?: string;
  /** How long the step took. */
  durationMs?: number;
  /** The step's words while it runs, for the live line: "Searching the web". */
  doing?: string;
  /** The call that started this one (a helper's own steps). */
  parentCallId?: string;
  /** Why a step was refused, in words. */
  refusal?: { code: string; words: string };
  /** A `reasoning` part that is the agent narrating rather than thinking. */
  narration?: boolean;
  /** The step's kind, for its icon. */
  kind?: WorkStepKind;
  /** The verb while the step runs: "Searching for" (`verb` is its past tense). */
  live?: string;
  /** The record the step touched, drawn as a plain `InlineChip`. */
  record?: { kind: InlineChipKind; label: string; id?: string; href?: string };
}

/** Where an AI SDK tool part stands. */
export type ChatToolState =
  | "input-streaming"
  | "input-available"
  | "approval-requested"
  | "approval-responded"
  | "output-available"
  | "output-error"
  | "output-denied";

/** Provider metadata as the AI SDK carries it: a record per provider. */
export type ChatProviderMetadata = Readonly<Record<string, unknown>>;

/** Any `UIMessage` part. The renderers read `type` and narrow; other fields pass through. */
export interface ChatPart {
  readonly type: string;
  readonly [field: string]: unknown;
}

/** An AI SDK `dynamic-tool` (or `tool-<name>`) part, structurally. */
export interface ChatToolPart extends ChatPart {
  readonly toolName?: string;
  readonly toolCallId: string;
  readonly state: ChatToolState;
  readonly title?: string;
  readonly input?: unknown;
  readonly output?: unknown;
  readonly errorText?: string;
  readonly preliminary?: boolean;
  readonly approval?: { id: string; approved?: boolean; reason?: string };
  readonly callProviderMetadata?: ChatProviderMetadata;
  readonly resultProviderMetadata?: ChatProviderMetadata;
  readonly providerMetadata?: ChatProviderMetadata;
}

/** An AI SDK `reasoning` part, structurally. */
export interface ChatReasoningPart extends ChatPart {
  readonly text: string;
  readonly state?: "streaming" | "done";
  readonly providerMetadata?: ChatProviderMetadata;
}

/** A tool part, whatever its name: `dynamic-tool` or a static `tool-<name>`. */
function isToolPart(part: ChatPart): part is ChatToolPart {
  return part.type === "dynamic-tool" || part.type.startsWith("tool-");
}

/** The tool's name: `toolName` on a dynamic part, the `tool-` suffix on a static one. */
function toolNameOf(part: ChatToolPart): string {
  return part.toolName ?? part.type.replace(/^tool-/, "");
}

/** The tool an agent starts a Subagent with (the app's `vegastack__start_subagent`). */
const SUBAGENT_TOOL = "vegastack__start_subagent";

/** A Subagent call: its own block, never a work row. */
function isSubagentPart(part: ChatPart): part is ChatToolPart {
  return isToolPart(part) && toolNameOf(part) === SUBAGENT_TOOL;
}

function vegastackOf(meta: ChatProviderMetadata | undefined): ChatWords {
  const words = meta?.vegastack;
  return words && typeof words === "object" ? (words as ChatWords) : {};
}

/** The server's words for a part; a tool's result words win over its call words. */
function wordsOf(part: ChatPart): ChatWords {
  const p = part as ChatToolPart;
  return {
    ...vegastackOf(p.providerMetadata),
    ...vegastackOf(p.callProviderMetadata),
    ...vegastackOf(p.resultProviderMetadata),
  };
}

/** A part the work log draws: a thought or narration, or a tool call that isn't a Subagent. */
function isWorkPart(part: ChatPart): boolean {
  if (part.type === "reasoning")
    return Boolean((part as ChatReasoningPart).text?.trim());
  return isToolPart(part) && !isSubagentPart(part);
}

/** Whether a tool call is still going: no output yet, or only a preliminary one. */
function isToolRunning(part: ChatToolPart): boolean {
  return (
    part.state === "input-streaming" ||
    part.state === "input-available" ||
    part.state === "approval-responded" ||
    (part.state === "output-available" && part.preliminary === true)
  );
}

/** "submit_form" → "Submit form": the fallback subject when the server sent no words. */
function humanize(name: string): string {
  const words = name.replace(/[_-]+/g, " ").trim();
  return words ? words[0]!.toUpperCase() + words.slice(1) : name;
}

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

/* ---------------------------------------------------------------------------------- the timer */

/**
 * An elapsed time as the work log says it: nothing under 5 seconds, then "12s", "1m 04s",
 * "1h 02m".
 *
 * @example
 * formatElapsed(64_000) // "1m 04s"
 */
function formatElapsed(ms: number): string | null {
  const total = Math.max(0, Math.floor(ms / 1000));
  if (total < 5) return null;
  if (total < 60) return `${total}s`;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours) return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  return `${minutes}m ${String(total % 60).padStart(2, "0")}s`;
}

/** Milliseconds since `at` (epoch ms or ISO); 0 when unknown. */
const sinceMs = (at: number | string | undefined, now: number) => {
  const ms = typeof at === "string" ? Date.parse(at) : (at ?? NaN);
  return Number.isFinite(ms) ? Math.max(0, now - ms) : 0;
};

/** `Date.now()`, refreshed every second while `running`; a still reading otherwise. */
function useNow(running: boolean): number {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  return now;
}

/** Props accepted by `WorkTimer`. */
export interface WorkTimerProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** When the work started (epoch ms or ISO); the timer counts up from it while `running`. @default undefined */
  startedAt?: number | string;
  /** A fixed reading, for settled work. Ignored while `running` with a `startedAt`. @default undefined */
  ms?: number;
  /** Whether the timer ticks. @default true */
  running?: boolean;
  /**
   * Working time already counted (waits on a person or a limit left out), as of `countedAt`; the
   * timer counts on from it instead of from `startedAt`, so a live reading never runs ahead of the
   * settled one. @default undefined
   */
  workedMs?: number;
  /** When `workedMs` was counted (epoch ms or ISO). @default undefined */
  countedAt?: number | string;
}

/**
 * A quiet timer in tabular figures: nothing under 5 seconds, then "12s", "1m 04s" (`formatElapsed`).
 * It ticks once a second and keeps counting under reduced motion.
 *
 * @example
 * <WorkTimer startedAt={turn.startedAt} />
 */
function WorkTimer({
  startedAt,
  ms,
  running = true,
  workedMs,
  countedAt,
  className,
  ...props
}: WorkTimerProps) {
  const counted = workedMs != null && countedAt != null;
  const ticking = running && (counted || startedAt != null);
  const now = useNow(ticking);
  // Without a server count, a paused wall clock holds its last reading rather than dropping to 0.
  const held = React.useRef(0);
  let reading: number;
  if (counted) reading = workedMs + (running ? sinceMs(countedAt, now) : 0);
  else if (ticking) reading = held.current = sinceMs(startedAt, now);
  else reading = ms ?? workedMs ?? held.current;
  const shown = formatElapsed(reading);
  if (shown == null) return null;
  return (
    <span
      data-slot="work-timer"
      // The server can't know the reader's clock; the first client tick corrects it.
      suppressHydrationWarning
      className={cn("text-small text-muted-foreground tabular-nums", className)}
      {...props}
    >
      {shown}
    </span>
  );
}

/* -------------------------------------------------------------------------------- the header */

/** Needs you: an amber ring with its dot. */
function WaitingRing() {
  return (
    <span
      aria-hidden="true"
      data-slot="work-log-ring"
      data-waiting=""
      className="relative block size-3.5 shrink-0 rounded-full border-[1.5px] border-tag-orange"
    >
      <span className="absolute inset-[2.5px] rounded-full bg-tag-orange" />
    </span>
  );
}

/**
 * A label that swaps as the work moves on: the new words come in with `motion-swap` (blur to
 * sharp) while the old ones fade, and the box's width follows the new words. Live words carry the
 * `text-working` sweep. Nothing animates on mount.
 */
function LabelSwap({
  value,
  shimmer,
  className,
}: {
  value: React.ReactNode;
  shimmer?: boolean;
  className?: string;
}) {
  const key = typeof value === "string" ? value : null;
  const [seen, setSeen] = React.useState(key);
  const [swaps, setSwaps] = React.useState<{
    n: number;
    prev: React.ReactNode;
  }>({ n: 0, prev: null });
  const last = React.useRef(value);
  if (seen !== key) {
    setSeen(key);
    setSwaps((s) => ({ n: s.n + 1, prev: last.current }));
  }
  React.useEffect(() => {
    last.current = value;
  });
  React.useEffect(() => {
    if (swaps.prev == null) return;
    const id = window.setTimeout(
      () => setSwaps((s) => ({ ...s, prev: null })),
      180,
    );
    return () => window.clearTimeout(id);
  }, [swaps.prev]);
  const measure = React.useRef<HTMLSpanElement>(null);
  const [width, setWidth] = React.useState<number>();
  React.useLayoutEffect(() => {
    const node = measure.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    // Measured again as web fonts load and widen the words.
    const read = () => setWidth(node.offsetWidth + 1);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, [key]);
  const words = cn("whitespace-nowrap", shimmer && "text-working");
  return (
    <span
      data-slot="work-log-label"
      className={cn(
        "relative inline-flex h-5 min-w-0 items-center transition-[width] duration-state ease-enter",
        className,
      )}
      style={{ width }}
    >
      <span
        ref={measure}
        aria-hidden="true"
        className={cn("invisible absolute start-0", words)}
      >
        {value}
      </span>
      {swaps.prev != null ? (
        <span
          key={`out-${swaps.n}`}
          aria-hidden="true"
          className={cn(
            "absolute start-0 max-w-full animate-out overflow-hidden duration-quick fade-out-0 fill-mode-forwards motion-reduce:hidden",
            words,
          )}
        >
          {swaps.prev}
        </span>
      ) : null}
      <span
        key={`in-${swaps.n}`}
        className={cn(
          "absolute start-0 max-w-full truncate",
          swaps.n > 0 && "motion-swap",
          words,
        )}
      >
        {value}
      </span>
    </span>
  );
}

/* --------------------------------------------------------------------------------- the steps */

/** One step of a work log, as the server words it (backend TH6). */
export interface WorkStep {
  /** A stable key. */
  id: string;
  /** What kind of work: its icon. */
  kind: WorkStepKind;
  /** The verb in both tenses: `{ live: "Drafting email to", past: "Drafted email to" }`. */
  text: { live: string; past: string };
  /** Where the step stands. */
  status: "queued" | "working" | "done" | "failed";
  /** The record it touched, as `<InlineChip plain …>` (or a person's chip). */
  record?: React.ReactNode;
  /** A plain, muted result once done: "14 lines", "21% · floor 18%". */
  result?: React.ReactNode;
  /** What unfolds under the step: its output. On a failed step, why (`StepError`), always in view. */
  detail?: React.ReactNode;
}

const KIND_ICON: Record<WorkStepKind, typeof Search> = {
  search: Search,
  read: BookOpen,
  check: Calculator,
  update: PencilLine,
  draft: Mail,
  send: Send,
  run: Zap,
};

const commonPrefix = (a: string, b: string) => {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
};

/** Props accepted by `StepRow`. */
export interface StepRowProps {
  /** The step. */
  step: WorkStep;
  /** The last step: no connector under its icon. @default false */
  last?: boolean;
  /** Whether its `detail` shows. @default false */
  open?: boolean;
  /** Opens or closes the detail; without it the chevron is not offered. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** Replaces the kind icon while the step waits its turn (a connected app's logo, monochrome in a thread). @default undefined */
  icon?: React.ReactNode;
  /** Extra classes on the row. @default undefined */
  className?: string;
}

/**
 * One step: its kind icon while it waits its turn, the dotted bolt while it runs, a small check once it is done, joined to the next by a thin connector, the verb (live in the foreground,
 * past tense and muted once done; the changed part of the verb swaps with a blur), the record, the
 * plain result and, with a `detail`, a chevron that unfolds it. A step that didn't finish shows a red
 * dot in place of its icon, and its `detail` (why, and Try again) under it with nothing to press.
 *
 * @example
 * <StepRow step={{ id: "a3", kind: "check", text: { live: "Checking the margin", past: "Checked the margin" },
 *   status: "done", result: "21% · floor 18%" }} />
 */
function StepRow({
  step,
  last = false,
  open = false,
  onOpenChange,
  icon,
  className,
}: StepRowProps) {
  const Icon = KIND_ICON[step.kind] ?? Zap;
  const live = step.status === "working";
  const failed = step.status === "failed";
  const queued = step.status === "queued";
  // The tense swaps (and the result fades in) only when a step settles on screen, never on mount.
  const seen = React.useRef(step.status);
  const settled = seen.current === "working" && step.status === "done";
  React.useEffect(() => {
    seen.current = step.status;
  }, [step.status]);
  const { live: present, past } = step.text;
  const shared = commonPrefix(present, past);
  const verb = live || queued ? present : past;
  return (
    <div
      data-slot="step-row"
      data-status={step.status}
      data-kind={step.kind}
      className={cn(
        "relative flex min-w-0 gap-2.5",
        // A failed step's dot is smaller than an icon: the line above it reaches 2px further.
        "[&:has(+[data-status=failed])>span>[data-slot=step-row-connector]]:-bottom-0.5",
        className,
      )}
    >
      {/* A queued step fades its glyph only: its words stay at muted-foreground, the faintest text
          that keeps 4.5:1 (faded, they measured 2.6:1). */}
      <span
        className={cn(
          "relative flex w-4 shrink-0 justify-center pt-0.75",
          queued && "opacity-60",
        )}
      >
        {failed ? (
          <Circle
            role="img"
            aria-label="Didn't finish"
            data-slot="step-row-failed"
            className="mt-0.5 size-2.5 fill-current text-destructive"
          />
        ) : step.status === "done" ? (
          <StatusGlyph
            state="done"
            size={14}
            label={null}
            className={cn("text-muted-foreground", settled && "motion-check")}
          />
        ) : live ? (
          <StatusGlyph state="working" size={14} label={null} />
        ) : icon != null ? (
          <span
            aria-hidden="true"
            className="flex size-3.5 items-center justify-center [&_svg]:size-3.5"
          >
            {icon}
          </span>
        ) : (
          <Icon
            aria-hidden="true"
            strokeWidth={2}
            className="size-3.5 text-muted-foreground/80"
          />
        )}
        {last ? null : (
          <span
            aria-hidden="true"
            data-slot="step-row-connector"
            className={cn(
              // 3px clear of the mark above and the one below. On a whole pixel at 1x; at 2x and up
              // the icon's exact centre is one.
              "absolute start-1.75 bottom-0 w-px bg-foreground/16 [@media(min-resolution:2dppx)]:start-[7.5px]",
              failed ? "top-4.5" : "top-5",
            )}
          />
        )}
      </span>
      <div className="min-w-0 flex-1 pb-2.5 text-sm">
        <div
          className={cn(
            "flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-muted-foreground",
          )}
        >
          {failed ? (
            <span className="text-foreground">{past}</span>
          ) : (
            <span
              data-slot="step-row-verb"
              className={live ? "font-medium text-foreground" : undefined}
            >
              {verb.slice(0, shared)}
              <span
                key={live ? "live" : "past"}
                className={settled ? "inline-block motion-swap" : undefined}
              >
                {verb.slice(shared)}
              </span>
            </span>
          )}
          {step.record != null ? (
            <span
              data-slot="step-row-record"
              className={cn(
                "min-w-0",
                live || failed ? "text-foreground" : "text-foreground/80",
              )}
            >
              {step.record}
            </span>
          ) : null}
          {step.result != null && step.status === "done" ? (
            <span
              data-slot="step-row-result"
              className={cn(
                "text-muted-foreground tabular-nums",
                settled && "motion-swap",
              )}
            >
              {step.result}
            </span>
          ) : null}
          {step.detail != null && !failed && onOpenChange ? (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-expanded={open}
              aria-label={open ? "Hide details" : "Show details"}
              onClick={() => onOpenChange(!open)}
              data-slot="step-row-toggle"
              className="-my-1 size-5 self-center text-muted-foreground opacity-70 hover:bg-transparent hover:bg-none aria-expanded:bg-transparent"
            >
              {open ? (
                <ChevronUp aria-hidden="true" />
              ) : (
                <ChevronDown aria-hidden="true" />
              )}
            </Button>
          ) : null}
        </div>
        {step.detail != null && (open || failed) ? (
          <div
            data-slot="step-row-detail"
            className={cn("min-w-0", !failed && "mt-1.5 motion-swap")}
          >
            {step.detail}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Props accepted by `StepError`. */
export interface StepErrorProps {
  /** What went wrong, in plain words: "Q-212 is open in Priya's edit, so it's locked." */
  children: React.ReactNode;
  /** Tries the step again; without it no Try again is offered (the host decides). @default undefined */
  onRetry?: () => void;
  /** The retry's words. @default "Try again" */
  retryLabel?: string;
  /** Extra classes on the root. @default undefined */
  className?: string;
}

/**
 * Why a step didn't finish: one muted sentence, then Try again when the host offers one.
 *
 * @example
 * <StepError onRetry={retry}>Q-212 is open in Priya's edit, so it's locked.</StepError>
 */
function StepError({
  children,
  onRetry,
  retryLabel = "Try again",
  className,
}: StepErrorProps) {
  return (
    <div data-slot="step-error" className={cn("text-sm", className)}>
      <div className="text-muted-foreground">{children}</div>
      {onRetry ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-2.5"
        >
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------------- the parts, as steps */

/** Where one task of a `data-tasklist` stands. */
export type TaskListItemState =
  "pending" | "in_progress" | "completed" | "skipped" | "failed";

/** One task of the chat contract's `data-tasklist` payload. */
export interface TaskListDataItem {
  id: string;
  /** What the task is, in the imperative: "Check sources". */
  text: string;
  status: TaskListItemState;
  /** Why a task was skipped or failed, in words. */
  reason?: string;
  /** How many of its helpers are running. */
  running?: number;
  /** A finished group: the tasks it stands for. */
  members?: {
    id?: string;
    text: string;
    status: "completed" | "skipped";
    reason?: string;
  }[];
}

/** The chat contract's `data-tasklist` payload: when a turn has one, its tasks are the steps. */
export interface TaskListData {
  id: string;
  state: "working" | "done" | "stopped";
  items: TaskListDataItem[];
  /** Why the list stopped, in words. */
  reason?: string;
  /** When the list started (ISO). */
  startedAt?: string;
  /** How long it took, once settled. */
  elapsedMs?: number;
}

/** A step with the tool part it came from (none for a task). */
interface DerivedStep {
  step: WorkStep;
  part?: ChatToolPart;
}

function taskSteps(data: TaskListData): DerivedStep[] {
  return data.items.map((item) => {
    const done = item.status === "completed" || item.status === "skipped";
    const status: WorkStep["status"] =
      item.status === "failed"
        ? "failed"
        : item.status === "in_progress"
          ? "working"
          : item.status === "pending"
            ? "queued"
            : "done";
    const members = item.members?.length ? (
      <ul className="flex flex-col gap-1 text-muted-foreground">
        {item.members.map((member, index) => (
          <li key={member.id ?? index}>
            {member.text}
            {member.status === "skipped"
              ? ` · Skipped${member.reason ? `: ${member.reason}` : ""}`
              : null}
          </li>
        ))}
      </ul>
    ) : undefined;
    return {
      step: {
        id: item.id,
        kind: "run",
        text: { live: item.text, past: item.text },
        status,
        result:
          item.status === "skipped"
            ? `Skipped${item.reason ? `: ${item.reason}` : ""}`
            : item.members?.length && done
              ? plural(item.members.length, "task")
              : item.running
                ? `${item.running} running`
                : undefined,
        detail:
          item.status === "failed" ? (
            <StepError>{item.reason ?? "This task didn't finish."}</StepError>
          ) : (
            members
          ),
      },
    };
  });
}

function toolStep(
  part: ChatToolPart,
  showInput: boolean,
  resolver: InlineChipResolver | null,
  renderResult?: (part: ChatToolPart) => React.ReactNode,
  onRetryStep?: (part: ChatToolPart) => void,
): DerivedStep {
  const words = wordsOf(part);
  const named = words.subject ?? part.title ?? humanize(toolNameOf(part));
  const running = isToolRunning(part) || part.state === "approval-requested";
  const failed =
    part.state === "output-error" || part.state === "output-denied";
  // Without a verb the subject is the whole line: "Submit form".
  const past =
    words.verb ??
    (part.state === "output-error"
      ? "Couldn't run"
      : part.state === "output-denied"
        ? "Didn't run"
        : named);
  const present = words.live ?? (words.verb ? past : named);
  const record = words.record ? (
    <InlineChip
      plain
      kind={words.record.kind}
      label={words.record.label}
      targetId={words.record.id}
      href={words.record.href}
    />
  ) : words.verb ? (
    words.subject
  ) : failed ? (
    named
  ) : undefined;
  let detail: React.ReactNode;
  if (part.state === "output-error")
    detail = (
      <StepError onRetry={onRetryStep ? () => onRetryStep(part) : undefined}>
        {part.errorText ?? words.meta ?? "This step didn't finish."}
      </StepError>
    );
  else if (part.state === "output-denied")
    detail = (
      <StepError>
        {words.refusal?.words ??
          part.approval?.reason ??
          "This step wasn't allowed."}
      </StepError>
    );
  else if (!running) {
    const input = showInput ? inputText(part.input, resolver) : null;
    const result = renderResult?.(part);
    if (input != null || result != null)
      detail = (
        <div className="flex min-w-0 flex-col gap-1.5">
          {input != null ? (
            <pre
              data-slot="step-row-input"
              className="relative max-h-40 overflow-auto rounded-item border border-thread-hairline px-2 py-1 font-mono text-xs whitespace-pre-wrap text-muted-foreground"
            >
              {input}
            </pre>
          ) : null}
          {result}
        </div>
      );
  }
  return {
    part,
    step: {
      id: part.toolCallId,
      kind: words.kind ?? "run",
      text: { live: present, past },
      status: failed ? "failed" : running ? "working" : "done",
      record,
      result: failed ? undefined : words.meta,
      detail,
    },
  };
}

/** The steps a turn's parts make: its task list's tasks when it has one, else its tool calls. */
function stepsOf(
  parts: readonly ChatPart[],
  showInput: boolean,
  resolver: InlineChipResolver | null,
  renderResult?: (part: ChatToolPart) => React.ReactNode,
  onRetryStep?: (part: ChatToolPart) => void,
): DerivedStep[] {
  const list = parts.find((part) => part.type === "data-tasklist") as
    (ChatPart & { data?: TaskListData }) | undefined;
  if (list?.data?.items) return taskSteps(list.data);
  return parts
    .filter(
      (part): part is ChatToolPart => isToolPart(part) && !isSubagentPart(part),
    )
    .map((part) =>
      toolStep(part, showInput, resolver, renderResult, onRetryStep),
    );
}

/** The thoughts among a turn's parts. */
const notesOf = (parts: readonly ChatPart[]) =>
  parts.filter(
    (part): part is ChatReasoningPart =>
      part.type === "reasoning" &&
      Boolean((part as ChatReasoningPart).text?.trim()),
  );

/** What the agent thought, in muted words. Mentions as this reader may see them. */
function WorkNote({ text: markdown }: { text: string }) {
  const text = useShownText()(markdown);
  return (
    <p
      data-slot="work-note"
      className="min-w-0 ps-6.5 pb-2.5 text-sm whitespace-pre-line text-muted-foreground"
    >
      {text}
    </p>
  );
}

/* ----------------------------------------------------------------------------------- the log */

/** Props accepted by `WorkSteps`. */
export interface WorkStepsProps extends Pick<
  WorkLogProps,
  "parts" | "detail" | "toolIcon" | "renderResult" | "onRetryStep"
> {
  /** Extra classes on the list. @default undefined */
  className?: string;
}

/**
 * A turn's steps on their own, without the line over them: what `WorkLog` unfolds, and a helper's
 * steps under its row (`HelpersBlock`'s `renderSteps`).
 *
 * @example
 * <HelpersBlock parts={helperParts} renderSteps={() => <WorkSteps parts={helper.parts} />} />
 */
function WorkSteps({
  parts,
  detail = "summary",
  toolIcon,
  renderResult,
  onRetryStep,
  className,
}: WorkStepsProps) {
  const verbose = detail === "verbose";
  const resolver = useInlineChipResolver();
  const derived = stepsOf(parts, verbose, resolver, renderResult, onRetryStep);
  const [stepOpen, setStepOpen] = React.useState<Record<string, boolean>>({});
  return (
    <div data-slot="work-steps" className={cn("min-w-0", className)}>
      {notesOf(parts).map((note, index) => (
        <WorkNote key={`note-${index}`} text={note.text.trim()} />
      ))}
      {derived.map(({ step, part }, index) => (
        <StepRow
          key={step.id}
          step={step}
          last={index === derived.length - 1}
          icon={part ? (toolIcon?.(part) ?? undefined) : undefined}
          open={stepOpen[step.id] ?? verbose}
          onOpenChange={(next) =>
            setStepOpen((s) => ({ ...s, [step.id]: next }))
          }
        />
      ))}
    </div>
  );
}

/** Props accepted by `WorkLog`. */
export interface WorkLogProps {
  /** The turn's parts: its tool calls (helpers go in `children`), thoughts and task list. */
  parts: readonly ChatPart[];
  /** The turn is running: the ring, the live label and the ticking timer. @default a step is running */
  live?: boolean;
  /** The turn waits on the person (an amber ring). @default a step asks for approval */
  waiting?: boolean;
  /**
   * The live line's bolt fades instead of filling: it thinks before its first step, sums up or
   * reconnects. @default no step and no `children` yet
   */
  thinking?: boolean;
  /** The header's live words, when the server says them (`data-status`). @default the live step's words */
  label?: React.ReactNode;
  /** The settled header, the server's past-tense summary: "Read 2 records, updated 1 quote". @default "N steps" */
  summary?: React.ReactNode;
  /** When the turn started (epoch ms): the timer, from 5 s. @default undefined */
  startedAt?: number;
  /** Working time, waits excluded; while live, as of `countedAt` (see `WorkTimer`). @default undefined */
  workedMs?: number;
  /** When `workedMs` was counted (epoch ms or ISO). @default undefined */
  countedAt?: number | string;
  /** Whether the steps show (controlled). @default closed until the line is pressed */
  open?: boolean;
  /** Called when the header folds or unfolds the steps. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** The reader setting: once the log is open, Verbose also unfolds every step and shows its call's input. @default "summary" */
  detail?: ChatDetail;
  /** Replaces a step's kind icon (a connected app's logo); `null` keeps the kind icon. @default undefined */
  toolIcon?: (part: ChatToolPart) => React.ReactNode;
  /** What a step produced (media, a record card, a draft preview), unfolding under it. @default undefined */
  renderResult?: (part: ChatToolPart) => React.ReactNode;
  /** Tries a failed step again: its Try again (offered only with this). @default undefined */
  onRetryStep?: (part: ChatToolPart) => void;
  /** Who is working, for the screen reader's status. @default undefined */
  agentName?: string;
  /** Goes under the steps, inside the fold: the finished turn's helpers (`HelpersBlock`). @default undefined */
  children?: React.ReactNode;
  /** Extra classes on the root. @default undefined */
  className?: string;
}

/**
 * One turn's work: a header (the live bolt, the live step's words swapping as it moves on, a timer
 * from 5 s and a chevron; once settled, the past-tense summary) over its steps (`StepRow`), closed
 * until the line is pressed. The steps come from the parts; one that didn't finish says why.
 *
 * @example
 * <WorkLog parts={message.parts} live={running} startedAt={turn.startedAt}
 *   summary={turn.summary} open={open} onOpenChange={setOpen} />
 */
function WorkLog({
  parts,
  live: liveProp,
  waiting: waitingProp,
  thinking: thinkingProp,
  label,
  summary,
  startedAt,
  workedMs,
  countedAt,
  open: openProp,
  onOpenChange,
  detail = "summary",
  toolIcon,
  renderResult,
  onRetryStep,
  agentName,
  children,
  className,
}: WorkLogProps) {
  // For the header's words; the steps themselves are `WorkSteps`.
  const derived = stepsOf(parts, false, null);
  const steps = derived.map((d) => d.step);
  const asking = parts.some(
    (part) => isToolPart(part) && part.state === "approval-requested",
  );
  const live = liveProp ?? steps.some((s) => s.status === "working");
  const waiting = live && (waitingProp ?? asking);
  const thinking = thinkingProp ?? (steps.length === 0 && !children);
  const current = [...derived]
    .reverse()
    .find((d) => d.step.status === "working");

  // Closed until the person (or the host) opens it: nothing opens by itself.
  const [manual, setManual] = React.useState(false);
  const open = openProp ?? manual;
  const setOpen = (next: boolean) => {
    setManual(next);
    onOpenChange?.(next);
  };

  const thought = notesOf(parts).length > 0;
  let words: React.ReactNode;
  if (!live) words = summary ?? plural(steps.length, "step");
  else if (label != null) words = label;
  else if (waiting) words = "Needs you";
  else if (current) {
    const w = current.part ? wordsOf(current.part) : {};
    words =
      w.doing ??
      [
        current.step.text.live,
        current.part && w.verb ? (w.record?.label ?? w.subject) : null,
      ]
        .filter(Boolean)
        .join(" ");
  } else words = thought ? "Thinking" : "Starting";

  const foldable = steps.length > 0 || thought || Boolean(children);
  const time = live ? (
    <WorkTimer
      startedAt={startedAt}
      workedMs={workedMs}
      countedAt={countedAt}
      running={!waiting}
      aria-hidden="true"
      className="ms-2 shrink-0 leading-5"
    />
  ) : workedMs != null && formatElapsed(workedMs) ? (
    <span
      data-slot="work-timer"
      className="ms-2 shrink-0 text-small leading-5 text-muted-foreground tabular-nums"
    >
      {formatElapsed(workedMs)}
    </span>
  ) : null;
  const ink = !live
    ? "text-foreground/90"
    : waiting
      ? "text-tag-orange-text"
      : undefined;
  const header = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "flex h-5 shrink-0 items-center overflow-hidden transition-[width,opacity,margin] duration-state ease-enter",
          live ? "me-2 w-3.5 opacity-100" : "me-0 w-0 opacity-0",
        )}
      >
        {live ? (
          waiting ? (
            <WaitingRing />
          ) : (
            <StatusGlyph
              state={thinking ? "thinking" : "working"}
              size={14}
              label={null}
            />
          )
        ) : null}
      </span>
      {open ? (
        // Opened, the line shows whole: it wraps instead of being cut.
        <span
          data-slot="work-log-label"
          className={cn(
            "min-w-0 text-start leading-5 wrap-anywhere whitespace-normal",
            live && !waiting && "text-working",
            ink,
          )}
        >
          {words}
        </span>
      ) : (
        <LabelSwap value={words} shimmer={live && !waiting} className={ink} />
      )}
      {time}
      {foldable ? (
        open ? (
          <ChevronUp
            aria-hidden="true"
            className="my-0.75 ms-1 size-3.5 shrink-0 text-muted-foreground"
          />
        ) : (
          <ChevronDown
            aria-hidden="true"
            className="my-0.75 ms-1 size-3.5 shrink-0 text-muted-foreground"
          />
        )
      ) : null}
    </>
  );

  return (
    <div
      data-slot="work-log"
      data-state={live ? (waiting ? "waiting" : "working") : "done"}
      className={cn("min-w-0", className)}
    >
      {foldable ? (
        <Button
          variant="ghost"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          data-slot="work-log-header"
          className="h-auto min-h-7 max-w-full items-start justify-start gap-0 border-0 px-0 py-1 text-sm font-normal hover:bg-transparent hover:bg-none aria-expanded:bg-transparent"
        >
          {header}
        </Button>
      ) : (
        <div
          data-slot="work-log-header"
          className="flex min-h-7 max-w-full items-start py-1 text-sm"
        >
          {header}
        </div>
      )}
      {/* The words, for a screen reader: polite, and never the ticking timer. */}
      {live ? (
        <span role="status" className="sr-only">
          {agentName ? `${agentName} is working: ` : null}
          {words}
        </span>
      ) : null}
      {foldable ? (
        <Collapsible open={open}>
          <CollapsibleContent data-slot="work-log-steps" className="min-w-0">
            <div className="pt-2">
              <WorkSteps
                parts={parts}
                detail={detail}
                toolIcon={toolIcon}
                renderResult={renderResult}
                onRetryStep={onRetryStep}
              />
              {children}
            </div>
          </CollapsibleContent>
        </Collapsible>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- the streamed answer */

/** Props accepted by `StreamText`. */
export interface StreamTextProps extends Omit<
  React.ComponentProps<"p">,
  "children"
> {
  /** The answer so far: words (a string) or a list of words and whole units (a record chip, a figure). */
  children: string | readonly React.ReactNode[];
  /** Still streaming: new words sharpen in, and the paragraph keeps its one line. @default false */
  streaming?: boolean;
}

/**
 * The answer as it streams: each new word (or whole unit, like a record chip) sharpens from a soft
 * blur (`motion-swap` on the stream-word duration; a fade only under reduced motion). The paragraph
 * reserves a line before the first word, and takes `text-wrap: pretty` only once it completes, so
 * lines never re-break while the reader follows them.
 *
 * @example
 * <StreamText streaming={part.state === "streaming"}>{part.text}</StreamText>
 */
function StreamText({
  children,
  streaming = false,
  className,
  ...props
}: StreamTextProps) {
  const tokens: React.ReactNode[] = (
    typeof children === "string" ? [children] : children
  ).flatMap((token) =>
    typeof token === "string" ? token.split(/\s+/).filter(Boolean) : [token],
  );
  return (
    <p
      data-slot="stream-text"
      data-streaming={streaming ? "" : undefined}
      className={cn("min-h-lh", !streaming && "text-pretty", className)}
      {...props}
    >
      {tokens.map((token, index) => {
        const next = tokens[index + 1];
        const gap =
          next != null &&
          !(typeof next === "string" && /^[,.;:!?)]/.test(next));
        return (
          <span
            key={index}
            className={cn(
              streaming &&
                "motion-swap [animation-duration:var(--duration-stream-word)]",
            )}
          >
            {token}
            {gap ? " " : null}
          </span>
        );
      })}
    </p>
  );
}

/**
 * A call's input as this reader may see it: first its plain JSON form (one `JSON.parse(
 * JSON.stringify(…))`, so every `toJSON`, getter, function and odd prototype is settled once and a
 * cycle is refused), then every string and every key in that plain data through
 * `markdownAsShown`, so a restricted mention reads "Restricted <noun>" with an opaque id. Display
 * only: the host's operations keep `part.input` as it was.
 */
function shownInput(
  value: unknown,
  resolver: InlineChipResolver | null,
): unknown {
  if (typeof value === "string") return markdownAsShown(value, resolver);
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (let index = 0; index < value.length; index++)
      out.push(shownInput(value[index], resolver));
    return out;
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    // Own data properties only: a "__proto__" key from the JSON stays a key, never a prototype.
    for (const key of Object.keys(value))
      Object.defineProperty(out, markdownAsShown(key, resolver), {
        value: shownInput((value as Record<string, unknown>)[key], resolver),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    return out;
  }
  return value;
}

function inputText(
  input: unknown,
  resolver: InlineChipResolver | null,
): string | null {
  if (input == null) return null;
  try {
    if (typeof input === "string") return markdownAsShown(input, resolver);
    // Plain data only from here on: what prints is what was checked.
    const plain: unknown = JSON.parse(JSON.stringify(input) ?? "null");
    const shown = shownInput(plain, resolver);
    if (typeof shown === "string") return shown;
    return JSON.stringify(shown, null, 2);
  } catch {
    // A cycle (or a value JSON can't print) shows no input.
    return null;
  }
}

/** Props accepted by `ErrorRow`. */
export interface ChatNoticeRowProps {
  /** What happened, in plain words: "Couldn't finish: Google refused the slide update." */
  words: React.ReactNode;
  /** What was and wasn't changed: "Nothing else was changed." @default undefined */
  changed?: React.ReactNode;
  /** The one thing to do next: "Try again". @default undefined */
  action?: { label: string; onClick: () => void };
  /** Extra classes on the row. @default undefined */
  className?: string;
}

/**
 * A turn that couldn't finish: a red dot, one sentence, what was and wasn't changed in muted words,
 * and at most one button under them. Never a red fill.
 *
 * @example
 * <ErrorRow words="Couldn't finish: Google refused the slide update." changed="Nothing else was changed."
 *   action={{ label: "Try again", onClick: retry }} />
 */
function ErrorRow({ words, changed, action, className }: ChatNoticeRowProps) {
  return (
    <div
      data-slot="error-row"
      className={cn("flex min-w-0 items-start gap-2.5 text-sm", className)}
    >
      <span className="grid h-lh w-4 shrink-0 place-items-center">
        <Circle
          aria-hidden="true"
          className="size-2 fill-current stroke-none text-destructive"
        />
      </span>
      <div className="min-w-0">
        <p>{words}</p>
        {changed ? <p className="text-muted-foreground">{changed}</p> : null}
        {action ? (
          <Button
            variant="outline"
            size="sm"
            onClick={action.onClick}
            className="mt-2.5"
          >
            {action.label}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export {
  WorkLog,
  WorkSteps,
  WorkTimer,
  StepRow,
  StepError,
  StreamText,
  ErrorRow,
  formatElapsed,
  isSubagentPart,
  isToolPart,
  isToolRunning,
  isWorkPart,
  toolNameOf,
  wordsOf,
};
