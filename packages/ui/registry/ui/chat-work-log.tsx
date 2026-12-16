// @vegastack chat-work-log@0.174.0 sha256-4NUVSbDN2mm8BZliGIgfn7ati9+/RHZLQq3PVcyVyjk=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ChatRow } from "@/components/ui/thread-block-rows";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { StatusGlyph, type ChatStatus } from "@/components/ui/status-glyph";
import { AgentActivityMark } from "@/components/ui/agent-activity";
import { TextSpinner } from "@/components/ui/text-spinner";
import {
  markdownAsShown,
  useInlineChipResolver,
  useShownText,
  type InlineChipResolver,
} from "@/components/ui/inline-chip";

/* ------------------------------------------------------------------------------------------------
 * The work of one agent turn, read as sentences (Claude Code's two weights).
 *
 * While the turn runs, ONE line moves: `LiveLine`, the bolt spinner and the current step's words in
 * Geist Pixel (the machine's voice, TYP-22) and a timer. When the answer starts it crossfades into
 * `WorkSummary`, a muted line of the same 28px height, so nothing below it moves. Both open
 * `WorkLog`: a fold of rows that read as a muted verb, the subject in the body ink and muted meta,
 * with the agent's thinking as muted notes.
 *
 * Unindented (polish L4, API-50): rows start on the message's own text column — no rail, no inset.
 * A step's 16px glyph (its connected app's logo, or its state) hangs in the 24px gutter before the
 * column, so the host keeps that gutter free. Each step can carry a `result` under its row (media,
 * a record card), on the same column. A turn whose only work was one quick step shows that step's
 * row instead of a "Worked for 2s · 1 step" summary (`WorkSummary` with `parts`).
 *
 * The parts are the AI SDK's `UIMessage` part shapes, typed structurally here so the registry needs
 * no `ai` dependency: an app's `UIMessage` parts are assignable to `ChatPart`. Every sentence comes
 * from the server (`providerMetadata.vegastack`), so web, phone and Slack say the same words.
 * ----------------------------------------------------------------------------------------------*/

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
  /** The call that started this one (a Subagent's own steps). */
  parentCallId?: string;
  /** Why a step was refused, in words. */
  refusal?: { code: string; words: string };
  /** A `reasoning` part that is the agent narrating rather than thinking. */
  narration?: boolean;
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

/** A clock reading: `0:09`, `1:20`, `1:02:05`. */
function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
}

const sinceMs = (iso: string | undefined, now: number) => {
  const at = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(at) ? Math.max(0, now - at) : 0;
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

/** Props accepted by `ChatClock`. */
export interface ChatClockProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** When the work started (ISO); the clock counts up from it while `running`. @default undefined */
  startedAt?: string;
  /** A fixed reading, for settled work. Ignored while `running` with a `startedAt`. @default undefined */
  ms?: number;
  /** Whether the clock ticks. @default true */
  running?: boolean;
  /**
   * Working time already counted (waits on a person or a limit left out), as of `countedAt`; the
   * clock counts on from it instead of from `startedAt`, so a live reading never runs ahead of the
   * settled one. @default undefined
   */
  workedMs?: number;
  /** When `workedMs` was counted (ISO). @default undefined */
  countedAt?: string;
}

/**
 * A live timer in tabular figures with its width reserved, so the words beside it never move: `0:09`,
 * `1:20`. It ticks once a second and keeps counting under reduced motion.
 *
 * @example
 * <ChatClock startedAt={turn.startedAt} />
 */
