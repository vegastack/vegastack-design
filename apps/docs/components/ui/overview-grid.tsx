// @vegastack overview-grid@0.173.0 sha256-eNqkv1qt3en9TkNOoTPl7sh0W48y6b61po+LMGZFsYo=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Lock } from "lucide-react";

import type { IconValue } from "@/lib/icon-data";
import type { AvatarHue } from "@/components/ui/avatar";
import type { AgentFaceSpec } from "@/components/ui/agent-face";
import { EmptyHeroMark } from "@/components/ui/empty-hero";
import { IdentityMark } from "@/components/ui/identity-mark";
import { MiniFaces, type MiniFacesPerson } from "@/components/ui/mini-faces";
import { MiniList, type MiniListItem } from "@/components/ui/mini-list";
import { MiniThread, type MiniThreadTurn } from "@/components/ui/mini-thread";
import { NotificationDot } from "@/components/ui/notification-dot";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { PreviewCard } from "@/components/ui/preview-card";
import { RelativeTime } from "@/components/ui/relative-time";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";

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
 * gets at least ~260px (50.75rem) — so a page squeezed by a panel drops a column. Each card takes
 * its own height, so a quiet card stays short beside a live one.
 */
const OVERVIEW_GRID =
  "grid grid-cols-1 items-start gap-4 @min-[32.5rem]/overview-grid:grid-cols-2 @min-[50.75rem]/overview-grid:grid-cols-3";

const MARK_OF: Record<OverviewKind, "people" | "tasks" | "agents"> = {
  space: "people",
  project: "tasks",
  agent: "agents",
};

/** "Scout working now", "Scout and Asha working now", "Scout and 3 more working". */
function workingCaption(people: readonly MiniFacesPerson[]): string {
  const first = people.map((person) => person.name.split(" ")[0]);
  if (first.length === 1) return `${first[0]} working now`;
  if (first.length === 2) return `${first[0]} and ${first[1]} working now`;
  return `${first[0]} and ${first.length - 1} more working`;
}

/** Props accepted by `LivingCard`. */
export interface LivingCardProps extends Omit<
  React.ComponentProps<"article">,
  "title"
> {
  /** What the card is: a space, a project or an agent. Picks its mark and its words. */
  kind: OverviewKind;
  /** The item's name; the card's one link when `href` is set. */
  name: string;
  /** Where the card goes. @default undefined */
  href?: string;
  /** The link element to render instead of `<a>` (a router `Link`). @default undefined */
  linkRender?: React.ReactElement<Record<string, unknown>>;
  /** A space's or project's chosen icon, on its `IdentityMark` tile. @default the kind's default */
  icon?: IconValue | null;
  /** The identity tile's hue. @default undefined */
  hue?: AvatarHue | null;
  /** An agent's face. @default picked from `name` */
  face?: AgentFaceSpec | null;
  /** Only its members can open it: a small lock after the name. Open is the default and says nothing. @default false */
  private?: boolean;
  /**
   * The one AI line (L3, L24): what is going on in two calm sentences at most, generated from the
   * item's activity ("Launch review moved to Thursday; Scout drafted the press note."). Never a
   * field dump. @default undefined
   */
  brief?: React.ReactNode;
  /**
   * Who and which agents are working in it now: their faces fill the preview, agents first, with
   * "Scout and Asha working now"; any agent among them lights the presence dot. @default []
   */
  working?: readonly MiniFacesPerson[];
  /** Open work, drawn as a short list in the preview when nobody is working now. With neither, the card has no preview: it is quiet. @default [] */
  work?: readonly MiniListItem[];
  /** An agent's current or last chat, drawn as a mini thread in the preview. @default undefined */
  thread?: readonly MiniThreadTurn[];
  /** Your own preview: wins over `working`, `work` and `thread`. @default undefined */
  preview?: React.ReactNode;
  /**
   * What needs you: a count ("3 need you") or one line ("Approve the Q3 budget"). Nothing when
   * nothing does. @default undefined
   */
  needs?: number | string;
  /** When it last changed: at the card's end ("3h"), or in a quiet card's one line ("Quiet · active 2d ago"). @default undefined */
  activeAt?: Date | string | number;
  /** The element the name renders as. @default "h3" */
  titleAs?: "h2" | "h3" | "h4" | "p";
}

/**
 * `LivingCard` — one of your spaces, projects or agents, showing life: its mark and name, the
 * presence dot while an agent works in it, one AI line, a preview of who is working now (else its
 * open work, else a quiet line), and what needs you. Composes `PreviewCard` and the mini previews.
 *
 * @example
 * <LivingCard
 *   kind="space"
 *   name="Design"
 *   href="/spaces/design"
 *   icon={{ kind: "icon", name: "palette" }}
 *   hue="purple"
 *   brief="Launch review moved to Thursday; Scout drafted the press note."
 *   working={[{ name: "Scout", kind: "agent", state: "working" }, { name: "Asha Rao", hue: "green" }]}
 *   needs={3}
 *   activeAt={updatedAt}
 * />
 */
