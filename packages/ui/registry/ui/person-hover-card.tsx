// @vegastack person-hover-card@0.163.0 sha256-MwENVLV4SX5CR5gJSEpEVGdtM2jMyNI9B17beT+BpJs=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "@vegastack/design";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { AppLink } from "@/components/ui/link-provider";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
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

/* ------------------------------------------------------------------------------------------------
 * PersonHoverCard — a person behind an avatar, and the card behind every name: hover or focus
 * (tap on touch) opens `PersonCard` — a 40px avatar, the full name, the email (a click copies it),
 * their groups ("Sales · Design") and, while they are away, until when and who to go to instead.
 * A person without an account (a free-text participant) shows initials and just the name. A group
 * (`kind: "team"`) is drawn as its rounded-square tile; an agent (`kind: "agent"`) as its face.
 * `PersonHoverCardProvider` lets the host draw a richer card for some of them.
 *
 * The names live here too, with the cards they open: `PersonName` (the one way a person is named)
 * and `AgentName` (the one way an agent is named) sit in `NameCard`, and a card names people in
 * turn (an agent's Maintainers), so names and cards are one part. It builds on `person-avatar`
 * (the faces, the `Person` shape, `PersonBadge`) and nothing above it.
 * ----------------------------------------------------------------------------------------------*/

export type { Person, PersonAway } from "@/components/ui/person-avatar";

/* ------------------------------------------------------------------------------------------------
 * Names without cards
 * ----------------------------------------------------------------------------------------------*/

const NoNameCardsContext = React.createContext(false);

/**
 * `NoNameCards` — every `PersonName` and `AgentName` inside it is plain text, with no card of its
 * own: for a name inside a link, a button, a picker option or a card, where the row itself is the
 * action (a card trigger is a button, and a button inside one is never valid). The cards, their
 * triggers and the pickers set it themselves.
 *
 * @example <a href={`/tasks/${task.id}`}><NoNameCards><PersonName person={task.assignee} /></NoNameCards></a>
 */
export function NoNameCards({ children }: { children: React.ReactNode }) {
  return (
    <NoNameCardsContext.Provider value={true}>
      {children}
    </NoNameCardsContext.Provider>
  );
}

/** Whether names here open their card (false inside `NoNameCards`). */
export function useNameCards(): boolean {
  return !React.useContext(NoNameCardsContext);
}

/**
 * A card's open state, shared by `NameCard` and `PersonHoverCard`: hover, focus and a tap open it;
 * Enter on the focused trigger steps into the card, so its link is reachable by keyboard; when the
 * card closes with focus inside it (Escape), focus goes back to the trigger.
 */
function useCardOpen() {
  const [open, setOpen] = React.useState(false);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const onOpenChange = React.useCallback((next: boolean) => {
    if (!next && contentRef.current?.contains(document.activeElement))
      triggerRef.current?.focus();
    setOpen(next);
  }, []);
  const close = React.useCallback(() => onOpenChange(false), [onOpenChange]);
  const press = (event: React.MouseEvent) => {
    const action =
      event.detail === 0 && open
        ? contentRef.current?.querySelector<HTMLElement>("a[href],button")
        : null;
    if (action) action.focus();
    else onOpenChange(!open);
  };
  return { open, onOpenChange, close, press, contentRef, triggerRef };
}

/** Props for `NameCard`. */
export interface NameCardProps {
  /** The card's body; a function gets `close` (call it before navigating away). */
  card: React.ReactNode | ((close: () => void) => React.ReactNode);
  /** The name, inline. */
  children: React.ReactNode;
  /** The card's width class. @default "w-72" */
  width?: string;
  /** Classes for the trigger. @default undefined */
  className?: string;
}