function ChatClock({
  startedAt,
  ms,
  running = true,
  workedMs,
  countedAt,
  className,
  ...props
}: ChatClockProps) {
  const counted = workedMs != null && countedAt != null;
  const ticking = running && (counted || startedAt != null);
  const now = useNow(ticking);
  // Without a server count, a paused wall clock holds its last reading rather than dropping to 0.
  const held = React.useRef(0);
  let reading: number;
  if (counted) reading = workedMs + (running ? sinceMs(countedAt, now) : 0);
  else if (ticking) reading = held.current = sinceMs(startedAt, now);
  else reading = ms ?? workedMs ?? held.current;
  return (
    <span
      data-slot="chat-clock"
      // The server can't know the reader's clock; the first client tick corrects it.
      suppressHydrationWarning
      className={cn("inline-block min-w-8 tabular-nums", className)}
      {...props}
    >
      {formatClock(reading)}
    </span>
  );
}

/** A turn is "stuck" after this long with no new event. */
const STUCK_AFTER_MS = 45_000;
/** "Keep waiting" quiets the stuck line for this long. */
const KEEP_WAITING_MS = 5 * 60_000;

/** Props accepted by `LiveLine`. */
export interface LiveLineProps {
  /** The current step, in words: "Searching the web", "Running 4 Subagents". */
  words: React.ReactNode;
  /**
   * Who is working: the screen reader's status ("William is working: Searching the web") and the
   * stuck line ("William is waiting on Xero"). @default undefined
   */
  agentName?: string;
  /** When the turn started (ISO); the timer counts from it. @default undefined */
  startedAt?: string;
  /** Working time so far, as of `countedAt`; the timer counts on from it (see `ChatClock`). @default undefined */
  workedMs?: number;
  /** When `workedMs` was counted (ISO). @default undefined */
  countedAt?: string;
  /** The turn waits on a person or a limit: the timer holds still. @default false */
  paused?: boolean;
  /**
   * How many steps have finished: "· 3 steps" before the timer, the number rising once each time a
   * step lands (`motion-number`). @default undefined
   */
  steps?: number;
  /**
   * No work has started yet ("Thinking") or the turn is paused: the spinner pulses (`waiting`)
   * instead of striking. @default false
   */
  waiting?: boolean;
  /** What the turn waits on, for the stuck line: "4 Subagents", "you". @default undefined */
  waitingOn?: string;
  /** When the turn's last event arrived (ISO); 45s later the stuck line shows. @default undefined */
  lastEventAt?: string;
  /** Forces the stuck line on or off; by default it follows `lastEventAt`. @default undefined */
  stuck?: boolean;
  /** The stuck line's Stop: the composer's Stop. @default undefined */
  onStop?: () => void;
  /** The stuck line's Keep waiting; it also quiets the line for five minutes. @default undefined */
  onKeepWaiting?: () => void;
  /** Whether the work log under the line is open; with `onToggle` the line is its trigger. @default undefined */
  open?: boolean;
  /** Opens or closes the work log. @default undefined */
  onToggle?: () => void;
  /** Extra classes on the root. @default undefined */
  className?: string;
}

/** Counts the changes of `value` after the first render: 0 until it changes, so nothing animates on mount. */
function useBump(value: string | number | null): number {
  const [seen, setSeen] = React.useState(value);
  const [bump, setBump] = React.useState(0);
  if (seen !== value) {
    setSeen(value);
    setBump((b) => b + 1);
  }
  return bump;
}

const LINE =
  "-mx-2 flex h-7 w-fit max-w-[calc(100%+1rem)] min-w-0 items-center gap-2 rounded-item px-2 text-start text-sm text-muted-foreground";

// The summary wraps rather than cut its counts at a phone's width (C16): the line grows, and its
// chevron stays on the first line.
const WRAP = "h-auto min-h-7 items-start py-1 whitespace-normal text-pretty";

function Chevron({ open, className }: { open?: boolean; className?: string }) {
  return (
    <ChevronRight
      aria-hidden="true"
      strokeWidth={1.5}
      data-open={open ? "" : undefined}
      data-icon-tone="muted"
      className={cn(
        "size-3.5 shrink-0 transition-transform duration-state ease-enter data-open:rotate-90 rtl:rotate-180 rtl:data-open:rotate-90",
        className,
      )}
    />
  );
}

