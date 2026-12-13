"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/agent-edit-banner` (dogfoods the registry) → auto-scanned.
import { Button } from "@/components/ui/button";
import {
  AgentEditBanner,
  type AgentEditBannerStatus,
} from "@/components/ui/agent-edit-banner";

const NOW = Date.parse("2026-10-14T12:00:00Z");
const MINUTE = 60_000;

const claude = {
  id: "agent-claude",
  name: "Claude",
  forPerson: { id: "manoj", name: "Manoj", email: "manoj@acme.com" },
};

const run = {
  agent: claude,
  changeCount: 3,
  at: NOW - 2 * MINUTE,
  now: NOW,
};

export function agentEditBanner(): ReactNode {
  // The strip under a page's header after an agent edited it. Approve or Undo spins, then the host
  // hides it (the host stores the approval).
  const [status, setStatus] = useState<AgentEditBannerStatus>("idle");
  const [shown, setShown] = useState(true);
  return (
    <Wrapper className="min-h-24 flex-col items-stretch">
      {shown ? (
        <AgentEditBanner
          {...run}
          status={status}
          onViewChanges={() => {}}
          onApprove={() => {
            setStatus("approving");
            setTimeout(() => {
              setShown(false);
              setStatus("idle");
            }, 900);
          }}
          onUndo={() => {
            setStatus("undoing");
            setTimeout(() => {
              setShown(false);
              setStatus("idle");
            }, 900);
          }}
          onDismiss={() => setShown(false)}
        />
      ) : (
        <Button variant="link" onClick={() => setShown(true)}>
          Show the banner again
        </Button>
      )}
    </Wrapper>
  );
}

export function agentEditBannerStates(): ReactNode {
  // Approving, undoing, refused, too old (no Undo or View changes), a read-only viewer (no ✕
  // either), created, and a removed agent.
  return (
    <Wrapper className="flex-col items-stretch">
      <AgentEditBanner
        {...run}
        status="approving"
        onViewChanges={() => {}}
        onApprove={() => {}}
        onUndo={() => {}}
        onDismiss={() => {}}
      />
      <AgentEditBanner
        {...run}
        status="undoing"
        onViewChanges={() => {}}
        onApprove={() => {}}
        onUndo={() => {}}
        onDismiss={() => {}}
      />
      <AgentEditBanner
        {...run}
        status="refused"
        onViewChanges={() => {}}
        onApprove={() => {}}
        onUndo={() => {}}
        onOpenVersions={() => {}}
        onDismiss={() => {}}
      />
      <AgentEditBanner {...run} onDismiss={() => {}} />
      <AgentEditBanner {...run} />
      <AgentEditBanner
        agent={claude}
        kind="created"
        at={NOW - 5 * MINUTE}
        now={NOW}
        onDismiss={() => {}}
      />
      <AgentEditBanner
        {...run}
        agent={{ ...claude, status: "inactive" }}
        onDismiss={() => {}}
      />
    </Wrapper>
  );
}

export function agentEditBannerStacked(): ReactNode {
  // Two banners at most; the second ends with "+N more agents", each listed with its own Approve
  // and Undo.
  return (
    <Wrapper className="flex-col items-stretch">
      <AgentEditBanner
        {...run}
        onViewChanges={() => {}}
        onApprove={() => {}}
        onUndo={() => {}}
        onDismiss={() => {}}
      />
      <AgentEditBanner
        agent={{
          id: "agent-codex",
          name: "Codex",
          forPerson: { id: "priya", name: "Priya" },
        }}
        changeCount={1}
        at={NOW - 12 * MINUTE}
        now={NOW}
        onViewChanges={() => {}}
        onApprove={() => {}}
        onUndo={() => {}}
        onDismiss={() => {}}
        moreAgents={[
          {
            id: "asha",
            agent: {
              id: "agent-claude-asha",
              name: "Claude",
              forPerson: { id: "asha", name: "Asha" },
            },
            changeCount: 2,
            at: NOW - 40 * MINUTE,
            onApprove: () => {},
            onUndo: () => {},
          },
        ]}
      />
    </Wrapper>
  );
}

export function agentEditBannerNarrow(): ReactNode {
  // On a phone the text wraps beside the ✕ and the buttons take their own row.
  return (
    <Wrapper className="flex-col items-stretch">
      <AgentEditBanner
        {...run}
        className="max-w-sm"
        onViewChanges={() => {}}
        onApprove={() => {}}
        onUndo={() => {}}
        onDismiss={() => {}}
      />
    </Wrapper>
  );
}
