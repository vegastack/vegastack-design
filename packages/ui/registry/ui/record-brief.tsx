// @vegastack record-brief@0.205.10 sha256-52ijQOn20cSAzdJPGPyvn6u7k/SKczdGecY2xvGlHpU=

"use client";

import * as React from "react";
import { RefreshCw, X } from "lucide-react";
import { cn } from "@vegastack/design";
import { MENTION_LINK_SOURCE } from "@/lib/text-edit-grammar";

import { Button } from "@/components/ui/button";
import { MarkdownCitationMarker } from "@/components/ui/markdown-citation";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { RelativeTime } from "@/components/ui/relative-time";
import { AgentActivityMark } from "@/components/ui/agent-activity";
import { useShownText } from "@/components/ui/inline-chip";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ------------------------------------------------------------------------------------------------
 * RecordBrief — the record's one question answered first (L20, API-51): two calm sentences in
 * Geist Sans at body size and the normal ink (R3, Regent operator 15-12-2026: AI text reads as
 * ordinary text, never serif) on "where do we stand and what next?", written from the record's
 * activity. It
 * streams in word by word on its first generation (`stream-word`) and is still on every revisit.
 * Under it, one muted line: "Updated 2h ago" and regenerate; then at most two suggested next
 * actions as quiet chips, and, when an agent has just changed the record, one quiet `changes`
 * line with Undo (also on its own, `RecordBriefChangeLine`, for the details panel). It sits on the
 * page with no box: a 2px rule leads it. Sources wait behind the text: numbered citation pills that show on hover or
 * focus and open the source. It never invents a fact — every claim carries a source.
 *
 * States: `loading` (the bolt, two lines' room reserved), `generating` (words arriving),
 * `ready`, `stale` (new activity since; the text stays, regenerate is offered), `failed` (a quiet
 * line and Try again), `none` (nothing renders).
 * ----------------------------------------------------------------------------------------------*/

/** Where the brief is. */
export type RecordBriefState =
  "loading" | "generating" | "ready" | "stale" | "failed" | "none";

/** One source behind the brief, shown as a numbered citation pill. */
export interface RecordBriefSource {
  /** Stable id. */
  id: string;
  /** What it is: "Call with Vikram Rao, 2 Dec". */
  label: string;
  /** What the pill's card shows: a quote, who said it, a link to it. @default the label */
  content?: React.ReactNode;
  /** Opens it in place (plays the recording from there). @default undefined */
  onSelect?: () => void;
}

/** A suggested next action, run with one tap. */
export interface RecordBriefAction {
  /** Stable id. */
  id: string;
  /** Verb and noun: "Draft follow-up", "Prepare site visit". */
  label: string;
  /** A 16px icon. @default undefined */
  icon?: React.ReactNode;
  /** Runs it. */
  onSelect: () => void;
}

/** What an agent just changed on the record, with Undo. */
export interface RecordBriefChanges {
  /** The agent that made the change; its face leads the line. */
  agent: Pick<Person, "name" | "image" | "hue" | "kind" | "face">;
  /** What it did, short: "Sales agent changed 3 fields". */
  summary: React.ReactNode;
  /** The change was undone: the line reads `undoneSummary` and offers Redo. @default false */
  undone?: boolean;
  /** What the line reads once undone. @default "Changes undone" */
  undoneSummary?: React.ReactNode;
  /** Reverses the change. Without it there is no Undo. @default undefined */
  onUndo?: () => void;
  /** Re-applies it after an undo. @default undefined */
  onRedo?: () => void;
  /** Where "See changes" goes: the agent's run, its changes listed. @default undefined */
  changesHref?: string;
  /** Hides the line. Without it there is no ×. @default undefined */
  onDismiss?: () => void;
  /**
   * The agent is still changing the record: the line leads with the working bolt instead of the
   * face (R15, one vocabulary between chat and record), and the face returns when it is done.
   * @default false
   */
  live?: boolean;
}

/** The words `RecordBrief` says. */
export interface RecordBriefLabels {
  /** The region's name. @default "Brief" */
  region: string;
  /** Before the time. @default "Updated" */
  updated: string;
  /** The stale note after the time. @default "New activity since" */
  stale: string;
  /** Regenerate's name. @default "Regenerate brief" */
  regenerate: string;
  /** What loading says. @default "Reading the activity" */
  loading: string;
  /** What a screen reader hears while it writes. @default "Writing the brief" */
  generating: string;
  /** The failed line. @default "Couldn't write the brief." */
  failed: string;
  /** The retry action. @default "Try again" */
  retry: string;
  /** The actions' group name. @default "Suggested next steps" */
  actions: string;
  /** A source pill's name, given its number. @default (n) => `Source ${n}` */
  source: (n: number) => string;
  /** The change line's Undo. @default "Undo" */
  undo: string;
  /** The change line's Redo, after an undo. @default "Redo" */
  redo: string;
  /** The link to the agent's changes. @default "See changes" */
  seeChanges: string;
  /** The ×'s name and tooltip. @default "Dismiss this notice" */
  dismiss: string;
}

const DEFAULT_LABELS: RecordBriefLabels = {
  region: "Brief",
  updated: "Updated",
  stale: "New activity since",
  regenerate: "Regenerate brief",
  loading: "Reading the activity",
  generating: "Writing the brief",
  failed: "Couldn't write the brief.",
  retry: "Try again",
  actions: "Suggested next steps",
  source: (n) => `Source ${n}`,
  undo: "Undo",
  redo: "Redo",
  seeChanges: "See changes",
  dismiss: "Dismiss this notice",
};

/** Props accepted by `RecordBrief`. */
export interface RecordBriefProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "children"
> {
  /** Where the brief is. `none` renders nothing. */
  state: RecordBriefState;
  /**
   * The two sentences: the agent's Markdown, shown as plain text with its mentions as this reader
   * may see them (`useShownText`). While `generating`, pass the text as it arrives: each new word
   * fades in on `stream-word`, and the words already shown stay still; a mention link still
   * arriving waits until it closes. @default ""
   */
  text?: string;
  /** When it was written; shown as "Updated 2h ago". @default undefined */
  updatedAt?: Date | string | number;
  /** Writes it again; shows the regenerate button and, when `failed`, Try again. @default undefined */
  onRegenerate?: () => void;
  /** The sources behind it, as numbered citation pills shown on hover or focus. @default [] */
  sources?: readonly RecordBriefSource[];
  /** Up to two suggested next actions, as quiet chips; more are ignored. @default [] */
  actions?: readonly RecordBriefAction[];
  /** An agent's recent change to the record, as one quiet line with Undo. @default undefined */
  changes?: RecordBriefChanges;
  /** Pin the clock (docs, tests). @default undefined */
  now?: number;
  /** The component's words. @default English */
  labels?: Partial<RecordBriefLabels>;
}

/**
 * A streaming text without a mention link still arriving (`[@Board pl…`): its label shows only once
 * the link closes and can be read as this reader may see it.
 */
function withoutOpenMention(text: string): string {
  if (!text.includes("[@")) return text;
  // Mask every complete mention link (the grammar's own pattern, escapes included), then look for
  // an unescaped `[@` left over: that is a link still arriving, and the text stops before it.
  const masked = text.replace(new RegExp(MENTION_LINK_SOURCE, "g"), (raw) =>
    " ".repeat(raw.length),
  );
  for (
    let at = masked.lastIndexOf("[@");
    at >= 0;
    at = masked.lastIndexOf("[@", at - 1)
  ) {
    let slashes = 0;
    while (masked[at - 1 - slashes] === "\\") slashes++;
    if (slashes % 2 === 0) return text.slice(0, at).trimEnd();
    if (at === 0) break;
  }
  return text;
}

/** The text as words that fade in as they arrive; the ones already shown keep their node. */
function StreamedWords({ text }: { text: string }) {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((part, index) =>
        /^\s+$/.test(part) || part === "" ? (
          part
        ) : (
          <span
            // The index is the word's place in a text that only grows, so a word keeps its node.
            key={index}
            data-slot="record-brief-word"
            className="animate-in duration-(--duration-stream-word) ease-enter fade-in-0"
          >
            {part}
          </span>
        ),
      )}
    </>
  );
}

