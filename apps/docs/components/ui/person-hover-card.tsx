// @vegastack person-hover-card@0.160.0 sha256-sxDPN+fAMoIsSefWBjtNJ27S/2zNddr0sCtiXg+b/C0=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  PersonAvatar,
  PersonName,
  personAccessibleName,
  type Person,
  type PersonAway,
} from "@/components/ui/person-avatar";
import { PersonBadge } from "@/components/ui/searchable-select";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { toast } from "@/components/ui/toast";
import { AgentCard, agentOf } from "@/components/ui/agent-name";

/* ------------------------------------------------------------------------------------------------
 * PersonHoverCard — a person behind an avatar, and the card behind every name: hover or focus
 * (tap on touch) opens `PersonCard` — a 40px avatar, the full name, the email (a click copies it),
 * their groups ("Sales · Design") and, while they are away, until when and who to go to instead.
 * A person without an account (a free-text participant) shows initials and just the name. A group
 * (`kind: "team"`) is drawn as its rounded-square tile; an agent (`kind: "agent"`) as its face.
 * `PersonName` and `AgentName` open their cards through `NameCard`, below.
 * `PersonHoverCardProvider` lets the host draw a richer card for some of them.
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
