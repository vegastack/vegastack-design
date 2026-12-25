// @vegastack contributor-row@0.205.10 sha256-JnblMQKmJuZ/yPomrJNREXYqeeDqq0R3VKlBpAo2M68=

"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@vegastack/design";

import type { AgentFaceSpec } from "@/components/ui/agent-face";
import {
  AgentStateBadge,
  faceStateOfAgentState,
  mostUrgentAgentState,
  type AgentState,
} from "@/components/ui/agent-panel";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TruncatedText } from "@/components/ui/truncated-text";

/**
 * The face, loaded on demand (as `PersonAvatar` loads it): its drawing and presets stay out of the
 * first bundle of every page that shows this part. Streaming server rendering still renders it.
 */
const AgentFace = React.lazy(() =>
  import("@/components/ui/agent-face").then((m) => ({ default: m.AgentFace })),
);

/* ------------------------------------------------------------------------------------------------
 * ContributorRow — one Contributor on a task, a person or an agent, so no screen draws its own
 * row. A person: picture, name and remove. An agent: its face, its name, its state, "After
 * <agent>" and Start now while queued, its status line, and remove. ContributorSummary — the
 * task's one line about its agents, the most urgent state's badge first.
 * ----------------------------------------------------------------------------------------------*/

/** Who the row is: a person (their avatar) or an agent (its face). */
export type ContributorWho =
  | {
      kind: "person";
      /** The person's 24px avatar (`PersonAvatar size="xs"`). */
      avatar: React.ReactNode;
      /** Their name (`PersonName`). */
      name: React.ReactNode;
    }
  | {
      kind: "agent";
      /** The agent's face. */
      face: AgentFaceSpec;
      /** Its name alone (`AgentName`), never "for <person>". */
      name: React.ReactNode;
    };

/** Every string `ContributorRow` renders. */
export interface ContributorRowLabels {
  /** A queued row's second line: "After Scout". */
  after: (agent: React.ReactNode) => React.ReactNode;
  /** A queued row's second line when the agent before it isn't named. */
  afterUnknown: string;
  /** The link that runs a queued agent now, alongside. */
  startNow: string;
}

const DEFAULT_ROW_LABELS: ContributorRowLabels = {
  after: (agent) => <>After {agent}</>,
  afterUnknown: "After the agent before it",
  startNow: "Start now",
};

/** Props accepted by `ContributorRow`. */
export interface ContributorRowProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** The person or the agent. */
  who: ContributorWho;
  /** An agent's state; a person's row has none. @default undefined */
  state?: AgentState;
  /** The name of the agent a queued row waits for. @default undefined */
  after?: React.ReactNode;
  /** Run a queued agent now, alongside: Start now shows when queued and set. @default undefined */
  onStartNow?: () => void;
  /**
   * The agent's one line: what it is doing while Working, why it waits while Queued, why it
   * stopped and what to do while Needs you. Truncated, the whole of it in a tooltip.
   * @default undefined
   */
  statusLine?: string;
  /** Remove the Contributor: × shows when set. @default undefined */
  onRemove?: () => void;
  /** The × button's accessible name and tooltip: "Remove Scout". */
  removeLabel: string;
  /** A press in flight: the row is busy and the pressed control shows the loader. @default undefined */
  pending?: "start" | "remove";
  /** Replace any of the strings (`ContributorRowLabels`). @default undefined */
  labels?: Partial<ContributorRowLabels>;
}

/**
 * `ContributorRow` — one Contributor on a task: a 36px row with a person's avatar or an agent's
 * face (24px, showing its state), the name, an agent's `AgentStateBadge`, and × at the end, which
 * shows on hover and focus. A queued agent adds "After <agent>" and Start now under its name, and
 * an agent's status line follows, muted and cut to one line. Read-only without `onRemove` and
 * `onStartNow`.
 *
 * @example
 * <ContributorRow
 *   who={{ kind: "agent", face: scout.face, name: <AgentName agent={scout} /> }}
 *   state="queued"
 *   after={<AgentName agent={atlas} />}
 *   onStartNow={canEdit ? startNow : undefined}
 *   statusLine="Waits for Atlas's draft."
 *   onRemove={canEdit ? remove : undefined}
 *   removeLabel="Remove Scout"
 * />
 *
 * @example
 * <ContributorRow
 *   who={{ kind: "person", avatar: <PersonAvatar person={priya} size="xs" />, name: <PersonName person={priya} /> }}
 *   onRemove={remove}
 *   removeLabel="Remove Priya Raman"
 * />
 * @deprecated Use `PeopleRow` for the Contributors and `AgentActivity` (`agent`, `showName`) for an
 * agent's line. Kept until the Tasks page moves.
 */
