// @vegastack overview-grid@0.186.0 sha256-8Vz1Z8jDE+HBfNv6dSUY4ONm4AqE4XAY6iBYbnHO/1w=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Lock } from "lucide-react";

import type { IconValue } from "@/lib/icon-data";
import type { AvatarHue } from "@/components/ui/avatar";
import type { AgentFaceSpec } from "@/components/ui/agent-face";
import {
  AgentActivity,
  AgentActivityMark,
} from "@/components/ui/agent-activity";
import { Empty } from "@/components/ui/empty";
import type { IllustrationName } from "@/components/ui/illustration";
import { PlaceIcon, placeIconOf } from "@/components/ui/place-icon";
import { Image } from "@/components/ui/image";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { MembersStack } from "@/components/ui/members-stack";
import { Card } from "@/components/ui/card";
import { RelativeTime } from "@/components/ui/relative-time";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkflowIcon } from "@/components/ui/workflow-icon";

/* ------------------------------------------------------------------------------------------------
 * OverviewGrid — the one overview of a list of spaces, projects or agents (L12, L32). It answers
 * "what needs me?" before anything else: your items first as `LivingCard`s that show life — who
 * and which agents are working now (faces plus the presence dot), what needs you (a count or one
 * line) and one AI line — then everything else as compact `JoinRow`s with a ghost Join
 * (`layout="rows"`). Never a uniform grid of identical boxes with a repeated label on each.
 *
 * Every state is designed: `loading` holds the final layout's size with skeletons (no shift),
 * `empty` is a quiet tier-2 empty (a small dot-matrix mark, one sentence, one action), `no-access`
 * says why in one line, and more than `max` items (6) shows the first six and "All spaces".
 *
 * Server-safe: `LivingCard`, `OverviewGrid` and their skeletons hold no state; `JoinRow` is the
 * client leaf (its optimistic Join and Undo).
 * ----------------------------------------------------------------------------------------------*/

/** What an overview lists. */
export type OverviewKind = "space" | "project" | "agent";

/** The words each kind uses. */
export const OVERVIEW_WORDS: Record<
  OverviewKind,
  {
    one: string;
    many: string;
    yours: string;
    others: string;
    join: string;
    joined: string;
    empty: string;
    noAccess: string;
    othersEmpty: string;
  }
> = {
  space: {
    one: "space",
    many: "spaces",
    yours: "Your spaces",
    others: "More spaces",
    join: "Join",
    joined: "Joined",
    empty:
      "Spaces you join show up here, with who is working in them and what needs you.",
    noAccess:
      "Only members can browse spaces in this workspace. Ask an admin to add you.",
    othersEmpty: "You're in every space in this workspace.",
  },
  project: {
    one: "project",
    many: "projects",
    yours: "Your projects",
    others: "More projects",
    join: "Join",
    joined: "Joined",
    empty:
      "Projects you're part of show up here, with who is working on them and what needs you.",
    noAccess:
      "You don't have access to the projects here. Ask the space's owner to add you.",
    othersEmpty: "You're part of every project here.",
  },
  agent: {
    one: "agent",
    many: "agents",
    yours: "Your agents",
    others: "More agents",
    join: "Add",
    joined: "Added",
    empty:
      "Agents you work with show up here, with what they're doing and what needs your answer.",
    noAccess:
      "Agents in this workspace are shared by invitation. Ask an admin to add you.",
    othersEmpty: "You already work with every agent here.",
  },
};

/**
 * The cards' grid (density), by its own width: one column, two from 32.5rem, three once each card
 * gets at least ~260px (50.75rem) — so a page squeezed by a panel drops a column. Cards in a row
 * share one height (R7).
 */
const OVERVIEW_GRID =
  "grid grid-cols-1 gap-4 @min-[32.5rem]/overview-grid:grid-cols-2 @min-[50.75rem]/overview-grid:grid-cols-3";

/** Each kind's empty-state sketch (the design's: Spaces, Projects' tasks, Agents). */
const ART_OF: Record<OverviewKind, IllustrationName> = {
  space: "sketch-spaces",
  project: "sketch-tasks",
  agent: "sketch-agent",
};

/** "Scout working now", "Scout and Asha working", "Scout and 3 more working". */
function workingCaption(people: readonly LivingCardPerson[]): string {
  const first = people.map((person) => person.name.split(" ")[0]);
  if (first.length === 1) return `${first[0]} working now`;
  if (first.length === 2) return `${first[0]} and ${first[1]} working`;
  return `${first[0]} and ${first.length - 1} more working`;
}

