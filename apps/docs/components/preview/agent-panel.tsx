"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/agent-panel` (dogfoods the registry) → auto-scanned.
import {
  AgentChip,
  AgentPanel,
  AgentSlot,
  AgentStateBadge,
  AgentStateRing,
  type AgentPanelEvent,
  type AgentPanelRun,
  type AgentState,
} from "@/components/ui/agent-panel";
import { PersonAvatar } from "@/components/ui/person-avatar";
import {
  PropertyLabel,
  PropertyList,
  PropertyRow,
  PropertyValue,
} from "@/components/ui/property-list";

const NOW = Date.parse("2026-10-14T10:46:00Z");
const MINUTE = 60_000;

const claude = {
  name: "Claude Code",
  for: "Priya",
  access: "Read & write",
  provider: "claude.ai",
};
const longName = {
  name: "QA agent for the Meridian proposal in Claude Code",
  for: "Priya",
  provider: "Claude Code",
};
const priya = { name: "Priya Raman", hue: "blue" as const };

const latest: AgentPanelEvent[] = [
  {
    id: "m1",
    kind: "message",
    text: "Two prices conflict; using v2",
    at: NOW - 2 * MINUTE,
  },
  {
    id: "c1",
    kind: "change",
    text: "Status → In progress",
    at: NOW - 3 * MINUTE,
  },
];

const runs: AgentPanelRun[] = [
  {
    id: "r1",
    changeCount: 3,
    // An earlier run, finished: the working one isn't in Runs yet, so its "4 min" says once (C22).
    at: NOW - 2 * 60 * MINUTE,
    onView: () => {},
    onUndo: () => {},
  },
];

const noop = () => {};

/** The rail column a record page gives its cards. */
function Rail({ children }: { children: ReactNode }) {
  return <div className="flex w-full max-w-80 flex-col gap-3">{children}</div>;
}

export function agentPanel(): ReactNode {
  // The task page's rail card while the agent works: Stop, steer, reply, undo a run. The page has
  // its own Activity feed, so the card drops Latest and keeps one compact Runs line.
  const [state, setState] = useState<AgentState>("working");
  const [removed, setRemoved] = useState(false);
  const [instructions, setInstructions] = useState(
    "Draft the proposal from M-15.",
  );
  const [events, setEvents] = useState(latest);
  return (
    <Wrapper className="items-start">
      <Rail>
        {removed ? (
          <AgentSlot
            onClick={() => {
              setRemoved(false);
              setState("working");
            }}
          />
        ) : (
          <AgentPanel
            agent={claude}
            state={state}
            now={NOW}
            startedAt={NOW - 4 * MINUTE}
            progress="Reading the 3 linked pages…"
            stoppedBy="Priya"
            finishedAt={NOW}
            changeCount={3}
            instructions={instructions}
            onInstructionsChange={setInstructions}
            latest={events}
            showLatest={false}
            onReply={(text) =>
              setEvents((list) => [
                {
                  id: String(list.length + 1),
                  kind: "message",
                  text: `You: ${text}`,
                  at: NOW,
                },
                ...list,
              ])
            }
            runs={runs}
            runsLayout="line"
            onOpenAgent={noop}
            onChangeAgent={noop}
            onStop={() => setState("needs-you")}
            onRemove={() => setRemoved(true)}
            onDelegateAgain={() => setState("working")}
          />
        )}
      </Rail>
    </Wrapper>
  );
}