/**
 * `NameCard` — the trigger every `PersonName` and `AgentName` sits in: an inline text button that
 * underlines on hover and opens its card on hover, on keyboard focus (FOC-13: the card is the
 * focus cue, no ring) and on a tap; Enter on the focused name steps into the card, so its link is
 * reachable by keyboard. Names inside it and inside its card are plain text.
 *
 * @example <NameCard card={<PersonCard person={p} />}>{p.name}</NameCard>
 */
export function NameCard({
  card,
  children,
  width = "w-72",
  className,
}: NameCardProps) {
  const { open, onOpenChange, close, press, contentRef, triggerRef } =
    useCardOpen();
  return (
    <HoverCard open={open} onOpenChange={onOpenChange}>
      <HoverCardTrigger
        render={
          <button
            ref={triggerRef}
            type="button"
            data-slot="name-card-trigger"
            className={cn(
              // A name in a sentence (a button computes `inline` as `inline-block`): a target in
              // a block of text, sized by its line (WCAG 2.2 §2.5.8's inline exception).
              "inline max-w-full min-w-0 cursor-default rounded-inline text-start decoration-muted-foreground underline-offset-2 hover:underline",
              className,
            )}
            onClick={press}
          />
        }
      >
        <NoNameCards>{children}</NoNameCards>
      </HoverCardTrigger>
      <HoverCardContent
        ref={contentRef}
        align="start"
        className={cn(width, "p-2.5")}
      >
        <NoNameCards>
          {typeof card === "function" ? card(close) : card}
        </NoNameCards>
      </HoverCardContent>
    </HoverCard>
  );
}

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
  /** Replace any of the strings (`PersonCardLabels`). @default undefined */
  labels?: Partial<PersonCardLabels>;
}

/**
 * `PersonCard` — a person's card: their avatar, full name and email (a click copies it, "Email
 * copied"), their groups as plain text ("Sales · Design") and, while they are away, "Away until
 * Fri 12 Dec" and "Go to" with each Delegate and what they cover ("Anil · Quotes"), one per line.
 * Someone who left reads "Inactive" under the name, with no groups. There is no Message action.
 *
 * @example <PersonCard person={{ name: "Asha Rao", email: "asha@acme.com", groups: [{ id: "g1", name: "Sales" }] }} />
 */
