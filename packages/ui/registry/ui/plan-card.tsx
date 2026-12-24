// @vegastack plan-card@0.198.2 sha256-EOA2pcwpxgUIoENnscdFt2WQ/y5N5C3UgLzxgp0QTPM=

"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CircleX,
  ClipboardList,
  Clock,
  CreditCard,
  Eye,
  MessageSquare,
  Pencil,
  PencilLine,
  Replace,
  Send,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@vegastack/design";

import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { PersonAvatar } from "@/components/ui/person-avatar";
import type { AgentFaceSpec } from "@/components/ui/agent-face";
import { StatusGlyph } from "@/components/ui/status-glyph";
import { Textarea } from "@/components/ui/textarea";
import { useAnnouncer } from "@/components/ui/use-announcer";

/* ------------------------------------------------------------------------------------------------
 * PlanCard — an agent's plan, put to the person before it changes anything: a title and a goal,
 * numbered steps each with what it does (an `EffectPill`) and what it touches, what it assumes,
 * what it won't do, what it will still ask about, and how risky it is. Four answers: Accept ·
 * Accept and allow these in this conversation · Request changes (overall and per step) · Reject. A revised
 * plan marks what changed since the last version. Once answered, the card closes to one line in
 * the same words on every channel ("✓ Plan accepted by Priya · 6 steps").
 *
 * It shares `RequestCard`'s shell (the bordered card, the agent's face, the answers row that
 * stacks in a narrow column, the settled line that is announced when it changes), since a plan is
 * one more question an agent asks before it acts. Every string is the caller's or overridable.
 *
 * Two modes (contract r2-4): `mode="permission"` is the card above, the default while R1's callers
 * move; `mode="thread"` is the plan inside an agent's turn (it was `ChatPlanCard`): a hairline
 * checklist and the pills Approve and run · Approve, ask before changes · Keep planning ▾.
 * ----------------------------------------------------------------------------------------------*/

/* ------------------------------------------------------------------------------------ effects */

/** What a step does: only looks, writes a draft, changes records, sends outside, deletes, spends money. */
export type PlanEffect =
  "read" | "draft" | "change" | "send" | "remove" | "spend";

/** Every effect, least reach first. */
export const PLAN_EFFECTS: readonly PlanEffect[] = [
  "read",
  "draft",
  "change",
  "send",
  "remove",
  "spend",
];

const EFFECT_ICONS: Record<PlanEffect, typeof Eye> = {
  read: Eye,
  draft: PencilLine,
  change: Pencil,
  send: Send,
  remove: Trash2,
  spend: CreditCard,
};

// The hue rises with the reach: reading and drafting are quiet, a change is informational, sending
// and spending warn, removing is destructive. The word always carries the meaning.
const EFFECT_VARIANT: Record<PlanEffect, BadgeVariant> = {
  read: "outline",
  draft: "outline",
  change: "info",
  send: "warning",
  remove: "destructive",
  spend: "warning",
};

/** One step's effect as a small pill: an icon and a word, hued by reach (was `EffectPill`). */
function StepEffect({
  effect,
  iconOnly = false,
  className,
}: {
  effect: PlanEffect;
  iconOnly?: boolean;
  className?: string;
}) {
  const Icon = EFFECT_ICONS[effect];
  return (
    <Badge
      variant={EFFECT_VARIANT[effect]}
      data-slot="plan-card-effect"
      data-effect={effect}
      data-icon-only={iconOnly ? "" : undefined}
      className={cn(
        effect === "read" || effect === "draft"
          ? "text-muted-foreground"
          : undefined,
        iconOnly && "size-5 px-0",
        className,
      )}
    >
      <Icon aria-hidden data-icon={iconOnly ? undefined : "inline-start"} />
      <span className={iconOnly ? "sr-only" : undefined}>{effect}</span>
    </Badge>
  );
}

/** The agent that proposes the plan. */
export interface PlanAgent {
  /** Your stable id for it. */
  id: string;
  /** Its name: "Ops assistant". */
  name: string;
  /** Its face: a preset character in a palette. Same as `Person.face`. @default one picked from its name */
  face?: AgentFaceSpec | null;
}

/** What changed in a step since the previous version. */
export type PlanStepChange = "new" | "changed" | "removed";

/** One step of a plan. */
export interface PlanStep {
  /** A stable key, also passed back with a step comment; the step's position when omitted. */
  id?: string;
  /** The step, imperative and plain: "Move them to Backlog". */
  text: string;
  /** How, in a line or two; shown when the full plan is open. @default undefined */
  detail?: string | null;
  /** What it does to the world. */
  effect: PlanEffect;
  /** What it touches: "12 tasks", "#ops". @default undefined */
  touches?: string | null;
  /** Since the previous version: "New" or "Changed" after the step, struck through when removed. @default undefined */
  change?: PlanStepChange | null;
}

/** How risky the host judged the plan. */
export type PlanRisk = "low" | "medium" | "high";

/** The plan, in words — the same data the web, Slack and the phone draw. */
export interface PlanSpec {
  /** The agent that proposes it. */
  agent: PlanAgent;
  /** Its version, from 1. */
  version: number;
  /** "Clean up overdue tasks in Ops". */
  title: string;
  /** What done looks like. */
  goal: string;
  /** The steps, in order (removed ones included, struck through). */
  steps: readonly PlanStep[];
  /** "Overdue means due date before today." @default undefined */
  assumptions?: readonly string[];
  /** What it won't do. @default undefined */
  outOfScope?: readonly string[];
  /** Open points it will assume if nobody says. @default undefined */
  questions?: readonly string[];
  /** What it will still ask about while working: "1 post to #ops". @default undefined */
  willAsk?: string | null;
  /** How risky. */
  risk: PlanRisk;
  /** Why, in a few words: "changes 12 items, posts to a channel". @default undefined */
  riskReason?: string | null;
  /** v2 and later: what changed, in the agent's words. @default undefined */
  revisionNote?: string | null;
}

/**
 * Where the plan stands. `pending` shows the answers; the rest show one line. `accepted_allowed`
 * is Accept and allow these in this conversation; `replaced` a plan a newer version took over.
 */