/**
 * The turn's one moving thing: the bolt spinner (hung in the 24px gutter, on the steps' icon column),
 * the current step in words and a live timer, in one 28px line. After 45 seconds with no event a second line says what the turn waits on, with Stop
 * and Keep waiting. When the answer starts, swap it for `WorkSummary`: same height, no reflow.
 *
 * @example
 * <LiveLine words="Searching the web" startedAt={turn.startedAt} lastEventAt={turn.lastEventAt}
 *   waitingOn="4 Subagents" onStop={stop} open={open} onToggle={toggle} />
 */
function LiveLine({
  words,
  agentName,
  startedAt,
  workedMs,
  countedAt,
  paused = false,
  steps,
  waiting = false,
  waitingOn,
  lastEventAt,
  stuck,
  onStop,
  onKeepWaiting,
  open,
  onToggle,
  className,
}: LiveLineProps) {
  const [quietUntil, setQuietUntil] = React.useState(0);
  const watching =
    (stuck === undefined && lastEventAt != null) || quietUntil > 0;
  const now = useNow(watching);
  const quiet = sinceMs(lastEventAt, now);
  // Keep waiting quiets the line whether it was derived or forced.
  const isStuck =
    (stuck ?? (lastEventAt != null && quiet >= STUCK_AFTER_MS)) &&
    now >= quietUntil;
  // A new step's words fade in once and a landed step's count rises once — never on mount.
  const wordsBump = useBump(typeof words === "string" ? words : null);
  const stepsBump = useBump(steps ?? null);
  const content = (
    <>
      <span
        key={wordsBump}
        data-slot="live-line-words"
        className={cn(
          "min-w-0 truncate font-pixel text-muted-foreground",
          wordsBump > 0 && "animate-in duration-quick ease-enter fade-in-0",
        )}
      >
        {/* MOT-19: the live words ("Thinking", the step's verb) carry the one sweep, on their own
            span so a new step's fade-in never replaces it; a paused turn waits, so its words hold
            still. */}
        {paused ? words : <span className="shimmer-live">{words}</span>}
      </span>
      {steps ? (
        <>
          <span aria-hidden="true">·</span>
          <span data-slot="live-line-steps" className="shrink-0 tabular-nums">
            <span
              key={stepsBump}
              className={cn("inline-block", stepsBump > 0 && "motion-number")}
            >
              {steps}
            </span>
            {steps === 1 ? " step" : " steps"}
          </span>
        </>
      ) : null}
      {startedAt || (workedMs != null && countedAt) ? (
        <>
          <span aria-hidden="true">·</span>
          <ChatClock
            startedAt={startedAt}
            workedMs={workedMs}
            countedAt={countedAt}
            running={!paused}
            aria-hidden="true"
          />
        </>
      ) : null}
      {onToggle ? <Chevron open={open} /> : null}
    </>
  );
  return (
    <div
      data-slot="live-line"
      data-stuck={isStuck ? "" : undefined}
      className={cn("relative flex min-w-0 flex-col", className)}
    >
      {/* Agent presence (COL-32): the bolt is the turn's one presence mark; the words stay muted
          ink (R14: agent text is never presence-coloured). The bolt hangs in the 16px icon column of the gutter, the same column as the steps' glyphs below
          (polish L4), so the words start on the text column. */}
      <span
        aria-hidden="true"
        data-slot="live-line-gutter"
        className="absolute -start-6 top-1.5 flex size-4 items-center justify-center"
      >
        <AgentActivityMark state={waiting ? "thinking" : "working"} />
      </span>
      {onToggle ? (
        <Button
          variant="ghost"
          aria-expanded={open ?? false}
          onClick={onToggle}
          className={cn(
            LINE,
            "border-0 font-normal hover:text-muted-foreground aria-expanded:bg-transparent aria-expanded:text-muted-foreground",
          )}
          data-slot="live-line-trigger"
          data-disclosure=""
        >
          {content}
        </Button>
      ) : (
        <div className={LINE}>{content}</div>
      )}
      {/* The words, for a screen reader: polite, and never the ticking timer. */}
      <span role="status" className="sr-only">
        {agentName ? `${agentName} is working: ` : null}
        {words}
      </span>
      {isStuck ? (
        <div
          data-slot="live-line-stuck"
          className="flex min-h-7 min-w-0 animate-in flex-wrap items-center gap-x-3 gap-y-1 pe-2 text-xs text-muted-foreground duration-quick fade-in-0"
        >
          <span className="min-w-0">
            {/* Human and specific: who waits on what ("Scout is waiting on Xero"). */}
            {waitingOn
              ? agentName
                ? `${agentName} is waiting on ${waitingOn}`
                : `Waiting on ${waitingOn}`
              : "No news for a while"}
            {lastEventAt ? (
              <>
                {" · last step "}
                <span className="tabular-nums">
                  {formatClock(quiet).replace(/^0:/, "")}
                  {quiet < 60_000 ? "s" : ""}
                </span>
                {" ago"}
              </>
            ) : null}
          </span>
          <span className="flex items-center gap-1">
            {onStop ? (
              <Button variant="outline" size="xs" onClick={onStop}>
                Stop
              </Button>
            ) : null}
            <Button
              variant="ghost"
              size="xs"
              onClick={() => {
                setQuietUntil(Date.now() + KEEP_WAITING_MS);
                onKeepWaiting?.();
              }}
            >
              Keep waiting
            </Button>
          </span>
        </div>
      ) : null}
    </div>
  );
}

