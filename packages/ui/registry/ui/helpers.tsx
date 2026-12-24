// @vegastack helpers@0.196.0 sha256-+kdTqqFSFlnkrfM9r5QBXLQN9r9sc3JQEm2EXaQGIks=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Check, ChevronRight, Circle, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { formatThreadDuration } from "@/components/ui/thread-block-rows";
import { WorkChip } from "@/components/ui/work-chip";
import { StatusGlyph } from "@/components/ui/status-glyph";
import {
  isToolRunning,
  wordsOf,
  type ChatToolPart,
} from "@/components/ui/work-log";

/* ------------------------------------------------------------------------------------------------
 * Helpers: one row each, called by its job ("Marina Bay meetings"), opening in place to its steps.
 *
 * A row says where the helper stands with its mark (the live bolt while it runs, a check once it said
 * its part is done, a red dot when it couldn't finish), then its job, what it does now or what it
 * found, and how long it took. `MessageParts` stands the rows under the live line while one still
 * runs, and folds them into the finished turn's work.
 * ----------------------------------------------------------------------------------------------*/

/** Where one helper stands. */
export type SubagentStatus =
  "running" | "waiting" | "done" | "stopped" | "failed";

/**
 * How a finished helper said its part went: done, partially done, couldn't finish, or `unknown`
 * when its answer didn't say (never shown as done).
 */
export type SubagentOutcome = "done" | "partial" | "couldnt" | "unknown";

/** A helper's preliminary or final output, as the server sends it. */
export interface SubagentOutput {
  /** Its job, which is what the row calls it: "Marina Bay meetings". */
  title?: string;
  status?: SubagentStatus;
  /** What it does now, while it runs: "Comparing with open tasks". */
  now?: string;
  /** What came of it, once done: "3 promises found". */
  result?: string;
  /** Why it stopped or failed, in words: "ran out of steps". */
  reason?: string;
  /** How it said its part went, once `status` is `done`; absent reads as `unknown`, never as done. */
  outcome?: SubagentOutcome;
  /** Why it's partially done or couldn't finish, in its own words (one line). */
  outcomeReason?: string;
  steps?: number;
  durationMs?: number;
  costMicroUsd?: number;
}

/** One helper, read from its tool part. */
export interface SubagentView {
  callId: string;
  title: string;
  status: SubagentStatus;
  /** What it does now, in the server's words. @default undefined */
  now?: string;
  /** What came of it, in the server's words. @default undefined */
  result?: string;
  reason?: string;
  /** How it said its part went, once done. @default undefined */
  outcome?: SubagentOutcome;
  /** Why it's partially done or couldn't finish. @default undefined */
  outcomeReason?: string;
  steps?: number;
  durationMs?: number;
  costMicroUsd?: number;
}

const inputTitle = (input: unknown): string | undefined =>
  input && typeof input === "object" && "title" in input
    ? String((input as { title: unknown }).title)
    : undefined;

/** Reads a helper's tool part into what its row shows. */
function subagentOf(part: ChatToolPart): SubagentView {
  const output = (
    part.output && typeof part.output === "object" ? part.output : {}
  ) as SubagentOutput;
  const words = wordsOf(part);
  let status: SubagentStatus = output.status ?? "running";
  if (part.state === "approval-requested") status = "waiting";
  else if (part.state === "output-error" || part.state === "output-denied")
    status = output.status === "stopped" ? "stopped" : "failed";
  else if (!output.status) status = isToolRunning(part) ? "running" : "done";
  return {
    callId: part.toolCallId,
    title:
      output.title ??
      inputTitle(part.input) ??
      part.title ??
      words.subject ??
      "Helper",
    status,
    now: output.now ?? words.doing,
    result: output.result,
    reason:
      output.reason ??
      (part.state === "output-error" ? part.errorText : undefined) ??
      words.refusal?.words,
    // Only a part said done is done: an answer that didn't say is `unknown`.
    ...(status === "done"
      ? {
          outcome: output.outcome ?? "unknown",
          outcomeReason: output.outcomeReason,
        }
      : {}),
    steps: output.steps,
    durationMs: output.durationMs ?? words.durationMs,
    costMicroUsd: output.costMicroUsd,
  };
}