export type PlanCardState =
  | "pending"
  | "accepted"
  | "accepted_allowed"
  | "changes_requested"
  | "rejected"
  | "replaced"
  | "expired";

/** A Request changes answer: an overall note and notes on single steps. */
export interface PlanChangeRequest {
  /** The overall note, trimmed; undefined when empty. */
  note?: string;
  /** Notes on single steps, in step order. */
  steps: { index: number; id?: string; note: string }[];
}

/** Every word the card shows, for another language or another voice. */
export interface PlanCardLabels {
  plan: string;
  version: (version: number) => string;
  goal: string;
  assumes: string;
  wontDo: string;
  questions: string;
  willAsk: string;
  risk: string;
  risks: Record<PlanRisk, string>;
  changes: Record<PlanStepChange, string>;
  moreSteps: (count: number) => string;
  fullPlan: string;
  lessPlan: string;
  commentOnStep: (index: number) => string;
  accept: string;
  acceptAndAllow: string;
  requestChanges: string;
  reject: string;
  whatShouldChange: string;
  notePlaceholder: string;
  stepNote: (index: number) => string;
  tip: string;
  sendChanges: string;
  cancel: string;
  showPlan: string;
  hidePlan: string;
  steps: (count: number) => string;
  accepted: (by: string, steps: number) => string;
  acceptedAllowed: (by: string, steps: number) => string;
  changesRequested: (by: string) => string;
  rejected: (by: string) => string;
  replaced: (version: number | null) => string;
  expired: string;
  waiting: (who: string | null) => string;
}

const LABELS: PlanCardLabels = {
  plan: "Plan",
  version: (v) => `v${v}`,
  goal: "Goal:",
  assumes: "Assumes:",
  wontDo: "Won't do:",
  questions: "Open questions:",
  willAsk: "You'll be asked about:",
  risk: "Risk:",
  risks: { low: "Low", medium: "Medium", high: "High" },
  changes: { new: "New", changed: "Changed", removed: "Removed" },
  moreSteps: (n) => `+ ${n} more ${n === 1 ? "step" : "steps"}`,
  fullPlan: "Full plan",
  lessPlan: "Less",
  commentOnStep: (i) => `Comment on step ${i}`,
  accept: "Accept",
  acceptAndAllow: "Accept and allow these in this conversation",
  requestChanges: "Request changes…",
  reject: "Reject",
  whatShouldChange: "What should change?",
  notePlaceholder: "Skip step 4; I'll post it myself.",
  stepNote: (i) => `A note on step ${i}`,
  tip: "Tip: comment on a step with the button beside it.",
  sendChanges: "Send changes",
  cancel: "Cancel",
  showPlan: "Show plan",
  hidePlan: "Hide plan",
  steps: (n) => `${n} ${n === 1 ? "step" : "steps"}`,
  accepted: (by, n) =>
    `Plan accepted${by} · ${n} ${n === 1 ? "step" : "steps"}`,
  acceptedAllowed: (by, n) =>
    `Plan accepted${by} · ${n} ${n === 1 ? "step" : "steps"} · these actions are allowed in this conversation`,
  changesRequested: (by) =>
    by.trim() ? `${by.trim()} asked for changes` : "Changes asked for",
  rejected: (by) => `Plan rejected${by}`,
  replaced: (v) => (v ? `Plan replaced by v${v}` : "Plan replaced"),
  expired: "Plan expired · nobody answered, so nothing was done",
  waiting: (who) =>
    who ? `Waiting for ${who}'s answer` : "Waiting for an answer",
};

const ICON = "size-4 shrink-0";

// COL-25: risk is words, with the ⚠ glyph in the warning ink from medium up — never a coloured dot.
const RISK_TEXT: Record<PlanRisk, string> = {
  low: "text-foreground",
  medium: "text-foreground",
  high: "font-medium text-foreground",
};

/** How many steps show before "+ N more steps". */
const VISIBLE_STEPS = 6;

type Pressed = "accept" | "allow" | "changes" | "reject" | null;

/** Props for `PlanCard mode="permission"`: today's plan request, kept for good (contract r2-4). */
export interface PlanCardPermissionProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "children"
> {
  /** The permission plan card; a call without `mode` is this one until R2, then `mode` is required. @default "permission" */
  mode?: "permission";
  /** The plan, in words. */
  plan: PlanSpec;
  /** Where it stands. @default "pending" */
  state?: PlanCardState;
  /** Who answered: "you" or "Priya". @default null */
  answeredBy?: string | null;
  /** The version that replaced this one, for `replaced`. @default null */
  replacedBy?: number | null;
  /** The settled line in place of the state's own words. @default null */
  statusText?: string | null;
  /** An answer is on its way: the pressed button spins, the rest are disabled. @default false */
  busy?: boolean;
  /** An error under the card: "Couldn't answer. Try again." @default null */
  error?: string | null;
  /** The viewer may answer. Anyone else sees "Waiting for {waitingFor}'s answer". @default true */
  canAnswer?: boolean;
  /** Who it waits for, when the viewer can't answer: "Manoj". @default null */
  waitingFor?: string | null;
  /** Accept: work starts, nothing new is allowed. @default undefined */
  onAccept?: () => void;
  /** Accept and allow the plan's declared actions in this conversation. Without it the button is not offered. @default undefined */
  onAcceptAndAllow?: () => void;
  /** Request changes, with the overall note and any step notes. @default undefined */
  onRequestChanges?: (request: PlanChangeRequest) => void;
  /** Reject the plan. @default undefined */
  onReject?: () => void;
  /** Overrides for any of the card's words. @default undefined */
  labels?: Partial<PlanCardLabels>;
}

