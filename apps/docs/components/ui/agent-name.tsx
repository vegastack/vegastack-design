// @vegastack agent-name@0.155.0 sha256-tOcKFbTIJK82Yx34yTgXXdwplOwX8tusJuxcySYbVgs=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "@vegastack/design";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { AppLink } from "@/components/ui/link-provider";
import { SkeletonText, Skeleton } from "@/components/ui/skeleton";
import { TruncatedText } from "@/components/ui/truncated-text";
import type { AgentFaceSpec, FaceState } from "@/components/ui/agent-face";
import {
  PersonAvatar,
  PersonName,
  type Person,
  type PersonNameVariant,
} from "@/components/ui/person-avatar";
import {
  NameCard,
  usePersonHoverCardResolver,
  useNameCards,
} from "@/components/ui/person-hover-card";

/* ------------------------------------------------------------------------------------------------
 * AgentName — the one way an agent is named. Its name opens its card (`AgentCard`): its face and
 * name, what it does, its Maintainers and Open agent. "Agent, for person" is two names, each with
 * its own card. A removed agent reads Removed. `PersonName` draws an agent `Person` through it.
 * ----------------------------------------------------------------------------------------------*/

/** An agent, as a row carries it and as its card shows it. */
export interface Agent {
  /** Its stable id; an agent with none is drawn as its name with no card. */
  id: string | null;
  /** Its name. */
  name: string;
  /** Its face; without one it gets a face picked from its name. */
  face: AgentFaceSpec | null;
  /** `removed` — the agent was removed: "Removed" after its name, and its card says so. */
  status: "active" | "removed";
  /** What it does, on one line of its card. Filled when the card opens. @default undefined */
  description?: string | null;
  /** Who looks after it, as names on its card (a built-in agent has none). @default undefined */
  maintainers?: readonly Person[];
  /**
   * Whether the viewer may open it: Open agent shows only when `true`. `undefined` while the
   * card's facts are loading (the card shows a two-line placeholder); `false` for an agent the
   * viewer may not open. @default undefined
   */
  canOpen?: boolean;
  /** Its page, for Open agent. @default undefined */
  href?: string;
}

/**
 * `agentOf` — the `Agent` a `Person` with `kind: "agent"` names: its id, name, face, and Removed
 * when the person is `inactive`.
 *
 * @example agentOf({ id: "a1", name: "Scout", kind: "agent" }); // { id: "a1", name: "Scout", face: null, status: "active" }
 */
export function agentOf(person: Person): Agent {
  return {
    id: person.id ?? null,
    name: person.name,
    face: person.face ?? null,
    status: person.status === "inactive" ? "removed" : "active",
  };
}

/** The agent as a `Person`, for avatars and the host's card resolver. */
function agentPerson(agent: Agent, forPerson?: Person | null): Person {
  return {
    id: agent.id,
    name: agent.name,
    face: agent.face,
    kind: "agent",
    status: agent.status === "removed" ? "inactive" : "active",
    forPerson: forPerson ?? null,
  };
}

/* ------------------------------------------------------------------------------------------------
 * AgentCard
 * ----------------------------------------------------------------------------------------------*/

/** Every string `AgentCard` renders. */
export interface AgentCardLabels {
  /** The link or button to the agent's page. */
  open: string;
  /** Before the Maintainers' names. */
  maintainers: string;
  /** A removed agent's card. */
  removed: string;
  /** The badge after a removed agent's name. */
  removedBadge: string;
}

const DEFAULT_CARD_LABELS: AgentCardLabels = {
  open: "Open agent",
  maintainers: "Maintainers",
  removed: "This agent was removed.",
  removedBadge: "Removed",
};

/** What a card can add about the agent beyond its own facts. */
export interface AgentLanyardProps {
  /** What kind of agent it is, as a small outline badge after the name ("Custom", "Built in"). @default undefined */
  kindLabel?: string;
  /** More badges after the kind ("Beta"). @default undefined */
  badges?: React.ReactNode;
  /**
   * The technical facts — where it runs, how it signs in ("claude.ai · MCP") — in a muted footer
   * under a rule. @default undefined
   */
  footer?: React.ReactNode;
  /**
   * The element Open agent renders when the agent has an `href` — a router link such as
   * `<Link href="" />`; the agent's `href` wins over the template's.
   * @default <AppLink />
   */
  linkRender?: React.ReactElement;
}

