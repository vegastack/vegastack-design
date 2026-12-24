"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { AgentCard, type AgentCardAgent } from "@/components/ui/agent-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

const quote: AgentCardAgent = {
  name: "Quote check",
  face: { v: 1, preset: "nut", palette: "orange" },
  working: true,
};
const sales: AgentCardAgent = {
  name: "Sales agent",
  face: { v: 1, preset: "orbit", palette: "blue" },
};
const research: AgentCardAgent = {
  name: "Research",
  face: { v: 1, preset: "prism", palette: "teal" },
};
const price: AgentCardAgent = {
  name: "Price watch",
  face: { v: 1, preset: "gem", palette: "green" },
};
const site: AgentCardAgent = {
  name: "Northwind site survey and snag list keeper",
  face: { v: 1, preset: "cairn", palette: "pink" },
};
const claude: AgentCardAgent = {
  name: "Claude",
  logo: <Logo name="Claude" domain="claude.ai" size={40} aria-hidden />,
  tone: "orange",
};

/** The directory: Needs you leads, a working agent has the loader, a paused agent keeps its place. */
export function agentCard(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <div className="grid w-full max-w-232 grid-cols-1 gap-4 sm:grid-cols-3">
        <AgentCard
          href="#quote-check"
          agent={quote}
          role="Checks quotes against the price list before they go out"
          week="12 quotes checked this week, 2 flagged"
          needs={{ label: "Post the Q-212 check in #sales-quotes?", count: 2 }}
        />
        <AgentCard
          href="#sales-agent"
          agent={sales}
          role="Writes quotes and follow-ups and keeps the CRM up to date"
          week="Revising the Halo quote, 3 follow-ups drafted"
          needs={{ label: "Gmail needs sign-in to draft follow-ups" }}
        />
        <AgentCard
          href="#research"
          agent={research}
          role="Finds companies and people and checks them before a call"
          week="4 company briefs this week, each with sources"
        />
        <AgentCard
          href="#price-watch"
          agent={price}
          role="Reads supplier price lists every Monday and flags changes over 5%"
          week="3 price lists read, 1 change flagged"
          paused="by Dev"
        />
        <AgentCard
          href="#site"
          agent={site}
          role="Turns site-visit photos and voice notes into a snag list for the Northwind fit-out"
          week="2 surveys written up, 14 snags logged"
        />
        <AgentCard
          href="#claude"
          agent={claude}
          role="Your Claude, working in Aster through a connection"
          week="9 threads this week"
        />
      </div>
    </Wrapper>
  );
}

/** The list: the same groups as the cards, one line each. */
export function agentCardRow(): ReactNode {
  return (
    <Wrapper className="items-stretch p-2">
      <div className="flex w-full max-w-232 flex-col">
        <AgentCard
          variant="row"
          href="#quote-check"
          agent={quote}
          role="Checks quotes against the price list before they go out"
          week="12 quotes checked this week, 2 flagged"
          needs={{ label: "Post the Q-212 check in #sales-quotes?", count: 2 }}
        />
        <AgentCard
          variant="row"
          href="#research"
          agent={research}
          role="Finds companies and people and checks them before a call"
          week="4 company briefs this week, each with sources"
        />
        <AgentCard
          variant="row"
          href="#price-watch"
          agent={price}
          role="Reads supplier price lists every Monday and flags changes over 5%"
          week="3 price lists read, 1 change flagged"
          paused="by Dev"
        />
      </div>
    </Wrapper>
  );
}

/** The agent's own action beside the card's link, and a name that is more than its text. */
export function agentCardAction(): ReactNode {
  const chat = (
    <Button variant="secondary" size="sm" shape="pill">
      Chat
    </Button>
  );
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <div className="w-full max-w-72">
        <AgentCard
          href="#research"
          agent={research}
          role="Finds companies and people and checks them before a call"
          week="4 company briefs this week, each with sources"
          action={chat}
        />
      </div>
      <AgentCard
        variant="row"
        href="#price-watch"
        agent={price}
        name={
          <span className="inline-flex items-center gap-1.5">
            {price.name} <Badge variant="secondary">Retired</Badge>
          </span>
        }
        role="Reads supplier price lists every Monday and flags changes over 5%"
        week="3 price lists read, 1 change flagged"
        action={chat}
      />
    </Wrapper>
  );
}

/** Its last run didn't finish: why, in place of its week, and the one button that helps. */
export function agentCardFailed(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <div className="grid w-full max-w-140 grid-cols-1 gap-3 sm:grid-cols-2">
        <AgentCard
          onClick={() => {}}
          agent={{
            name: "Quote check",
            face: { v: 1, preset: "nut", palette: "orange" },
          }}
          role="Checks quotes against your price list"
          failed="The model didn't answer"
          action={
            <Button variant="outline" size="sm">
              Try again
            </Button>
          }
        />
      </div>
    </Wrapper>
  );
}

/** Templates to start from on New agent: a face, the name and the role; no Did or Needs. */
export function agentCardTemplate(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <div className="grid w-full max-w-180 grid-cols-1 gap-2 sm:grid-cols-3">
        {(
          [
            [
              "Quote check",
              "Checks quotes against your price list before they go out",
              "When a quote arrives",
              "nut",
              "orange",
            ],
            [
              "Email triage",
              "Sorts your inbox and drafts replies in your voice",
              "Every weekday at 08:00",
              "orbit",
              "blue",
            ],
            [
              "Meeting notes",
              "Notes and tasks to confirm from every recording",
              "After every meeting",
              "bloom",
              "pink",
            ],
          ] as const
        ).map(([name, role, when, preset, palette]) => (
          <AgentCard
            key={name}
            variant="template"
            onClick={() => {}}
            agent={{ name, face: { v: 1, preset, palette } }}
            role={role}
            when={when}
          />
        ))}
      </div>
    </Wrapper>
  );
}

/** The card's texture follows the person's choice: grain, dots, isometric or none. */
export function agentCardPatterns(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <div className="grid w-full max-w-232 grid-cols-2 gap-4 sm:grid-cols-4">
        {(["grain", "dots", "iso", "none"] as const).map((pattern) => (
          <AgentCard
            key={pattern}
            href={`#${pattern}`}
            pattern={pattern}
            agent={research}
            role="Finds companies and people and checks them before a call"
            week={pattern}
          />
        ))}
      </div>
    </Wrapper>
  );
}
