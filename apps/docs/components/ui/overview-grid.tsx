// @vegastack overview-grid@0.173.0 sha256-mEt2HjRYvdrc3QKCI/gPgjEcqDsoXJmWm9kxpd/MXP4=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Flag, Layers, Lock } from "lucide-react";

import type { AvatarHue } from "@/components/ui/avatar";
import type { AgentFaceSpec } from "@/components/ui/agent-face";
import { EmptyHeroMark } from "@/components/ui/empty-hero";
import { MiniFaces, type MiniFacesPerson } from "@/components/ui/mini-faces";
import { MiniList, type MiniListItem } from "@/components/ui/mini-list";
import { MiniThread, type MiniThreadTurn } from "@/components/ui/mini-thread";
import { NotificationDot } from "@/components/ui/notification-dot";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { PreviewCard, PreviewCardGrid } from "@/components/ui/preview-card";
import { RelativeTime } from "@/components/ui/relative-time";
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
 * says why in one line, and more than `max` items (6) shows the first six and "All 14 spaces".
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

const MARK_OF: Record<OverviewKind, "people" | "tasks" | "agents"> = {
  space: "people",
  project: "tasks",
  agent: "agents",
};

/** A tonal identity tile per hue (L33): the hue's subtle fill and its text ink. Literal for Tailwind. */
const TILE_HUE: Record<AvatarHue, string> = {
  blue: "bg-tag-blue-subtle text-tag-blue-text",
  cyan: "bg-tag-cyan-subtle text-tag-cyan-text",
  green: "bg-tag-green-subtle text-tag-green-text",
  lime: "bg-tag-lime-subtle text-tag-lime-text",
  yellow: "bg-tag-yellow-subtle text-tag-yellow-text",
  orange: "bg-tag-orange-subtle text-tag-orange-text",
  red: "bg-tag-red-subtle text-tag-red-text",
  pink: "bg-tag-pink-subtle text-tag-pink-text",
  magenta: "bg-tag-magenta-subtle text-tag-magenta-text",
  purple: "bg-tag-purple-subtle text-tag-purple-text",
};

/** Props accepted by `OverviewMark`. */
export interface OverviewMarkProps {
  /** What it marks. */
  kind: OverviewKind;
  /** The item's name: an agent's face is picked from it when it has none. */
  name: string;
  /** A space's or project's icon (a lucide icon); a space defaults to layers, a project to a flag. @default by kind */
  icon?: React.ReactNode;
  /** The tile's hue, one of the ten tag hues; none is the muted tile. @default undefined */
  hue?: AvatarHue | null;
  /** An agent's face. @default picked from `name` */
  face?: AgentFaceSpec | null;
  /** An agent is working: its face shows it. @default false */
  working?: boolean;
  /** `sm` 24px for a row and a card's title · `md` 32px. @default "sm" */
  size?: "sm" | "md";
  /** Classes for the mark. @default undefined */
  className?: string;
}

/**
 * `OverviewMark` — an item's identity mark (L33): an icon on a tonal tile in the item's hue for a
 * space or a project, the agent's face for an agent. Never an emoji. Decorative: the name beside
 * it says what it is.
 *
 * @example
 * <OverviewMark kind="space" name="Design" icon={<PenTool />} hue="purple" />
 * <OverviewMark kind="agent" name="Scout" working />
 */
export function OverviewMark({
  kind,
  name,
  icon,
  hue,
  face,
  working = false,
  size = "sm",
  className,
}: OverviewMarkProps) {
  if (kind === "agent")
    return (
      <PersonAvatar
        person={{ name, kind: "agent", face }}
        size={size === "md" ? "default" : "sm"}
        faceState={working ? "working" : "idle"}
        aria-hidden
        data-slot="overview-mark"
        className={cn("shrink-0", className)}
      />
    );
  return (
    <span
      aria-hidden
      data-slot="overview-mark"
      data-hue={hue ?? undefined}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-tile",
        size === "md" ? "size-8 [&_svg]:size-4" : "size-6 [&_svg]:size-3.5",
        hue ? TILE_HUE[hue] : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {icon ?? (kind === "project" ? <Flag /> : <Layers />)}
    </span>
  );
}