/** Where a row stands: its mark, the mark's name for a screen reader, and its words. */
function standing(view: SubagentView): {
  mark: "running" | "waiting" | "done" | "stopped" | "failed" | "ended";
  name: string;
  words?: string;
} {
  if (view.status === "running")
    return { mark: "running", name: "Working", words: view.now ?? "Working" };
  if (view.status === "waiting")
    return { mark: "waiting", name: "Waiting", words: "Needs you" };
  if (view.status === "stopped")
    return {
      mark: "stopped",
      name: "Stopped",
      words: view.reason ?? "Stopped",
    };
  if (view.status === "failed" || view.outcome === "couldnt")
    return {
      mark: "failed",
      name: "Didn't finish",
      words: view.reason ?? view.outcomeReason ?? "Didn't finish",
    };
  if (view.outcome === "done")
    return { mark: "done", name: "Done", words: view.result };
  // Partly done, or an answer that didn't say: finished, and never shown as done.
  return view.outcome === "partial"
    ? {
        mark: "ended",
        name: "Partly done",
        words: view.outcomeReason ?? view.result ?? "Partly done",
      }
    : { mark: "ended", name: "Finished", words: view.result ?? "Finished" };
}

const MARK_CLASS = {
  waiting: "size-2 text-tag-orange",
  failed: "size-2 text-destructive",
  stopped: "size-2 text-muted-foreground",
  ended: "size-2 text-muted-foreground",
};

function HelperRow({
  view,
  renderSteps,
}: {
  view: SubagentView;
  renderSteps?: (callId: string) => React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const { mark, name, words } = standing(view);
  const Mark = mark === "stopped" ? Square : Circle;
  const line = (
    <>
      <span className="grid size-4 shrink-0 place-items-center">
        {mark === "done" ? (
          <Check
            aria-hidden="true"
            data-icon-tone=""
            className="size-3.5 text-check"
          />
        ) : mark === "running" ? (
          <StatusGlyph state="working" size={14} label={null} />
        ) : (
          <Mark
            aria-hidden="true"
            data-icon-tone=""
            className={cn("fill-current stroke-none", MARK_CLASS[mark])}
          />
        )}
        <span className="sr-only">{name}</span>
      </span>{" "}
      <span className="max-w-1/2 shrink-0 truncate">{view.title}</span>{" "}
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-small text-muted-foreground",
          mark === "running" && "text-working",
          mark === "waiting" && "text-tag-orange-text",
        )}
      >
        {words === name ? <span aria-hidden="true">{words}</span> : words}
      </span>{" "}
      {view.durationMs != null ? (
        <span className="shrink-0 text-small text-muted-foreground tabular-nums">
          {formatThreadDuration(view.durationMs)}
        </span>
      ) : null}
    </>
  );
  const row =
    "flex min-h-9 w-full min-w-0 items-center justify-start gap-2.5 rounded-item px-2 text-start text-sm font-normal pointer-coarse:min-h-11";
  return (
    <li
      data-slot="helper-row"
      data-status={view.status}
      data-outcome={view.outcome}
      className="min-w-0"
    >
      {renderSteps ? (
        <Collapsible open={open}>
          <Button
            variant="ghost"
            press="none"
            aria-expanded={open}
            data-disclosure=""
            data-slot="helper-open"
            onClick={() => setOpen(!open)}
            className={cn(row, "h-auto border-0 aria-expanded:bg-transparent")}
          >
            {line}
            <ChevronRight
              aria-hidden="true"
              data-icon-tone=""
              className={cn(
                "size-3.5 shrink-0 text-muted-foreground transition-transform duration-state ease-standard rtl:rotate-180",
                open && "rotate-90 rtl:rotate-90",
              )}
            />
          </Button>
          <CollapsibleContent>
            <div className="ps-8.5 pt-1.5 pb-1">{renderSteps(view.callId)}</div>
          </CollapsibleContent>
        </Collapsible>
      ) : (
        <div className={row}>{line}</div>
      )}
    </li>
  );
}