function settledLine(
  state: PlanCardState,
  plan: PlanSpec,
  answeredBy: string | null,
  replacedBy: number | null,
  waitingFor: string | null,
  words: PlanCardLabels,
): { text: string; icon: React.ReactNode } {
  const by = answeredBy ? ` by ${answeredBy}` : "";
  const live = plan.steps.filter((s) => s.change !== "removed").length;
  const muted = (Icon: typeof Clock) => (
    <Icon aria-hidden className={cn(ICON, "text-muted-foreground")} />
  );
  switch (state) {
    case "accepted":
      return {
        text: words.accepted(by, live),
        icon: <CircleCheck aria-hidden className={cn(ICON, "text-check")} />,
      };
    case "accepted_allowed":
      return {
        text: words.acceptedAllowed(by, live),
        icon: <CircleCheck aria-hidden className={cn(ICON, "text-check")} />,
      };
    case "changes_requested":
      return {
        text: words.changesRequested(answeredBy ?? ""),
        icon: muted(PencilLine),
      };
    case "rejected":
      return { text: words.rejected(by), icon: muted(CircleX) };
    case "replaced":
      return { text: words.replaced(replacedBy), icon: muted(Replace) };
    case "expired":
      return { text: words.expired, icon: muted(Clock) };
    default:
      return { text: words.waiting(waitingFor), icon: muted(Clock) };
  }
}

/** A short list under a lead word: "Won't do: touch other spaces · email anyone." */
function NoteLine({
  lead,
  items,
  slot,
}: {
  lead: string;
  items: readonly string[] | undefined;
  slot: string;
}) {
  if (!items?.length) return null;
  return (
    <p data-slot={slot} className="min-w-0 wrap-anywhere">
      <span className="text-muted-foreground">{lead}</span> {items.join(" · ")}
    </p>
  );
}

/**
 * The permission plan card — an agent's plan before it acts: the goal, the steps with their effects, what it
 * assumes and won't do, what it will still ask, the risk, and Accept · Accept and allow these in
 * this chat · Request changes · Reject. Accept is the one primary answer: the card shows the whole
 * plan, so the click is informed. Request changes opens a note in place, and each step can take
 * its own. A revised plan marks new and changed steps with the word and strikes removed ones. Answered,
 * the card closes to one line, which is announced when it changes on screen.
 *
 * @example
 * <PlanCard
 *   plan={plan}
 *   state={state}
 *   answeredBy={answeredBy}
 *   busy={pending}
 *   onAccept={() => answer({ kind: "accept" })}
 *   onAcceptAndAllow={() => answer({ kind: "accept", allow: true })}
 *   onRequestChanges={(request) => answer({ kind: "changes", ...request })}
 *   onReject={() => answer({ kind: "reject" })}
 * />
 */
