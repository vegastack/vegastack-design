// @vegastack preview-card@0.176.0 sha256-78wUMlJR2dRGYP0tQTORpxOj6mWZrnJaT+4ke2BTAS8=

import * as React from "react";
import { cn } from "@vegastack/design";
import { CheckIcon, CircleAlertIcon } from "lucide-react";

import { AgentActivityMark } from "@/components/ui/agent-activity";
import {
  AgentFace,
  type AgentFaceSpec,
  type FaceState,
} from "@/components/ui/agent-face";
import { mapMentionLinks, mentionLabels } from "@/lib/text-edit-grammar";

/* ------------------------------------------------------------------------------------------------
 * MiniThread — two or three chat turns drawn small for a PreviewCard (L12): a person's ask in a
 * bubble, the agent's face beside its reply, and a tool step between them in Geist Pixel (TYP-22,
 * the machine at work). Real data in, static: the face holds its still pose.
 * ----------------------------------------------------------------------------------------------*/

/** One turn in a `MiniThread`. */
export type MiniThreadTurn =
  | {
      /** A person's message, in a bubble on the right. */
      from: "person";
      /** Their Markdown, shown as plain text (`MiniThreadProps.turns`). */
      text: string;
    }
  | {
      /** The agent's reply, beside its face. */
      from: "agent";
      /** Its Markdown, shown as plain text (`MiniThreadProps.turns`). */
      text: string;
    }
  | {
      /** A tool step ("Searched Gmail · 12 threads"), in Geist Pixel. */
      from: "step";
      /** The step's words, which may quote Markdown, shown as plain text. */
      text: string;
      /** `running` still working · `done` finished · `failed` stuck. @default "done" */
      state?: "running" | "done" | "failed";
    };

/** Props accepted by `MiniThread`. */
export interface MiniThreadProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /**
   * The turns, oldest first; the last three show. Each turn's text is the person's or the agent's
   * Markdown: shown as plain text with each mention as its label and a `restricted:` one as
   * "Restricted <noun>". This part is server-safe (no hooks), so an `InlineChipProvider`'s
   * restrictions don't reach it: a host passes turns already resolved for this reader (on web the
   * server never sends a restricted record's label or real id).
   */
  turns: readonly MiniThreadTurn[];
  /** The agent: its name picks its face when it has none. */
  agent: { name: string; face?: AgentFaceSpec | null };
  /** What the agent's face shows. @default "idle", or "working" while a step runs */
  agentState?: FaceState;
  /** What a screen reader hears. Without it the preview is decorative. @default undefined */
  label?: string;
}

/**
 * `MiniThread` — a person's ask, a tool step and the agent's reply with its face, drawn small.
 * Fits a PreviewCard's preview area; light and dark; static.
 *
 * @example
 * <MiniThread
 *   agent={{ name: "Scout" }}
 *   turns={[
 *     { from: "person", text: "Which invoices are overdue?" },
 *     { from: "step", text: "Searched Xero · 14 invoices" },
 *     { from: "agent", text: "Three are overdue, the oldest by 12 days." },
 *   ]}
 * />
 */
export function MiniThread({
  turns,
  agent,
  agentState,
  label,
  className,
  ref,
  ...props
}: MiniThreadProps) {
  // Each turn as plain words: mentions as their labels, a `restricted:` one by its kind.
  const shown = turns.slice(-3).map((turn) => ({
    ...turn,
    text: mentionLabels(mapMentionLinks(turn.text)),
  }));
  const running = shown.some(
    (turn) => turn.from === "step" && turn.state === "running",
  );
  const state = agentState ?? (running ? "working" : "idle");
  return (
    <div
      ref={ref}
      data-slot="mini-thread"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex size-full min-w-0 flex-col justify-center gap-2 p-3 text-xs select-none",
        className,
      )}
      {...props}
    >
      {shown.map((turn, index) => {
        if (turn.from === "person")
          return (
            <div
              key={index}
              data-slot="mini-thread-person"
              className="line-clamp-2 max-w-[80%] self-end rounded-bubble bg-muted px-3 py-1.5 text-foreground"
            >
              {turn.text}
            </div>
          );
        if (turn.from === "step") {
          const stepState = turn.state ?? "done";
          return (
            <div
              key={index}
              data-slot="mini-thread-step"
              data-state={stepState}
              className={cn(
                // The step's glyph centres in the face's 18px column and its text starts where the
                // reply's does: one glyph column, one text column.
                "flex min-w-0 items-center gap-2 text-muted-foreground",
                // Geist Pixel is the live step's voice only; a settled step reads in Geist Sans.
                stepState === "running" && "font-pixel",
              )}
            >
              <span className="flex size-[18px] shrink-0 items-center justify-center">
                {stepState === "done" ? (
                  <CheckIcon className="size-3 text-check" />
                ) : stepState === "failed" ? (
                  <CircleAlertIcon className="size-3 text-destructive-text" />
                ) : (
                  // R15: a running step is the presence dot, Strike's beat (still under reduced motion).
                  <AgentActivityMark state="working" size="dot" />
                )}
              </span>
              <span
                // MOT-19: a running step's words carry the live sweep.
                className={cn(
                  "truncate",
                  stepState === "running" && "shimmer-live",
                )}
              >
                {turn.text}
              </span>
            </div>
          );
        }
        return (
          <div
            key={index}
            data-slot="mini-thread-agent"
            className="flex min-w-0 items-start gap-2"
          >
            <AgentFace
              face={agent.face}
              name={agent.name}
              state={state}
              size={18}
              ring="var(--canvas)"
              label=""
            />
            <span className="line-clamp-2 min-w-0 pt-px text-foreground">
              {turn.text}
            </span>
          </div>
        );
      })}
    </div>
  );
}