/** Props accepted by `HelpersBlock`. */
export interface HelpersBlockProps {
  /** The turn's helper tool parts, in order. */
  parts: readonly ChatToolPart[];
  /** A helper's own steps (`StepRow`s), drawn under its row once it is opened; without it a row is only words. @default undefined */
  renderSteps?: (callId: string) => React.ReactNode;
  /** Extra classes on the list. @default undefined */
  className?: string;
}

/**
 * A turn's helpers, one row each: where it stands, its job, what it does now or what came of it, and
 * how long it took. A row opens in place to the helper's own steps.
 *
 * @example
 * <HelpersBlock parts={helperParts} renderSteps={(callId) => <HelperSteps callId={callId} />} />
 */
function HelpersBlock({ parts, renderSteps, className }: HelpersBlockProps) {
  if (!parts.length) return null;
  return (
    <ul
      data-slot="helpers-block"
      className={cn("-mx-2 flex min-w-0 flex-col", className)}
    >
      {parts.map((part) => (
        <HelperRow
          key={part.toolCallId}
          view={subagentOf(part)}
          renderSteps={renderSteps}
        />
      ))}
    </ul>
  );
}

/** Props accepted by `BackgroundWork`. */
export interface BackgroundWorkProps {
  /** What the work counts: "7 background commands done, 3 running". */
  label: React.ReactNode;
  /** Live work (or work that partly failed) is a chip; settled work is a muted line. @default false */
  live?: boolean;
  /** Something needs a look (one failed): the chip lifts its words, never a fill. @default false */
  attention?: boolean;
  /** Quiet words after the label ("2m"). @default undefined */
  meta?: React.ReactNode;
  /** Opens the work's details. */
  onOpen: () => void;
  /** Extra classes on the root. @default undefined */
  className?: string;
}

/**
 * Background work in Claude Code's two weights: live or partly failed, a bordered chip (the bolt, "4
 * helpers · 3 done, 1 running ›"); settled, a muted sentence ("Finished 2 background commands, 1
 * failed ›"). Both open the details.
 *
 * @example
 * <BackgroundWork live label="4 helpers · 3 done, 1 running" onOpen={openRail} />
 */
function BackgroundWork({
  label,
  live = false,
  attention = false,
  meta,
  onOpen,
  className,
}: BackgroundWorkProps) {
  if (live || attention)
    return (
      <WorkChip
        icon={
          attention ? (
            <StatusGlyph status="failed" size={14} label={null} />
          ) : (
            <StatusGlyph state="working" size={14} label={null} />
          )
        }
        tone={attention ? "attention" : "default"}
        label={label}
        meta={meta}
        onClick={onOpen}
        className={className}
        data-slot="background-work"
      />
    );
  return (
    <Button
      variant="ghost"
      onClick={onOpen}
      data-slot="background-work"
      className={cn(
        "-mx-2 h-7 w-fit max-w-[calc(100%+1rem)] min-w-0 justify-start gap-1.5 border-0 px-2 text-sm font-normal text-muted-foreground hover:text-muted-foreground",
        className,
      )}
    >
      <span className="min-w-0 truncate">{label}</span>
      {meta != null ? <span className="shrink-0 text-xs">{meta}</span> : null}
      <ChevronRight
        aria-hidden="true"
        strokeWidth={1.5}
        className="size-3.5 shrink-0 rtl:rotate-180"
      />
    </Button>
  );
}

export { HelpersBlock, BackgroundWork, subagentOf };