/**
 * A generated cover band per hue (R7): a soft wash of the mark's hue that fades across the band,
 * with the mark's icon large and faint at its end. Literal for Tailwind.
 */
const BAND_HUE: Record<AvatarHue, string> = {
  blue: "from-tag-blue-subtle text-tag-blue-text",
  cyan: "from-tag-cyan-subtle text-tag-cyan-text",
  green: "from-tag-green-subtle text-tag-green-text",
  lime: "from-tag-lime-subtle text-tag-lime-text",
  yellow: "from-tag-yellow-subtle text-tag-yellow-text",
  orange: "from-tag-orange-subtle text-tag-orange-text",
  red: "from-tag-red-subtle text-tag-red-text",
  pink: "from-tag-pink-subtle text-tag-pink-text",
  magenta: "from-tag-magenta-subtle text-tag-magenta-text",
  purple: "from-tag-purple-subtle text-tag-purple-text",
};

/** A person or agent at work, as a `LivingCard` shows them. */
export interface LivingCardPerson extends Pick<
  Person,
  "name" | "image" | "hue" | "kind" | "face"
> {
  /** A stable key. @default its index */
  id?: string;
}

/** A space's or project's cover band: generated from its mark, or an uploaded image. */
export type LivingCardCover =
  | { kind: "generated" }
  | {
      kind: "image";
      /** The image's URL, resolved by the host. */
      src: string;
    };

/** Props accepted by `LivingCard`. */
export interface LivingCardProps extends Omit<
  React.ComponentProps<"div">,
  "title"
> {
  /** What the card is: a space, a project or an agent. Picks its mark, its band and its words. */
  kind: OverviewKind;
  /** The item's name; the card's one link when `href` is set. */
  name: string;
  /** Where the card goes. @default undefined */
  href?: string;
  /** The link element to render instead of `<a>` (a router `Link`). @default undefined */
  linkRender?: React.ReactElement<Record<string, unknown>>;
  /** A space's or project's chosen icon, on its `IdentityMark` tile. @default the kind's default */
  icon?: IconValue | null;
  /** The identity mark's hue; the generated cover takes it too. @default undefined */
  hue?: AvatarHue | null;
  /** An agent's face. @default picked from `name` */
  face?: AgentFaceSpec | null;
  /**
   * A space's or project's cover band (R7): `generated` washes the band in the mark's hue with its
   * icon large and faint; `image` shows an uploaded picture. An agent's card always has its band:
   * its face and what it is doing now. @default undefined (no band)
   */
  cover?: LivingCardCover;
  /** Only its members can open it: a small lock after the name. Open is the default and says nothing. @default false */
  private?: boolean;
  /**
   * The one AI line (L24, R3: Geist Sans, body size): for a space or project what is going on, for
   * an agent its last result ("Filed ₹48,300 of expenses to Xero this week."). @default undefined
   */
  brief?: React.ReactNode;
  /**
   * A space or project: who and which agents are working in it now, drawn small with "Scout and
   * 2 more working"; an agent among them lights the presence dot. @default []
   */
  working?: readonly LivingCardPerson[];
  /** A space or project: the next open thing, shown when nobody is working now ("Northwind redlines"). @default undefined */
  next?: { title: string; due?: string };
  /** An agent: what it is doing now ("Reading Halcyon's pricing"); set, the agent is working. @default undefined */
  now?: string;
  /**
   * What needs you: a count ("3 need you") or one line ("Approve the Q3 budget"). Nothing when
   * nothing does. @default undefined
   */
  needs?: number | string;
  /** When it last changed, at the end of the title's line ("3h"). @default undefined */
  activeAt?: Date | string | number;
  /** The element the name renders as. @default "h3" */
  titleAs?: "h2" | "h3" | "h4" | "p";
}

