"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { AgentCard, AgentName, type Agent } from "@/components/ui/agent-name";
import { type Person } from "@/components/ui/person-avatar";

const ASHA: Person = {
  id: "u1",
  name: "Asha Rao",
  email: "asha@acme.com",
  hue: "blue",
  groups: [{ id: "g1", name: "Sales" }],
};
const MANOJ: Person = {
  id: "u2",
  name: "Manoj Kumar",
  email: "manoj@acme.com",
  image: "/preview/avatar-2.svg",
};

const SCOUT: Agent = {
  id: "a1",
  name: "Scout",
  face: { v: 1, preset: "squish", palette: "violet" },
  status: "active",
  description: "Finds follow-ups in your meetings and files them as tasks",
  maintainers: [ASHA, MANOJ],
  canOpen: true,
  href: "#agent-scout",
};
const RELAY: Agent = {
  id: "a2",
  name: "Relay",
  face: { v: 1, preset: "orbit", palette: "ink" },
  status: "removed",
};
const DRAFTER: Agent = {
  id: null,
  name: "Drafter",
  face: { v: 1, preset: "moonbox", palette: "blue" },
  status: "active",
};

/** An agent's name in a sentence: hover or focus it for its card. */
export function agentName(): ReactNode {
  return (
    <Wrapper>
      <p className="text-sm text-muted-foreground">
        <AgentName agent={SCOUT} /> moved the task to In progress.
      </p>
    </Wrapper>
  );
}

/**
 * Every place a name sits — `sentence`, `compact` and `row` (with `showAvatar`) — and its states: a
 * removed agent reads "(Removed)" in a sentence and a "Removed" badge elsewhere; an agent with no
 * `id` is its name with no card; a name still loading is a placeholder; no agent reads "Someone".
 */
export function agentNameStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <p className="text-sm text-muted-foreground">
        <AgentName agent={SCOUT} /> handed the task to{" "}
        <AgentName agent={RELAY} />.
      </p>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <AgentName agent={SCOUT} variant="compact" />
        <AgentName agent={RELAY} variant="compact" />
        <AgentName agent={DRAFTER} variant="compact" />
      </div>
      <div className="flex flex-col gap-1.5 text-sm">
        <AgentName agent={SCOUT} variant="row" showAvatar />
        <AgentName agent={RELAY} variant="row" showAvatar />
      </div>
      <div className="flex items-center gap-3 text-sm">
        <AgentName agent={SCOUT} loading />
        <AgentName agent={null} />
      </div>
    </Wrapper>
  );
}

/** "Agent, for person": two names, each opening its own card. */
export function agentNameForPerson(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <p className="text-sm text-muted-foreground">
        <AgentName agent={SCOUT} forPerson={MANOJ} /> commented on the quote.
      </p>
      <div className="text-sm">
        <AgentName agent={SCOUT} forPerson={ASHA} variant="row" showAvatar />
      </div>
    </Wrapper>
  );
}

/**
 * The card, three ways: a viewer who may open the agent gets Open agent (`canOpen: true`); one who
 * may not gets the face, name and facts only (`canOpen: false`); while the facts load
 * (`canOpen` undefined) it is the face and name over a two-line placeholder. A removed agent's card
 * says so.
 */
export function agentNameCard(): ReactNode {
  return (
    <Wrapper className="items-start">
      <div className="flex w-72 flex-col gap-3 rounded-overlay border bg-popover p-2.5">
        <AgentCard agent={SCOUT} kindLabel="Custom" />
      </div>
      <div className="flex w-72 flex-col gap-3 rounded-overlay border bg-popover p-2.5">
        <AgentCard agent={{ ...SCOUT, canOpen: false }} />
      </div>
      <div className="flex w-72 flex-col gap-3 rounded-overlay border bg-popover p-2.5">
        <AgentCard
          agent={{
            id: SCOUT.id,
            name: SCOUT.name,
            face: SCOUT.face,
            status: "active",
          }}
        />
      </div>
      <div className="flex w-72 flex-col gap-3 rounded-overlay border bg-popover p-2.5">
        <AgentCard agent={RELAY} />
      </div>
    </Wrapper>
  );
}
