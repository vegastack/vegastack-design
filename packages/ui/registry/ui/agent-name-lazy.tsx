// @vegastack agent-name-lazy@0.183.0 sha256-hwv3Uw6qwCe7g+kIvhwpGk6jKOVYf8T8RkuGF1KRLOE=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

import type {
  Agent,
  AgentNameProps,
  Person,
  PersonNameProps,
} from "@/components/ui/person-hover-card";

/* ------------------------------------------------------------------------------------------------
 * LazyAgentName and LazyPersonName — `AgentName` and `PersonName` split out of a route's first
 * load: the name as plain text, and the names module only on the first hover or focus. For
 * surfaces on many pages (file cards, a notice) that show a name now and then; the same pattern
 * `PersonAvatar` uses for a face. Inside one module that already holds the names, pass `lazy` to
 * `PersonName`/`AgentName` instead: the same plain text until intent, without a second request.
 * An agent or person with no `id` has no card, so it stays text.
 * ----------------------------------------------------------------------------------------------*/

const AgentName = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/person-hover-card").then((m) => ({
    default: m.AgentName,
  })),
);
const PersonName = /* @__PURE__ */ React.lazy(() =>
  import("@/components/ui/person-hover-card").then((m) => ({
    default: m.PersonName,
  })),
);

/** Props accepted by `LazyAgentName`. */
export interface LazyAgentNameProps {
  /** The agent. */
  agent: Agent;
  /** How the loaded name reads (`AgentName`'s `variant`). @default "compact" */
  variant?: AgentNameProps["variant"];
  /** Classes for the name. @default undefined */
  className?: string;
}

/**
 * The agent's name as text until someone points at it or tabs to it; then the name card loads and
 * takes its place, keeping focus. A removed agent loads at once, so it reads Removed.
 *
 * @example
 * <span>Made by <LazyAgentName agent={file.madeBy} /></span>
 */
function LazyAgentName({
  agent,
  variant = "compact",
  className,
}: LazyAgentNameProps) {
  const [wanted, setWanted] = React.useState(agent.status !== "active");
  const { hadFocus, boxRef, holdFocus, onLoaded } = useFocusHandoff();

  if (agent.id == null)
    return (
      <span data-slot="agent-name-lazy" className={className}>
        {agent.name}
      </span>
    );

  // The loading copy stays focusable and takes back the focus the swap dropped, so a keyboard
  // user is never left on the page body while the card loads.
  const text = (loading: boolean) => (
    <span
      ref={loading ? holdFocus : undefined}
      data-slot="agent-name-lazy"
      tabIndex={0}
      className={cn("outline-none focus-visible:underline", className)}
      onPointerEnter={() => setWanted(true)}
      onFocus={() => {
        hadFocus.current = true;
        setWanted(true);
      }}
    >
      {agent.name}
      <span className="sr-only">{", agent"}</span>
    </span>
  );

  if (!wanted) return text(false);
  return (
    <span ref={boxRef} data-slot="agent-name-lazy-box" className="contents">
      <React.Suspense fallback={text(true)}>
        <Loaded onLoaded={onLoaded}>
          <AgentName agent={agent} variant={variant} className={className} />
        </Loaded>
      </React.Suspense>
    </span>
  );
}

const FOCUSABLE = "a[href], button, [tabindex]:not([tabindex='-1'])";

/** Whether focus was dropped to the page (its element was removed), not moved on by the user. */
const focusDropped = () =>
  document.activeElement == null || document.activeElement === document.body;

/**
 * Keeps focus on a lazy name while its card loads, then hands it to the card's first focusable
 * element as soon as that exists. Swapping the text for the loading copy, and the copy for the
 * card, each removes the focused element; focus is taken back only when it fell to the page, so a
 * user who tabbed on meanwhile keeps their place.
 */
function useFocusHandoff() {
  const hadFocus = React.useRef(false);
  const boxRef = React.useRef<HTMLSpanElement>(null);
  const holdFocus = React.useCallback((el: HTMLElement | null) => {
    if (el && hadFocus.current && focusDropped()) el.focus();
  }, []);
  const onLoaded = React.useCallback(() => {
    const box = boxRef.current;
    if (!box) return;
    const handOff = () => {
      if (!hadFocus.current) return true;
      const target = box.querySelector<HTMLElement>(FOCUSABLE);
      if (!target) return false;
      hadFocus.current = false;
      if (focusDropped()) target.focus();
      return true;
    };
    if (handOff()) return;
    // The card has no focusable element yet (its trigger mounts later): hand off when it appears.
    const observer = new MutationObserver(() => {
      if (handOff()) observer.disconnect();
    });
    observer.observe(box, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["href", "tabindex"],
    });
    return () => observer.disconnect();
  }, []);
  return { hadFocus, boxRef, holdFocus, onLoaded };
}

/** Calls `onLoaded` once its children have mounted (the lazy module has arrived). */
function Loaded({
  onLoaded,
  children,
}: {
  onLoaded: () => void | (() => void);
  children: React.ReactNode;
}) {
  React.useEffect(onLoaded, [onLoaded]);
  return children;
}

/** Props accepted by `LazyPersonName`. */
export interface LazyPersonNameProps {
  /** The person; `null` reads "Someone". */
  person: Person | null;
  /** How the loaded name reads (`PersonName`'s `variant`). @default "sentence" */
  variant?: PersonNameProps["variant"];
  /** Classes for the name. @default undefined */
  className?: string;
}

/**
 * The person's name as text until someone points at it or tabs to it; then `PersonName` loads and
 * takes its place, keeping focus. Someone who left loads at once, so it reads Inactive.
 *
 * @example
 * <span>Shared by <LazyPersonName person={share.by} /></span>
 */
function LazyPersonName({
  person,
  variant = "sentence",
  className,
}: LazyPersonNameProps) {
  const [wanted, setWanted] = React.useState(person?.status === "inactive");
  const { hadFocus, boxRef, holdFocus, onLoaded } = useFocusHandoff();

  if (!person || person.id == null)
    return (
      <span
        data-slot="person-name-lazy"
        className={cn(!person && "text-muted-foreground", className)}
      >
        {person?.name ?? "Someone"}
      </span>
    );

  // The loading copy stays focusable and takes back the focus the swap dropped, so a keyboard
  // user is never left on the page body while the card loads.
  const text = (loading: boolean) => (
    <span
      ref={loading ? holdFocus : undefined}
      data-slot="person-name-lazy"
      tabIndex={0}
      className={cn("outline-none focus-visible:underline", className)}
      onPointerEnter={() => setWanted(true)}
      onFocus={() => {
        hadFocus.current = true;
        setWanted(true);
      }}
    >
      {person.name}
    </span>
  );

  if (!wanted) return text(false);
  return (
    <span ref={boxRef} data-slot="person-name-lazy-box" className="contents">
      <React.Suspense fallback={text(true)}>
        <Loaded onLoaded={onLoaded}>
          <PersonName person={person} variant={variant} className={className} />
        </Loaded>
      </React.Suspense>
    </span>
  );
}

export { LazyAgentName, LazyPersonName };