/**
 * `RecordBrief` — the record's AI brief: two sentences in body text, "Updated …" with regenerate, at most
 * two suggested actions, sources on hover, and an agent's change with Undo. It streams on first
 * generation and is still on revisit.
 *
 * @example
 * <RecordBrief
 *   state="ready"
 *   text="ABC Contractors wants a revised quote for the 24 W downlight before Friday. Ravi's site visit on Thursday is the next step."
 *   updatedAt={brief.at}
 *   onRegenerate={regenerate}
 *   sources={[{ id: "call", label: "Call with Vikram Rao, 2 Dec" }]}
 *   actions={[{ id: "quote", label: "Draft revised quote", onSelect: draftQuote }]}
 *   changes={{ agent: salesAgent, summary: "Sales agent changed 3 fields", onUndo: undo, changesHref: "/agents/runs/42" }}
 * />
 */
export function RecordBrief({
  state,
  text = "",
  updatedAt,
  onRegenerate,
  sources = [],
  actions = [],
  changes,
  now,
  labels: labelsProp,
  className,
  ...props
}: RecordBriefProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const headingId = React.useId();
  const shownText = useShownText();
  if (state === "none") return null;
  // The brief as this reader may see it, in both states; streaming holds back an unclosed mention.
  const briefText = shownText(
    state === "generating" ? withoutOpenMention(text) : text,
  );

  const busy = state === "loading" || state === "generating";
  const shown = actions.slice(0, 2);
  const hasText = text.trim() !== "";

  return (
    <section
      data-slot="record-brief"
      data-state={state}
      aria-labelledby={headingId}
      aria-busy={busy || undefined}
      className={cn(
        "group/record-brief @container/record-brief relative flex min-w-0 flex-col gap-3 ps-4 before:absolute before:inset-y-0 before:start-0 before:w-0.5 before:rounded-full before:bg-info",
        className,
      )}
      {...props}
    >
      <h2 id={headingId} className="sr-only">
        {labels.region}
      </h2>

      {state === "loading" ? (
        // Two lines' room, held while it reads, so nothing moves when the words arrive.
        <p
          data-slot="record-brief-loading"
          className="flex min-h-10 items-start gap-2 text-sm text-muted-foreground"
        >
          {/* R15: reading is thinking — the bolt. */}
          <AgentActivityMark state="thinking" />
          {/* MOT-19: the live words carry the sweep until the brief arrives. */}
          <span className="shimmer-live">{labels.loading}</span>
        </p>
      ) : state === "failed" && !hasText ? (
        <p
          data-slot="record-brief-failed"
          className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground"
        >
          {labels.failed}
          {onRegenerate ? (
            <Button
              variant="link"
              size="xs"
              className="h-auto px-0 text-sm"
              onClick={onRegenerate}
            >
              {labels.retry}
            </Button>
          ) : null}
        </p>
      ) : (
        // Body text (R3): 14px Geist Sans in a ~75-character measure. Two lines' room is held only
        // while the words arrive; a one-line brief then ends where it ends.
        <p
          data-slot="record-brief-text"
          className={cn(
            "max-w-[75ch] text-sm text-pretty wrap-anywhere text-foreground",
            state === "generating" && "min-h-10",
            state === "stale" && "text-foreground/75",
          )}
        >
          {state === "generating" ? (
            <>
              <StreamedWords text={briefText} />{" "}
              {/* R15: writing is working — the bolt, at the end of the words as they arrive. */}
              <AgentActivityMark state="working" className="align-baseline" />
              <span className="sr-only">{labels.generating}</span>
            </>
          ) : (
            briefText
          )}
          {state !== "generating" && sources.length > 0 ? (
            <span
              data-slot="record-brief-sources"
              // Sources wait behind the text: shown while the brief is hovered or holds focus,
              // always on touch, where nothing hovers.
              className="ms-1.5 inline-flex gap-1 align-middle opacity-0 transition-opacity duration-state ease-standard group-hover/record-brief:opacity-100 group-focus-within/record-brief:opacity-100 pointer-coarse:opacity-100"
            >
              {sources.map((source, index) => (
                <MarkdownCitationMarker
                  key={source.id}
                  n={index + 1}
                  label={labels.source(index + 1)}
                  content={source.content ?? source.label}
                  onSelect={source.onSelect}
                />
              ))}
            </span>
          ) : null}
        </p>
      )}

      {state !== "loading" &&
      (updatedAt !== undefined || onRegenerate) &&
      hasText ? (
        <div
          data-slot="record-brief-meta"
          className="-mt-1 flex min-w-0 items-center gap-1 text-xs text-muted-foreground"
        >
          {updatedAt !== undefined ? (
            <span className="min-w-0 truncate">
              {labels.updated}{" "}
              <RelativeTime date={updatedAt} mode="ago" now={now} />
              {state === "stale" ? ` · ${labels.stale}` : null}
              {state === "failed" ? ` · ${labels.failed}` : null}
            </span>
          ) : null}
          {onRegenerate && state !== "generating" ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={labels.regenerate}
                    data-slot="record-brief-regenerate"
                    onClick={onRegenerate}
                  />
                }
              >
                <RefreshCw aria-hidden />
              </TooltipTrigger>
              <TooltipContent>{labels.regenerate}</TooltipContent>
            </Tooltip>
          ) : null}
        </div>
      ) : null}

      {shown.length > 0 && !busy ? (
        <div
          role="group"
          aria-label={labels.actions}
          data-slot="record-brief-actions"
          className="flex flex-wrap gap-2"
        >
          {shown.map((action) => (
            <Button
              key={action.id}
              variant="secondary"
              size="sm"
              shape="pill"
              data-slot="record-brief-action"
              onClick={action.onSelect}
            >
              {action.icon}
              {action.label}
            </Button>
          ))}
        </div>
      ) : null}

      {changes ? (
        <RecordBriefChangeLine changes={changes} labels={labels} />
      ) : null}
    </section>
  );
}

