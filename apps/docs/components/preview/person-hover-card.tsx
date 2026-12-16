"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  PersonAvatar,
  type Person,
  type PersonAvatarSize,
} from "@/components/ui/person-avatar";
import { AgentCard, PersonCard } from "@/components/ui/person-card";
import {
  AgentName,
  NoNameCards,
  PersonHoverCard,
  PersonName,
  type Agent,
} from "@/components/ui/person-hover-card";
import { AgentStateBadge, AgentStateRing } from "@/components/ui/agent-panel";
import { MembersStack } from "@/components/ui/members-stack";

const SALES = { id: "g1", name: "Sales" };
const DESIGN = { id: "g2", name: "Design" };

const PEOPLE: Person[] = [
  {
    id: "u1",
    name: "Asha Rao",
    email: "asha@acme.com",
    hue: "blue",
    groups: [SALES, DESIGN],
  },
  {
    name: "Dev Menon",
    email: "dev@acme.com",
    hue: "green",
    image: "/preview/avatar-2.svg",
  },
  { name: "Lena Ortiz", email: "lena@acme.com", hue: "purple" },
  { name: "Northwind FM leads" },
  { name: "Yuki Tan", email: "yuki@acme.com", hue: "orange" },
  { name: "Omar Haddad", email: "omar@acme.com", hue: "cyan" },
  { name: "Ines Costa" },
];

export function personHoverCard(): ReactNode {
  return (
    <Wrapper>
      <div className="flex items-center gap-1">
        {PEOPLE.slice(0, 4).map((person) => (
          <PersonHoverCard key={person.name} person={person}>
            <PersonAvatar person={person} />
          </PersonHoverCard>
        ))}
      </div>
    </Wrapper>
  );
}

export function personHoverCardSingle(): ReactNode {
  const person = PEOPLE[0]!;
  return (
    <Wrapper>
      <PersonHoverCard person={person}>
        <PersonAvatar person={person} />
      </PersonHoverCard>
    </Wrapper>
  );
}

/**
 * The card: a 40px avatar beside the full name and the email (a click copies it), then the
 * person's groups. Someone without an account is just a name; `layout="row"` is a list row.
 */
export function personHoverCardCard(): ReactNode {
  return (
    <Wrapper>
      <div className="flex w-72 flex-col gap-4">
        <PersonCard person={PEOPLE[0]!} streak={25} />
        <PersonCard person={PEOPLE[3]!} />
        <PersonCard person={PEOPLE[1]!} layout="row" />
      </div>
    </Wrapper>
  );
}

const AWAY: Person = {
  id: "u7",
  name: "Priya Shah",
  email: "priya@acme.com",
  image: "/preview/avatar-3.svg",
  groups: [SALES],
  away: {
    until: "2026-12-12",
    goTo: [
      { id: "u8", name: "Anil Varma", email: "anil@acme.com", label: "Quotes" },
      {
        id: "u9",
        name: "Mira Das",
        email: "mira@acme.com",
        label: "Everything else",
      },
    ],
  },
};

/**
 * While someone is away their card says until when, then who to go to instead, one Delegate per
 * line with what they cover. Each Delegate is a name with its own card.
 */
export function personHoverCardAway(): ReactNode {
  return (
    <Wrapper>
      <div className="flex flex-wrap items-start gap-4">
        <PersonHoverCard person={AWAY}>
          <PersonAvatar person={AWAY} />
        </PersonHoverCard>
        <PersonCard person={AWAY} className="w-72" />
      </div>
    </Wrapper>
  );
}

/** Someone who left: "Inactive" under the name, and no groups. */
export function personHoverCardInactive(): ReactNode {
  const person: Person = {
    id: "u4",
    name: "Ravi Kumar",
    email: "ravi@acme.com",
    hue: "red",
    groups: [SALES],
    status: "inactive",
  };
  return (
    <Wrapper>
      <div className="flex flex-wrap items-center gap-4">
        <PersonHoverCard person={person}>
          <PersonAvatar person={person} />
        </PersonHoverCard>
        <PersonCard person={person} className="w-72" />
      </div>
    </Wrapper>
  );
}

