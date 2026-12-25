// @vegastack person-hover-card@0.203.0 sha256-u+bnHGQPc0fp6eDj6cqOSeXuld0ZEoLvVLRqnUolAJg=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "@vegastack/design";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { AppLink } from "@/components/ui/link-provider";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { StreakCount } from "@/components/ui/streak-count";
import { toast } from "@/components/ui/toast";
import { TruncatedText } from "@/components/ui/truncated-text";
import type { AgentFaceSpec, FaceState } from "@/components/ui/agent-face";
import {
  personAccessibleName,
  PersonAvatar,
  PersonBadge,
  type Person,
  type PersonAway,
} from "@/components/ui/person-avatar";
import {
  agentPerson,
  NoNameCards,
  PersonName,
  type Agent,
} from "@/components/ui/person-hover-card";
import { StatusGlyph } from "@/components/ui/status-glyph";

/* ------------------------------------------------------------------------------------------------
 * person-card — the bodies of the name cards: `PersonCard` and `AgentCard`. Part of the
 * `person-hover-card` item, in a file of its own so the names load without them: a card body loads
 * the first time a card opens (`PersonName`, `AgentName` and `PersonHoverCard` draw it lazily), and
 * a host that renders one itself imports it from here.
 * ----------------------------------------------------------------------------------------------*/

/* ------------------------------------------------------------------------------------------------
 * PersonCard
 * ----------------------------------------------------------------------------------------------*/