/** The band at the card's top: a cover for a space or project, the face at work for an agent. */
function Band({
  kind,
  name,
  icon,
  hue,
  face,
  cover,
  now,
}: Pick<
  LivingCardProps,
  "kind" | "name" | "icon" | "hue" | "face" | "cover" | "now"
>) {
  if (kind === "agent")
    return (
      <div
        data-slot="living-card-band"
        data-kind="agent"
        data-working={now ? "" : undefined}
        className="flex h-20 min-w-0 items-center gap-3 bg-linear-to-r from-muted/60 to-transparent px-4"
      >
        <span
          className={cn(
            "inline-flex shrink-0 rounded-full",
            now && "glow-presence",
          )}
        >
          <PersonAvatar
            person={{ name, kind: "agent", face }}
            size="lg"
            faceState={now ? "working" : "idle"}
            aria-hidden
          />
        </span>
        <span
          data-slot="living-card-now"
          className={cn(
            "flex min-w-0 items-center gap-1.5 text-muted-foreground",
            // Pixel is only the live step line; idle words are Geist Sans.
            now ? "font-pixel text-xs" : "text-sm",
          )}
        >
          {now ? <AgentActivityMark state="working" size="dot" /> : null}
          <span className="truncate">{now ?? "Waiting for its next run"}</span>
        </span>
      </div>
    );
  if (!cover) return null;
  const mark = placeIconOf(icon ?? null, hue, kind);
  const generated = (
    <div
      aria-hidden
      data-slot="living-card-band"
      data-kind="generated"
      className={cn(
        "relative flex h-20 w-full items-center justify-end overflow-hidden bg-linear-to-r to-transparent pe-4",
        mark.hue ? BAND_HUE[mark.hue] : "from-muted text-muted-foreground",
      )}
    >
      <PlaceIcon
        variant="glyph"
        kind={kind}
        icon={{ kind: "icon", name: mark.icon }}
        size="xl"
        className="text-current opacity-25 [&_svg]:stroke-1"
      />
    </div>
  );
  if (cover.kind === "image")
    // An uploaded picture; one that fails to load falls back to the generated band.
    return (
      <div data-slot="living-card-band" data-kind="image" className="h-20">
        <Image
          src={cover.src}
          alt=""
          rounded="none"
          className="size-full"
          fallback={generated}
        />
      </div>
    );
  return generated;
}

/**
 * `LivingCard` — one of your spaces, projects or agents, in one fixed order per kind (R7): an
 * optional cover band (an agent's band is its face and what it is doing now), the title line —
 * mark, name, lock, presence dot, and when it last changed at its end — the one AI line, who is
 * working now (or the next open thing), and what needs you at the foot. Cards in a row share one
 * height. Composes `Card` (DS-2.27: `media`, the whole-card link and the lift).
 *
 * @example
 * <LivingCard
 *   kind="space"
 *   name="Design"
 *   href="/spaces/design"
 *   icon={{ kind: "icon", name: "palette" }}
 *   hue="purple"
 *   cover={{ kind: "generated" }}
 *   brief="Launch review moved to Thursday; Scout drafted the press note."
 *   working={[{ name: "Scout", kind: "agent" }, { name: "Asha Rao", hue: "green" }]}
 *   needs={3}
 *   activeAt={updatedAt}
 * />
 * <LivingCard kind="agent" name="Ledger" now="Matching receipts · Xero" brief="Filed ₹48,300 this week." needs="Pick categories for 3 receipts" />
 *
 * @deprecated Use `PlaceCard` for a space and `AgentCard` for an agent (design refresh); it goes once the web's spaces overview moves.
 */