/**
 * `lazy`: names are plain text until hovered or focused; then the card resolves. With the inactive
 * forms: a person who left (Inactive), a removed agent (Removed) and an archived one (Archived).
 */
export function personHoverCardLazy(): ReactNode {
  const names: { person?: Person; agent?: Agent }[] = [
    {
      person: {
        id: "u1",
        name: "Asha Rao",
        email: "asha@acme.com",
        hue: "blue",
      },
    },
    {
      person: { id: "u4", name: "Ravi Kumar", hue: "red", status: "inactive" },
    },
    { agent: { id: "a1", name: "Scout", face: null, status: "active" } },
    { agent: { id: "a2", name: "Ledger", face: null, status: "archived" } },
    { agent: { id: "a3", name: "Courier", face: null, status: "removed" } },
  ];
  return (
    <Wrapper>
      <ul className="flex flex-col gap-2 text-sm">
        {names.map((row, i) => (
          <li key={i}>
            {row.person ? (
              <PersonName person={row.person} variant="compact" lazy />
            ) : (
              <AgentName agent={row.agent!} variant="compact" lazy />
            )}
          </li>
        ))}
      </ul>
    </Wrapper>
  );
}

/**
 * `card` draws a body of the caller's own behind this trigger: here an agent's `AgentCard` with
 * what this record knows about its work.
 */
export function personHoverCardCardProp(): ReactNode {
  const scout: Person = {
    id: "a2",
    name: "Scout",
    kind: "agent",
    face: { v: 1, preset: "squish", palette: "violet" },
  };
  return (
    <Wrapper>
      <PersonHoverCard
        person={scout}
        card={(close) => (
          <AgentCard
            agent={{
              id: "a2",
              name: "Scout",
              face: scout.face!,
              status: "active",
              description: "Finds follow-ups in your meetings",
              maintainers: [PEOPLE[0]!],
              canOpen: true,
            }}
            onOpenAgent={close}
            faceState="working"
          >
            <p className="text-xs text-muted-foreground">
              Working on this task since 10:40
            </p>
          </AgentCard>
        )}
      >
        <PersonAvatar person={scout} faceState="working" />
      </PersonHoverCard>
    </Wrapper>
  );
}

/**
 * A photo replaces everything; else initials on the person's hue; else the muted fallback. A photo
 * that fails to load falls back to the initials. The second row is the three sizes with a photo.
 */
export function personHoverCardAvatar(): ReactNode {
  return (
    <Wrapper className="flex-col">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <PersonAvatar
          size="lg"
          person={{
            name: "Ada Lovelace",
            hue: "pink",
            image: "/preview/avatar-1.svg",
          }}
        />
        <PersonAvatar size="lg" person={{ name: "Asha Rao", hue: "blue" }} />
        <PersonAvatar size="lg" person={{ name: "Lena", hue: "magenta" }} />
        <PersonAvatar size="lg" person={{ name: "", email: "ops@acme.com" }} />
        <PersonAvatar size="lg" person={{ name: "Northwind FM leads" }} />
        <PersonAvatar
          size="lg"
          person={{ name: "Grace Hopper", hue: "green", image: "/missing.png" }}
        />
      </div>
      <div className="flex items-center gap-3">
        {(["sm", "default", "lg"] as const).map((size) => (
          <PersonAvatar
            key={size}
            size={size}
            person={{ name: "Dev Menon", image: "/preview/avatar-2.svg" }}
          />
        ))}
      </div>
    </Wrapper>
  );
}

/** A team stacks and lists with the people, drawn as its rounded-square team tile. */
export function personHoverCardTeam(): ReactNode {
  const shared: Person[] = [
    { name: "Manoj Kumar", email: "manoj@acme.com", hue: "blue" },
    { name: "Priya Shah", email: "priya@acme.com", hue: "green" },
    { name: "Sales", email: "8 members", kind: "team", hue: "green" },
    { name: "Field engineers", email: "6 members", kind: "team", hue: "cyan" },
    { name: "Tower B", email: "12 members", kind: "project", hue: "orange" },
  ];
  return (
    <Wrapper>
      <MembersStack people={shared} label="Shared with" />
      <PersonAvatar size="lg" person={shared[2]!} />
      <PersonAvatar size="lg" person={shared[4]!} />
      <PersonCard person={shared[3]!} />
    </Wrapper>
  );
}