/** "Scout, Asha and Daniel working now"; past three, "Scout, Asha and 3 more working now". */
function workingCaption(people: readonly MiniFacesPerson[]): string {
  const first = people.map((person) => person.name.split(" ")[0]);
  const names = first.length > 3 ? first.slice(0, 2) : first;
  const more = first.length - names.length;
  const tail = more > 0 ? `${more} more` : names.pop();
  const who = names.length ? `${names.join(", ")} and ${tail}` : tail;
  return `${who} working now`;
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
  /** A space's or project's icon (a lucide icon), on a tile in `hue`. @default by kind */
  icon?: React.ReactNode;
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
  /** Open work, drawn as a short list in the preview when nobody is working now. @default [] */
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
  /** When it last changed, at the card's end ("3h"). @default undefined */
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
 *   icon={<PenTool />}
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
    else
      shown = (
        <div
          data-slot="living-card-quiet"
          className="flex size-full items-center justify-center font-pixel text-xs text-muted-foreground"
        >
          Quiet right now
        </div>
      );
  }

  const needsNode =
    needs == null || needs === 0 ? null : (
      <span
        data-slot="living-card-needs"
        className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground"
      >
        <NotificationDot />
        <span className="truncate">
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
          <OverviewMark
            kind={kind}
            name={name}
            icon={icon}
            hue={hue}
            face={face}
            working={agentWorking}
          />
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
      action={
        <span
          data-slot="living-card-meta"
          className="flex h-5 min-w-0 flex-1 items-center justify-between gap-3"
        >
          {needsNode ?? <span />}
          {activeAt != null ? (
            <RelativeTime
              date={activeAt}
              className="ms-auto shrink-0 justify-end text-end text-xs text-muted-foreground tabular-nums"
            />
          ) : null}
        </span>
      }
      className={cn(
        // The AI line always holds two lines, so a one-line brief never makes a card shorter than
        // its skeleton (no shift as data arrives, L36).
        "[&_[data-slot=preview-card-description]]:min-h-10",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `LivingCardSkeleton` — a living card's exact shape while it loads: the preview, the title line,
 * two lines for the AI line and the meta line, so nothing shifts when it arrives.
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
      <Skeleton className="h-36 rounded-block" />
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
  /** The section's heading. @default "Your spaces" (`rows`: "More spaces") */
  title?: React.ReactNode;
  /** The heading's element. @default "h2" */
  titleAs?: "h2" | "h3";
  /**
   * `ready` shows the items · `loading` holds their place with skeletons · `empty` is the quiet
   * tier-2 empty · `no-access` says why the person can't see them. @default "ready"
   */
  state?: "ready" | "loading" | "empty" | "no-access";
  /** The most items shown; more show "All 14 spaces". @default 6 */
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
  titleAs: TitleTag = "h2",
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
      children: `All ${count} ${words.many}`,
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
      <PreviewCardGrid columns={3}>
        {Array.from({ length: skeletons }, (_, index) => (
          <LivingCardSkeleton key={index} />
        ))}
      </PreviewCardGrid>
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
      <PreviewCardGrid columns={3}>{shown}</PreviewCardGrid>
    );

  return (
    <section
      data-slot="overview-grid"
      data-kind={kind}
      data-layout={layout}
      data-state={state}
      aria-busy={state === "loading" || undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <div className="flex min-h-7 min-w-0 items-center justify-between gap-4">
        <TitleTag
          data-slot="overview-grid-title"
          className="min-w-0 truncate text-base font-medium text-foreground"
        >
          {title ?? (rows ? words.others : words.yours)}
        </TitleTag>
        {allLink}
      </div>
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