export function LivingCard({
  kind,
  name,
  href,
  linkRender,
  icon,
  hue,
  face,
  cover,
  private: isPrivate = false,
  brief,
  working = [],
  next,
  now,
  needs,
  activeAt,
  titleAs: TitleTag = "h3",
  className,
  ...props
}: LivingCardProps) {
  const agent = kind === "agent";
  const agentWorking = agent
    ? now != null
    : working.some((person) => person.kind === "agent");
  // The mark beside a space's or project's name means one thing: an agent is working in it now
  // (AgentActivityMark on the presence token). People working alone show only in the faces line.
  // An agent says it once, in its band.
  const live = agentWorking;

  let life: React.ReactNode = null;
  if (!agent) {
    if (working.length)
      life = (
        <span
          data-slot="living-card-working"
          className="flex h-6 min-w-0 items-center gap-2 text-sm text-muted-foreground"
        >
          <MembersStack popover={false} people={working.slice(0, 3)} />
          <span className="truncate">{workingCaption(working)}</span>
        </span>
      );
    else if (next)
      life = (
        <span
          data-slot="living-card-next"
          className="flex h-6 min-w-0 items-center gap-2 text-sm"
        >
          <WorkflowIcon group="unstarted" size="sm" label="" />
          <span className="min-w-0 truncate text-foreground">{next.title}</span>
          {next.due ? (
            <span className="-ms-1 shrink-0 text-muted-foreground">
              · {next.due}
            </span>
          ) : null}
        </span>
      );
    else
      life = (
        <span
          data-slot="living-card-quiet"
          className="flex h-6 items-center text-sm text-muted-foreground"
        >
          Quiet right now
        </span>
      );
  }

  // What needs you, in one form (R7): a count chip in ink, or the one thing as medium text. Never a
  // coloured dot: colour is the agent's presence, and the unread dot belongs to lists.
  const needsNode =
    needs == null || needs === 0 ? null : (
      <span
        data-slot="living-card-needs"
        className="flex min-w-0 items-start gap-2 text-sm font-medium text-foreground"
      >
        {typeof needs === "number" ? (
          <>
            <span
              data-slot="living-card-needs-count"
              className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-capsule bg-foreground px-1.5 text-xs font-semibold text-background tabular-nums"
            >
              {needs}
            </span>
            <span className="min-w-0">
              {needs === 1 ? "needs" : "need"} you
            </span>
          </>
        ) : (
          <>
            {/* The same 16px leading slot as the next-thing row, so both lines share one text edge. */}
            <span className="flex h-5 w-4 shrink-0 items-center justify-center">
              <AgentActivityMark state="needs-you" />
            </span>
            <span className="line-clamp-2 min-w-0">{needs}</span>
          </>
        )}
      </span>
    );

  const band = (
    <Band
      kind={kind}
      name={name}
      icon={icon}
      hue={hue}
      face={face}
      cover={cover}
      now={now}
    />
  );
  const hasBand = agent || cover != null;

  return (
    <Card
      data-kind={kind}
      data-living=""
      size="sm"
      href={href}
      linkRender={linkRender}
      media={hasBand ? band : undefined}
      className={cn(
        "h-full gap-0 py-0",
        href !== undefined && "has-focus-visible:layer-focus",
        className,
      )}
      {...props}
    >
      <div
        data-slot="living-card-body"
        className="flex min-w-0 flex-1 flex-col gap-1 p-3"
      >
        <div className="flex min-w-0 items-center gap-3">
          <TitleTag
            data-slot="living-card-heading"
            className="flex min-w-0 flex-1 items-center gap-2 text-base leading-snug font-semibold text-foreground"
          >
            <span
              data-slot="living-card-title"
              className="flex h-6 min-w-0 items-center gap-2"
            >
              {agent ? null : <PlaceIcon kind={kind} icon={icon} hue={hue} />}
              <span className="min-w-0 truncate">{name}</span>
              {isPrivate ? (
                <Lock
                  aria-label="Private"
                  role="img"
                  className="size-3.5 shrink-0 text-muted-foreground"
                />
              ) : null}
            </span>
            {live && !agent ? (
              // R15: an agent at work here is the presence dot on Strike's beat.
              <AgentActivity
                data-slot="living-card-live"
                size="dot"
                state="working"
                label="An agent is working"
              />
            ) : null}
          </TitleTag>
          {activeAt != null ? (
            <RelativeTime
              date={activeAt}
              className="shrink-0 justify-end text-end text-xs text-muted-foreground tabular-nums"
            />
          ) : null}
        </div>
        {brief != null ? (
          // The AI line holds its two lines, so every card of a kind lays out the same (R7).
          <p
            data-slot="living-card-brief"
            className="line-clamp-2 min-h-10 text-sm text-muted-foreground"
          >
            {brief}
          </p>
        ) : null}
        {life != null || needsNode != null ? (
          <div
            data-slot="living-card-foot"
            className="mt-auto flex min-w-0 flex-col gap-2 pt-3"
          >
            {life}
            {needsNode}
          </div>
        ) : null}
      </div>
    </Card>
  );
}

/** Props accepted by `LivingCardSkeleton`. */
export interface LivingCardSkeletonProps extends React.ComponentProps<"div"> {
  /** Hold a band's place, as the cards it stands in for (agents always; spaces with a `cover`). @default false */
  band?: boolean;
}

/**
 * `LivingCardSkeleton` — a living card's shape while it loads, in its fixed order: the band
 * (when the cards have one), the title line, the two-line AI line and the foot.
 *
 * @example
 * <LivingCardSkeleton band />
 */