/** Props accepted by `RecordBriefChangeLine`. */
export interface RecordBriefChangeLineProps extends React.ComponentProps<"div"> {
  /** What the agent changed, and how to undo it. */
  changes: RecordBriefChanges;
  /** The line's words. @default English */
  labels?: Partial<RecordBriefLabels>;
}

/**
 * `RecordBriefChangeLine` — an agent's change to the record as a one-line notice: its face, what it
 * did, Undo or Redo, See changes, ×. `RecordBrief` draws it from `changes`; use it on its own above
 * a record's properties in the details panel.
 *
 * @example
 * <RecordBriefChangeLine changes={{ agent: salesAgent, summary: "Sales agent filled 3 fields", onUndo: undo }} />
 */
export function RecordBriefChangeLine({
  changes,
  labels: labelsProp,
  className,
  ...props
}: RecordBriefChangeLineProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const {
    agent,
    summary,
    undone = false,
    undoneSummary = "Changes undone",
    onUndo,
    onRedo,
    changesHref,
    onDismiss,
    live = false,
  } = changes;
  const reverse = undone ? onRedo : onUndo;
  return (
    <div
      data-slot="record-brief-changes"
      data-undone={undone ? "" : undefined}
      className={cn(
        "flex min-h-6 min-w-0 items-start gap-2 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    >
      {/* One line where there is room: the words give way first, the buttons never do. In a narrow
          panel the buttons drop under the words instead of taking theirs. */}
      <span className="flex h-6 min-w-5 shrink-0 items-center justify-center">
        {live ? (
          <AgentActivityMark state="working" />
        ) : (
          <PersonAvatar
            person={{ ...agent, kind: "agent" }}
            size="xs"
            aria-hidden
          />
        )}
      </span>
      <span className="@container flex min-w-0 flex-1">
        <span className="flex min-h-6 min-w-0 flex-1 items-center gap-x-2 @max-xs:flex-wrap">
          <span
            role="status"
            title={!undone && typeof summary === "string" ? summary : undefined}
            // MOT-19: while the agent is still changing the record its words carry the sweep.
            className={cn(
              "min-w-0 truncate",
              live && !undone && "shimmer-live",
            )}
          >
            {undone ? undoneSummary : summary}
          </span>
          {/* The buttons keep 4px of padding and the row pulls back by it, so every word sits 8px
            from the next. */}
          <span className="-ms-1 flex shrink-0 items-center">
            {reverse ? (
              <Button
                variant="ghost"
                size="xs"
                data-slot="record-brief-undo"
                className="px-1 text-foreground"
                onClick={reverse}
              >
                {undone ? labels.redo : labels.undo}
              </Button>
            ) : null}
            {changesHref ? (
              <Button
                variant="ghost"
                size="xs"
                nativeButton={false}
                render={<a href={changesHref} />}
                data-slot="record-brief-see-changes"
                className="px-1"
              >
                {labels.seeChanges}
              </Button>
            ) : null}
          </span>
        </span>
      </span>
      {onDismiss ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={labels.dismiss}
                data-slot="record-brief-dismiss"
                onClick={onDismiss}
              />
            }
          >
            <X aria-hidden />
          </TooltipTrigger>
          <TooltipContent>{labels.dismiss}</TooltipContent>
        </Tooltip>
      ) : null}
    </div>
  );
}