/** Props accepted by `WorkSummary`. */
export interface WorkSummaryProps {
  /** The settled sentence: "Worked for 41s · searched 3 times, opened 4 sites". */
  summary: React.ReactNode;
  /** Whether the work log is open. */
  open: boolean;
  /** Opens or closes the work log; without it the line is plain text (no log to open). @default undefined */
  onToggle?: () => void;
  /** Fade in: only when it replaces a live line, never on a history load. @default false */
  animate?: boolean;
  /**
   * The turn's parts. With them, a turn whose only work was one quick step (`isTrivialWork`) shows
   * that step's own row — and its `renderResult` — instead of the summary line, so "Worked for 2s
   * · 1 step" never stands over a single search. @default undefined
   */
  parts?: readonly ChatPart[];
  /** The turn's working time, for `isTrivialWork`. @default undefined */
  workedMs?: number;
  /** A step's result under its row, for the single-step case (see `WorkLog`). @default undefined */
  renderResult?: (part: ChatToolPart) => React.ReactNode;
  /** A step's connected-app logo, for the single-step case (see `WorkLog`). @default undefined */
  toolIcon?: (part: ChatToolPart) => React.ReactNode;
  /** Extra classes on the line. @default undefined */
  className?: string;
}

/** A step this quick, alone in its turn, needs no summary line. */
const TRIVIAL_STEP_MS = 3000;

/**
 * Whether a turn's work is one quick step and nothing else: exactly one tool call (no thinking
 * notes), settled without an error or a refusal, in under 3 seconds. Such a turn shows the step's
 * own row instead of a summary line.
 *
 * @example
 * isTrivialWork(message.parts, turn.workedMs) // one 1.2s search → true
 */
function isTrivialWork(parts: readonly ChatPart[], workedMs?: number): boolean {
  const work = parts.filter(isWorkPart);
  if (work.length !== 1 || !isToolPart(work[0]!)) return false;
  const step = work[0] as ChatToolPart;
  if (step.state !== "output-available" || step.preliminary) return false;
  const ms = wordsOf(step).durationMs ?? workedMs;
  return ms != null && ms < TRIVIAL_STEP_MS;
}