/** "Fri 12 Dec" for an ISO day: the day it names, the same for every viewer. */
function awayDay(isoDay: string): string {
  const [y, m, d] = isoDay.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return isoDay;
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).formatToParts(new Date(Date.UTC(y, m - 1, d)));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${part("weekday")} ${part("day")} ${part("month")}`;
}

/** Every string `PersonCard` renders. */
export interface PersonCardLabels {
  /** Under the name of someone who left. */
  inactive: string;
  /** "Away until Fri 12 Dec". */
  awayUntil: (day: string) => string;
  /** Before the people to go to instead. */
  goTo: string;
  /** The toast after a click on the email. */
  emailCopied: string;
  /** The email's accessible name. */
  copyEmail: (email: string) => string;
}

const DEFAULT_CARD_LABELS: PersonCardLabels = {
  inactive: "Inactive",
  awayUntil: (day) => `Away until ${day}`,
  goTo: "Go to",
  emailCopied: "Email copied",
  copyEmail: (email) => `Copy ${email}`,
};

/** Props for `PersonCard`. */
export interface PersonCardProps extends React.ComponentPropsWithRef<"div"> {
  /** The person. */
  person: Person;
  /**
   * `card` — the hover card's body: a 40px avatar beside the name and email, then their groups
   * and, while away, the Away block. `row` — one line of a list: a 24px avatar, the name and email.
   * @default "card"
   */
  layout?: "card" | "row";
  /**
   * The person's check-in streak in working days, shown under their groups as a `StreakCount`
   * row ("Check-in streak · 25 working days"); `null` or unset draws nothing. Card layout only.
   * @default undefined
   */
  streak?: number | null;
  /** Replace any of the strings (`PersonCardLabels`). @default undefined */
  labels?: Partial<PersonCardLabels>;
}

/**
 * `PersonCard` — a person's card: their avatar, full name and email (a click copies it, "Email
 * copied"), their groups as plain text ("Sales · Design") and, while they are away, "Away until
 * Fri 12 Dec" and "Go to" with each Delegate and what they cover ("Anil · Quotes"), one per line.
 * With `streak`, their check-in streak follows the groups. Someone who left reads "Inactive" under
 * the name, with no groups and no streak. There is no Message action.
 *
 * @example <PersonCard person={{ name: "Asha Rao", email: "asha@acme.com", groups: [{ id: "g1", name: "Sales" }] }} />
 */
export function PersonCard({
  person,
  layout = "card",
  streak,
  labels: labelsProp,
  className,
  ...props
}: PersonCardProps) {
  const labels = { ...DEFAULT_CARD_LABELS, ...labelsProp };
  const card = layout === "card";
  const inactive = person.status === "inactive";
  const groups =
    card && !inactive && person.groups?.length
      ? person.groups.map((g) => g.name).join(" · ")
      : null;
  const copy = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      toast.add({ title: labels.emailCopied });
    } catch {
      // No clipboard (an insecure page): the address stays selectable.
    }
  };
  return (
    <div
      data-slot="person-card"
      data-layout={layout}
      className={cn(
        "flex min-w-0 flex-col",
        card ? "gap-2.5" : "gap-0",
        className,
      )}
      {...props}
    >
      <div
        className={cn("flex min-w-0 items-center", card ? "gap-2.5" : "gap-2")}
      >
        <PersonAvatar person={person} size={card ? "lg" : "sm"} />
        <div className="flex min-w-0 flex-col">
          <span className="flex min-w-0 flex-wrap items-center gap-x-1.5">
            <NoNameCards>
              <span className="text-sm font-medium wrap-anywhere text-foreground">
                {person.name}
              </span>
            </NoNameCards>
            {inactive ? null : <PersonBadge badge={person.badge} />}
          </span>
          {inactive && card ? (
            <span
              data-slot="person-card-inactive"
              className="text-xs text-muted-foreground"
            >
              {labels.inactive}
            </span>
          ) : null}
          {person.email ? (
            card ? (
              <button
                type="button"
                data-slot="person-card-email"
                aria-label={labels.copyEmail(person.email)}
                className={cn(
                  "relative min-w-0 cursor-copy self-start rounded-inline text-start text-xs wrap-anywhere text-muted-foreground hover:text-foreground",
                  // A 16px line: the hit area reaches 24px tall (WCAG 2.5.8).
                  "after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']",
                )}
                onClick={() => copy(person.email!)}
              >
                {person.email}
              </button>
            ) : (
              <span className="text-xs wrap-anywhere text-muted-foreground">
                {person.email}
              </span>
            )
          ) : null}
        </div>
      </div>
      {groups ? (
        <p
          data-slot="person-card-groups"
          className="text-xs wrap-anywhere text-muted-foreground"
        >
          {groups}
        </p>
      ) : null}
      {card && !inactive && streak != null ? (
        <StreakCount variant="row" count={streak} />
      ) : null}
      {card && !inactive && person.away ? (
        <PersonCardAway away={person.away} labels={labels} />
      ) : null}
    </div>
  );
}

/** "Away until Fri 12 Dec", then "Go to" and each Delegate with what they cover, one per line. */
function PersonCardAway({
  away,
  labels,
}: {
  away: PersonAway;
  labels: PersonCardLabels;
}) {
  return (
    <div
      data-slot="person-card-away"
      className="flex min-w-0 flex-col gap-1 border-t pt-2 text-xs"
    >
      <span className="font-medium text-foreground">
        {labels.awayUntil(awayDay(away.until))}
      </span>
      {away.goTo.length > 0 ? (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-muted-foreground">{labels.goTo}</span>
          <ul className="flex min-w-0 flex-col gap-0.5">
            {away.goTo.map((delegate, i) => (
              <li key={delegate.id ?? i} className="min-w-0 wrap-anywhere">
                <PersonName person={delegate} className="text-foreground" />
                {delegate.label ? (
                  <span className="text-muted-foreground">
                    {" · "}
                    {delegate.label}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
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

const DEFAULT_AGENT_CARD_LABELS: AgentCardLabels = {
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
  // The face stays plain at work: the bolt after the name says it.
  const busy =
    agent.status !== "removed" &&
    (faceState === "working" || faceState === "thinking");
  const labels = { ...DEFAULT_AGENT_CARD_LABELS, ...labelsProp };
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
          faceState={busy ? "idle" : faceState}
          motion
        />

        <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className="text-sm font-medium wrap-anywhere text-foreground">
            {agent.name}
          </span>
          {busy ? (
            <StatusGlyph
              state={faceState === "thinking" ? "thinking" : "working"}
              size={14}
            />
          ) : null}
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