export function agentPanelStates(): ReactNode {
  // The four states of the same card: Queued, Working, Needs you with each reason it can carry (a
  // question, an approval, a failure, a missing access, a pause, a stop), Done — and a Done card
  // whose agent was disconnected since.
  return (
    <Wrapper className="grid items-stretch justify-items-center gap-4 md:grid-cols-2 xl:grid-cols-3">
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="queued"
        now={NOW}
        onStop={noop}
        onRemove={noop}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={longName}
        state="queued"
        now={NOW}
        queuedHint="Starts when Claude Code next checks in."
        onStop={noop}
        onRemove={noop}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="needs-you"
        now={NOW}
        question="Which price list — v2 or the client's?"
        choices={[{ value: "v2" }, { value: "client", label: "Client's" }]}
        onAnswer={noop}
        onReply={noop}
        onStop={noop}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="needs-you"
        now={NOW}
        approval="Move 3 tasks to Trash"
        onApprove={noop}
        onDecline={noop}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="needs-you"
        now={NOW}
        error="Couldn't open M-15 — no access."
        onRetry={noop}
        onRemove={noop}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="needs-you"
        now={NOW}
        blockedReason="Its sign-in expired."
        onReconnect={noop}
        onRemove={noop}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="done"
        now={NOW}
        finishedAt={NOW - 2 * 60 * MINUTE}
        durationSeconds={180}
        summary="Proposal drafted in P-42."
        onMarkDone={noop}
        runs={[
          {
            id: "r1",
            changeCount: 12,
            at: NOW - 2 * 60 * MINUTE,
            onView: noop,
            onUndo: noop,
          },
        ]}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="needs-you"
        now={NOW}
        stoppedBy="Priya"
        finishedAt={NOW - 24 * 60 * MINUTE}
        changeCount={12}
        onDelegateAgain={noop}
        runs={[
          {
            id: "r1",
            changeCount: 12,
            at: NOW - 24 * 60 * MINUTE,
            onView: noop,
            onUndo: noop,
            undoDisabledReason: "Edited since — undo the newer changes first",
          },
        ]}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="working"
        now={NOW}
        startedAt={NOW - 45 * MINUTE}
        progress="Checking the prices against v2…"
        onStop={noop}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="needs-you"
        now={NOW}
        pausedReason="Reached its usage limit."
        onResume={noop}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="needs-you"
        now={NOW}
        approval="Wants to share Quotation.xlsx with Acme."
        onReview={noop}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="needs-you"
        now={NOW}
        blockedReason="Can't see Showroom yet."
        onGiveAccess={noop}
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="done"
        now={NOW}
        finishedAt={NOW - 60 * MINUTE}
        summary="Nothing new in Sales East since Friday."
      />
      <AgentPanel
        className="w-full max-w-80"
        agent={claude}
        state="done"
        now={NOW}
        finishedAt={NOW - 7 * 24 * 60 * MINUTE}
        durationSeconds={600}
        summary="Checked the MCP tools end to end; nothing else to do."
        disconnected
        onReconnect={noop}
      />
    </Wrapper>
  );
}

export function agentPanelSection(): ReactNode {
  // The peek's section: the one-line summary in its header, open unless Done.
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="mx-auto flex w-full max-w-160 flex-col gap-3">
        <AgentPanel
          variant="section"
          agent={claude}
          state="working"
          now={NOW}
          startedAt={NOW - 4 * MINUTE}
          progress="Reading the 3 linked pages…"
          instructions="Draft the proposal from M-15."
          onInstructionsChange={noop}
          latest={latest}
          onShowAll={noop}
          onReply={noop}
          runs={runs}
          onStop={noop}
          onOpenAgent={noop}
          onRemove={noop}
        />
        <AgentPanel
          variant="section"
          agent={claude}
          state="needs-you"
          now={NOW}
          question="Which price list — v2 or the client's?"
          choices={[{ value: "v2" }, { value: "client", label: "Client's" }]}
          onAnswer={noop}
          onReply={noop}
        />
        <AgentPanel
          variant="section"
          agent={claude}
          state="done"
          now={NOW}
          finishedAt={NOW - 2 * 60 * MINUTE}
          durationSeconds={180}
          summary="Proposal drafted in P-42."
          onMarkDone={noop}
          runs={runs}
        />
      </div>
    </Wrapper>
  );
}

export function agentPanelSlot(): ReactNode {
  // The Delegate property (one line), its empty ghost and its reason; the peek/phone pill; the
  // state marks and rings for lists and boards.
  return (
    <Wrapper className="grid items-start gap-6 md:grid-cols-2">
      <PropertyList className="w-full max-w-80">
        <PropertyRow>
          <PropertyLabel>Assignee</PropertyLabel>
          <PropertyValue>{priya.name}</PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel>Delegate</PropertyLabel>
          <PropertyValue>
            <AgentSlot agent={claude} state="working" />
          </PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel>Delegate</PropertyLabel>
          <PropertyValue>
            <AgentSlot />
          </PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel>Delegate</PropertyLabel>
          <PropertyValue>
            <AgentSlot disabledReason="Only Priya can delegate — assign it to yourself first" />
          </PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel>Delegate</PropertyLabel>
          <PropertyValue>
            <AgentSlot
              agent={{ name: "Claude Code with a long agent name" }}
              state="needs-you"
            />
          </PropertyValue>
        </PropertyRow>
      </PropertyList>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <AgentChip agent={claude} state="queued" />
          <AgentChip agent={claude} state="working" />
          <AgentChip agent={claude} state="needs-you" />
          <AgentChip agent={claude} state="done" />
          <AgentChip />
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {(["queued", "working", "needs-you", "done"] as const).map(
            (state) => (
              <AgentStateBadge key={state} state={state} />
            ),
          )}
        </div>
        <div className="flex items-center gap-4">
          {(["working", "needs-you"] as const).map((state) => (
            <span key={state} className="flex items-center gap-1">
              <PersonAvatar person={priya} />
              <AgentStateRing state={state}>
                <PersonAvatar person={{ name: "Claude Code", kind: "agent" }} />
              </AgentStateRing>
            </span>
          ))}
        </div>
      </div>
    </Wrapper>
  );
}