export function LivingCardSkeleton({
  band = false,
  className,
  ...props
}: LivingCardSkeletonProps) {
  return (
    <div
      data-slot="living-card-skeleton"
      data-surface=""
      aria-hidden
      className={cn(
        "flex flex-col gap-1 rounded-card bg-surface p-2",
        className,
      )}
      {...props}
    >
      {band ? <Skeleton className="h-20 rounded-block" /> : null}
      <div className="flex flex-col gap-1 px-3 pt-3 pb-3">
        <div className="flex h-6 items-center gap-2">
          <Skeleton className="size-6 rounded-tile" />
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="ms-auto h-3 w-8" />
        </div>
        <div className="flex h-10 flex-col justify-center gap-2">
          <Skeleton className="h-3.5 w-11/12" />
          <Skeleton className="h-3.5 w-3/5" />
        </div>
        <div className="flex flex-col gap-2 pt-3">
          <div className="flex h-6 items-center gap-2">
            <Skeleton className="size-6 rounded-full" />
            <Skeleton className="h-3.5 w-32" />
          </div>
          <div className="flex h-5 items-center">
            <Skeleton className="h-3.5 w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Props accepted by `OverviewGrid`. */
export interface OverviewGridProps extends Omit<
  React.ComponentProps<"section">,
  "title"
> {
  /** What it lists. Picks its words, its empty mark and its "All …" link. */
  kind: OverviewKind;
  /** `cards` — your items as `LivingCard`s · `rows` — the rest as `JoinRow`s. @default "cards" */
  layout?: "cards" | "rows";
  /** The section's heading, drawn by `SectionHeader` with the count after it. @default "Your spaces" (`rows`: "More spaces") */
  title?: React.ReactNode;
  /** The heading's element. @default "h2" */
  titleAs?: "h2" | "h3";
  /**
   * `ready` shows the items · `loading` holds their place with skeletons · `empty` is the quiet
   * tier-2 empty · `no-access` says why the person can't see them. @default "ready"
   */
  state?: "ready" | "loading" | "empty" | "no-access";
  /** The most items shown; past it the header ends in "All spaces". @default 6 */
  max?: number;
  /** How many there are when the children are only the first page. @default the children's count */
  total?: number;
  /** Where "All …" goes; without it the link never shows. @default undefined */
  allHref?: string;
  /** The link element for "All …" (a router `Link`). @default undefined */
  linkRender?: React.ReactElement<Record<string, unknown>>;
  /** The empty state's one action ("New space"), a `Button`. @default undefined */
  emptyAction?: React.ReactNode;
  /** The empty state's sentence. @default by kind */
  emptyText?: React.ReactNode;
  /** Why the person can't see them. @default by kind */
  noAccessText?: React.ReactNode;
  /** How many skeletons stand in while loading. @default 4 (`rows`: 3) */
  skeletons?: number;
  /** `LivingCard`s (`cards`) or `JoinRow`s (`rows`). @default undefined */
  children?: React.ReactNode;
}

/**
 * `OverviewGrid` — a heading, then your items as living cards (or the rest as Join rows), with
 * every state designed: skeletons that hold the layout, a quiet empty, no access, and "All …"
 * past six.
 *
 * @example
 * <OverviewGrid kind="space" total={14} allHref="/spaces/all" emptyAction={<Button>New space</Button>}>
 *   {mine.map((space) => <LivingCard key={space.id} kind="space" {...space} />)}
 * </OverviewGrid>
 * <OverviewGrid kind="space" layout="rows">
 *   {others.map((space) => <JoinRow key={space.id} kind="space" {...space} onJoin={() => join(space.id)} onUndo={() => leave(space.id)} />)}
 * </OverviewGrid>
 *
 * @deprecated Lay `PlaceCard`s out in a grid (design refresh); it goes once the web's spaces overview moves.
 */
export function OverviewGrid({
  kind,
  layout = "cards",
  title,
  titleAs = "h2",
  state = "ready",
  max = 6,
  total,
  allHref,
  linkRender,
  emptyAction,
  emptyText,
  noAccessText,
  skeletons = layout === "rows" ? 3 : 4,
  className,
  children,
  ...props
}: OverviewGridProps) {
  const words = OVERVIEW_WORDS[kind];
  const rows = layout === "rows";
  const items = React.Children.toArray(children);
  const count = Math.max(total ?? items.length, items.length);
  // R7: one order per card kind. When any card carries a cover band, every card of the grid does
  // (the rest take the generated one), so a row never mixes banded and bare cards.
  const banded =
    !rows &&
    items.some(
      (item) =>
        React.isValidElement<LivingCardProps>(item) && item.props.cover != null,
    );
  const shown = items
    .slice(0, max)
    .map((item) =>
      banded &&
      React.isValidElement<LivingCardProps>(item) &&
      item.props.kind !== "agent" &&
      item.props.cover == null
        ? React.cloneElement(item, { cover: { kind: "generated" } })
        : item,
    );
  const more = state === "ready" && allHref != null && count > shown.length;

  let allLink: React.ReactNode = null;
  if (more) {
    const linkProps = {
      href: allHref,
      "data-slot": "overview-grid-all",
      className:
        "shrink-0 rounded-inline text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground",
      children: `All ${words.many}`,
    };
    allLink = linkRender ? (
      React.cloneElement(linkRender, linkProps)
    ) : (
      <a {...linkProps} />
    );
  }

  let body: React.ReactNode;
  if (state === "loading")
    body = rows ? (
      <ul className="-mx-2 flex flex-col gap-0.5">
        {Array.from({ length: skeletons }, (_, index) => (
          <li key={index}>
            <JoinRowSkeleton />
          </li>
        ))}
      </ul>
    ) : (
      <div data-slot="overview-grid-cards" className={OVERVIEW_GRID}>
        {Array.from({ length: skeletons }, (_, index) => (
          <LivingCardSkeleton key={index} band={kind === "agent"} />
        ))}
      </div>
    );
  else if (state === "no-access")
    body = (
      <p
        data-slot="overview-grid-no-access"
        data-surface=""
        className="flex min-w-0 items-start gap-3 rounded-card bg-surface px-4 py-3 text-sm text-muted-foreground"
      >
        <span className="flex h-5 shrink-0 items-center">
          <Lock aria-hidden className="size-4" />
        </span>
        <span className="min-w-0">{noAccessText ?? words.noAccess}</span>
      </p>
    );
  else if (state === "empty" || shown.length === 0)
    body = rows ? (
      <p
        data-slot="overview-grid-empty"
        className="py-2 text-sm text-muted-foreground"
      >
        {emptyText ?? words.othersEmpty}
      </p>
    ) : (
      <Empty
        tier="section"
        art={ART_OF[kind]}
        data-slot="overview-grid-empty"
        data-surface=""
        className="rounded-card bg-surface motion-enter-up"
        description={emptyText ?? words.empty}
        action={
          emptyAction != null ? (
            <div className="flex items-center gap-2">{emptyAction}</div>
          ) : undefined
        }
      />
    );
  else
    body = rows ? (
      <ul
        data-slot="overview-grid-rows"
        className="@container/join-list -mx-2 flex flex-col gap-0.5"
      >
        {shown.map((item, index) => (
          <li key={(item as React.ReactElement).key ?? index}>{item}</li>
        ))}
      </ul>
    ) : (
      <div data-slot="overview-grid-cards" className={OVERVIEW_GRID}>
        {shown}
      </div>
    );

  return (
    <section
      data-slot="overview-grid"
      data-kind={kind}
      data-layout={layout}
      data-state={state}
      aria-busy={state === "loading" || undefined}
      className={cn(
        "@container/overview-grid flex min-w-0 flex-col gap-3",
        className,
      )}
      {...props}
    >
      <SectionHeader
        title={title ?? (rows ? words.others : words.yours)}
        count={state === "ready" && count > 0 ? count : undefined}
        action={allLink}
        headingLevel={titleAs}
        size="lg"
      />
      {body}
    </section>
  );
}

/**
 * `JoinRowSkeleton` — a Join row's exact shape while it loads: the 40px row, its mark, name and
 * line, and the Join button's footprint.
 *
 * @example
 * <JoinRowSkeleton />
 */
export function JoinRowSkeleton({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="join-row-skeleton"
      aria-hidden
      className={cn("flex h-10 min-w-0 items-center gap-3 px-2", className)}
      {...props}
    >
      <Skeleton className="size-6 shrink-0 rounded-tile" />
      <Skeleton className="h-3.5 w-28" />
      <Skeleton className="h-3.5 min-w-0 flex-1 max-sm:hidden" />
      <Skeleton className="ms-auto h-7 w-12 shrink-0 rounded-control" />
    </div>
  );
}