export function LivingCard({
  kind,
  name,
  href,
  linkRender,
  icon,
  hue,
  face,
  private: isPrivate = false,
  brief,
  working = [],
  work = [],
  thread,
  preview,
  needs,
  activeAt,
  titleAs = "h3",
  className,
  ...props
}: LivingCardProps) {
  const agentWorking =
    kind === "agent"
      ? (thread?.some(
          (turn) => turn.from === "step" && turn.state === "running",
        ) ?? false)
      : working.some((person) => person.kind === "agent");
  const live = agentWorking || (kind !== "agent" && working.length > 0);

  let shown: React.ReactNode = preview;
  if (shown == null) {
    if (kind === "agent" && thread?.length)
      shown = <MiniThread agent={{ name, face }} turns={thread} />;
    else if (working.length)
      shown = <MiniFaces people={working} caption={workingCaption(working)} />;
    else if (work.length) shown = <MiniList items={work} />;
  }
  // Quiet (L35): nothing live, no tall empty well — the card is mark, name, AI line and one line.
  const quiet = shown == null;

  const needsNode =
    needs == null || needs === 0 ? null : (
      <span
        data-slot="living-card-needs"
        className="flex min-w-0 items-start gap-2 text-sm font-medium text-foreground"
      >
        <span className="flex h-5 shrink-0 items-center">
          <NotificationDot />
        </span>
        <span className="line-clamp-2 min-w-0">
          {typeof needs === "number"
            ? `${needs} ${needs === 1 ? "needs" : "need"} you`
            : needs}
        </span>
      </span>
    );

  return (
    <PreviewCard
      data-kind={kind}
      data-living=""
      title={
        <span
          data-slot="living-card-title"
          className="flex h-6 min-w-0 items-center gap-2"
        >
          {kind === "agent" ? (
            <PersonAvatar
              person={{ name, kind: "agent", face }}
              faceState={agentWorking ? "working" : "idle"}
              aria-hidden
            />
          ) : (
            <IdentityMark kind={kind} icon={icon} hue={hue} />
          )}
          <span className="min-w-0 truncate">{name}</span>
          {isPrivate ? (
            <Lock
              aria-label="Private"
              role="img"
              className="size-3.5 shrink-0 text-muted-foreground"
            />
          ) : null}
        </span>
      }
      href={href}
      linkRender={linkRender}
      live={live}
      liveLabel={agentWorking ? "An agent is working" : "Working now"}
      titleAs={titleAs}
      description={brief ?? null}
      preview={shown}
      size="sm"
      action={
        quiet ? (
          <span
            data-slot="living-card-quiet"
            className="flex h-5 min-w-0 items-center gap-1 font-pixel text-xs text-muted-foreground"
          >
            {activeAt != null ? (
              <>
                Quiet · active{" "}
                <RelativeTime date={activeAt} mode="ago" title={false} />
              </>
            ) : (
              "Quiet right now"
            )}
          </span>
        ) : (
          <span
            data-slot="living-card-meta"
            className="grid min-h-5 min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-start gap-3"
          >
            {needsNode ?? <span />}
            {activeAt != null ? (
              <RelativeTime
                date={activeAt}
                className="flex h-5 min-w-0 items-center justify-end justify-self-end text-end text-xs text-muted-foreground tabular-nums"
              />
            ) : null}
          </span>
        )
      }
      data-quiet={quiet ? "" : undefined}
      className={className}
      {...props}
    />
  );
}

/**
 * `LivingCardSkeleton` — a live card's shape while it loads: a typical preview, the title line,
 * two lines for the AI line and the meta line.
 *
 * @example
 * <LivingCardSkeleton />
 */
export function LivingCardSkeleton({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="living-card-skeleton"
      aria-hidden
      className={cn(
        "flex flex-col gap-1 rounded-card bg-surface p-2",
        className,
      )}
      {...props}
    >
      <Skeleton className="h-28 rounded-block" />
      <div className="flex flex-col gap-1 px-3 pt-3 pb-3">
        <div className="flex h-6 items-center gap-2">
          <Skeleton className="size-6 rounded-tile" />
          <Skeleton className="h-4 w-2/5" />
        </div>
        <div className="flex h-10 flex-col justify-center gap-2">
          <Skeleton className="h-3.5 w-11/12" />
          <Skeleton className="h-3.5 w-3/5" />
        </div>
        <div className="pt-3">
          <div className="flex h-5 items-center justify-between">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-8" />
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
  const shown = items.slice(0, max);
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
          <LivingCardSkeleton key={index} />
        ))}
      </div>
    );
  else if (state === "no-access")
    body = (
      <p
        data-slot="overview-grid-no-access"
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
      <div
        data-slot="overview-grid-empty"
        className="flex min-w-0 flex-col items-center gap-4 rounded-card bg-surface px-6 py-10 text-center motion-enter-up"
      >
        <EmptyHeroMark mark={MARK_OF[kind]} className="gap-0.5 *:size-1" />
        <p className="max-w-sm text-sm text-balance text-muted-foreground">
          {emptyText ?? words.empty}
        </p>
        {emptyAction != null ? (
          <div className="flex items-center gap-2">{emptyAction}</div>
        ) : null}
      </div>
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
      <Skeleton className="h-7 w-12 shrink-0 rounded-control" />
    </div>
  );
}