export function ContributorRow({
  who,
  state,
  after,
  onStartNow,
  statusLine,
  onRemove,
  removeLabel,
  pending,
  labels: labelsProp,
  className,
  ...props
}: ContributorRowProps) {
  const labels = { ...DEFAULT_ROW_LABELS, ...labelsProp };
  const agent = who.kind === "agent";
  const agentState = agent ? (state ?? "working") : undefined;
  const queued = agentState === "queued";
  const busy = pending !== undefined;
  return (
    <div
      data-slot="contributor-row"
      data-kind={who.kind}
      data-state={agentState}
      aria-busy={busy || undefined}
      className={cn(
        "group/contributor flex min-w-0 flex-col rounded-item px-1.5 hover:bg-state-hover has-focus-visible:bg-state-hover",
        // The lines under the name end 6px above the row's edge.
        (queued || (agent && statusLine)) && "pb-1.5",
        className,
      )}
      {...props}
    >
      <div className="flex min-h-9 min-w-0 items-center gap-2">
        <span
          data-slot="contributor-row-media"
          className="inline-flex size-6 shrink-0 items-center justify-center"
        >
          {who.kind === "agent" ? (
            <React.Suspense fallback={null}>
              <AgentFace
                face={who.face}
                size={24}
                state={faceStateOfAgentState(agentState!)}
                label=""
              />
            </React.Suspense>
          ) : (
            who.avatar
          )}
        </span>
        <span
          data-slot="contributor-row-name"
          className="min-w-0 flex-1 truncate text-sm text-foreground"
        >
          {who.name}
        </span>
        {agentState ? (
          <AgentStateBadge state={agentState} className="text-sm" />
        ) : null}
        {onRemove ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  data-slot="contributor-row-remove"
                  aria-label={removeLabel}
                  disabled={busy}
                  onClick={onRemove}
                  className={cn(
                    "text-muted-foreground",
                    // × shows on hover and focus, and always where there is no hover.
                    pending !== "remove" &&
                      "opacity-0 group-hover/contributor:opacity-100 group-has-focus-visible/contributor:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
                  )}
                />
              }
            >
              {pending === "remove" ? (
                <Spinner aria-hidden role={undefined} aria-label={undefined} />
              ) : (
                <X aria-hidden />
              )}
            </TooltipTrigger>
            <TooltipContent>{removeLabel}</TooltipContent>
          </Tooltip>
        ) : null}
      </div>
      {queued ? (
        <div
          data-slot="contributor-row-queue"
          className="flex min-w-0 items-center gap-2 ps-8 text-xs text-muted-foreground"
        >
          <span className="min-w-0 truncate">
            {after != null ? labels.after(after) : labels.afterUnknown}
          </span>
          {onStartNow ? (
            <Button
              variant="link"
              size="sm"
              data-slot="contributor-row-start"
              disabled={busy}
              onClick={onStartNow}
              className="shrink-0 px-0"
            >
              {pending === "start" ? (
                <Spinner
                  aria-hidden
                  role={undefined}
                  aria-label={undefined}
                  data-icon="inline-start"
                />
              ) : null}
              {labels.startNow}
            </Button>
          ) : null}
        </div>
      ) : null}
      {agent && statusLine ? (
        <TruncatedText
          as="p"
          data-slot="contributor-row-status"
          className="ms-8 min-w-0 text-xs text-muted-foreground"
        >
          {statusLine}
        </TruncatedText>
      ) : null}
    </div>
  );
}

/** How `ContributorSummary` words each state after an agent's name. */
export type ContributorSummaryWords = Record<AgentState, string>;

const DEFAULT_SUMMARY_WORDS: ContributorSummaryWords = {
  queued: "is queued",
  working: "is working",
  "needs-you": "needs you",
  done: "has finished",
};

/** One agent on the task, for `ContributorSummary`. */
export interface ContributorSummaryItem {
  /** The agent's name (`AgentName`). */
  name: React.ReactNode;
  /** Where it stands. */
  state: AgentState;
}

/** Props accepted by `ContributorSummary`. */
export interface ContributorSummaryProps extends Omit<
  React.ComponentPropsWithRef<"p">,
  "children"
> {
  /** The task's agents, in the order the Contributors field lists them. */
  items: readonly ContributorSummaryItem[];
  /** Replace any state's words (`ContributorSummaryWords`). @default undefined */
  words?: Partial<ContributorSummaryWords>;
}

/**
 * `ContributorSummary` — the task's one line about its agents, under the description: the most
 * urgent state's `AgentStateBadge` (`mostUrgentAgentState`) as its icon, then "Scout is working ·
 * Atlas is queued". It renders nothing with fewer than two agents; the caller hides it once the
 * task is Done.
 *
 * @example
 * <ContributorSummary
 *   items={[
 *     { name: <AgentName agent={scout} />, state: "working" },
 *     { name: <AgentName agent={atlas} />, state: "queued" },
 *   ]}
 * />
 * @deprecated Use `PeopleRow` for the Contributors and `AgentActivity` (`agent`, `showName`) for an
 * agent's line. Kept until the Tasks page moves.
 */
export function ContributorSummary({
  items,
  words: wordsProp,
  className,
  ...props
}: ContributorSummaryProps) {
  const lead = mostUrgentAgentState(items.map((item) => item.state));
  if (items.length < 2 || !lead) return null;
  const words = { ...DEFAULT_SUMMARY_WORDS, ...wordsProp };
  return (
    <p
      data-slot="contributor-summary"
      data-state={lead}
      className={cn(
        "flex max-w-full min-w-0 items-center gap-1.5 text-sm text-muted-foreground",
        className,
      )}
      {...props}
    >
      <AgentStateBadge state={lead} iconOnly />
      <span className="min-w-0 truncate">
        {items.map((item, i) => (
          <React.Fragment key={i}>
            {i > 0 ? <span aria-hidden> · </span> : null}
            <span data-slot="contributor-summary-item" data-state={item.state}>
              <span className="text-foreground">{item.name}</span>{" "}
              {words[item.state]}
              {i < items.length - 1 ? <span className="sr-only">,</span> : null}
            </span>
          </React.Fragment>
        ))}
      </span>
    </p>
  );
}
