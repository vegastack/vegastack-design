// @vegastack agent-name-lazy@0.174.0 sha256-DeoY7vwYF0zwwMj1ER12XthJhikr/03HdMy8gXgfGL0=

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
  const hadFocus = React.useRef(false);
  const boxRef = React.useRef<HTMLSpanElement>(null);
  const loaded = React.useRef(false);

  // Once the card's name is in, focus that was on the text moves to it.
  const onLoaded = React.useCallback(() => {
    if (loaded.current) return;
    loaded.current = true;
    if (!hadFocus.current) return;
    boxRef.current
      ?.querySelector<HTMLElement>(
        "a[href], button, [tabindex]:not([tabindex='-1'])",
      )
      ?.focus();
  }, []);

  if (agent.id == null)
    return (
      <span data-slot="agent-name-lazy" className={className}>
        {agent.name}
      </span>
    );

  const text = (focusable: boolean) => (
    <span
      data-slot="agent-name-lazy"
      tabIndex={focusable ? 0 : undefined}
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

  if (!wanted) return text(true);
  return (
    <span ref={boxRef} data-slot="agent-name-lazy-box" className="contents">
      <React.Suspense fallback={text(false)}>
        <Loaded onLoaded={onLoaded}>
          <AgentName agent={agent} variant={variant} className={className} />
        </Loaded>
      </React.Suspense>
    </span>
  );
}

/** Calls `onLoaded` once its children have mounted (the lazy module has arrived). */
function Loaded({
  onLoaded,
  children,
}: {
  onLoaded: () => void;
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
  const hadFocus = React.useRef(false);
  const boxRef = React.useRef<HTMLSpanElement>(null);
  const loaded = React.useRef(false);
  const onLoaded = React.useCallback(() => {
    if (loaded.current) return;
    loaded.current = true;
    if (!hadFocus.current) return;
    boxRef.current
      ?.querySelector<HTMLElement>(
        "a[href], button, [tabindex]:not([tabindex='-1'])",
      )
      ?.focus();
  }, []);

  if (!person || person.id == null)
    return (
      <span
        data-slot="person-name-lazy"
        className={cn(!person && "text-muted-foreground", className)}
      >
        {person?.name ?? "Someone"}
      </span>
    );

  const text = (focusable: boolean) => (
    <span
      data-slot="person-name-lazy"
      tabIndex={focusable ? 0 : undefined}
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

  if (!wanted) return text(true);
  return (
    <span ref={boxRef} data-slot="person-name-lazy-box" className="contents">
      <React.Suspense fallback={text(false)}>
        <Loaded onLoaded={onLoaded}>
          <PersonName person={person} variant={variant} className={className} />
        </Loaded>
      </React.Suspense>
    </span>
  );
}

export { LazyAgentName, LazyPersonName };