/** `trigger="name"`: the person's name, inline in a sentence, opens their card. */
export function personHoverCardName(): ReactNode {
  const person = PEOPLE[0]!;
  return (
    <Wrapper>
      <p className="text-sm text-muted-foreground">
        <PersonHoverCard person={person} trigger="name">
          {person.name}
        </PersonHoverCard>{" "}
        assigned the task to{" "}
        <PersonHoverCard person={PEOPLE[2]!} trigger="name">
          {PEOPLE[2]!.name}
        </PersonHoverCard>
      </p>
    </Wrapper>
  );
}

const SIZES: readonly PersonAvatarSize[] = [
  "2xs",
  "xs",
  "sm",
  "default",
  "lg",
  "xl",
];

const AGENTS: Person[] = [
  {
    name: "Review agent",
    kind: "agent",
    forPerson: { name: "Manoj Kumar" },
  },
  {
    id: "a2",
    name: "Scout",
    kind: "agent",
    forPerson: PEOPLE[0]!,
    face: { v: 1, preset: "squish", palette: "violet" },
  },
  {
    name: "Relay",
    kind: "agent",
    forPerson: PEOPLE[1]!,
    face: { v: 1, preset: "orbit", palette: "ink" },
  },
  {
    name: "Atlas",
    kind: "agent",
    forPerson: PEOPLE[2]!,
    face: { v: 1, preset: "moonbox", palette: "blue" },
  },
  {
    name: "Assistant",
    kind: "agent",
    face: { v: 1, preset: "bloom", palette: "orange" },
  },
];

/**
 * Every size step, people beside agents: a photo, initials on a hue, a team and three agents'
 * faces (the Dot to `default`, the Pebble from `lg`). Initials, icons and faces scale with the step.
 */
