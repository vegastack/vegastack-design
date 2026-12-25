// @vegastack person-hover-card@0.205.10 sha256-DjvmEJ9a+pXotfBRRnDs2GsBGy/6uDeAe7Ak2WeY0ms=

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
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import type { AgentFaceSpec, FaceState } from "@/components/ui/agent-face";
import type { AgentCardLabels } from "@/components/ui/person-card";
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
 * (`kind: "team"`) or a project (`kind: "project"`) is drawn as its rounded-square tile; an agent (`kind: "agent"`) as its face.
 * `PersonHoverCardProvider` lets the host draw a richer card for some of them.
 *
 * The names live here too, with the cards they open: `PersonName` (the one way a person is named)
 * and `AgentName` (the one way an agent is named) sit in `NameCard`, and a card names people in
 * turn (an agent's Maintainers), so names and cards are one part. It builds on `person-avatar`
 * (the faces, the `Person` shape, `PersonBadge`) and nothing above it.
 * ----------------------------------------------------------------------------------------------*/

export type { Person, PersonAway } from "@/components/ui/person-avatar";

/* ------------------------------------------------------------------------------------------------
 * Card bodies, loaded on demand
 *
 * `PersonCard` and `AgentCard` live in `person-card` and load the first time a card opens, so a
 * page of names never downloads them; the card shows a skeleton for that moment.
 * ----------------------------------------------------------------------------------------------*/

const loadCards = () => import("@/components/ui/person-card");

function CardLoading() {
  return (
    <div data-slot="person-card-loading" className="flex items-center gap-3">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <SkeletonText lines={2} className="flex-1" />
    </div>
  );
}

const PersonCardBody = React.lazy(() =>
  loadCards().then((m) => ({ default: m.PersonCard })),
);
const AgentCardBody = React.lazy(() =>
  loadCards().then((m) => ({ default: m.AgentCard })),
);

/**
 * `LazyPersonCard` — `PersonCard`, loaded the first time it renders (a skeleton until then): for a
 * card body inside a hover card or popover, so the page that holds it never downloads it up front.
 *
 * @example <LazyPersonCard person={p} />
 */
export function LazyPersonCard(
  props: React.ComponentProps<typeof PersonCardBody>,
): React.ReactNode {
  return (
    <React.Suspense fallback={<CardLoading />}>
      <PersonCardBody {...props} />
    </React.Suspense>
  );
}

/**
 * `LazyAgentCard` — `AgentCard`, loaded the first time it renders (a skeleton until then).
 *
 * @example <LazyAgentCard agent={a} />
 */
export function LazyAgentCard(
  props: React.ComponentProps<typeof AgentCardBody>,
): React.ReactNode {
  return (
    <React.Suspense fallback={<CardLoading />}>
      <AgentCardBody {...props} />
    </React.Suspense>
  );
}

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
function useCardOpen(initialOpen = false) {
  const [open, setOpen] = React.useState(initialOpen);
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
  /**
   * Resolve the card only on intent: the name is plain, focusable text until it is hovered or
   * focused, then the card's trigger takes its place, open, keeping focus — for long lists of
   * names that should cost nothing until someone points at one. @default false
   */
  lazy?: boolean;
}

/**
 * `NameCard` — the trigger every `PersonName` and `AgentName` sits in: an inline text button that
 * underlines on hover and opens its card on hover, on keyboard focus (FOC-13: the card is the
 * focus cue, no ring) and on a tap; Enter on the focused name steps into the card, so its link is
 * reachable by keyboard. Names inside it and inside its card are plain text.
 *
 * @example <NameCard card={<PersonCard person={p} />}>{p.name}</NameCard>
 */
export function NameCard({ lazy = false, ...props }: NameCardProps) {
  const [wanted, setWanted] = React.useState(!lazy);
  const focused = React.useRef(false);
  if (wanted)
    return <NameCardTrigger {...props} initialOpen={lazy} focus={focused} />;
  return (
    <span
      data-slot="name-card-deferred"
      tabIndex={0}
      className={cn(
        "rounded-inline decoration-muted-foreground underline-offset-2 outline-none hover:underline focus-visible:underline",
        props.className,
      )}
      onPointerEnter={() => setWanted(true)}
      onFocus={() => {
        focused.current = true;
        setWanted(true);
      }}
    >
      <NoNameCards>{props.children}</NoNameCards>
    </span>
  );
}

function NameCardTrigger({
  card,
  children,
  width = "w-72",
  className,
  initialOpen,
  focus,
}: Omit<NameCardProps, "lazy"> & {
  initialOpen: boolean;
  focus: React.RefObject<boolean>;
}) {
  const { open, onOpenChange, close, press, contentRef, triggerRef } =
    useCardOpen(initialOpen);
  // A lazy name that was focused hands its focus to the trigger that replaced it.
  React.useEffect(() => {
    if (!focus.current) return;
    focus.current = false;
    triggerRef.current?.focus();
  }, [focus, triggerRef]);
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
  /**
   * `removed` — the agent was removed: "Removed" after its name, and its card says so;
   * `archived` — archived by someone who can edit it: "Archived" after its name.
   */
  status: "active" | "removed" | "archived";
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
export function agentPerson(agent: Agent, forPerson?: Person | null): Person {
  return {
    id: agent.id,
    name: agent.name,
    face: agent.face,
    kind: "agent",
    status: agent.status === "active" ? "active" : "inactive",
    forPerson: forPerson ?? null,
  };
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
  /**
   * Resolve the card only on hover or focus (`NameCard`'s `lazy`): plain text until then. For a
   * list or a feed with many names. @default false
   */
  lazy?: boolean;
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
  lazy = false,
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
        lazy={lazy}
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
          lazy={lazy}
          card={(close) =>
            resolver?.card(person, close) ?? <LazyPersonCard person={person} />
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
  /** Resolve the card only on hover or focus: plain text until then. @default false */
  lazy?: boolean;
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
  lazy = false,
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
  // Removed or archived: muted, with its badge (the inactive state, API-49).
  const removed = agent.status !== "active";
  const badge =
    agent.status === "archived"
      ? "Archived"
      : (labels?.removedBadge ?? "Removed");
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
          lazy={lazy}
          card={(close) =>
            resolver?.card(person, close) ?? (
              <LazyAgentCard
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
          <span className="text-muted-foreground"> ({badge})</span>
        ) : (
          <>
            {" "}
            <Badge
              variant="outline"
              data-slot="agent-name-removed"
              className="text-xs font-normal text-muted-foreground"
            >
              {badge}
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
            lazy={lazy}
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
                (person.kind === "team" || person.kind === "project") &&
                  "rounded-tile",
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
    <LazyAgentCard agent={{ ...agentOf(person), canOpen: false }} />
  ) : (
    <LazyPersonCard person={person} />
  );
}