function PermissionPlanCard({
  mode: _mode,
  plan,
  state = "pending",
  answeredBy = null,
  replacedBy = null,
  statusText = null,
  busy = false,
  error = null,
  canAnswer = true,
  waitingFor = null,
  onAccept,
  onAcceptAndAllow,
  onRequestChanges,
  onReject,
  labels,
  className,
  ...props
}: PlanCardPermissionProps) {
  const words = { ...LABELS, ...labels } as PlanCardLabels;
  const titleId = React.useId();
  const noteId = React.useId();
  const [pressed, setPressed] = React.useState<Pressed>(null);
  const [expanded, setExpanded] = React.useState(false);
  const [showSettled, setShowSettled] = React.useState(false);
  const [changing, setChanging] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [stepNotes, setStepNotes] = React.useState<Record<number, string>>({});
  const { announce, Announcer } = useAnnouncer();

  const pending = state === "pending";
  const answering = pending && canAnswer;
  const line = settledLine(
    state,
    plan,
    answeredBy,
    replacedBy,
    waitingFor,
    words,
  );

  // Announce the settled line whenever it changes on screen — never on first paint.
  const outcome = pending ? null : (statusText ?? line.text);
  // When the answer removed the control that had focus, focus moves to Show plan.
  const previous = React.useRef(outcome);
  const toggleRef = React.useRef<HTMLButtonElement | null>(null);
  const answeredHere = React.useRef(false);
  React.useEffect(() => {
    if (previous.current === outcome) return;
    previous.current = outcome;
    if (outcome) {
      setChanging(false);
      announce(outcome);
      // Only after this reader's own answer: a remote answer or an expiry never moves focus.
      const active = document.activeElement;
      if (
        answeredHere.current &&
        (!active || active === document.body || !active.isConnected)
      )
        toggleRef.current?.focus();
      answeredHere.current = false;
    }
  }, [outcome, announce]);

  // A new version starts with no notes: a draft keyed to the old steps would land on the wrong one.
  const [version, setVersion] = React.useState(plan.version);
  if (version !== plan.version) {
    setVersion(plan.version);
    setChanging(false);
    setNote("");
    setStepNotes({});
  }

  // Cancelling the change note returns focus to Request changes.
  const changesRef = React.useRef<HTMLButtonElement | null>(null);
  const [refocus, setRefocus] = React.useState(false);
  React.useEffect(() => {
    if (!refocus || changing) return;
    setRefocus(false);
    changesRef.current?.focus();
  }, [refocus, changing]);

  // A step's comment button opens its note and moves focus into it.
  const [focusStep, setFocusStep] = React.useState<number | null>(null);
  const stepNoteRefs = React.useRef(new Map<number, HTMLTextAreaElement>());
  React.useEffect(() => {
    if (focusStep === null) return;
    stepNoteRefs.current.get(focusStep)?.focus();
    setFocusStep(null);
  }, [focusStep]);

  const press = (which: Exclude<Pressed, null>, run: () => void) => {
    if (busy) return;
    setPressed(which);
    answeredHere.current = true;
    run();
  };
  const loading = (which: Exclude<Pressed, null>) => busy && pressed === which;

  const commenting = answering && !!onRequestChanges;
  const openStepNote = (index: number) => {
    setChanging(true);
    setStepNotes((notes) =>
      index in notes ? notes : { ...notes, [index]: "" },
    );
    // The step might sit past the fold.
    if (index >= VISIBLE_STEPS) setExpanded(true);
    setFocusStep(index);
  };

  const sendChanges = () => {
    if (!onRequestChanges) return;
    const steps = Object.entries(stepNotes)
      .map(([i, text]) => ({ index: Number(i), text: text.trim() }))
      .filter((s) => s.text)
      .sort((a, b) => a.index - b.index)
      .map(({ index, text }) => ({
        index,
        ...(plan.steps[index]?.id ? { id: plan.steps[index]!.id } : {}),
        note: text,
      }));
    const overall = note.trim() || undefined;
    press("changes", () => onRequestChanges({ note: overall, steps }));
  };
  const hasChanges =
    note.trim().length > 0 ||
    Object.values(stepNotes).some((text) => text.trim().length > 0);

  const hidden = plan.steps.length - VISIBLE_STEPS;
  const hasDetail = plan.steps.some((s) => s.detail);
  const showAll = expanded || hidden <= 0;
  const visibleSteps = showAll
    ? plan.steps
    : plan.steps.slice(0, VISIBLE_STEPS);

  const steps = (
    <ol
      data-slot="plan-card-steps"
      aria-label={words.steps(plan.steps.length)}
      className="flex min-w-0 flex-col divide-y divide-border border-y border-border"
    >
      {visibleSteps.map((step, index) => {
        const removed = step.change === "removed";
        const stepNote = stepNotes[index];
        return (
          <li
            key={step.id ?? index}
            data-slot="plan-card-step"
            data-effect={step.effect}
            data-change={step.change ?? undefined}
            className="flex min-w-0 flex-col gap-1 py-2"
          >
            <div className="flex min-w-0 items-start gap-2">
              <span
                aria-hidden
                className="inline-flex h-5 w-4 shrink-0 items-center justify-end text-xs text-muted-foreground tabular-nums"
              >
                {index + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 @md/plan-card:flex-row @md/plan-card:items-start @md/plan-card:gap-2">
                <p
                  className={cn(
                    "flex min-w-0 flex-1 items-start gap-1.5",
                    removed && "text-muted-foreground",
                  )}
                >
                  <span className="sr-only">{`${index + 1}. `}</span>
                  {step.change ? (
                    <span className="sr-only">{`${words.changes[step.change]}: `}</span>
                  ) : null}
                  <span
                    className={cn(
                      "min-w-0 wrap-anywhere",
                      removed && "line-through",
                    )}
                  >
                    {step.text}
                  </span>
                  {step.change === "new" || step.change === "changed" ? (
                    // The word, not a bare dot (C28): "New" or "Changed", muted, on the title's line.
                    <span
                      aria-hidden
                      data-slot="plan-card-step-change"
                      className="shrink-0 pt-0.5 text-xs text-muted-foreground"
                    >
                      {words.changes[step.change]}
                    </span>
                  ) : null}
                </p>
                <div className="flex min-w-0 shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                  {/* Wide: the pill with its word. Narrow: the icon, its word for screen readers. */}
                  <StepEffect
                    effect={step.effect}
                    className="hidden @md/plan-card:inline-flex"
                  />
                  <StepEffect
                    effect={step.effect}
                    iconOnly
                    className="@md/plan-card:hidden"
                  />
                  {step.touches ? (
                    <span className="min-w-0 wrap-anywhere">
                      {step.touches}
                    </span>
                  ) : null}
                </div>
              </div>
              {commenting && !removed ? (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={words.commentOnStep(index + 1)}
                  aria-expanded={stepNote !== undefined}
                  data-slot="plan-card-step-comment"
                  disabled={busy}
                  onClick={() => openStepNote(index)}
                  className="shrink-0"
                >
                  <MessageSquare aria-hidden />
                </Button>
              ) : null}
            </div>
            {showAll && expanded && step.detail ? (
              <p
                data-slot="plan-card-step-detail"
                className="ps-6 text-xs text-muted-foreground wrap-anywhere"
              >
                {step.detail}
              </p>
            ) : null}
            {commenting && changing && stepNote !== undefined ? (
              <div className="ps-6">
                <Textarea
                  ref={(node) => {
                    if (node) stepNoteRefs.current.set(index, node);
                    else stepNoteRefs.current.delete(index);
                  }}
                  data-slot="plan-card-step-note"
                  aria-label={words.stepNote(index + 1)}
                  value={stepNote}
                  onChange={(e) => {
                    const value = e.currentTarget.value;
                    setStepNotes((notes) => ({ ...notes, [index]: value }));
                  }}
                  disabled={busy}
                  className="min-h-14"
                />
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );

  const fold =
    hidden > 0 || hasDetail ? (
      <Button
        variant="ghost"
        size="sm"
        data-slot="plan-card-fold"
        aria-expanded={expanded}
        onClick={() => setExpanded((e) => !e)}
        className="-ms-2 self-start font-normal text-muted-foreground"
      >
        {expanded
          ? words.lessPlan
          : hidden > 0
            ? words.moreSteps(hidden)
            : words.fullPlan}
        <ChevronDown
          aria-hidden
          className={cn("transition-transform", expanded && "rotate-180")}
        />
      </Button>
    ) : null;

  const notes = (
    <div data-slot="plan-card-notes" className="flex min-w-0 flex-col gap-1">
      <NoteLine
        lead={words.assumes}
        items={plan.assumptions}
        slot="plan-card-assumptions"
      />
      <NoteLine
        lead={words.wontDo}
        items={plan.outOfScope}
        slot="plan-card-out-of-scope"
      />
      <NoteLine
        lead={words.questions}
        items={plan.questions}
        slot="plan-card-questions"
      />
      {plan.willAsk ? (
        <p data-slot="plan-card-will-ask" className="min-w-0 wrap-anywhere">
          <span className="text-muted-foreground">{words.willAsk}</span>{" "}
          {plan.willAsk}
        </p>
      ) : null}
      {/* One line of text that wraps as a sentence: the reason never drops to a line of its own. */}
      <p
        data-slot="plan-card-risk"
        data-risk={plan.risk}
        className="min-w-0 wrap-break-word"
      >
        <span className="text-muted-foreground">{words.risk}</span>{" "}
        {plan.risk === "low" ? null : (
          <TriangleAlert
            aria-hidden
            data-icon-tone=""
            className="me-1 inline size-3.5 shrink-0 align-[-0.125em] text-warning-text"
          />
        )}
        <span className={RISK_TEXT[plan.risk]}>{words.risks[plan.risk]}</span>
        {plan.riskReason ? (
          <span className="text-muted-foreground"> — {plan.riskReason}</span>
        ) : null}
      </p>
    </div>
  );

  const full = "w-full @md/plan-card:w-auto";
  const actions = answering ? (
    changing && onRequestChanges ? (
      <div
        data-slot="plan-card-changes"
        className="flex min-w-0 flex-col gap-2"
      >
        <label htmlFor={noteId} className="font-medium">
          {words.whatShouldChange}
        </label>
        <Textarea
          id={noteId}
          placeholder={words.notePlaceholder}
          value={note}
          onChange={(e) => setNote(e.currentTarget.value)}
          disabled={busy}
          autoFocus={focusStep === null}
        />
        <div className="flex flex-col gap-2 @md/plan-card:flex-row @md/plan-card:items-center">
          <span className="text-xs text-muted-foreground @md/plan-card:me-auto">
            {words.tip}
          </span>
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() => {
              setChanging(false);
              setNote("");
              setStepNotes({});
              setRefocus(true);
            }}
            className={full}
          >
            {words.cancel}
          </Button>
          <Button
            variant="default"
            aria-describedby={titleId}
            data-answer="send-changes"
            loading={loading("changes")}
            disabled={!hasChanges || (busy && pressed !== "changes")}
            onClick={sendChanges}
            className={full}
          >
            {words.sendChanges}
          </Button>
        </div>
      </div>
    ) : (
      <div
        data-slot="plan-card-actions"
        className="flex min-w-0 flex-col gap-2 @md/plan-card:flex-row @md/plan-card:flex-wrap @md/plan-card:items-center @md/plan-card:justify-end"
      >
        {onReject ? (
          <Button
            variant="ghost"
            aria-describedby={titleId}
            data-answer="reject"
            loading={loading("reject")}
            disabled={busy && pressed !== "reject"}
            onClick={() => press("reject", onReject)}
            className={full}
          >
            {words.reject}
          </Button>
        ) : null}
        {onRequestChanges ? (
          <Button
            ref={changesRef}
            variant="outline"
            aria-describedby={titleId}
            data-answer="request-changes"
            disabled={busy}
            onClick={() => setChanging(true)}
            className={full}
          >
            {words.requestChanges}
          </Button>
        ) : null}
        {onAcceptAndAllow ? (
          <Button
            variant="outline"
            aria-describedby={titleId}
            data-answer="accept-allow"
            loading={loading("allow")}
            disabled={busy && pressed !== "allow"}
            onClick={() => press("allow", onAcceptAndAllow)}
            className={cn(full, "h-auto min-h-8 py-1.5 whitespace-normal")}
          >
            {words.acceptAndAllow}
          </Button>
        ) : null}
        {onAccept ? (
          <Button
            variant="default"
            aria-describedby={titleId}
            data-answer="accept"
            loading={loading("accept")}
            disabled={busy && pressed !== "accept"}
            onClick={() => press("accept", onAccept)}
            className={full}
          >
            {words.accept}
          </Button>
        ) : null}
      </div>
    )
  ) : (
    <p
      data-slot="plan-card-status"
      // The icon holds the first line (a 20px box); a long status wraps beside it, never under it.
      className="flex min-w-0 items-start gap-1.5"
    >
      <span className="flex h-5 shrink-0 items-center">{line.icon}</span>
      <span className="min-w-0 wrap-anywhere">{statusText ?? line.text}</span>
    </p>
  );

  // Answered or waiting on someone else, the plan itself is one click away.
  const body = pending || showSettled;
  const contentId = React.useId();

  return (
    <section
      data-slot="plan-card"
      data-surface=""
      data-state={state}
      data-risk={plan.risk}
      aria-labelledby={titleId}
      className={cn(
        "@container/plan-card w-full min-w-0 rounded-card bg-card p-4 text-sm text-card-foreground",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-3">
        <div
          data-slot="plan-card-header"
          className="flex min-w-0 items-start gap-2.5"
        >
          <PersonAvatar
            person={{
              name: plan.agent.name,
              face: plan.agent.face,
              kind: "agent",
            }}
            aria-hidden
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p
              data-slot="plan-card-eyebrow"
              className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground"
            >
              <ClipboardList aria-hidden className="size-3.5 shrink-0" />
              <span>
                {words.plan} · {words.version(plan.version)}
              </span>
              <span aria-hidden>·</span>
              <span className="min-w-0 wrap-anywhere">{plan.agent.name}</span>
            </p>
            <p
              id={titleId}
              data-slot="plan-card-title"
              className="font-medium wrap-anywhere"
            >
              {plan.title}
            </p>
          </div>
        </div>
        {body ? (
          <div id={contentId} className="flex min-w-0 flex-col gap-3">
            <p data-slot="plan-card-goal" className="min-w-0 wrap-anywhere">
              <span className="text-muted-foreground">{words.goal}</span>{" "}
              {plan.goal}
            </p>
            {plan.revisionNote && plan.version > 1 ? (
              <p
                data-slot="plan-card-revision"
                className="flex min-w-0 items-start gap-1.5 rounded-block bg-info/10 px-2.5 py-1.5 text-xs text-info-text dark:bg-info/20"
              >
                <PencilLine aria-hidden className="mt-px size-3.5 shrink-0" />
                <span className="min-w-0">{plan.revisionNote}</span>
              </p>
            ) : null}
            <div className="flex min-w-0 flex-col gap-1">
              {steps}
              {fold}
            </div>
            {notes}
          </div>
        ) : null}
        {actions}
        {!pending ? (
          <Button
            ref={toggleRef}
            variant="link"
            size="xs"
            data-slot="plan-card-toggle"
            aria-expanded={showSettled}
            aria-controls={showSettled ? contentId : undefined}
            onClick={() => setShowSettled((s) => !s)}
            className="-mt-1 self-start px-0"
          >
            {showSettled ? words.hidePlan : words.showPlan}
          </Button>
        ) : null}
        {error ? (
          <p role="alert" className="text-xs text-destructive-text">
            {error}
          </p>
        ) : null}
      </div>
      <Announcer />
    </section>
  );
}

/* ------------------------------------------------------------------------------------ thread */

/** A plan as the thread contract carries it (the `data-plan` part); `mode="thread"` draws it. */
export type PlanData = {
  /** The plan's id. */
  id: string;
  /** Its version, from 1; "Plan · v2" from the second. */
  version: number;
  /** Where it stands. */
  state:
    | "waiting"
    | "approved"
    | "rejected"
    | "superseded"
    | "changes_requested"
    | "expired";
  /** One line: what the plan does. */
  title: string;
  /** A short goal under the title. */
  goal: string;
  /**
   * Numbered steps; the first 8 show and the rest open. A step may say what it does to the world
   * (`effect`) and what it touches ("12 tasks", "#ops").
   */
  steps: {
    n: number;
    text: string;
    detail?: string;
    subagents?: number;
    effect?: PlanEffect;
    touches?: string;
  }[];
  /** What the run will change ("a new Google Doc", "1 email"). */
  willChange: string[];
  /** What it won't touch ("create tasks", "post in Slack"). */
  wont: string[];
  /** Steps that will still ask, from the permission engine at plan time. */
  needsOk: { step: number; words: string }[];
  /** What changed since the previous version. */
  changedFrom?: {
    version: number;
    added: number[];
    removed: string[];
    edited: number[];
  };
  /** Who answered and how. */
  answer?: { by: string; at: string; mode: "run" | "ask_before_changes" };
};

/** Props for `PlanCard mode="thread"`: a plan inside an agent's turn (was `ChatPlanCard`). */
export interface PlanCardThreadProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "title"
> {
  /** The plan inside an agent's turn. */
  mode: "thread";
  /** The plan, as the thread contract carries it. */
  data: PlanData;
  /**
   * Approves: run it, or run it asking before anything that changes something. Leave all three
   * handlers out for a reader who can't decide: the plan shows read-only, "Waiting for approval".
   * @default undefined
   */
  onApprove?: (mode: "run" | "ask_before_changes") => void | Promise<void>;
  /** Asks for another version, with an optional note (Keep planning…). @default undefined */
  onKeepPlanning?: (note?: string) => void | Promise<void>;
  /** Turns the plan down, with an optional note (Reject…, inside Keep planning ▾). @default undefined */
  onReject?: (note?: string) => void | Promise<void>;
}

/** Props accepted by `PlanCard`: one shape per `mode`. */
export type PlanCardProps = PlanCardPermissionProps | PlanCardThreadProps;

const SHOWN_STEPS = 8;
const SETTLE = "animate-in fade-in-0 duration-state ease-enter";

/** A sentence's end: . ! or ?, then only closing quotes, brackets, spaces or emoji (whole sequences). */
const SENTENCE_END =
  /[.!?](?:[\s"'”’)\]\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}‍️]|[0-9#*]️?⃣)*$/u;

/**
 * A row's items in one line: short phrases as a list ("create tasks, post in Slack and email
 * anyone"); items a model wrote as sentences (one ends with . ! or ?) as sentences, each closed.
 */
function inWords(items: string[]): string {
  if (items.length <= 1) return items.join("");
  const trimmed = items.map((item) => item.trim());
  if (trimmed.some((item) => SENTENCE_END.test(item)))
    return trimmed
      .map((item) => (SENTENCE_END.test(item) ? item : `${item}.`))
      .join(" ");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

/** A step still to run: the dashed ring of the design's checklist. */
function StepMark() {
  return (
    <span
      aria-hidden="true"
      data-slot="plan-card-step-mark"
      className="mt-0.5 grid size-4 shrink-0 place-items-center self-start"
    >
      <span className="size-3.5 rounded-full border border-dashed border-foreground/30" />
    </span>
  );
}

function ThreadStepRow({
  step,
  change,
  asks,
}: {
  step: PlanData["steps"][number];
  change?: "new" | "edited";
  asks: boolean;
}) {
  const meta = [
    step.touches ?? null,
    step.subagents
      ? `${step.subagents} Subagent${step.subagents === 1 ? "" : "s"}`
      : null,
    asks ? "asks first" : null,
    change ?? null,
  ].filter(Boolean);
  const line = (
    <>
      <StepMark />
      <span className="min-w-0 flex-1 text-start text-foreground">
        <span className="sr-only">Step {step.n}: </span>
        {step.text}
      </span>
      {step.effect || meta.length > 0 ? (
        <span
          data-slot="plan-step-meta"
          className="flex shrink-0 items-center gap-1.5 self-start text-xs text-muted-foreground"
        >
          {step.effect ? <StepEffect effect={step.effect} /> : null}
          {meta.length > 0 ? <span>{meta.join(" · ")}</span> : null}
        </span>
      ) : null}
    </>
  );
  if (!step.detail)
    return (
      <li
        data-slot="plan-step"
        data-change={change}
        data-effect={step.effect}
        className="flex min-w-0 items-start gap-2.5 py-1.25"
      >
        {line}
      </li>
    );
  return (
    <li
      data-slot="plan-step"
      data-change={change}
      data-effect={step.effect}
      className="min-w-0"
    >
      <Collapsible>
        <CollapsibleTrigger
          data-disclosure=""
          className="group/plan-step state-layer flex w-full min-w-0 items-start gap-2.5 rounded-item py-1.25 text-sm"
        >
          {line}
          <ChevronRight
            aria-hidden="true"
            strokeWidth={1.5}
            className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform duration-state ease-enter group-data-panel-open/plan-step:rotate-90 rtl:rotate-180 rtl:group-data-panel-open/plan-step:rotate-90"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="ps-6.5 pb-1 text-xs text-muted-foreground">
          {step.detail}
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

/**
 * The plan inside the turn: a transparent card with a hairline (never a slab), its title and
 * version, the goal, the steps as a checklist, then Will change / Won't / Needs your OK as quiet
 * rows.
 */
function ThreadPlan({
  data,
  meta,
  aside,
  showChanges,
  className,
}: {
  data: PlanData;
  meta: string;
  aside?: React.ReactNode;
  showChanges: boolean;
  className?: string;
}) {
  const [all, setAll] = React.useState(false);
  const steps = all ? data.steps : data.steps.slice(0, SHOWN_STEPS);
  const hidden = data.steps.length - steps.length;
  const changeOf = (n: number): "new" | "edited" | undefined => {
    if (!showChanges || !data.changedFrom) return undefined;
    if (data.changedFrom.added.includes(n)) return "new";
    if (data.changedFrom.edited.includes(n)) return "edited";
    return undefined;
  };
  const asks = new Set(data.needsOk.map((item) => item.step));
  const facts: [string, string][] = [];
  if (data.willChange.length)
    facts.push(["Will change", inWords(data.willChange)]);
  if (data.wont.length) facts.push(["Won't", inWords(data.wont)]);
  if (data.needsOk.length)
    facts.push([
      "Needs your OK",
      data.needsOk
        .map((item) => `step ${item.step} (${item.words})`)
        .join(", "),
    ]);
  return (
    <section
      data-slot="plan-card-plan"
      aria-label={data.title}
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-card border border-chat-hairline px-3.5 py-2.5 text-sm",
        className,
      )}
    >
      <div
        data-slot="plan-card-header"
        className="flex min-w-0 items-start gap-2"
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <p data-slot="plan-card-title" className="font-medium wrap-anywhere">
            {data.title}
          </p>
          <p data-slot="plan-goal" className="text-muted-foreground">
            {data.goal}
          </p>
        </div>
        <span
          data-slot="plan-card-meta"
          className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground"
        >
          <span className="py-0.5">{meta}</span>
          {aside}
        </span>
      </div>
      <ol data-slot="plan-steps" className="flex min-w-0 flex-col">
        {steps.map((step) => (
          <ThreadStepRow
            key={step.n}
            step={step}
            change={changeOf(step.n)}
            asks={asks.has(step.n)}
          />
        ))}
      </ol>
      {hidden > 0 || all ? (
        <Button
          size="xs"
          variant="ghost"
          className="-ms-2 w-fit text-muted-foreground"
          onClick={() => setAll((open) => !open)}
        >
          {all ? "Show fewer steps" : `Show ${hidden} more`}
        </Button>
      ) : null}
      {showChanges && data.changedFrom?.removed.length ? (
        <p data-slot="plan-removed" className="text-xs text-muted-foreground">
          Removed since v{data.changedFrom.version}:{" "}
          {inWords(data.changedFrom.removed)}
        </p>
      ) : null}
      {facts.length > 0 ? (
        <dl
          data-slot="plan-facts"
          className="grid min-w-0 grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs"
        >
          {facts.map(([label, words]) => (
            <React.Fragment key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 text-foreground">{words}</dd>
            </React.Fragment>
          ))}
        </dl>
      ) : null}
    </section>
  );
}

/** The words a settled plan reads as. */
function planWords(data: PlanData): string {
  const count = `${data.steps.length} step${data.steps.length === 1 ? "" : "s"}`;
  if (data.state === "rejected") return "You didn't approve this plan";
  if (data.state === "superseded")
    return `Replaced by a newer plan · v${data.version}`;
  // Keep planning was asked and no new version has come yet; or no one answered in time.
  if (data.state === "changes_requested")
    return `Changes asked for · v${data.version}`;
  if (data.state === "expired") return `Plan expired · v${data.version}`;
  if (data.state === "waiting") return `Plan waiting for approval · ${count}`;
  const by = data.answer?.by ?? "you";
  // With nothing that needed an OK there was one Approve, and nothing to ask about.
  const mode =
    data.answer?.mode === "ask_before_changes" && data.needsOk.length
      ? " · asks before changes"
      : "";
  return `Plan approved by ${by} · ${count}${mode}`;
}

function ThreadPlanCard(props: PlanCardThreadProps) {
  // A new plan or version starts with its actions free.
  return (
    <ThreadPlanCardBody
      key={`${props.data.id}:${props.data.version}`}
      {...props}
    />
  );
}

function ThreadPlanCardBody({
  mode: _mode,
  data,
  onApprove,
  onKeepPlanning,
  onReject,
  className,
  ...props
}: PlanCardThreadProps) {
  const [changes, setChanges] = React.useState(false);
  const [decided, setDecided] = React.useState(false);
  const deciding = React.useRef(false);
  const [noting, setNoting] = React.useState<"keep" | "reject" | null>(null);
  const [note, setNote] = React.useState("");
  const [shown, setShown] = React.useState(false);

  if (data.state !== "waiting")
    return (
      <div
        data-slot="plan-card"
        data-mode="thread"
        data-state={data.state}
        className={cn("flex min-w-0 flex-col gap-1", SETTLE, className)}
        {...props}
      >
        <div
          data-slot="plan-line"
          data-state={data.state}
          className="-mx-2 flex min-h-7 min-w-0 items-center gap-2 px-2 text-sm text-muted-foreground"
        >
          {data.state === "approved" ? (
            <StatusGlyph status="done" label={null} />
          ) : null}
          <span className="min-w-0 flex-1 truncate">{planWords(data)}</span>
          <Button
            size="xs"
            variant="ghost"
            aria-expanded={shown}
            className="shrink-0 text-muted-foreground"
            onClick={() => setShown((open) => !open)}
          >
            {shown ? "Hide" : "Show"}
            <ChevronRight
              aria-hidden="true"
              data-icon="inline-end"
              strokeWidth={1.5}
              className={cn(
                "transition-transform duration-state ease-enter rtl:rotate-180",
                shown && "rotate-90 rtl:rotate-90",
              )}
            />
          </Button>
        </div>
        {shown ? (
          <ThreadPlan
            className={SETTLE}
            data={data}
            meta={`Plan · v${data.version}`}
            showChanges={false}
          />
        ) : null}
      </div>
    );

  /**
   * One decision per version: the actions hold from the press until the plan's new state (or a new
   * version) replaces the card; a returned promise that rejects lets the person decide again.
   */
  const decide = (run: () => void | Promise<void>) => {
    if (deciding.current) return;
    deciding.current = true;
    setDecided(true);
    void Promise.resolve()
      .then(run)
      .catch(() => {
        deciding.current = false;
        setDecided(false);
      });
  };
  const readOnly = !onApprove && !onKeepPlanning && !onReject;
  const send = () => {
    const text = note.trim() || undefined;
    const kind = noting;
    decide(() =>
      kind === "reject" ? onReject?.(text) : onKeepPlanning?.(text),
    );
    setNoting(null);
    setNote("");
  };
  // A note belongs to the decision it was written for: leaving it drops it.
  const cancelNote = () => {
    setNoting(null);
    setNote("");
  };
  const pill = { size: "sm", shape: "pill" } as const;
  return (
    <div
      data-slot="plan-card"
      data-mode="thread"
      data-state={data.state}
      aria-busy={decided || undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <ThreadPlan
        data={data}
        meta={
          readOnly
            ? `Plan · v${data.version} · Waiting for approval`
            : `Plan · v${data.version}`
        }
        aside={
          data.changedFrom ? (
            <Button
              size="xs"
              variant="ghost"
              aria-expanded={changes}
              className="text-muted-foreground"
              onClick={() => setChanges((open) => !open)}
            >
              Changed
              <ChevronRight
                aria-hidden="true"
                data-icon="inline-end"
                strokeWidth={1.5}
                className={cn(
                  "transition-transform duration-state ease-enter rtl:rotate-180",
                  changes && "rotate-90 rtl:rotate-90",
                )}
              />
            </Button>
          ) : undefined
        }
        showChanges={changes}
      />
      {readOnly ? null : noting ? (
        <div
          data-slot="plan-note"
          className="flex w-full min-w-0 flex-col gap-2"
        >
          <Textarea
            autoFocus
            aria-label={
              noting === "reject"
                ? "Why you're turning it down (optional)"
                : "What to change (optional)"
            }
            placeholder={
              noting === "reject"
                ? "Why you're turning it down (optional)"
                : "What should change? (optional)"
            }
            value={note}
            onChange={(event) => setNote(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                // An input method's Enter confirms its candidate, not the note.
                !event.nativeEvent.isComposing &&
                event.keyCode !== 229
              ) {
                event.preventDefault();
                send();
              }
              if (event.key === "Escape") cancelNote();
            }}
          />
          <div className="flex items-center justify-end gap-2 max-sm:[&>button]:flex-1">
            <Button {...pill} variant="ghost" onClick={cancelNote}>
              Back
            </Button>
            <Button
              {...pill}
              variant="outline"
              disabled={decided}
              onClick={send}
            >
              {noting === "reject" ? "Reject plan" : "Keep planning"}
            </Button>
          </div>
        </div>
      ) : (
        <div
          data-slot="plan-card-actions"
          className="flex min-w-0 flex-wrap items-center justify-end gap-2 max-sm:[&>button]:flex-1"
        >
          {onKeepPlanning || onReject ? (
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger
                render={
                  <Button
                    {...pill}
                    variant="ghost"
                    data-answer="keep-planning"
                    disabled={decided}
                  />
                }
              >
                {onKeepPlanning ? "Keep planning" : "Reject"}
                <ChevronDown
                  aria-hidden="true"
                  data-icon="inline-end"
                  strokeWidth={1.5}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                {onKeepPlanning ? (
                  <DropdownMenuItem onClick={() => setNoting("keep")}>
                    <ItemContent className="gap-0">
                      <ItemTitle className="font-normal">
                        Keep planning…
                      </ItemTitle>
                      <ItemDescription className="text-xs">
                        Tell the agent what to change
                      </ItemDescription>
                    </ItemContent>
                  </DropdownMenuItem>
                ) : null}
                {onReject ? (
                  <DropdownMenuItem onClick={() => setNoting("reject")}>
                    <ItemContent className="gap-0">
                      <ItemTitle className="font-normal">Reject…</ItemTitle>
                      <ItemDescription className="text-xs">
                        Nothing runs
                      </ItemDescription>
                    </ItemContent>
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
          {!onApprove ? null : data.needsOk.length ? (
            <>
              <Button
                {...pill}
                variant="outline"
                data-answer="ask-before-changes"
                disabled={decided}
                onClick={() => decide(() => onApprove("ask_before_changes"))}
              >
                Approve, ask before changes
              </Button>
              <Button
                {...pill}
                data-answer="run"
                disabled={decided}
                onClick={() => decide(() => onApprove("run"))}
              >
                Approve and run
              </Button>
            </>
          ) : (
            // Nothing still asks, so there is nothing to allow: one Approve.
            <Button
              {...pill}
              data-answer="approve"
              disabled={decided}
              onClick={() => decide(() => onApprove("ask_before_changes"))}
            >
              Approve
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------ PlanCard */

/**
 * `PlanCard` — an agent's plan, put to the person before it acts, in one of two modes.
 *
 * `mode="permission"` (the default until R2): the goal, the steps with their effects, what it
 * assumes and won't do, what it will still ask, the risk, and Reject · Request changes (overall and
 * per step) · Accept and allow these in this conversation · Accept; a reader who can't answer
 * (`canAnswer={false}`) sees "Waiting for {waitingFor}'s answer"; answered, it closes to one line
 * that is announced.
 *
 * `mode="thread"` (was `ChatPlanCard`): the plan inside the turn as a hairline checklist, then the
 * pills Keep planning ▾ (Keep planning…, Reject…) · Approve, ask before changes · Approve and run
 * (only when a step needs an OK; else one Approve). One decision per version; without
 * handlers it is read-only ("Waiting for approval"). Settled, it becomes one line that can show the
 * plan again.
 *
 * @example
 * <PlanCard plan={plan} state={state} busy={pending} canAnswer={canAnswer} waitingFor="Manoj"
 *   onAccept={accept} onAcceptAndAllow={acceptAndAllow} onRequestChanges={changes} onReject={reject} />
 *
 * @example
 * <PlanCard mode="thread" data={plan} onApprove={approve} onKeepPlanning={revise} onReject={reject} />
 */
export function PlanCard(props: PlanCardProps) {
  if (props.mode === "thread") return <ThreadPlanCard {...props} />;
  return <PermissionPlanCard {...props} />;
}