/**
 * A turn's settled work as one muted sentence and a chevron, the same 28px as `LiveLine`, which it
 * replaces in place with a quick fade. Something that changed the outcome adds words, never colour.
 *
 * @example
 * <WorkSummary summary="Worked for 41s · searched 3 times, opened 4 sites" open={open} onToggle={toggle} />
 */
function WorkSummary({
  summary,
  open,
  onToggle,
  animate = false,
  parts,
  workedMs,
  renderResult,
  toolIcon,
  className,
}: WorkSummaryProps) {
  if (parts && isTrivialWork(parts, workedMs)) {
    const step = parts.find(isWorkPart) as ChatToolPart;
    return (
      <div
        data-slot="work-summary"
        data-single-step=""
        className={cn(
          "min-w-0",
          animate && "animate-in duration-quick fade-in-0",
          className,
        )}
      >
        <WorkToolRow
          part={step}
          showInput={false}
          icon={toolIcon?.(step)}
          result={renderResult?.(step)}
        />
      </div>
    );
  }
  if (!onToggle)
    return (
      <p
        data-slot="work-summary"
        className={cn(
          LINE,
          WRAP,
          animate && "animate-in duration-quick fade-in-0",
          className,
        )}
      >
        <span className="min-w-0">{summary}</span>
      </p>
    );
  return (
    <Button
      variant="ghost"
      aria-expanded={open}
      onClick={onToggle}
      data-slot="work-summary"
      data-disclosure=""
      className={cn(
        LINE,
        WRAP,
        "border-0 font-normal hover:text-muted-foreground aria-expanded:bg-transparent aria-expanded:text-muted-foreground",
        animate && "animate-in duration-quick fade-in-0",
        className,
      )}
    >
      <span className="min-w-0">{summary}</span>
      {/* On the first line's centre: 14px on a 20px line. */}
      <Chevron open={open} className="mt-0.75" />
    </Button>
  );
}

/**
 * A thought or narration: 14px muted like every step, two lines until opened (when it runs longer
 * than two). The agent's Markdown, shown as plain text with its mentions as this reader may see
 * them (`useShownText`), never a restricted one's stored label or id.
 */