export function PersonCard({
  person,
  layout = "card",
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
 * Agents — the `Agent` shape, `agentOf` and `AgentCard`: its face and name, what it does, its
 * Maintainers and Open agent. `AgentName`, below, opens it.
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

/**
 * What a `PersonHoverCardProvider` hands every `PersonHoverCard` below it: `card` returns the body
 * for a person the host knows more about — an agent's `AgentCard`, say — or `null` for the
 * standard `PersonCard`. `close` shuts the card (call it before navigating away). Return an element
 * (cheap to make): it renders only while the card is open.
 */
export interface PersonHoverCardResolver {
  card: (person: Person, close: () => void) => React.ReactNode | null;
}

const PersonHoverCardContext =
  React.createContext<PersonHoverCardResolver | null>(null);

/** The nearest `PersonHoverCardProvider`'s resolver, or `null`. `AgentName` and `PersonName` ask it first. */
export function usePersonHoverCardResolver(): PersonHoverCardResolver | null {
  return React.useContext(PersonHoverCardContext);
}

/**
 * `PersonHoverCardProvider` — lets the host draw the card behind some people's names and avatars
 * (an agent's state and Open agent) in every `PersonHoverCard` below it — the comments' authors
 * and the activity feed's actors among them. Wrap the app (or one surface) once.
 *
 * @example
 * <PersonHoverCardProvider value={{ card: (p) => (p.kind === "agent" ? <AgentCard agent={p} /> : null) }}>…</PersonHoverCardProvider>
 */
export function PersonHoverCardProvider({
  value,
  children,
}: {
  value: PersonHoverCardResolver;
  children: React.ReactNode;
}) {
  return (
    <PersonHoverCardContext.Provider value={value}>
      {children}
    </PersonHoverCardContext.Provider>
  );
}

/* ------------------------------------------------------------------------------------------------
 * PersonName
 * ----------------------------------------------------------------------------------------------*/

/**
 * How a name sits where it is: `sentence` in running text (inherits colour and weight; "(Inactive)"
 * in words), `compact` in a chip or meta line (inherits; a small "Inactive" badge), `row` in a list
 * or picker row (medium weight, foreground; the badge).
 */
export type PersonNameVariant = "sentence" | "compact" | "row";

/** Props for `PersonName`. */
export interface PersonNameProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** The person; `null` reads "Someone" in muted text, with no card. An agent reads through `AgentName`. */
  person: Person | null;
  /** Where the name sits (`PersonNameVariant`). @default "sentence" */
  variant?: PersonNameVariant;
  /** Their avatar before the name, inside the card's trigger. @default false */
  showAvatar?: boolean;
  /** Draw a placeholder the width of a name while the person loads. @default false */
  loading?: boolean;
}

/**
 * `PersonName` — the one way a person is named. Their full name opens their card (`PersonCard`,
 * or the host's through `PersonHoverCardProvider`) on hover, keyboard focus or a tap; it
 * underlines on hover. Someone who left reads muted with "Inactive". An agent (`kind: "agent"`)
 * reads through `AgentName`, with the person it acted for (`forPerson`) as a second name with its
 * own card. Inside a link, a button or a picker option, wrap it in `NoNameCards`: it is then plain
 * text. For plain text (a notice, an email) use `plainName`.
 *
 * @example <PersonName person={asha} />
 * @example <PersonName person={asha} variant="row" showAvatar />
 * @example <PersonName person={{ id: "a1", name: "Scout", kind: "agent", forPerson: manoj }} />
 */
export function PersonName({
  person,
  variant = "sentence",
  showAvatar = false,
  loading = false,
  className,
  ...props
}: PersonNameProps) {
  const cards = useNameCards();
  const resolver = usePersonHoverCardResolver();
  if (loading)
    return (
      <Skeleton
        data-slot="person-name"
        className={cn("inline-block h-3.5 w-[8ch] align-middle", className)}
      />
    );
  if (!person)
    return (
      <span
        data-slot="person-name"
        className={cn("text-muted-foreground", className)}
        {...props}
      >
        Someone
      </span>
    );
  if (person.kind === "agent")
    return (
      <AgentName
        agent={agentOf(person)}
        forPerson={person.forPerson}
        variant={variant}
        showAvatar={showAvatar}
        className={className}
        {...props}
      />
    );
  const inactive = person.status === "inactive";
  const label = (
    <>
      {showAvatar ? (
        <PersonAvatar
          person={person}
          size="xs"
          className="me-1.5 inline-flex align-middle"
        />
      ) : null}
      {person.name}
    </>
  );
  return (
    <span
      data-slot="person-name"
      data-variant={variant}
      data-status={inactive ? "inactive" : undefined}
      className={cn(
        "min-w-0",
        variant === "row" && "font-medium text-foreground",
        inactive && "text-muted-foreground",
        className,
      )}
      {...props}
    >
      {cards && (person.kind ?? "person") === "person" ? (
        <NameCard
          card={(close) =>
            resolver?.card(person, close) ?? <PersonCard person={person} />
          }
        >
          {label}
        </NameCard>
      ) : (
        label
      )}
      {inactive ? (
        variant === "sentence" ? (
          " (Inactive)"
        ) : (
          <>
            {" "}
            <Badge
              variant="outline"
              data-slot="person-name-inactive"
              className="text-xs font-normal text-muted-foreground"
            >
              Inactive
            </Badge>
          </>
        )
      ) : null}
    </span>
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
              {labels?.removedBadge ?? DEFAULT_AGENT_CARD_LABELS.removedBadge}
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

/* ------------------------------------------------------------------------------------------------
 * PersonHoverCard
 * ----------------------------------------------------------------------------------------------*/

/** Props for `PersonHoverCard`. */
export interface PersonHoverCardProps {
  /** The person. */
  person: Person;
  /**
   * The trigger — a `PersonAvatar` (`trigger="avatar"`), or an avatar with a name beside it
   * (`trigger="name"`). A name alone is `PersonName` or `AgentName`, which open their own card.
   */
  children: React.ReactNode;
  /**
   * `avatar` — the children sit in a round ghost button named by the person. `name` — the
   * children are inline content (an author's face and name) in a plain text button.
   * @default "avatar"
   */
  trigger?: "avatar" | "name";
  /**
   * The card's body in place of the standard one — an agent's `AgentCard` with what this place
   * knows about its work, say. A function gets `close` (call it before navigating away).
   * @default the host's card (`PersonHoverCardProvider`), else `PersonCard` or, for an agent, `AgentCard`
   */
  card?: React.ReactNode | ((close: () => void) => React.ReactNode);
  /** Classes for the trigger button. @default undefined */
  className?: string;
}

/**
 * `PersonHoverCard` — hover or focus the trigger (tap it on touch) for the person's card.
 *
 * @example
 * <PersonHoverCard person={p}><PersonAvatar person={p} /></PersonHoverCard>
 * @example
 * <PersonHoverCard person={agent} card={(close) => <AgentCard agent={a} onOpenAgent={close} />}><PersonAvatar person={agent} /></PersonHoverCard>
 */
export function PersonHoverCard({
  person,
  children,
  trigger = "avatar",
  card,
  className,
}: PersonHoverCardProps) {
  const { open, onOpenChange, close, press, contentRef, triggerRef } =
    useCardOpen();
  const body = useCardBody(person, close, card);
  return (
    <HoverCard open={open} onOpenChange={onOpenChange}>
      <HoverCardTrigger
        render={
          trigger === "name" ? (
            <button
              ref={triggerRef}
              type="button"
              data-slot="person-hover-card-name"
              className={cn(
                // A name in a sentence (a button computes `inline` as `inline-block`): a target in
                // a block of text, sized by its line (WCAG 2.2 §2.5.8's inline exception). Where
                // a flex row blockifies it, the host pads it to 24px.
                "inline min-w-0 cursor-default rounded-inline text-start font-medium text-foreground",
                className,
              )}
              onClick={press}
            />
          ) : (
            <Button
              ref={triggerRef}
              variant="ghost"
              size="icon-sm"
              aria-label={personAccessibleName(person)}
              className={cn(
                person.kind === "team" && "rounded-tile",
                // A face hugs its own box: the trigger grows with the avatar, never squeezes it.
                person.kind === "agent" && "size-auto rounded-icon p-px",
                className,
              )}
              onClick={press}
            />
          )
        }
      >
        <NoNameCards>{children}</NoNameCards>
      </HoverCardTrigger>
      <HoverCardContent ref={contentRef} align="start" className="w-72 p-2.5">
        <NoNameCards>{body}</NoNameCards>
      </HoverCardContent>
    </HoverCard>
  );
}

/**
 * The body of a person's card: the caller's `card`, else the host's (`PersonHoverCardProvider`),
 * else `PersonCard` — or, for an agent, `AgentCard` with what its `Person` carries.
 */
function useCardBody(
  person: Person,
  close: () => void,
  card?: React.ReactNode | ((close: () => void) => React.ReactNode),
): React.ReactNode {
  const resolver = React.useContext(PersonHoverCardContext);
  if (card !== undefined)
    return typeof card === "function" ? card(close) : card;
  const custom = resolver?.card(person, close) ?? null;
  if (custom) return custom;
  return person.kind === "agent" ? (
    // A `Person` carries no card facts: the face and the name.
    <AgentCard agent={{ ...agentOf(person), canOpen: false }} />
  ) : (
    <PersonCard person={person} />
  );
}