export function personHoverCardSizes(): ReactNode {
  const rows: { label: string; person: Person }[] = [
    {
      label: "Photo",
      person: { name: "Dev Menon", image: "/preview/avatar-2.svg" },
    },
    { label: "Initials", person: { name: "Asha Rao", hue: "blue" } },
    {
      label: "Team",
      person: { name: "Sales", kind: "team", hue: "green" },
    },
    { label: "Agent", person: AGENTS[0]! },
    { label: "Scout", person: AGENTS[1]! },
    { label: "Atlas", person: AGENTS[3]! },
  ];
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="mx-auto grid grid-cols-[repeat(6,auto)] items-center gap-x-3 gap-y-3 text-xs text-muted-foreground sm:grid-cols-[auto_repeat(6,minmax(0,1fr))] sm:gap-x-4">
        <span className="max-sm:hidden" />
        {SIZES.map((size) => (
          <span key={size} className="text-center">
            {size}
          </span>
        ))}
        {rows.map(({ label, person }) => (
          <div key={label} className="contents">
            <span className="whitespace-nowrap max-sm:hidden">{label}</span>
            {SIZES.map((size) => (
              <span key={size} className="flex justify-center">
                <PersonAvatar person={person} size={size} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </Wrapper>
  );
}

/**
 * An agent is its face: a stored one, or one picked from its name. One here thinks (and moves);
 * a small one needs you and shows its badge.
 */
export function personHoverCardAgents(): ReactNode {
  return (
    <Wrapper className="flex-col">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <PersonAvatar size="lg" person={AGENTS[0]!} />
        <PersonAvatar
          size="lg"
          person={{ name: "Build bot", kind: "agent" }}
          faceState="thinking"
          motion
        />
        <PersonAvatar size="lg" person={AGENTS[1]!} />
        <PersonAvatar size="lg" person={AGENTS[2]!} />
        <PersonAvatar size="lg" person={AGENTS[3]!} />
        <PersonAvatar size="lg" person={AGENTS[4]!} />
        <PersonAvatar size="sm" person={AGENTS[1]!} faceState="needs-you" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <PersonAvatar size="lg" person={{ name: "Asha Rao", hue: "blue" }} />
        <PersonAvatar
          size="lg"
          person={{ name: "Ada Lovelace", image: "/preview/avatar-1.svg" }}
        />
        <PersonHoverCard person={AGENTS[1]!}>
          <PersonAvatar person={AGENTS[1]!} />
        </PersonHoverCard>
        <PersonAvatar size="lg" person={AGENTS[0]!} />
        <PersonAvatar
          size="lg"
          person={{ name: "Sales", kind: "team", hue: "green" }}
        />
        <PersonAvatar
          size="lg"
          person={{ name: "Acme Lighting", kind: "workspace", hue: "orange" }}
        />
      </div>
    </Wrapper>
  );
}

/** People and agents in one stack: each hexagon gets a halo in its own shape, so overlaps stay clean. */
export function personHoverCardMixed(): ReactNode {
  const collaborators: Person[] = [
    { name: "Manoj Kumar", email: "manoj@acme.com", hue: "blue" },
    AGENTS[1]!,
    {
      name: "Priya Shah",
      email: "priya@acme.com",
      image: "/preview/avatar-3.svg",
    },
    AGENTS[0]!,
    AGENTS[3]!,
    { name: "Lena Ortiz", email: "lena@acme.com", hue: "purple" },
    AGENTS[2]!,
  ];
  return (
    <Wrapper>
      <MembersStack people={collaborators} label="Collaborators" />
    </Wrapper>
  );
}

/**
 * `indicator` puts a presence dot or a state icon at a person's corner, sized to the step; an
 * agent never takes it — its face draws its own state, the one presence dot only while working
 * or thinking (R14); an
 * `AgentStateRing` follows the hexagon. In a dense row, `AgentStateBadge iconOnly` keeps the state
 * as an icon with its word in a tooltip, and a long state word truncates.
 */
export function personHoverCardIndicators(): ReactNode {
  const dot = <span className="size-full rounded-full bg-success" />;
  return (
    <Wrapper className="flex-col">
      <div className="flex flex-wrap items-center justify-center gap-4">
        {SIZES.map((size) => (
          <span key={size} className="flex items-center gap-2">
            <PersonAvatar
              size={size}
              person={{ name: "Asha Rao", hue: "blue" }}
              indicator={dot}
            />
            <PersonAvatar size={size} person={AGENTS[1]!} faceState="working" />
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <AgentStateRing state="needs-you">
          <PersonAvatar size="default" person={AGENTS[0]!} />
        </AgentStateRing>
        <AgentStateRing state="working">
          <PersonAvatar size="default" person={AGENTS[1]!} />
        </AgentStateRing>
        <AgentStateRing state="needs-you">
          <PersonAvatar
            size="default"
            person={{ name: "Asha Rao", hue: "blue" }}
          />
        </AgentStateRing>
      </div>
      <div className="flex w-full max-w-sm flex-col gap-1 text-xs">
        <div className="flex h-6 min-w-0 items-center gap-1.5">
          <PersonAvatar size="xs" person={AGENTS[1]!} />
          <PersonName person={AGENTS[1]!} className="min-w-0 truncate" />
          <AgentStateBadge state="working" iconOnly />
        </div>
        <div className="flex h-6 min-w-0 items-center gap-1.5">
          <PersonAvatar size="xs" person={AGENTS[0]!} />
          <PersonName person={AGENTS[0]!} className="min-w-0 truncate" />
          <AgentStateBadge state="needs-you" iconOnly />
        </div>
        {[240, 170, 120].map((width) => (
          <div
            key={width}
            className="flex h-6 min-w-0 items-center gap-1.5"
            style={{ width }}
          >
            <PersonAvatar size="xs" person={AGENTS[3]!} />
            <span className="min-w-0 truncate">Atlas reviewer</span>
            <AgentStateBadge
              state="needs-you"
              stateLabels={{ "needs-you": "Waiting for your approval" }}
            />
          </div>
        ))}
      </div>
    </Wrapper>
  );
}

/**
 * `actingFor`: the member an agent works for rides on its face as a small circle at the
 * bottom-end corner — the agent leads. From `sm` up; the row steps leave it out. The name reads
 * "Scout, for Asha Rao": two names, each with its own card.
 */
export function personHoverCardActingFor(): ReactNode {
  const asha = { name: "Asha Rao", hue: "blue" as const };
  const dev = { name: "Dev Menon", image: "/preview/avatar-2.svg" };
  return (
    <Wrapper className="flex-col">
      <div className="flex flex-wrap items-end justify-center gap-4">
        {(["sm", "default", "lg", "xl"] as const).map((size) => (
          <PersonAvatar
            key={size}
            size={size}
            person={AGENTS[1]!}
            actingFor={asha}
          />
        ))}
        <PersonAvatar size="lg" person={AGENTS[0]!} actingFor={dev} />
      </div>
      <div className="flex flex-col items-start gap-1 text-sm">
        <span className="flex items-center gap-2">
          <PersonAvatar size="default" person={AGENTS[1]!} actingFor={asha} />
          <PersonName person={AGENTS[1]!} />
        </span>
        <span className="flex items-center gap-2">
          <PersonAvatar size="sm" person={AGENTS[1]!} />
          <PersonName person={AGENTS[1]!} variant="compact" />
        </span>
      </div>
    </Wrapper>
  );
}

const ASHA = PEOPLE[0]!;
const RAVI: Person = {
  id: "u4",
  name: "Ravi Kumar",
  email: "ravi@acme.com",
  hue: "red",
  status: "inactive",
};

/**
 * `PersonName` in each place a name sits: `sentence` in running text, `compact` in a chip or meta
 * line, `row` in a list row (with `showAvatar`). Someone who left reads muted with "(Inactive)" in a
 * sentence and an "Inactive" badge elsewhere; a name still loading is a placeholder, and no one at
 * all reads "Someone". Hover or focus a name for its card.
 */
export function personHoverCardNames(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <p className="text-sm text-muted-foreground">
        <PersonName person={ASHA} /> assigned the task to{" "}
        <PersonName person={RAVI} />.
      </p>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <PersonName person={ASHA} variant="compact" />
        <PersonName person={RAVI} variant="compact" />
      </div>
      <div className="flex flex-col gap-1.5 text-sm">
        <PersonName person={ASHA} variant="row" showAvatar />
        <PersonName person={RAVI} variant="row" showAvatar />
      </div>
      <div className="flex items-center gap-3 text-sm">
        <PersonName person={ASHA} loading />
        <PersonName person={null} />
      </div>
    </Wrapper>
  );
}

/**
 * Inside a link, a button or a picker option the row itself is the action, so `NoNameCards` makes
 * every name in it plain text with no card of its own.
 */
export function personHoverCardNoNameCards(): ReactNode {
  return (
    <Wrapper>
      <a
        href="#tasks"
        className="flex min-w-0 items-center gap-2 state-layer rounded-item px-2 py-1.5 text-sm"
      >
        <span className="min-w-0 truncate">Send the revised quote</span>
        <span className="text-muted-foreground">·</span>
        <NoNameCards>
          <PersonName person={ASHA} variant="compact" showAvatar />
        </NoNameCards>
      </a>
    </Wrapper>
  );
}

/* AgentName and AgentCard */

const AGENT_ASHA: Person = {
  id: "u1",
  name: "Asha Rao",
  email: "asha@acme.com",
  hue: "blue",
  groups: [{ id: "g1", name: "Sales" }],
};
const AGENT_MANOJ: Person = {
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
  maintainers: [AGENT_ASHA, AGENT_MANOJ],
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
        <AgentName agent={SCOUT} forPerson={AGENT_MANOJ} /> commented on the
        quote.
      </p>
      <div className="text-sm">
        <AgentName
          agent={SCOUT}
          forPerson={AGENT_ASHA}
          variant="row"
          showAvatar
        />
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