function WorkNote({ text: markdown, clamp }: { text: string; clamp: boolean }) {
  const text = useShownText()(markdown);
  const [open, setOpen] = React.useState(false);
  const [overflows, setOverflows] = React.useState(false);
  // A callback ref: the measured span remounts when the note turns into a button and back.
  const [node, setNode] = React.useState<HTMLSpanElement | null>(null);
  React.useLayoutEffect(() => {
    if (!clamp || !node) return;
    const measure = () => {
      // Measured while clamped; once opened the answer is already known.
      if (node.classList.contains("line-clamp-2"))
        setOverflows(node.scrollHeight > node.clientHeight + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [clamp, text, node]);
  const body = (
    <span
      ref={setNode}
      className={cn("min-w-0", clamp && !open && "line-clamp-2")}
    >
      {text}
    </span>
  );
  if (!clamp || !overflows)
    return (
      <p
        data-slot="work-note"
        className="-mx-2 min-w-0 px-2 py-0.5 text-sm whitespace-pre-line text-muted-foreground"
      >
        {body}
      </p>
    );
  return (
    <Button
      variant="ghost"
      aria-expanded={open}
      onClick={() => setOpen((value) => !value)}
      data-slot="work-note"
      data-disclosure=""
      className="-mx-2 h-auto w-[calc(100%+1rem)] justify-start rounded-item border-0 px-2 py-0.5 text-start text-sm font-normal whitespace-pre-line text-muted-foreground hover:text-muted-foreground aria-expanded:bg-transparent aria-expanded:text-muted-foreground"
    >
      {body}
    </Button>
  );
}

const STATE_WORDS: Partial<Record<ChatToolState, string>> = {
  "input-streaming": "Running",
  "input-available": "Running",
  "approval-requested": "Waiting on you",
  "approval-responded": "Running",
};

/**
 * A call's input as this reader may see it: every string in it (a message body, a note, a
 * description) through `markdownAsShown`, so a restricted mention reads "Restricted <noun>" with
 * an opaque id. Display only: the host's operations keep `part.input` as it was.
 */
function shownInput(
  value: unknown,
  resolver: InlineChipResolver | null,
  seen: WeakSet<object> = new WeakSet(),
): unknown {
  if (typeof value === "string") return markdownAsShown(value, resolver);
  if (value == null || typeof value !== "object") return value;
  // A cycle can't be printed: refused here, so nothing of the original (nor its own `toJSON`)
  // ever reaches `JSON.stringify`. `seen` holds only the objects being walked now (the
  // ancestors): the same object reached twice side by side is no cycle, and each copy is shown
  // redacted.
  if (seen.has(value))
    throw new TypeError("A cyclic tool input can't be shown");
  seen.add(value);
  try {
    // A value with its own JSON form (a Date, an array or object that defines `toJSON`) shows as
    // that form, redacted like any other: what `JSON.stringify` would print is what gets checked.
    // A `toJSON` that hands back the value itself walks its own fields below.
    const toJSON = (value as { toJSON?: unknown }).toJSON;
    if (typeof toJSON === "function") {
      const json: unknown = toJSON.call(value);
      if (json !== value) return shownInput(json, resolver, seen);
    }
    if (Array.isArray(value))
      return value.map((item) => shownInput(item, resolver, seen));
    // Functions print nothing in JSON, and a copied `toJSON` could print the original again: the
    // shown copy holds data only.
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => typeof item !== "function")
        .map(([key, item]) => [key, shownInput(item, resolver, seen)]),
    );
  } finally {
    seen.delete(value);
  }
}

function inputText(
  input: unknown,
  resolver: InlineChipResolver | null,
): string | null {
  if (input == null) return null;
  try {
    // The shown copy carries no `toJSON` of its own, so what prints is what was checked.
    const shown = shownInput(input, resolver);
    if (typeof shown === "string") return shown;
    return JSON.stringify(shown, null, 2);
  } catch {
    return null;
  }
}

/** A step's state, as the glyph in its gutter. */
function stepStatus(part: ChatToolPart): ChatStatus {
  if (part.state === "output-error") return "failed";
  if (part.state === "output-denied") return "skipped";
  if (part.state === "approval-requested") return "needs-you";
  return isToolRunning(part) ? "running" : "done";
}

/**
 * A step's 16px glyph, hung in the 24px gutter before the text column: the connected app's logo
 * when it has one, else its state (a still bolt while it runs). A step that settles while on screen plays `motion-check` once;
 * one loaded from history is still.
 */
function StepGlyph({
  part,
  icon,
}: {
  part: ChatToolPart;
  icon?: React.ReactNode;
}) {
  const status = stepStatus(part);
  const seen = React.useRef(status);
  const settled = seen.current === "running" && status === "done";
  React.useEffect(() => {
    seen.current = status;
  }, [status]);
  return (
    <span
      aria-hidden="true"
      data-slot="work-row-gutter"
      className="absolute -start-6 top-1.5 flex size-4 items-center justify-center [&_svg:not([data-slot=text-spinner-bolt])]:size-4"
    >
      {icon != null ? (
        icon
      ) : status === "running" ? (
        // A running step is the bolt (ICO-8), never a circled glyph — held still: the live line
        // above is the turn's one moving thing (one Strike per turn), so this bolt doesn't spin.
        <TextSpinner
          label=""
          data-slot="work-row-bolt"
          className="text-muted-foreground [&_circle]:animate-none"
        />
      ) : (
        <StatusGlyph
          status={status}
          label={null}
          className={cn("text-muted-foreground", settled && "motion-check")}
        />
      )}
    </span>
  );
}

/**
 * One tool call as a row: its glyph in the gutter, a muted verb, the subject, muted meta, and the
 * step's `result` under it on the same column.
 */
function WorkToolRow({
  part,
  showInput,
  icon,
  result,
}: {
  part: ChatToolPart;
  showInput: boolean;
  icon?: React.ReactNode;
  result?: React.ReactNode;
}) {
  const words = wordsOf(part);
  const name = humanize(toolNameOf(part));
  const chipResolver = useInlineChipResolver();
  let verb = words.verb;
  let meta: React.ReactNode = words.meta;
  if (part.state === "output-error") {
    verb ??= "Couldn't call";
    meta = part.errorText ?? meta;
  } else if (part.state === "output-denied") {
    verb ??= "Didn't";
    meta = words.refusal?.words ?? part.approval?.reason ?? meta;
  } else if (isToolRunning(part) || part.state === "approval-requested") {
    meta = STATE_WORDS[part.state] ?? "Running";
  }
  const input = showInput ? inputText(part.input, chipResolver) : null;
  return (
    <div
      data-slot="work-row"
      data-state={part.state}
      className="relative min-w-0"
    >
      <StepGlyph part={part} icon={icon} />
      <ChatRow
        verb={verb}
        subject={words.subject ?? part.title ?? name}
        meta={meta}
        durationMs={isToolRunning(part) ? undefined : words.durationMs}
      />
      {input ? (
        <pre
          data-slot="work-row-input"
          className="relative -mx-2 mb-1 max-h-40 overflow-auto rounded-block bg-chat-card px-2 py-1 font-mono text-xs whitespace-pre-wrap text-muted-foreground"
        >
          {input}
        </pre>
      ) : null}
      {result != null ? (
        <div data-slot="work-row-result" className="min-w-0 pt-1 pb-2">
          {result}
        </div>
      ) : null}
    </div>
  );
}

/** Props accepted by `WorkLog`. */
export interface WorkLogProps {
  /** The turn's parts; only thoughts and tool calls draw (Subagents have their own block). */
  parts: readonly ChatPart[];
  /** Verbose opens the notes and shows each call's input. @default "summary" */
  detail?: ChatDetail;
  /** Whether the log shows; it opens and closes on the chat motion. @default true */
  open?: boolean;
  /**
   * The logo of the connected app a call used (`ConnectionIcon`), before its verb; `null` for a
   * call of VegaStack's own tools, which shows its state glyph instead. It hangs in the gutter.
   * @default undefined
   */
  toolIcon?: (part: ChatToolPart) => React.ReactNode;
  /**
   * What a step produced, under its row on the text column: `MessageMedia` for images, video and
   * frames, a `RecordCard` for a record it made, a few source chips. Return `null` for none.
   * @default undefined
   */
  renderResult?: (part: ChatToolPart) => React.ReactNode;
  /** Extra classes on the log. @default undefined */
  className?: string;
}

/**
 * The rows of a turn's work on the message's own text column — no rail, no inset: each tool call as
 * a muted verb, the subject in the body ink and muted meta and duration, its 16px glyph (state, or
 * the connected app's logo) in the gutter and its `renderResult` under it; the agent's thinking as
 * 13px muted notes clamped to two lines. Opened by `LiveLine` or `WorkSummary`.
 *
 * @example
 * <WorkSummary summary={turn.summary} parts={message.parts} open={open} onToggle={toggle} />
 * <WorkLog parts={message.parts} detail="normal" open={open}
 *   renderResult={(step) => <MessageMedia items={mediaOf(step)} />} />
 */
function WorkLog({
  parts,
  detail = "summary",
  open = true,
  toolIcon,
  renderResult,
  className,
}: WorkLogProps) {
  const verbose = detail === "verbose";
  const rows = parts.filter(isWorkPart);
  return (
    <Collapsible
      open={open}
      data-slot="work-log-root"
      // The panel clips, so it reaches 32px into the start gutter (the steps' glyphs and the rows'
      // hanging fills) and 8px into the end one, and pads back: the rows stay on the text column.
      className="min-w-0 [&>[data-slot=work-log]]:-ms-8 [&>[data-slot=work-log]]:-me-2 [&>[data-slot=work-log]]:w-[calc(100%+2.5rem)]"
    >
      <CollapsibleContent
        data-slot="work-log"
        className={cn(
          // R10: one size and one colour for every step's text (verb, subject, meta, notes).
          "flex min-w-0 flex-col gap-1 ps-8 pe-2 pt-1 [&_[data-slot=chat-row-meta]]:text-sm [&_[data-slot=chat-row-subject]]:text-muted-foreground",
          className,
        )}
      >
        {rows.map((part, index) =>
          part.type === "reasoning" ? (
            <WorkNote
              key={index}
              text={(part as ChatReasoningPart).text.trim()}
              clamp={!verbose}
            />
          ) : (
            <WorkToolRow
              key={(part as ChatToolPart).toolCallId ?? index}
              part={part as ChatToolPart}
              showInput={verbose}
              icon={toolIcon?.(part as ChatToolPart)}
              result={renderResult?.(part as ChatToolPart)}
            />
          ),
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}

/** Props accepted by `ErrorRow` and `StuckRow`. */
export interface ChatNoticeRowProps {
  /** What happened, in plain words: "Couldn't finish: Google refused the slide update." */
  words: React.ReactNode;
  /** What was and wasn't changed: "Nothing else was changed." @default undefined */
  changed?: React.ReactNode;
  /** The one thing to do next: "Retry this step". @default undefined */
  action?: { label: string; onClick: () => void };
  /** Extra classes on the row. @default undefined */
  className?: string;
}

function NoticeRow({
  kind,
  words,
  changed,
  action,
  className,
}: ChatNoticeRowProps & { kind: "error" | "stuck" }) {
  return (
    <div
      data-slot={kind === "error" ? "error-row" : "stuck-row"}
      className={cn(
        "-mx-2 flex min-w-0 items-start gap-2 px-2 py-1 text-sm",
        className,
      )}
    >
      <StatusGlyph
        status={kind === "error" ? "failed" : "pending"}
        label={null}
        className="mt-0.5 text-muted-foreground"
      />
      <p className="min-w-0 flex-1 text-muted-foreground">
        {words}
        {changed ? (
          <span className="text-muted-foreground"> {changed}</span>
        ) : null}
      </p>
      {action ? (
        <Button
          variant="outline"
          size="xs"
          onClick={action.onClick}
          className="shrink-0"
        >
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}

/**
 * A step or turn that couldn't finish, as a quiet row: a neutral ⚠ glyph (R10: shape, not colour), muted words, what
 * was and wasn't changed, and one action. Never a red fill or a red ✕.
 *
 * @example
 * <ErrorRow words="Couldn't finish: Google refused the slide update." changed="Nothing else was changed."
 *   action={{ label: "Retry this step", onClick: retry }} />
 */
function ErrorRow(props: ChatNoticeRowProps) {
  return <NoticeRow kind="error" {...props} />;
}

/**
 * A turn waiting on something outside it (a limit, a person, a service), as a quiet row with a muted
 * ◌, the words and one action.
 *
 * @example
 * <StuckRow words="Paused: this workspace reached today's limit." action={{ label: "See limits", onClick: open }} />
 */
function StuckRow(props: ChatNoticeRowProps) {
  return <NoticeRow kind="stuck" {...props} />;
}

export {
  ChatClock,
  LiveLine,
  WorkSummary,
  WorkLog,
  ErrorRow,
  StuckRow,
  formatClock,
  isSubagentPart,
  isToolPart,
  isToolRunning,
  isTrivialWork,
  isWorkPart,
  toolNameOf,
  wordsOf,
};