/** Props for `AgentCard`. */
export interface AgentCardProps extends AgentLanyardProps {
  /** The agent. */
  agent: Agent;
  /**
   * What this place knows about its work, under its Maintainers — its state on this record, what
   * it did last. @default undefined
   */
  children?: React.ReactNode;
  /** Open the agent's page; with the agent's `href`, it runs on the link's click. @default undefined */
  onOpenAgent?: () => void;
  /** What its face shows. @default "idle" */
  faceState?: FaceState;
  /** Replace any of the strings (`AgentCardLabels`). @default undefined */
  labels?: Partial<AgentCardLabels>;
  /** Classes for the card. @default undefined */
  className?: string;
}

/**
 * `AgentCard` — an agent's card, in this order: its face at 40px with its name beside it; what it
 * does, on one line (the rest in a tooltip); "Maintainers" and their names; then Open agent, only
 * when the viewer may open it (`canOpen`). While `canOpen` is `undefined` its facts are loading:
 * a two-line placeholder under the name. A removed agent's card says "This agent was removed."
 *
 * @example
 * <AgentCard agent={{ id: "a1", name: "Scout", face: null, status: "active", description: "Finds follow-ups.", maintainers: [asha], canOpen: true, href: "/agents/a1" }} />
 */
export function AgentCard({
  agent,
  children,
  onOpenAgent,
  faceState,
  kindLabel,
  badges,
  footer,
  linkRender,
  labels: labelsProp,
  className,
}: AgentCardProps) {
  const labels = { ...DEFAULT_CARD_LABELS, ...labelsProp };
  const removed = agent.status === "removed";
  const loading = !removed && agent.canOpen === undefined;
  const maintainers = agent.maintainers ?? [];
  const shown = (node: React.ReactNode) =>
    node != null && node !== false && node !== "";
  return (
    <div
      data-slot="agent-card"
      data-status={agent.status}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      <div
        data-slot="agent-card-identity"
        className="flex min-w-0 items-center gap-2.5"
      >
        <PersonAvatar
          person={agentPerson(agent)}
          size="lg"
          faceState={faceState}
          motion
        />
        <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className="text-sm font-medium wrap-anywhere text-foreground">
            {agent.name}
          </span>
          {removed ? (
            <Badge
              variant="outline"
              className="text-xs font-normal text-muted-foreground"
            >
              {labels.removedBadge}
            </Badge>
          ) : kindLabel ? (
            <Badge
              variant="outline"
              className="text-xs font-normal text-muted-foreground"
            >
              {kindLabel}
            </Badge>
          ) : null}
          {removed ? null : badges}
        </span>
      </div>
      {removed ? (
        <p
          data-slot="agent-card-removed"
          className="text-sm text-muted-foreground"
        >
          {labels.removed}
        </p>
      ) : loading ? (
        <SkeletonText lines={2} />
      ) : (
        <>
          {/* The agent's own facts only for a viewer who may open it: otherwise face and name. */}
          {agent.canOpen && agent.description ? (
            <TruncatedText
              data-slot="agent-card-description"
              className="text-sm text-muted-foreground"
            >
              {agent.description}
            </TruncatedText>
          ) : null}
          {agent.canOpen && maintainers.length > 0 ? (
            <p
              data-slot="agent-card-maintainers"
              className="min-w-0 text-xs wrap-anywhere text-muted-foreground"
            >
              {labels.maintainers}{" "}
              {maintainers.map((person, i) => (
                <React.Fragment key={person.id ?? i}>
                  {i > 0 ? ", " : null}
                  <PersonName person={person} className="text-foreground" />
                </React.Fragment>
              ))}
            </p>
          ) : null}
        </>
      )}
      {removed ? null : children}
      {!removed && agent.canOpen ? (
        agent.href ? (
          React.cloneElement(
            linkRender ?? <AppLink />,
            mergeProps((linkRender?.props ?? {}) as object, {
              href: agent.href,
              "data-slot": "agent-card-open",
              className: buttonVariants({
                variant: "outline",
                size: "sm",
                className: "self-start",
              }),
              onClick: onOpenAgent,
              children: labels.open,
            }) as object,
          )
        ) : onOpenAgent ? (
          <Button
            variant="outline"
            size="sm"
            data-slot="agent-card-open"
            className="self-start"
            onClick={onOpenAgent}
          >
            {labels.open}
          </Button>
        ) : null
      ) : null}
      {shown(footer) ? (
        <div
          data-slot="agent-card-footer"
          className="-mx-2.5 -mb-2.5 border-t px-2.5 py-1.5 text-xs wrap-anywhere text-muted-foreground"
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * AgentName
 * ----------------------------------------------------------------------------------------------*/

/** Props for `AgentName`. */
export interface AgentNameProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** The agent; `null` reads "Someone" in muted text, with no card. */
  agent: Agent | null;
  /** The person it acted for: "Scout, for Manoj" — two names, each with its own card. @default undefined */
  forPerson?: Person | null;
  /**
   * `sentence` — in running text: it inherits the text's colour and weight, and a removed agent
   * reads "(Removed)". `compact` — a chip or a meta line: inherits, with a small "Removed" badge.
   * `row` — a list or picker row: medium weight, with the badge.
   * @default "sentence"
   */
  variant?: PersonNameVariant;
  /** The agent's face before its name. @default false */
  showAvatar?: boolean;
  /** Draw a placeholder the width of a name while the agent loads. @default false */
  loading?: boolean;
  /** Replace any of its card's strings (`AgentCardLabels`). @default undefined */
  labels?: Partial<AgentCardLabels>;
}

/**
 * `AgentName` — an agent's name, opening its card (`AgentCard`) on hover, focus or tap. With
 * `forPerson` it reads "Scout, for Manoj", where each name opens its own card. An agent with no
 * `id` is its name with no card; a removed agent reads Removed, and its card says it was removed.
 * The host's `PersonHoverCardProvider` may draw the card instead (with the facts it loads).
 *
 * @example <AgentName agent={scout} forPerson={manoj} />
 * @example <AgentName agent={scout} variant="row" showAvatar />
 */
export function AgentName({
  agent,
  forPerson,
  variant = "sentence",
  showAvatar = false,
  loading = false,
  labels,
  className,
  ...props
}: AgentNameProps) {
  const cards = useNameCards();
  const resolver = usePersonHoverCardResolver();
  if (loading)
    return (
      <Skeleton
        data-slot="agent-name"
        className={cn("inline-block h-3.5 w-[8ch] align-middle", className)}
      />
    );
  if (!agent)
    return (
      <span
        data-slot="agent-name"
        className={cn("text-muted-foreground", className)}
        {...props}
      >
        Someone
      </span>
    );
  const removed = agent.status === "removed";
  const person = agentPerson(agent, forPerson);
  const label = (
    <>
      {showAvatar ? (
        <PersonAvatar
          person={person}
          size="xs"
          className="me-1.5 inline-flex align-middle"
        />
      ) : null}
      <span className={cn(removed && "text-muted-foreground")}>
        {agent.name}
      </span>
      <span className="sr-only">{", agent"}</span>
    </>
  );
  return (
    <span
      data-slot="agent-name"
      data-variant={variant}
      data-status={agent.status}
      className={cn(
        "min-w-0",
        variant === "row" && "font-medium text-foreground",
        className,
      )}
      {...props}
    >
      {cards && agent.id ? (
        <NameCard
          card={(close) =>
            resolver?.card(person, close) ?? (
              <AgentCard
                agent={{ ...agent, canOpen: agent.canOpen ?? false }}
                labels={labels}
                onOpenAgent={agent.href ? close : undefined}
              />
            )
          }
        >
          {label}
        </NameCard>
      ) : (
        label
      )}
      {removed ? (
        variant === "sentence" ? (
          <span className="text-muted-foreground"> (Removed)</span>
        ) : (
          <>
            {" "}
            <Badge
              variant="outline"
              data-slot="agent-name-removed"
              className="text-xs font-normal text-muted-foreground"
            >
              {labels?.removedBadge ?? DEFAULT_CARD_LABELS.removedBadge}
            </Badge>
          </>
        )
      ) : null}
      {forPerson ? (
        <span
          data-slot="agent-name-for"
          className="font-normal text-muted-foreground"
        >
          , for{" "}
          <PersonName
            person={forPerson}
            variant={variant === "row" ? "compact" : variant}
          />
        </span>
      ) : null}
    </span>
  );
}
