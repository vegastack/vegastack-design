// @vegastack home@0.186.0 sha256-jYrcPDPvfr2Yq5DRSGO0/FlBXZIRlGXFUiBgR1399cY=

"use client";

import * as React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Calendar as CalendarIcon,
  ChevronDown,
  Circle,
  Clock,
  EyeOff,
  History,
  Hourglass,
  Lightbulb,
  MessageSquare,
  MoreHorizontal,
  Quote,
  RotateCw,
  Scale,
  Sparkles,
  Sun,
  Sunset,
  Target,
  ThumbsDown,
  TriangleAlert,
  Trophy,
  Users,
} from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty } from "@/components/ui/empty";
import { HeroSurface } from "@/components/ui/hero-surface";
import { AppLink } from "@/components/ui/link-provider";
import { IconTile } from "@/components/ui/icon-tile";
import { LinkChip } from "@/components/ui/link-chip";
import { ListError } from "@/components/ui/list-error";
import { SplitChip, SplitChipButton } from "@/components/ui/record-chip";
import {
  AnswerPair,
  AnswerMenu,
  type AnswerField,
  type AnswerInput,
  type LoadAnswerPeople,
  type RequestAnswer,
} from "@/components/ui/answer-menu";
import { ItemTrailing } from "@/components/ui/item";
import { MetaStatus } from "@/components/ui/meta-line";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";
import { SnoozeMenu, type SnoozeChoice } from "@/components/ui/snooze-menu";

/* ----------------------------------------------------------------------------------------------
 * Home's parts. The frame is a named container, `home-frame`: wide is wider than 860px
 * (53.8125rem and up), narrow is 860px and below; at 520px and below (under 32.5625rem) For you
 * today becomes a row that scrolls sideways. Every width rule here reads the frame, not the window,
 * so the frame follows the width the shell gives it. Outside a frame the parts take their wide form.
 * --------------------------------------------------------------------------------------------*/

/* ------------------------------------------------------------------ shared */

/** Where a card's source opens: a record in the app, or an outside page. */
export interface HomeSource {
  /** The record's name, or the page's title. */
  label: string;
  /** Where it opens. */
  href: string;
  /** The record type's icon. @default undefined */
  icon?: React.ReactNode;
  /** An outside page: drawn as a `LinkChip`, opening in a new tab. @default false */
  external?: boolean;
}

/**
 * A card's source: a record as the record pill (the `SplitChip` shell, its whole pill a link with
 * ↗), an outside page as a `LinkChip`.
 */
function HomeSourceChip({ source }: { source: HomeSource }) {
  if (source.external)
    return <LinkChip href={source.href} title={source.label} />;
  return (
    <SplitChip data-slot="home-source" className="max-w-full">
      <SplitChipButton
        nativeButton={false}
        render={<AppLink href={source.href} />}
      >
        {source.icon ? (
          <span aria-hidden className="inline-flex text-muted-foreground">
            {source.icon}
          </span>
        ) : null}
        <span className="min-w-0 truncate">{source.label}</span>
        <ArrowUpRight aria-hidden className="text-muted-foreground" />
      </SplitChipButton>
    </SplitChip>
  );
}

/** The ⋯ button and its menu. */
function HomeMenu({
  label = "More actions",
  loading = false,
  className,
  children,
}: {
  label?: string;
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            loading={loading}
            className={className}
          >
            <MoreHorizontal />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-max max-w-80">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * A leaving card fades on `duration-quick` and its row collapses to nothing: the outer element (no
 * padding of its own) shrinks its one grid row to `0fr`, and its child clips. It is `inert`, so it
 * leaves the tab order at once.
 */
const LEAVING_CLASS =
  "grid min-w-0 grid-rows-[1fr] transition-[grid-template-rows,flex-basis,margin,opacity] duration-quick ease-exit data-leaving:pointer-events-none data-leaving:grid-rows-[0fr] data-leaving:opacity-0";

/* ------------------------------------------------------------------ frame */

/** Props for {@link HomeFrame}. Each slot given nothing takes no space. */
export interface HomeFrameProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The opening (`HomeOpening`). @default undefined */
  opening?: React.ReactNode;
  /** Ask your Assistant: the composer. @default undefined */
  composer?: React.ReactNode;
  /** The For you line (`HomeForYouCount`), at the end of the Your work heading. @default undefined */
  forYouCount?: React.ReactNode;
  /** Your work (`WorkRow`s, or `WorkList` with `WorkCard`s). @default undefined */
  work?: React.ReactNode;
  /** The Check-in card (`CheckInCard`). @default undefined */
  checkIn?: React.ReactNode;
  /**
   * Quick actions, under the Check-in card at the column's own gap.
   * @deprecated Home's quick actions move into the one Create menu (decision 62); the slot goes
   * once the app stops passing it.
   * @default undefined
   */
  quickActions?: React.ReactNode;
  /** Today (`TodayList`). @default undefined */
  today?: React.ReactNode;
  /** My reports (`ReportsList`), under Your work. @default undefined */
  reports?: React.ReactNode;
  /** For you today (`ForYouTodayList`), and Your week (`YourWeekCard`) above it. @default undefined */
  forYouToday?: React.ReactNode;
  /** The thought for the day (`EndQuote`), ending the page under both columns. @default undefined */
  endQuote?: React.ReactNode;
  /**
   * What comes first in a narrow frame: `day` keeps Today above Your work; `work` puts Today after
   * it, as the phone app does. Pass `today` as one element either way: `work` draws it in both
   * places and shows one. @default "day"
   */
  narrowFirst?: "day" | "work";
  /** The Ask capsule, floating at the foot of the page while it scrolls. @default undefined */
  ask?: React.ReactNode;
}

/** True when a slot was given something to draw. */
const given = (node: React.ReactNode) => node != null && node !== false;

/** One slot: nothing given, nothing drawn. */
function Slot({
  name,
  className,
  children,
}: {
  name: string;
  className?: string;
  children?: React.ReactNode;
}) {
  if (!given(children)) return null;
  return (
    <div data-slot={`home-frame-${name}`} className={cn("min-w-0", className)}>
      {children}
    </div>
  );
}

/**
 * HomeFrame — Home's layout, one page scroll: nothing in it sticks or scrolls on its own. The DOM
 * is the narrow reading order — the opening, the composer, the Check-in card, Today, Your work, My
 * reports, For you today, then the quote — so focus follows what a narrow frame shows. Wide (the
 * frame wider than 860px) places Your work and My reports under the opening on the left and the
 * rest in a 19rem column on the right (For you today drawn at the column's end there; the narrow
 * copy after My reports is hidden); both columns move with the page, and the quote ends the page
 * under both.
 *
 * @example
 * <HomeFrame opening={<HomeOpening date="Wednesday 9 December">…</HomeOpening>}
 *   forYouCount={<HomeForYouCount count={13} href="/inbox" />} work={<WorkRow … />}
 *   checkIn={<CheckInCard purpose="How does today look, with Kestrel at 11?" onStart={start} />}
 *   endQuote={<EndQuote quote="Well done is better than well said." author="Benjamin Franklin" />} />
 */
export function HomeFrame({
  opening,
  composer,
  forYouCount,
  work,
  checkIn,
  quickActions,
  today,
  reports,
  forYouToday,
  endQuote,
  narrowFirst = "day",
  ask,
  className,
  ...props
}: HomeFrameProps) {
  const workFirst = narrowFirst === "work" && given(today);
  const hasTop = given(opening) || given(composer);
  const hasMain = given(work) || given(reports) || workFirst;
  const hasRail =
    given(checkIn) || given(quickActions) || given(today) || given(forYouToday);
  const workHeadingId = React.useId();
  return (
    <div
      data-slot="home-frame"
      className={cn("@container/home-frame w-full", className)}
      {...props}
    >
      <div
        data-slot="home-frame-grid"
        className="flex flex-col gap-8 @min-[53.8125rem]/home-frame:grid @min-[53.8125rem]/home-frame:grid-cols-[minmax(0,1fr)_19rem] @min-[53.8125rem]/home-frame:grid-rows-[auto_1fr] @min-[53.8125rem]/home-frame:gap-x-14 @min-[53.8125rem]/home-frame:gap-y-10"
      >
        {hasTop ? (
          <div
            data-slot="home-frame-top"
            className="flex min-w-0 flex-col gap-8 @min-[53.8125rem]/home-frame:col-start-1 @min-[53.8125rem]/home-frame:row-start-1"
          >
            <Slot name="opening">{opening}</Slot>
            <Slot name="composer">{composer}</Slot>
          </div>
        ) : null}
        {hasRail ? (
          <div
            data-slot="home-frame-aside"
            className="flex min-w-0 flex-col gap-8 @min-[53.8125rem]/home-frame:col-start-2 @min-[53.8125rem]/home-frame:row-span-2 @min-[53.8125rem]/home-frame:row-start-1 @min-[53.8125rem]/home-frame:gap-9"
          >
            <Slot name="check-in">{checkIn}</Slot>
            <Slot name="quick-actions">{quickActions}</Slot>
            <Slot
              name="today"
              className={
                workFirst
                  ? "hidden @min-[53.8125rem]/home-frame:block"
                  : undefined
              }
            >
              {today}
            </Slot>
            <Slot
              name="for-you-today"
              className="hidden @min-[53.8125rem]/home-frame:block"
            >
              {forYouToday}
            </Slot>
          </div>
        ) : null}
        {hasMain ? (
          <div
            data-slot="home-frame-main"
            className={cn(
              "flex min-w-0 flex-col gap-8 @min-[53.8125rem]/home-frame:col-start-1 @min-[53.8125rem]/home-frame:gap-10",
              hasTop
                ? "@min-[53.8125rem]/home-frame:row-start-2"
                : "@min-[53.8125rem]/home-frame:row-start-1",
            )}
          >
            {given(work) ? (
              <section
                aria-labelledby={workHeadingId}
                data-slot="home-frame-work"
                className="flex min-w-0 flex-col gap-3"
              >
                <SectionHeader
                  titleId={workHeadingId}
                  title="Your work"
                  action={forYouCount}
                />
                {work}
              </section>
            ) : null}
            {workFirst ? (
              <Slot
                name="today-narrow"
                className="@min-[53.8125rem]/home-frame:hidden"
              >
                {today}
              </Slot>
            ) : null}
            <Slot name="reports">{reports}</Slot>
          </div>
        ) : null}
        <Slot
          name="for-you-today-narrow"
          className="@min-[53.8125rem]/home-frame:hidden"
        >
          {forYouToday}
        </Slot>
        <Slot
          name="end-quote"
          className="pt-6 pb-4 @min-[53.8125rem]/home-frame:col-span-2 @min-[53.8125rem]/home-frame:pt-4"
        >
          {endQuote}
        </Slot>
      </div>
      <Slot
        name="ask"
        // Only the capsule takes presses: the page beside it stays in reach.
        className="pointer-events-none sticky bottom-4 z-10 mt-6 flex justify-center *:pointer-events-auto"
      >
        {ask}
      </Slot>
    </div>
  );
}

/* ---------------------------------------------------------------- opening */

/** Props for {@link HomeOpening}. */
export interface HomeOpeningProps extends React.ComponentProps<"div"> {
  /** The line above the opening ("Saturday 12 December"). */
  date: string;
  /**
   * The greeting, the page's one serif line ("Morning, Asha."), above the opening's sentences. With
   * it `status` sits on the date's own line, so neither ever moves what is under them.
   * @default undefined
   */
  greeting?: React.ReactNode;
  /** The opening: two or three sentences, one block. With `plain`, the app's greeting line. @default undefined */
  children?: React.ReactNode;
  /** The line under it: the Assistant's face and name and when it was written. @default undefined */
  by?: React.ReactNode;
  /** The Away or Offline line, under `by`; after the date when there is a `greeting`. @default undefined */
  status?: React.ReactNode;
  /** No opening (AI off, or not written yet): `children` is the greeting, in sans. @default false */
  plain?: boolean;
  /** Three skeleton lines at the opening's line height. @default false */
  loading?: boolean;
}

/**
 * HomeOpening — the opening at the top of Home: the date, then two or three sentences the Assistant
 * wrote, in Geist Sans at the airy body size (16/24; R3, Regent operator 15-12-2026: AI text reads as
 * ordinary text, never serif), then who wrote it and when. `plain` draws the app's greeting as the
 * page's sans heading instead and drops `by`. `greeting` sets the design's serif greeting above the
 * sentences, which then read at the thread's size. It has no Reply link.
 *
 * @example
 * <HomeOpening date="Saturday 12 December" by={<>Scout · 7:02</>}>
 *   Two quotes wait on you before the Mehta call at 11.
 * </HomeOpening>
 * @example
 * <HomeOpening date="Wednesday 9 December" greeting="Morning, Asha." status={<AwayChip />}
 *   by={<>Scout · 7:02</>}>Two quotes wait on you before the Mehta call at 11.</HomeOpening>
 */
export function HomeOpening({
  date,
  greeting,
  children,
  by,
  status,
  plain = false,
  loading = false,
  className,
  ...props
}: HomeOpeningProps) {
  if (given(greeting))
    return (
      <div
        data-slot="home-opening"
        data-greeting=""
        aria-busy={loading || undefined}
        className={cn("flex min-w-0 flex-col", className)}
        {...props}
      >
        <div className="flex min-h-5 flex-wrap items-center gap-x-1.5 text-small text-muted-foreground">
          <span>{date}</span>
          {status ? (
            <span
              data-slot="home-opening-status"
              className="flex min-w-0 items-center gap-1.5"
            >
              {status}
            </span>
          ) : null}
        </div>
        <h1
          data-slot="home-opening-greeting"
          className="mt-1.5 text-display-sm text-balance wrap-break-word text-foreground"
        >
          {greeting}
        </h1>
        {loading ? (
          <OpeningSkeleton
            data-slot="home-opening-skeleton"
            className="mt-2.5 flex max-w-[58ch] flex-col"
          />
        ) : given(children) ? (
          <p
            data-slot="home-opening-text"
            className="mt-2.5 max-w-[58ch] text-chat text-pretty wrap-break-word text-foreground/80"
          >
            {children}
          </p>
        ) : null}
        {by && !loading ? (
          <div
            data-slot="home-opening-by"
            className="mt-2 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground"
          >
            {by}
          </div>
        ) : null}
      </div>
    );
  return (
    <div
      data-slot="home-opening"
      data-plain={plain ? "" : undefined}
      aria-busy={loading || undefined}
      className={cn("flex flex-col gap-3", className)}
      {...props}
    >
      <p className="text-sm text-muted-foreground">{date}</p>
      {loading ? (
        <OpeningSkeleton data-slot="home-opening-skeleton" />
      ) : plain ? (
        <h1
          data-slot="home-opening-text"
          className="text-3xl font-semibold text-foreground"
        >
          {children}
        </h1>
      ) : (
        <p
          data-slot="home-opening-text"
          className="max-w-[65ch] text-base text-foreground"
        >
          {children}
        </p>
      )}
      {by && !plain && !loading ? (
        <div
          data-slot="home-opening-by"
          className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground"
        >
          {by}
        </div>
      ) : null}
      {status ? (
        <div
          data-slot="home-opening-status"
          className="flex min-w-0 flex-col gap-1 text-sm text-muted-foreground"
        >
          {status}
        </div>
      ) : null}
    </div>
  );
}

/** The opening's loading lines: three at the body's line height, the last short. */
function OpeningSkeleton(props: React.ComponentProps<"div">) {
  return (
    <div aria-hidden className="flex max-w-[65ch] flex-col" {...props}>
      <Skeleton className="my-1 h-4 w-full" />
      <Skeleton className="my-1 h-4 w-full" />
      <Skeleton className="my-1 h-4 w-2/3" />
    </div>
  );
}

/* ------------------------------------------------------- conversation opening */

/**
 * One of a new conversation's starters: a one-tap first ask. Its `title` and `description` are
 * plain text the host prepares for this reader, not Markdown (Text Edit › Restricted mentions,
 * rule (f)).
 */
export interface ConversationStarter {
  /** A stable id. */
  id: string;
  /** What it asks for, short: "Plan my week". */
  title: string;
  /** One line of what it uses or gives back: "From your calendar, tasks and open quotes". @default undefined */
  description?: string;
  /** Its icon, in the card's tile. @default undefined */
  icon?: React.ReactNode;
  /** Runs it (fills or sends the first ask). @default undefined */
  onSelect?: () => void;
  /** Where it goes, when it is a link (a connection's setup). Ignored with `onSelect`. @default undefined */
  href?: string;
}

/** Props for {@link ConversationOpening}. */
export interface ConversationOpeningProps extends Omit<
  React.ComponentProps<"section">,
  "title"
> {
  /** The divider's words: "Today at 9:41 AM". */
  date: React.ReactNode;
  /**
   * The one line the app writes when something new is created ("Hi Priya, let me show you
   * around."): the only serif on the screen (R3 narrowed, operator 16-12-2026). Plain text the
   * host prepares, not Markdown (Text Edit › Restricted mentions, rule (f)).
   */
  title: React.ReactNode;
  /**
   * The paragraph under it, in sans: what this conversation is for. Plain text the host prepares,
   * not Markdown (rule (f)). @default undefined
   */
  children?: React.ReactNode;
  /** Up to three starters, on the surface tone; more are dropped. @default undefined */
  starters?: readonly ConversationStarter[];
  /**
   * After the starters: the agent's first turn while it is written (a typing placeholder, an
   * `AgentActivity` line), shown once. @default undefined
   */
  typing?: React.ReactNode;
  /** The title and body as loading lines. @default false */
  loading?: boolean;
}

/** A conversation opens with at most this many starters. */
const MAX_STARTERS = 3;

/**
 * ConversationOpening — the top of a conversation that has just been created: HomeOpening's
 * skeleton (a dated opening, then the words) as a divider with the date, ONE line in Geist Serif
 * written by the app, a sans paragraph, up to three starters and a slot for the agent's first turn
 * arriving. The starters sit borderless on the surface tone and widen a little on hover, on the
 * inline axis only: never taller, never moving their neighbours (operator, UI-character idea 1).
 *
 * @example
 * <ConversationOpening date="Today at 9:41 AM" title="Hi Priya, let me show you around."
 *   starters={[{ id: "week", title: "Plan my week", description: "From your calendar, tasks and open quotes", icon: <Calendar />, onSelect: plan }]}>
 *   This is your conversation with me. Ask anything here.
 * </ConversationOpening>
 */
export function ConversationOpening({
  date,
  title,
  children,
  starters,
  typing,
  loading = false,
  className,
  ...props
}: ConversationOpeningProps) {
  const shown = starters?.slice(0, MAX_STARTERS) ?? [];
  return (
    <section
      data-slot="conversation-opening"
      aria-busy={loading || undefined}
      className={cn("flex min-w-0 flex-col gap-6", className)}
      {...props}
    >
      <div
        role="separator"
        data-slot="conversation-opening-date"
        className="flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border"
      >
        <span className="shrink-0">{date}</span>
      </div>
      <div className="flex flex-col gap-3">
        {loading ? (
          <>
            <Skeleton className="h-8 w-2/3" />
            <OpeningSkeleton data-slot="conversation-opening-skeleton" />
          </>
        ) : (
          <>
            <h2
              data-slot="conversation-opening-title"
              // The greeting line, serif 28/34 (text-display-sm, decision 60).
              className="text-display-sm text-foreground"
            >
              {title}
            </h2>
            {children != null ? (
              <p
                data-slot="conversation-opening-text"
                className="max-w-[65ch] text-base text-muted-foreground"
              >
                {children}
              </p>
            ) : null}
          </>
        )}
      </div>
      {shown.length && !loading ? (
        <ul
          data-slot="conversation-opening-starters"
          className="grid gap-3 sm:grid-cols-3"
        >
          {shown.map((starter) => (
            <li key={starter.id} className="flex min-w-0">
              <StarterCard starter={starter} />
            </li>
          ))}
        </ul>
      ) : null}
      {typing != null ? (
        <div data-slot="conversation-opening-typing" className="min-w-0">
          {typing}
        </div>
      ) : null}
    </section>
  );
}

// `data-surface` draws the tone's edge (BRD-14); hover and keyboard focus change the fill only (MOT-20).
const STARTER = [
  "group/starter flex w-full min-w-0 flex-col items-start gap-3 rounded-card bg-surface p-3 text-start no-underline",
].join(" ");
const STARTER_FILL = "state-layer focus-visible:layer-focus";

function StarterCard({ starter }: { starter: ConversationStarter }) {
  const content = (
    <>
      {starter.icon != null ? (
        <span
          aria-hidden
          data-slot="conversation-starter-icon"
          className="flex size-7 items-center justify-center rounded-icon bg-raised text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
        >
          {starter.icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground">
          {starter.title}
        </span>
        {starter.description ? (
          <span className="line-clamp-2 text-sm text-muted-foreground">
            {starter.description}
          </span>
        ) : null}
      </span>
    </>
  );
  // Neither a callback nor a link: the card reads as content, never as a button that does nothing.
  if (!starter.onSelect && !starter.href)
    return (
      <div data-slot="conversation-starter" data-surface="" className={STARTER}>
        {content}
      </div>
    );
  if (!starter.onSelect && starter.href)
    return (
      <AppLink
        href={starter.href}
        data-slot="conversation-starter"
        data-surface=""
        className={cn(STARTER, STARTER_FILL)}
      >
        {content}
      </AppLink>
    );
  return (
    <button
      type="button"
      data-slot="conversation-starter"
      data-surface=""
      onClick={starter.onSelect}
      className={cn(STARTER, STARTER_FILL, "cursor-pointer")}
    >
      {content}
    </button>
  );
}

/* ---------------------------------------------------------------- for you */

/** Props for {@link HomeForYouCount}. */
export interface HomeForYouCountProps extends Omit<
  React.ComponentProps<"a">,
  "href" | "children"
> {
  /** How many wait in For you; `null` while it loads. */
  count: number | null;
  /** For you's address. */
  href: string;
}

/**
 * HomeForYouCount — the For you line at the end of the Your work heading: "{count} in For you" and
 * an arrow, a link to the list. It always shows, `0 in For you` included; while the count loads
 * (`null`) only the number is a skeleton and the link is named For you.
 *
 * @example
 * <HomeForYouCount count={4} href="/for-you" />
 */
export function HomeForYouCount({
  count,
  href,
  className,
  ...props
}: HomeForYouCountProps) {
  const loading = count === null;
  return (
    <AppLink
      data-slot="home-for-you-count"
      href={href}
      aria-busy={loading || undefined}
      // While the count loads the link keeps its place and a stable name; only the number waits.
      aria-label={loading ? "For you" : undefined}
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1 rounded-control px-2 text-sm text-muted-foreground transition-colors state-layer hover:text-foreground",
        className,
      )}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-1">
          <Skeleton
            aria-hidden
            data-slot="home-for-you-count-skeleton"
            className="h-3.5 w-3"
          />
          <span>in For you</span>
        </span>
      ) : (
        <span>
          <span className="font-semibold text-foreground tabular-nums">
            {count}
          </span>{" "}
          in For you
        </span>
      )}
      <ArrowRight aria-hidden className="size-3.5" />
    </AppLink>
  );
}

/* ------------------------------------------------------------------- work */

/** Props for {@link WorkList}. */
export interface WorkListProps extends React.ComponentProps<"div"> {
  /** `WorkCard`s, and `InboxRow`s for For you rows that never take a card's place. @default undefined */
  children?: React.ReactNode;
  /**
   * How many more wait beyond the cards shown, for the count under the list ("12 more waiting").
   * @default undefined
   */
  more?: number;
  /** What is due next, for the empty state: "Next: {next}.". @default undefined */
  next?: string;
  /** The words, for a caller that counts differently. @default WORK_LIST_LABELS */
  labels?: Partial<WorkListLabels>;
  /**
   * @deprecated Not drawn: pixel marks gave way to the sketch set (DS-2.24).
   * @default undefined
   */
  mark?: string;
}

/** The words of {@link WorkList}. */
export interface WorkListLabels {
  /** The count under the list. */
  more: (count: number) => string;
}

/** The default {@link WorkListLabels}: a plain count of what is still waiting. */
export const WORK_LIST_LABELS: WorkListLabels = {
  more: (count) => `${count} more waiting`,
};

/**
 * WorkList — Your work: one bordered surface whose cards open in place, a line saying how many
 * more wait, and "Nothing needs you right now." when there is nothing.
 *
 * @example
 * <WorkList more={3}>
 *   <WorkCard … />
 * </WorkList>
 */
export function WorkList({
  children,
  more,
  next,
  labels: labelsProp,
  // Deprecated and not drawn; kept off the DOM.
  mark: _mark,
  className,
  ...props
}: WorkListProps) {
  const empty = React.Children.toArray(children).length === 0;
  const labels = { ...WORK_LIST_LABELS, ...labelsProp };
  return (
    <div
      data-slot="work-list"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      {empty ? (
        <Empty
          tier="page"
          art="sketch-tasks"
          data-slot="work-list-empty"
          title="Nothing needs you right now."
          description={next ? `Enjoy it. Next up: ${next}.` : undefined}
        />
      ) : (
        <ul
          role="list"
          data-slot="work-list-items"
          data-surface=""
          className="rounded-card bg-card p-1"
        >
          {children}
        </ul>
      )}
      {more && more > 0 ? (
        <p
          data-slot="work-list-more"
          className="px-1 text-sm text-muted-foreground"
        >
          {labels.more(more)}
        </p>
      ) : null}
    </div>
  );
}

/** The five kinds of work card, as P6-W2 stores them. */
export type WorkCardKind =
  "decide" | "meeting_prep" | "catch_up" | "waiting" | "at_risk";

const WORK_KIND_ICONS: Record<WorkCardKind, typeof Scale> = {
  decide: Scale,
  meeting_prep: CalendarClock,
  catch_up: History,
  waiting: Hourglass,
  at_risk: TriangleAlert,
};

/** One fact in an opened card's body ("Finished", "3 tasks"). */
export interface WorkCardFact {
  /** The fact's name; neighbours with the same label are drawn as one group. */
  label: string;
  /** The fact. */
  value: React.ReactNode;
}

/** What `WorkCard`'s Snooze takes; the app serves the choices, the card holds none. */
export interface WorkCardSnooze {
  /** The choices, as the server serves them. */
  choices: readonly SnoozeChoice[];
  /** The latest instant Pick a time allows (ISO). */
  maxUntil: string;
  /** Snoozes until the instant chosen (ISO). */
  onSnooze: (until: string) => void;
}

/** Props for {@link WorkCard}, less its answers ({@link WorkCardAnswers}). */
export interface WorkCardBaseProps extends Omit<
  React.ComponentProps<"li">,
  "title" | "id"
> {
  /** The DOM id: a Today row jumps to it. */
  id: string;
  /** The card's kind. */
  kind: WorkCardKind;
  /** The kind's word ("Decide", "Meeting prep"). */
  label: string;
  /** The card's title. */
  title: string;
  /** When, or how late ("Due today", "11:00"). @default undefined */
  meta?: string;
  /** `meta` in the warning ink. @default false */
  warn?: boolean;
  /** The written line; a card without one is a plain row. @default undefined */
  line?: string;
  /** The facts in its body. @default [] */
  facts?: readonly WorkCardFact[];
  /** What it is about, at the foot's end. */
  source: HomeSource;
  /** The request's own form, for a `fields` answer. @default null */
  fields?: readonly AnswerField[] | null;
  /** Reads an answer's person picker. @default undefined */
  loadPeople?: LoadAnswerPeople;
  /** Open: the body shows. The app keeps one card open at a time. */
  open: boolean;
  /** Opens or closes it. */
  onOpenChange: (open: boolean) => void;
  /** Ask about this. @default undefined */
  onDiscuss?: () => void;
  /** Snooze, beside the ⋯ button; the app passes DS-5's choices. @default undefined */
  snooze?: WorkCardSnooze;
  /** Not useful (the thumbs-down). @default undefined */
  onNotUseful?: () => void;
  /** Don't show this kind. @default undefined */
  onHideKind?: () => void;
  /**
   * An action from its menu is in flight: the card is busy, the ⋯ button shows its spinner and
   * Snooze, ⋯ and the answers wait. An answer's own progress is its button's.
   * @default false
   */
  pending?: boolean;
  /** An action failed: "Couldn't do that. Try again." under the buttons. @default false */
  error?: boolean;
  /** Leaving: it fades, its row collapses and it leaves the tab order (`inert`). @default false */
  leaving?: boolean;
  /**
   * The thread Discuss started from this card, as one compact row under it, open or closed (the
   * app passes its thread row: mark, summary line, time). @default undefined
   */
  thread?: React.ReactNode;
}

/** A card's answers with the call that sends them: a card with answers must send them. */
export interface WorkCardAnswerProps {
  /** The card's answers, in the server's order: one or two side by side, three or more under Respond. */
  answers: readonly RequestAnswer[];
  /** Sends an answer. Resolving settles it; rejecting keeps the card with the surface's error line. */
  onAnswer: (id: string, input: AnswerInput) => Promise<void>;
}

/** No answers: a card with nothing to answer. */
export interface WorkCardNoAnswerProps {
  /** None. @default undefined */
  answers?: readonly [];
  /** None. @default undefined */
  onAnswer?: undefined;
}

/** A card has answers and the call that sends them, or neither. */
export type WorkCardAnswers = WorkCardAnswerProps | WorkCardNoAnswerProps;

/** Props for {@link WorkCard}. */
export type WorkCardProps = WorkCardBaseProps & WorkCardAnswers;

/**
 * WorkCard — one card in Your work: a 60px row that opens in place. Closed, a kind tile, the title
 * and one line ("Decide · Due today · …"), `meta` at the right and a chevron. Open, the same
 * title (one style open and closed; it wraps instead of truncating), its line and facts, the answers (one or two as `AnswerPair`, three or more as
 * `RespondMenu`) and the source; Snooze and the ⋯ menu (Ask about this, Not useful,
 * Don't show this kind) in its head. Once Discuss has started a thread, `thread` is its row under
 * the card, in the text column.
 *
 * @example
 * <WorkCard id="card-1" kind="decide" label="Decide" title="Discount for Acme" meta="Due today"
 *   source={{ label: "Acme quote", href: "/quotes/12" }} answers={answers} onAnswer={answer}
 *   open={open} onOpenChange={setOpen} />
 */
export function WorkCard({
  id,
  kind,
  label,
  title,
  meta,
  warn = false,
  line,
  facts = [],
  source,
  answers = [],
  onAnswer,
  fields,
  loadPeople,
  open,
  onOpenChange,
  onDiscuss,
  snooze,
  onNotUseful,
  onHideKind,
  pending = false,
  error = false,
  leaving = false,
  thread,
  className,
  ...props
}: WorkCardProps) {
  const Icon = WORK_KIND_ICONS[kind];
  const sub = [label, meta, line].filter(Boolean).join(" · ");
  const groups = groupFacts(facts);
  const menu = onDiscuss || onNotUseful || onHideKind;
  // Snooze and ⋯ sit beside the open title; a narrow card wraps them to their own row under it so
  // the title keeps the row's width instead of wrapping word by word.
  const actions =
    snooze || menu ? (
      <>
        {snooze ? (
          <SnoozeMenu
            choices={snooze.choices}
            maxUntil={snooze.maxUntil}
            onSnooze={snooze.onSnooze}
          >
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Snooze"
              disabled={pending}
            >
              <Clock />
            </Button>
          </SnoozeMenu>
        ) : null}
        {menu ? (
          <HomeMenu loading={pending}>
            {onDiscuss ? (
              <DropdownMenuItem onClick={onDiscuss}>
                <MessageSquare />
                Ask about this
              </DropdownMenuItem>
            ) : null}
            {onDiscuss && (onNotUseful || onHideKind) ? (
              <DropdownMenuSeparator />
            ) : null}
            {onNotUseful ? (
              <DropdownMenuItem onClick={onNotUseful}>
                <ThumbsDown />
                Not useful
              </DropdownMenuItem>
            ) : null}
            {onHideKind ? (
              <DropdownMenuItem onClick={onHideKind}>
                <EyeOff className="self-start" />
                <span className="flex flex-col">
                  <span>Don’t show this kind</span>
                  <span className="text-xs text-muted-foreground">
                    {label} cards
                  </span>
                </span>
              </DropdownMenuItem>
            ) : null}
          </HomeMenu>
        ) : null}
      </>
    ) : null;
  return (
    <li
      id={id}
      data-slot="work-card"
      data-kind={kind}
      data-open={open ? "" : undefined}
      data-leaving={leaving ? "" : undefined}
      aria-busy={pending || undefined}
      inert={leaving || undefined}
      className={cn(
        "@container/work-card scroll-mt-4",
        LEAVING_CLASS,
        className,
      )}
      {...props}
    >
      {/* One grid child: leaving collapses the card and its thread row together. */}
      <div className="min-h-0 overflow-hidden">
        <Collapsible
          open={open}
          onOpenChange={(next) => onOpenChange(next)}
          // The head's hover fill is a row in the list's inset card, so it takes the row corner.
          className="min-h-0 overflow-hidden rounded-item"
        >
          <div
            data-slot="work-card-head"
            className={cn(
              "group/work-card relative flex min-h-15 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 transition-colors hover:bg-state-hover has-[[data-slot=work-card-trigger]:focus-visible]:layer-focus",
              open && "items-start pt-4",
            )}
          >
            <span
              aria-hidden
              data-slot="work-card-tile"
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-tile [&_svg]:size-3.5",
                "bg-state-tile",
                kind === "at_risk"
                  ? "text-warning-text"
                  : "text-muted-foreground",
                open && "mt-0.5",
              )}
            >
              <Icon />
            </span>
            {/* The whole head opens the card: the trigger's ::after covers it, the ⋯ sits above. */}
            <CollapsibleTrigger
              data-slot="work-card-trigger"
              className="flex min-w-0 flex-1 flex-col gap-0.5 text-start outline-none after:absolute after:inset-0 after:content-[''] focus-visible:bg-none"
            >
              {open ? (
                <>
                  {/* One title style open and closed (TYP-20): opening only lets it wrap. */}
                  <span className="text-base font-medium break-words text-foreground">
                    {title}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {label}
                    {meta ? (
                      <span className="hidden @max-[32.5rem]/work-card:inline">
                        {" · "}
                        {meta}
                      </span>
                    ) : null}
                  </span>
                </>
              ) : (
                <>
                  <span
                    title={title}
                    className="truncate text-base font-medium text-foreground"
                  >
                    {title}
                  </span>
                  <span className="truncate text-sm text-muted-foreground">
                    {sub}
                  </span>
                </>
              )}
            </CollapsibleTrigger>
            {meta ? (
              <span
                data-slot="work-card-meta"
                className={cn(
                  "shrink-0 text-sm whitespace-nowrap",
                  warn ? "text-warning-text" : "text-muted-foreground",
                  "@max-[32.5rem]/work-card:hidden",
                  open && "mt-1",
                )}
              >
                {meta}
              </span>
            ) : null}
            {open && actions ? (
              <div
                data-slot="work-card-actions"
                className="relative z-10 -my-0.5 flex shrink-0 items-center gap-0.5 @max-[32.5rem]/work-card:order-last @max-[32.5rem]/work-card:my-0 @max-[32.5rem]/work-card:-ms-2 @max-[32.5rem]/work-card:basis-full @max-[32.5rem]/work-card:ps-9"
              >
                {actions}
              </div>
            ) : null}
            <ChevronDown
              aria-hidden
              data-slot="work-card-chevron"
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform duration-quick",
                open && "mt-1.5 rotate-180",
              )}
            />
          </div>
          <CollapsibleContent
            data-slot="work-card-body"
            className="flex flex-col gap-3 ps-13 pe-4 pb-4"
          >
            {line ? (
              <p className="text-sm text-muted-foreground">{line}</p>
            ) : null}
            {groups.length > 0 ? (
              <dl
                data-slot="work-card-facts"
                className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1.5 text-sm"
              >
                {groups.map((group, index) => (
                  <React.Fragment key={`${group.label}-${index}`}>
                    <dt className="text-muted-foreground">{group.label}</dt>
                    <dd className="flex min-w-0 flex-col gap-1 text-foreground">
                      {group.values.map((value, at) => (
                        <span key={at} className="min-w-0">
                          {value}
                        </span>
                      ))}
                    </dd>
                  </React.Fragment>
                ))}
              </dl>
            ) : null}
            <div
              data-slot="work-card-foot"
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1"
            >
              {!onAnswer || answers.length === 0 ? (
                <span />
              ) : (
                <div
                  data-slot="work-card-answers"
                  inert={pending || undefined}
                  className={cn(pending && "opacity-50")}
                >
                  {answers.length < 3 ? (
                    <AnswerPair
                      answers={answers}
                      fields={fields}
                      onAnswer={onAnswer}
                      loadPeople={loadPeople}
                    />
                  ) : (
                    <AnswerMenu
                      answers={answers}
                      fields={fields}
                      onAnswer={onAnswer}
                      loadPeople={loadPeople}
                    />
                  )}
                </div>
              )}
              <HomeSourceChip source={source} />
            </div>
            {error ? (
              <p role="alert" className="text-sm text-destructive-text">
                Couldn’t do that. Try again.
              </p>
            ) : null}
          </CollapsibleContent>
        </Collapsible>
        {thread != null ? (
          <div
            data-slot="work-card-thread"
            className="min-w-0 ps-13 pe-4 pb-2.5"
          >
            {thread}
          </div>
        ) : null}
      </div>
    </li>
  );
}

/** Neighbouring facts with the same label, as one group under that label. */
function groupFacts(facts: readonly WorkCardFact[]) {
  const groups: { label: string; values: React.ReactNode[] }[] = [];
  for (const fact of facts) {
    const last = groups.at(-1);
    if (last && last.label === fact.label) last.values.push(fact.value);
    else groups.push({ label: fact.label, values: [fact.value] });
  }
  return groups;
}

/**
 * WorkCardSkeleton — a work card while Your work loads: the kind square and two lines.
 *
 * @example
 * <WorkList><WorkCardSkeleton /><WorkCardSkeleton /></WorkList>
 */
export function WorkCardSkeleton({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      aria-hidden
      data-slot="work-card-skeleton"
      className={cn("flex min-h-15 items-center gap-3 px-4 py-2.5", className)}
      {...props}
    >
      <Skeleton className="size-6 shrink-0 rounded-tile" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    </li>
  );
}

/* ---------------------------------------------------------------- work row */

/** The 11 tag hues a status word can wear in place of its state's colour. */
type WorkRowHue =
  | "blue"
  | "cyan"
  | "green"
  | "lime"
  | "yellow"
  | "orange"
  | "red"
  | "pink"
  | "magenta"
  | "purple"
  | "gray";

/**
 * A row's status as words: the `MetaLine` status shape ("Needs you · reason"), drawn by
 * `MetaStatus`. The word takes its state's colour (needs orange, working the accent, done green,
 * failed red, muted grey) unless `tone` names another.
 */
export interface WorkRowStatus {
  /** The state, for the word's colour. @default "muted" */
  state?: "needs" | "working" | "done" | "failed" | "muted";
  /** The status word ("Needs you", "Working", "3 finished"). */
  word: string;
  /** Why, after the word in the muted ink ("Priya asks for it before the quarter ends"). @default undefined */
  reason?: React.ReactNode;
  /** A colour in place of the state's. @default undefined */
  tone?: "warning" | "info" | "success" | "destructive" | "muted" | WorkRowHue;
  /** A mark before the word. @default undefined */
  icon?: React.ReactNode;
}

/** Props for {@link WorkRow}. */
export interface WorkRowProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> {
  /** The row's title, one line closed and open alike. */
  title: React.ReactNode;
  /** The leading mark: the row's state (`StatusGlyph`), an avatar or a logo. @default undefined */
  lead?: React.ReactNode;
  /** The status as words under the title ("Needs you · reason"). @default undefined */
  status?: WorkRowStatus;
  /**
   * The trailing fact (a time, "Mon") or an action (a Start pill), at the row's end; the row's
   * `menu` takes the fact's place on hover. @default undefined
   */
  trailing?: React.ReactNode;
  /**
   * The row's ⋯ (a menu trigger). It takes the trailing fact's place on hover, focus within the row
   * and while its menu is open; on touch a long press on the row opens it. @default undefined
   */
  menu?: React.ReactNode;
  /** Open: the body shows under the title. @default false */
  open?: boolean;
  /** Opens or closes it; the whole row is its trigger when it has a body. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** The body, aligned to the title's text edge: what opening the row shows. @default undefined */
  children?: React.ReactNode;
}

/**
 * WorkRow — one row of Your work, plain on the page (no card): a leading state mark, the title and
 * its status as words ("Needs you · Priya asks for it before the quarter ends"), a trailing fact.
 * A row with a body opens in place: the title keeps its one style (14/20 medium), the body slides
 * open under it at the title's text edge, and the row keeps a faint fill while open. Hover fills
 * are inset rows (`rounded-item`).
 *
 * @example
 * <WorkRow lead={<StatusGlyph state="needs" />} title="Approve 12% discount on the Halo quote"
 *   status={{ state: "needs", word: "Needs you", reason: "Priya asks for it before the quarter ends" }}
 *   trailing="09:05" open={open} onOpenChange={setOpen}>
 *   <AnswerPair … />
 * </WorkRow>
 */
export function WorkRow({
  title,
  lead,
  status,
  trailing,
  menu,
  open = false,
  onOpenChange,
  children,
  className,
  ...props
}: WorkRowProps) {
  const body = given(children);
  const head = (
    <>
      <span
        data-slot="work-row-title"
        className="block truncate text-sm font-medium text-foreground"
      >
        {title}
      </span>
      {status ? (
        <MetaStatus
          {...status}
          data-slot="work-row-status"
          className="text-xs text-muted-foreground"
        />
      ) : null}
    </>
  );
  const row = (
    <>
      {lead != null ? (
        <span
          data-slot="work-row-lead"
          className="flex shrink-0 items-center group-data-open/work-row:h-5"
        >
          {lead}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        {body ? (
          // The whole row opens it: the trigger's ::after covers the row; the body and the
          // trailing slot sit above it.
          <CollapsibleTrigger
            data-slot="work-row-trigger"
            // It covers the row, so press and hold on it is the row's: it opens `menu`.
            data-row-trigger=""
            className="flex min-w-0 flex-col gap-0.5 text-start outline-none after:absolute after:inset-0 after:rounded-item after:content-[''] focus-visible:bg-none"
          >
            {head}
          </CollapsibleTrigger>
        ) : (
          <div className="flex min-w-0 flex-col gap-0.5">{head}</div>
        )}
        {body ? (
          <CollapsibleContent
            data-slot="work-row-body"
            className="relative min-w-0"
          >
            <div className="pt-3 pb-1">{children}</div>
          </CollapsibleContent>
        ) : null}
      </div>
      {menu != null ? (
        <ItemTrailing
          swap
          action={menu}
          className="relative min-h-5 min-w-6 justify-items-end group-data-open/work-row:h-5"
        >
          {trailing}
        </ItemTrailing>
      ) : trailing != null ? (
        <span
          data-slot="work-row-trailing"
          className="relative flex shrink-0 items-center text-xs text-muted-foreground tabular-nums group-data-open/work-row:h-5"
        >
          {trailing}
        </span>
      ) : null}
    </>
  );
  const rowClass = cn(
    // `group/item` is the row `ItemTrailing`'s swap and long press read.
    "group/item group/work-row relative flex min-w-0 gap-3 rounded-item px-3 py-2 transition-colors duration-quick hover:bg-state-hover",
    open ? "items-start bg-state-hover/60" : "items-center",
    body && "has-[[data-slot=work-row-trigger]:focus-visible]:layer-focus",
    className,
  );
  if (!body)
    return (
      <div data-slot="work-row" className={rowClass} {...props}>
        {row}
      </div>
    );
  return (
    <Collapsible
      data-slot="work-row"
      data-open={open ? "" : undefined}
      open={open}
      onOpenChange={(next) => onOpenChange?.(next)}
      className={rowClass}
      {...props}
    >
      {row}
    </Collapsible>
  );
}

/* ---------------------------------------------------------------- check-in */

/** The moment a check-in asks about, in place of its purpose. */
export interface CheckInMoment {
  /** The question ("How did it go with Mr Rao?"). */
  question: string;
  /** Its context ("Site visit, 3:00 · Rao Lighting"). @default undefined */
  context?: React.ReactNode;
  /** Dismiss, in the card's menu. */
  onDismiss: () => void;
}

/** Props for {@link CheckInCard}. */
export interface CheckInCardProps extends React.ComponentProps<"div"> {
  /**
   * `hero` is Home's one hero surface (Aurora, no edge); `default` the same card on the quiet tonal
   * surface, for anywhere but Home's right column.
   * @default "hero"
   */
  tone?: "default" | "hero";
  /**
   * The line for the time of day: the question the Assistant wrote for today ("How does today
   * look, with Kestrel at 11?"), or what a check-in is before it has one.
   */
  purpose: string;
  /** The evening check-in: the sunset icon on the `default` tone. @default false */
  evening?: boolean;
  /** The streak, in the card's top-right corner (a `StreakCount`). @default undefined */
  streak?: React.ReactNode;
  /** A moment to ask about: its question and context take the purpose's place. @default undefined */
  moment?: CheckInMoment;
  /** When the last one was ("yesterday at 18:10"): "Last check-in {lastCheckIn}" under the button. @default undefined */
  lastCheckIn?: string;
  /**
   * Start check-in: opens the check-in itself (its own thread, the big mic ready). Nothing opens
   * inside the card.
   * @default undefined
   */
  onStart?: () => void;
  /**
   * What Start did before `onStart`: opened the check-in to type.
   * @deprecated The card has no Speak or type row; pass `onStart`. Start calls it when neither
   * `onStart` nor `onSpeak` is given.
   * @default undefined
   */
  onType?: () => void;
  /**
   * What the card's mic did before `onStart`: opened the check-in speaking.
   * @deprecated The card has no mic (decision 3); pass `onStart`. Start calls it when `onStart`
   * is not given.
   * @default undefined
   */
  onSpeak?: () => void;
  /**
   * The button's words, when the check-in is already under way: "Reply", "Open thread".
   * @default "Start check-in"
   */
  startLabel?: string;
  /** A second line under the question, in the card's quiet ink ("Asked at 9:00"). @default undefined */
  line?: React.ReactNode;
  /** What the foot says in place of "Last check-in …"; `null` leaves it out. @default undefined */
  footer?: React.ReactNode;
  /** The check-in is opening: Start shows its spinner. @default false */
  pending?: boolean;
  /** Offline: Start is disabled. @default false */
  disabled?: boolean;
  /** A skeleton in the card, at the card's height. @default false */
  loading?: boolean;
}

/**
 * CheckInCard — the only way into the day's check-in on Home, and Home's one hero surface (Aurora,
 * decision 26; no edge, decision 63; no mic, decision 3). The kicker "Check-in" with the streak in
 * the top-right corner, the line for the time of day in the serif (or a moment's question with its
 * context), the inverted Start check-in pill and, under it, the quiet "Last check-in …" line.
 * Start opens the check-in itself, which opens on its big mic; nothing opens inside the card.
 * Offline, Start is disabled.
 *
 * @example
 * <CheckInCard purpose="How does today look, with Kestrel at 11?"
 *   streak={<StreakCount count={12} />} lastCheckIn="yesterday at 18:10" onStart={start} />
 */
export function CheckInCard({
  tone = "hero",
  purpose,
  evening = false,
  streak,
  moment,
  lastCheckIn,
  onStart,
  onType,
  onSpeak,
  startLabel = "Start check-in",
  line,
  footer,
  pending = false,
  disabled = false,
  loading = false,
  className,
  ...props
}: CheckInCardProps) {
  const hero = tone === "hero";
  const TimeIcon = evening ? Sunset : Sun;
  const start = onStart ?? onSpeak ?? onType;
  const second = moment?.context ?? line;
  const foot =
    footer !== undefined
      ? footer
      : lastCheckIn
        ? `Last check-in ${lastCheckIn}`
        : null;
  const rootProps = {
    "data-slot": "check-in-card",
    "data-tone": tone,
    "data-evening": evening ? "" : undefined,
    "data-moment": moment ? "" : undefined,
    "aria-busy": pending || loading || undefined,
    ...props,
  };
  const rootClass = cn(
    "flex min-w-0 flex-col rounded-card p-5",
    hero ? "text-hero-ink" : "bg-state-tile text-foreground",
    className,
  );
  const content = (
    <>
      <div
        className={cn(
          "flex min-h-5 items-center gap-1.5 text-xs font-medium",
          hero ? "text-hero-ink-muted" : "text-muted-foreground",
        )}
      >
        {hero ? null : <TimeIcon aria-hidden className="size-3.5" />}
        <span>Check-in</span>
        {streak != null || moment ? (
          <span className="ms-auto flex items-center gap-1">
            {streak != null ? (
              <span data-slot="check-in-card-streak" className="tabular-nums">
                {streak}
              </span>
            ) : null}
            {moment ? (
              <HomeMenu label="Check-in actions" className="-me-1.5">
                <DropdownMenuItem onClick={moment.onDismiss}>
                  Dismiss
                </DropdownMenuItem>
              </HomeMenu>
            ) : null}
          </span>
        ) : null}
      </div>
      {loading ? (
        <div aria-hidden className="mt-2 flex flex-col">
          <Skeleton className="my-1 h-5 w-3/4" />
          <Skeleton className="mt-4 h-9 w-32 rounded-capsule" />
          <Skeleton className="mt-3 h-4 w-36" />
        </div>
      ) : (
        <>
          <p
            data-slot="check-in-card-purpose"
            className="mt-2 font-serif text-xl"
          >
            {moment ? moment.question : purpose}
          </p>
          {given(second) ? (
            <div
              className={cn(
                "mt-1 text-sm",
                hero ? "text-hero-ink-muted" : "text-muted-foreground",
              )}
            >
              {second}
            </div>
          ) : null}
          <div className="mt-4 flex items-center gap-2">
            <Button
              size="lg"
              shape="pill"
              data-slot="check-in-card-start"
              disabled={disabled || !start}
              loading={pending}
              onClick={start}
              className="bg-foreground px-4 text-background hover:bg-foreground/90"
            >
              {startLabel}
            </Button>
          </div>
          {given(foot) ? (
            <div
              data-slot="check-in-card-last"
              className={cn(
                "mt-3 text-xs",
                hero ? "text-hero-ink-muted" : "text-muted-foreground",
              )}
            >
              {foot}
            </div>
          ) : null}
        </>
      )}
    </>
  );
  // The hero's ground is the one HeroSurface (DS-2.27; decision 26): the aurora on the hero
  // tokens, no edge (63), its ink `hero-ink`.
  return hero ? (
    <HeroSurface variant="aurora" {...rootProps} className={rootClass}>
      {content}
    </HeroSurface>
  ) : (
    <div {...rootProps} className={rootClass}>
      {content}
    </div>
  );
}

/* -------------------------------------------------------------- live lists */

/** What both live lists share. */
interface LiveListProps {
  /** One line for the narrow form ("2 meetings · 1 due"). */
  summary: string;
  /** The last refresh failed: "Couldn't refresh" with Try again at the heading's end. @default false */
  stale?: boolean;
  /** The first read failed and there is nothing to show: `ListError` under the heading. @default false */
  failed?: boolean;
  /** Try again, for `stale` and `failed`. @default undefined */
  onRetry?: () => void;
  /**
   * What couldn't load, for one quiet line in place of `ListError` ("your day" reads "Couldn’t load
   * your day" with Try again): at the heading's end when wide, on the list's one line when narrow.
   * @default undefined
   */
  thing?: string;
  /** Two skeleton lines. @default false */
  loading?: boolean;
  /** Extra classes on the root. @default undefined */
  className?: string;
}

/**
 * A plain live list: a heading (no card frame), its rows. In a narrow frame the heading is one line
 * that shows and hides the rows; wide, the rows always show.
 */
function LiveList({
  name,
  icon,
  slot,
  note,
  summary,
  stale = false,
  failed = false,
  thing,
  onRetry,
  loading = false,
  className,
  children,
}: LiveListProps & {
  name: string;
  icon: React.ReactNode;
  slot: string;
  note?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const rowsId = React.useId();
  const headingId = React.useId();
  // The quiet failure: the heading stays, what couldn't load and Try again end its line, and there
  // is nothing under it to open.
  if (failed && thing)
    return (
      <section
        data-slot={slot}
        data-failed=""
        aria-labelledby={headingId}
        className={cn(
          "flex min-h-11 min-w-0 items-center justify-between gap-2 @min-[53.8125rem]/home-frame:min-h-7",
          className,
        )}
      >
        <h2
          id={headingId}
          className="shrink-0 text-sm font-medium text-muted-foreground"
        >
          {name}
        </h2>
        <span
          role="status"
          className="flex min-w-0 items-center gap-1 text-small text-muted-foreground"
        >
          <span className="min-w-0 truncate">Couldn’t load {thing}</span>
          <Button variant="ghost" size="sm" shape="pill" onClick={onRetry}>
            <RotateCw aria-hidden />
            Try again
          </Button>
        </span>
      </section>
    );
  return (
    <section
      data-slot={slot}
      aria-labelledby={headingId}
      aria-busy={loading || undefined}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      {/* Narrow, the heading and the note give way to the line below; "Couldn't refresh" stays. */}
      <div
        className={cn(
          "flex min-h-6 items-center justify-end gap-2",
          !stale && "@max-[53.8125rem]/home-frame:hidden",
        )}
      >
        <h2
          id={headingId}
          className="min-w-0 flex-1 truncate text-sm font-medium text-muted-foreground @max-[53.8125rem]/home-frame:hidden"
        >
          {name}
        </h2>
        {stale ? (
          <span
            data-slot="home-list-stale"
            className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground"
          >
            Couldn’t refresh
            <Button variant="link" size="xs" onClick={onRetry} className="px-1">
              Try again
            </Button>
          </span>
        ) : note ? (
          <span className="shrink-0 text-xs text-muted-foreground @max-[53.8125rem]/home-frame:hidden">
            {note}
          </span>
        ) : null}
      </div>
      <Button
        variant="outline"
        data-slot="home-list-line"
        // An inline disclosure (COL-24): expanded keeps the rest fill, never the open-popup fill.
        data-disclosure=""
        aria-expanded={open}
        aria-controls={rowsId}
        onClick={() => setOpen((value) => !value)}
        className="hidden h-11 w-full justify-start gap-2 rounded-item px-3 font-normal aria-expanded:not-hover:bg-none @max-[53.8125rem]/home-frame:flex"
      >
        <span aria-hidden className="text-muted-foreground">
          {icon}
        </span>
        <span className="shrink-0 font-medium">{name}</span>
        <span className="min-w-0 flex-1 truncate text-start text-muted-foreground">
          {summary}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            "text-muted-foreground transition-transform duration-quick",
            open && "rotate-180",
          )}
        />
      </Button>
      <div
        id={rowsId}
        data-slot="home-list-rows"
        data-open={open || failed ? "" : undefined}
        className="flex min-w-0 flex-col @max-[53.8125rem]/home-frame:not-data-open:hidden"
      >
        {loading ? (
          <div aria-hidden className="flex flex-col gap-3 py-1">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : failed ? (
          <ListError
            things={name}
            onRetry={onRetry ?? (() => {})}
            className="py-6"
          />
        ) : (
          children
        )}
      </div>
    </section>
  );
}

/** The classes of a live list's row: a quiet ghost row. */
const ROW_CLASS =
  "h-auto min-h-8 pointer-coarse:min-h-11 w-full justify-start gap-2 rounded-item px-2 py-1.5 text-start font-normal whitespace-normal";

/** One row of {@link TodayList}. */
export interface TodayItem {
  /** Its key. */
  id: string;
  /** A meeting (its time, then the title) or a task (its status mark, then the title). */
  kind: "meeting" | "task";
  /** A meeting's time ("11:00"). @default undefined */
  time?: string;
  /** The title. */
  title: string;
  /** A line under the title ("Due today · Rao Lighting", "Notes ready"). @default undefined */
  sub?: string;
  /** A meeting that has ended: its title is muted. @default false */
  past?: boolean;
  /** A task's status mark (`StatusIcon`). @default a muted circle */
  mark?: React.ReactNode;
  /** Where it comes from, at the row's end: the calendar's `Logo`, named when nothing else says it. @default undefined */
  logo?: React.ReactNode;
  /** Selecting the row: jump to its card. */
  onSelect: () => void;
}

/** Props for {@link TodayList}. */
export interface TodayListProps extends LiveListProps {
  /** The day in short at the heading's end when wide ("2 meetings · 1 due"). @default undefined */
  note?: React.ReactNode;
  /** Today's meetings and tasks, in order. */
  items: readonly TodayItem[];
}

/**
 * TodayList — Today on Home: the day's meetings (time, then title) and tasks (status mark, title,
 * a line under it), each row jumping to its card. Empty, "No meetings and nothing due." In a
 * narrow frame it is one line that shows the rows.
 *
 * @example
 * <TodayList summary="2 meetings · 1 due" items={[{ id: "m1", kind: "meeting", time: "11:00",
 *   title: "Mehta call", onSelect: jump }]} />
 */
export function TodayList({ items, ...props }: TodayListProps) {
  return (
    <LiveList
      name="Today"
      slot="today-list"
      icon={<CalendarIcon className="size-4" />}
      {...props}
    >
      {items.length === 0 ? (
        <p className="py-1.5 text-sm text-muted-foreground">
          No meetings and nothing due.
        </p>
      ) : (
        <ul role="list" className="-mx-2 flex flex-col">
          {items.map((item) => (
            <li key={item.id} data-slot="today-item" data-kind={item.kind}>
              <Button
                variant="ghost"
                onClick={item.onSelect}
                className={cn(ROW_CLASS, "items-start text-sm")}
              >
                {item.kind === "meeting" ? (
                  <span className="w-11 shrink-0 text-muted-foreground tabular-nums">
                    {item.time}
                  </span>
                ) : (
                  <span aria-hidden className="mt-0.5 flex shrink-0">
                    {item.mark ?? (
                      <Circle className="size-3.5 text-muted-foreground" />
                    )}
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      "min-w-0 truncate",
                      item.past ? "text-muted-foreground" : "text-foreground",
                    )}
                  >
                    {item.title}
                  </span>
                  {item.sub ? (
                    <span className="min-w-0 truncate text-xs text-muted-foreground">
                      {item.sub}
                    </span>
                  ) : null}
                </span>
                {item.logo ? (
                  <span
                    data-slot="today-item-logo"
                    className="mt-0.5 flex shrink-0 items-center"
                  >
                    {item.logo}
                  </span>
                ) : null}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </LiveList>
  );
}

/** One report's item in {@link ReportsList}. */
export interface ReportItem {
  /** Its key. */
  id: string;
  /** The title. */
  title: string;
  /** The line under it. */
  line: string;
  /** Its status mark (`StatusIcon`). @default a muted circle */
  mark?: React.ReactNode;
  /** Selecting it. */
  onSelect: () => void;
}

/** One person's block in {@link ReportsList}. */
export interface ReportPerson {
  /** Its key. */
  id: string;
  /** The person (`PersonName`). */
  person: React.ReactNode;
  /** What is new from them. */
  items: readonly ReportItem[];
  /** A muted link under their items ("Good work: closed 4 tasks"). @default undefined */
  goodWork?: { line: string; href: string };
}

/** Props for {@link ReportsList}. */
export interface ReportsListProps extends LiveListProps {
  /** "3 new since Mon 7 Dec", at the heading's end. */
  note: string;
  /** One block per person, in order. */
  people: readonly ReportPerson[];
}

/**
 * ReportsList — My reports on Home: one block per person, "{n} new" at its end, each item with its
 * status mark, title and line, then a muted good-work link. The app does not render it for someone
 * with no reports.
 *
 * @example
 * <ReportsList note="3 new since Mon 7 Dec" summary="3 new" people={people} />
 */
export function ReportsList({ note, people, ...props }: ReportsListProps) {
  return (
    <LiveList
      name="My reports"
      slot="reports-list"
      icon={<Users className="size-4" />}
      note={note}
      {...props}
    >
      <div className="flex flex-col gap-3">
        {people.map((block) => (
          <div
            key={block.id}
            data-slot="reports-person"
            className="flex flex-col gap-0.5"
          >
            <div className="flex min-h-7 items-center justify-between gap-2 text-sm">
              <span className="min-w-0 truncate font-medium">
                {block.person}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {block.items.length} new
              </span>
            </div>
            <ul role="list" className="-mx-2 flex flex-col">
              {block.items.map((item) => (
                <li key={item.id} data-slot="reports-item">
                  <Button
                    variant="ghost"
                    onClick={item.onSelect}
                    className={cn(ROW_CLASS, "items-start text-sm")}
                  >
                    <span aria-hidden className="mt-0.5 flex shrink-0">
                      {item.mark ?? (
                        <Circle className="size-3.5 text-muted-foreground" />
                      )}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="min-w-0 truncate text-foreground">
                        {item.title}
                      </span>
                      <span className="min-w-0 truncate text-xs text-muted-foreground">
                        {item.line}
                      </span>
                    </span>
                  </Button>
                </li>
              ))}
            </ul>
            {block.goodWork ? (
              <AppLink
                href={block.goodWork.href}
                className="inline-flex min-h-6 items-center self-start text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {block.goodWork.line}
              </AppLink>
            ) : null}
          </div>
        ))}
      </div>
    </LiveList>
  );
}

/* ---------------------------------------------------------- for you today */

/** Props for {@link ForYouTodayList}. */
export interface ForYouTodayListProps extends React.ComponentProps<"section"> {
  /** `ForYouTodayCard`s, in the Assistant's order. @default undefined */
  children?: React.ReactNode;
}

/**
 * ForYouTodayList — For you today: the heading, then its cards,
 * one column in the rail, two columns in a narrow frame and a row that scrolls sideways at 520px
 * and below.
 *
 * @example
 * <ForYouTodayList><ForYouTodayCard kind="tip" … /></ForYouTodayList>
 */
export function ForYouTodayList({
  children,
  className,
  ...props
}: ForYouTodayListProps) {
  const headingId = React.useId();
  return (
    <section
      data-slot="for-you-today"
      aria-labelledby={headingId}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h2
          id={headingId}
          className="text-sm font-medium text-muted-foreground"
        >
          For you today
        </h2>
      </div>
      {/* At 520px and below the cards scroll sideways: each takes 78% of the row, so the next one
          peeks in by its tile and title, and a 48px fade at the edge it runs past says there is more. */}
      <div
        data-slot="for-you-today-cards"
        className="relative flex flex-col gap-2.5 @max-[53.8125rem]/home-frame:grid @max-[53.8125rem]/home-frame:grid-cols-2 @max-[32.5625rem]/home-frame:flex @max-[32.5625rem]/home-frame:snap-x @max-[32.5625rem]/home-frame:snap-mandatory @max-[32.5625rem]/home-frame:flex-row @max-[32.5625rem]/home-frame:overflow-x-auto @max-[32.5625rem]/home-frame:scroll-fade-x @max-[32.5625rem]/home-frame:[--scroll-fade-size:calc(var(--spacing)*12)] @max-[32.5625rem]/home-frame:[&>*]:shrink-0 @max-[32.5625rem]/home-frame:[&>*]:basis-[78%] @max-[32.5625rem]/home-frame:[&>*]:snap-start @max-[32.5625rem]/home-frame:[&>[data-leaving]]:-me-2.5 @max-[32.5625rem]/home-frame:[&>[data-leaving]]:basis-0 [&>[data-leaving]]:-mb-2.5 @max-[53.8125rem]/home-frame:[&>[data-leaving]]:mb-0 @max-[32.5625rem]/home-frame:[&>[data-leaving]]:mb-0"
      >
        {children}
      </div>
    </section>
  );
}

/** The five kinds of For you today card, as P6-W2 stores them. */
export type ForYouTodayKind = "win" | "goal" | "tip" | "whats_new" | "thought";

const FOR_YOU_TODAY_KINDS: Record<
  ForYouTodayKind,
  { label: string; icon: typeof Trophy }
> = {
  win: { label: "A win", icon: Trophy },
  goal: { label: "Goal", icon: Target },
  tip: { label: "Tip for you", icon: Lightbulb },
  whats_new: { label: "What’s new", icon: Sparkles },
  thought: { label: "Thought for the day", icon: Quote },
};

/** Each kind's tile hue as a row. */
const ROW_TONE = {
  win: "yellow",
  goal: "green",
  tip: "blue",
  whats_new: "purple",
  thought: "gray",
} as const satisfies Record<ForYouTodayKind, string>;

/** Props for {@link ForYouTodayCard}. */
export interface ForYouTodayCardProps extends Omit<
  React.ComponentProps<"article">,
  "title"
> {
  /** The card's kind; its label is fixed ("A win", "Tip for you"). */
  kind: ForYouTodayKind;
  /** The Assistant's pick: `large` takes both columns of the two-column form. @default "small" */
  size?: "small" | "large";
  /**
   * `card` is the tile; `row` is one plain row on the page (the kind's coloured mark, the title and
   * its text), the whole row opening the `action` or the `source`. @default "card"
   */
  variant?: "card" | "row";
  /** The title. @default undefined */
  title?: string;
  /** The text. @default undefined */
  children?: React.ReactNode;
  /** One action, a ghost button. @default undefined */
  action?: { label: string; href: string };
  /** What it is about, at the foot's end. @default undefined */
  source?: HomeSource;
  /** Less like this, in the card's menu. @default undefined */
  onLessLikeThis?: () => void;
  /** A thought's quote, set a step above the body (18/28). @default undefined */
  quote?: string;
  /** Who said it; a fact has none. @default undefined */
  author?: string;
  /** Where it is from. @default undefined */
  work?: string;
  /** A thought's topic: "Thought for the day · {topic}". @default undefined */
  topic?: string;
  /** Leaving: it fades, collapses (in the sideways row, to no width) and leaves the tab order. @default false */
  leaving?: boolean;
}

/**
 * ForYouTodayCard — one For you today card on the tile fill: the kind's tile and fixed label, the
 * title and text, an action and the source. A thought sets its quote a step above the body (18/28)
 * with who said it and where, its source a `LinkChip`. Its menu (on hover and focus; always on a
 * touch screen) holds Less like this; it has no close button.
 *
 * @example
 * <ForYouTodayCard kind="tip" title="Speak your check-in" onLessLikeThis={less}>
 *   Tap the mic on the Check-in card and talk.
 * </ForYouTodayCard>
 */
export function ForYouTodayCard({
  kind,
  size = "small",
  variant = "card",
  title,
  children,
  action,
  source,
  onLessLikeThis,
  quote,
  author,
  work,
  topic,
  leaving = false,
  className,
  ...props
}: ForYouTodayCardProps) {
  const { label, icon: Icon } = FOR_YOU_TODAY_KINDS[kind];
  const thought = kind === "thought";
  const heading = thought && topic ? `${label} · ${topic}` : label;
  const by = [author, work].filter(Boolean).join(" · ");
  if (variant === "row") {
    const href = action?.href ?? source?.href;
    return (
      <article
        data-slot="for-you-today-card"
        data-kind={kind}
        data-variant="row"
        data-leaving={leaving ? "" : undefined}
        inert={leaving || undefined}
        aria-label={title ?? heading}
        className={cn(LEAVING_CLASS, "-mx-2", className)}
        {...props}
      >
        <div className="min-h-0 min-w-0 overflow-hidden">
          <div
            className={cn(
              "group/fyt relative flex gap-3 rounded-item p-2",
              href &&
                "transition-colors duration-quick hover:bg-state-hover has-[a:focus-visible]:layer-focus",
            )}
          >
            <IconTile icon={<Icon />} tone={ROW_TONE[kind]} size={32} />
            <div className="flex min-w-0 flex-1 flex-col">
              {href ? (
                <AppLink
                  href={href}
                  className="text-sm font-medium wrap-break-word text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-item after:content-[''] focus-visible:bg-none"
                >
                  {title ?? heading}
                </AppLink>
              ) : (
                <p className="text-sm font-medium wrap-break-word">
                  {title ?? heading}
                </p>
              )}
              <div className="text-small text-pretty wrap-break-word text-muted-foreground">
                {quote ?? children}
              </div>
            </div>
            {onLessLikeThis ? (
              <HomeMenu className="relative -me-1 pointer-fine:opacity-0 pointer-fine:group-focus-within/fyt:opacity-100 pointer-fine:group-hover/fyt:opacity-100 pointer-fine:data-popup-open:opacity-100">
                <DropdownMenuItem onClick={onLessLikeThis}>
                  <ThumbsDown />
                  Less like this
                </DropdownMenuItem>
              </HomeMenu>
            ) : null}
          </div>
        </div>
      </article>
    );
  }
  return (
    <article
      data-slot="for-you-today-card"
      data-kind={kind}
      data-size={size}
      data-leaving={leaving ? "" : undefined}
      inert={leaving || undefined}
      aria-label={title ?? heading}
      className={cn(
        LEAVING_CLASS,
        "@max-[53.8125rem]/home-frame:data-[size=large]:col-span-2",
        className,
      )}
      {...props}
    >
      {/* The outer element collapses; this one clips, so the padding goes with it. */}
      <div className="min-h-0 min-w-0 overflow-hidden">
        <div className="group/fyt flex h-full flex-col gap-2 rounded-card bg-state-tile p-4">
          <div className="flex min-h-6 items-center gap-2">
            <span
              aria-hidden
              className="flex size-6 shrink-0 items-center justify-center rounded-tile bg-card text-muted-foreground [&_svg]:size-3.5"
            >
              <Icon />
            </span>
            <span className="min-w-0 flex-1 truncate text-xs font-medium text-muted-foreground">
              {heading}
            </span>
            {onLessLikeThis ? (
              <HomeMenu className="-me-1.5 pointer-fine:opacity-0 pointer-fine:group-focus-within/fyt:opacity-100 pointer-fine:group-hover/fyt:opacity-100 pointer-fine:data-popup-open:opacity-100">
                <DropdownMenuItem onClick={onLessLikeThis}>
                  <ThumbsDown />
                  Less like this
                </DropdownMenuItem>
              </HomeMenu>
            ) : null}
          </div>
          {title ? (
            <p
              className={cn(
                "font-medium text-foreground",
                size === "large" ? "text-base" : "text-sm",
              )}
            >
              {title}
            </p>
          ) : null}
          {thought && quote ? (
            <blockquote
              data-slot="for-you-today-quote"
              className="text-lg text-pretty text-foreground"
            >
              {quote}
            </blockquote>
          ) : null}
          {thought && by ? (
            <p className="text-sm text-muted-foreground">{by}</p>
          ) : null}
          {children ? (
            <div className="text-sm text-muted-foreground">{children}</div>
          ) : null}
          {action || source ? (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {action ? (
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<AppLink href={action.href} />}
                  className="-ms-2.5"
                >
                  {action.label}
                </Button>
              ) : (
                <span />
              )}
              {source ? (
                <HomeSourceChip
                  source={thought ? { ...source, external: true } : source}
                />
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

/**
 * ForYouTodayCardSkeleton — a For you today card while it loads: the tile with three lines.
 *
 * @example
 * <ForYouTodayList><ForYouTodayCardSkeleton /></ForYouTodayList>
 */
export function ForYouTodayCardSkeleton({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      data-slot="for-you-today-card-skeleton"
      className={cn(
        "flex flex-col gap-3 rounded-card bg-state-tile p-4",
        className,
      )}
      {...props}
    >
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-full" />
    </div>
  );
}

/* -------------------------------------------------------------- your week */

/** One day's bar in {@link YourWeekCard}. */
export interface YourWeekDay {
  /** The day's short name ("M", "Mon"). */
  label: string;
  /** Tasks closed that day. */
  closed: number;
  /** Today: its bar in the unread blue. @default false */
  today?: boolean;
}

/** Props for {@link YourWeekCard}. */
export interface YourWeekCardProps extends Omit<
  React.ComponentProps<"section">,
  "title" | "children"
> {
  /** This week's days, Monday first; days still ahead are given 0. */
  days: readonly YourWeekDay[];
  /** The one line under the bars, framed as progress ("12 closed this week, 3 more than last week"). */
  children: React.ReactNode;
  /** The heading. @default "Your week" */
  title?: string;
}

/**
 * YourWeekCard — Your week on Home's right column: neutral bars of the tasks closed each day, today
 * in the one `unread` blue (never an inverted block, in light or dark), the day letters under
 * them, and one line the caller writes. Progress only: no goal or target. The chart is one image
 * named with every day's count.
 *
 * @example
 * <YourWeekCard days={[{ label: "M", closed: 3 }, { label: "T", closed: 5 },
 *   { label: "W", closed: 4, today: true }, { label: "T", closed: 0 }]}>
 *   12 closed this week, 3 more than last week.
 * </YourWeekCard>
 */
export function YourWeekCard({
  days,
  children,
  title = "Your week",
  className,
  ...props
}: YourWeekCardProps) {
  const headingId = React.useId();
  const most = Math.max(1, ...days.map((day) => day.closed));
  const named = `Tasks closed each day this week: ${days
    .map((day) => `${day.label} ${day.closed}`)
    .join(", ")}`;
  return (
    <section
      data-slot="your-week-card"
      aria-labelledby={headingId}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      <h2
        id={headingId}
        className="flex min-h-6 items-center text-sm font-medium text-muted-foreground"
      >
        {title}
      </h2>
      <div
        role="img"
        aria-label={named}
        data-slot="your-week-chart"
        className="flex items-end gap-2"
      >
        {days.map((day, index) => (
          <div
            key={`${day.label}-${index}`}
            data-today={day.today ? "" : undefined}
            className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
          >
            <span className="flex h-12 w-full items-end">
              <span
                className={cn(
                  "block w-full rounded-mark",
                  day.today
                    ? "bg-unread"
                    : day.closed > 0
                      ? "bg-foreground/15"
                      : "bg-foreground/6",
                  day.closed > 0 ? "min-h-1" : "h-1",
                )}
                style={
                  day.closed > 0
                    ? { height: `${(day.closed / most) * 100}%` }
                    : undefined
                }
              />
            </span>
            <span
              className={cn(
                "text-xs tabular-nums",
                day.today
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {day.label}
            </span>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{children}</p>
    </section>
  );
}

/* --------------------------------------------------------------- end quote */

/** Props for {@link EndQuote}. */
export interface EndQuoteProps extends Omit<
  React.ComponentProps<"figure">,
  "children"
> {
  /** The quote, without quotation marks; the quote sets it in curly quotes. */
  quote: string;
  /** Who said it, and where from ("Benjamin Franklin · Poor Richard's Almanack"). */
  author: string;
  /**
   * The ⋯ after the author line (Less like this, Choose topics): shown on hover or focus, placed
   * after the line so it reserves no space. @default undefined
   */
  actions?: React.ReactNode;
}

/**
 * EndQuote — the thought for the day, ending Home under both columns (`HomeFrame endQuote`): the
 * quote in the muted serif, centred and balanced, the author line under it, and an optional ⋯
 * after the author that shows on hover or focus. It is not a card and carries no source chip.
 *
 * @example
 * <EndQuote quote="Well done is better than well said."
 *   author="Benjamin Franklin · Poor Richard's Almanack"
 *   actions={<DropdownMenu>…</DropdownMenu>} />
 */
export function EndQuote({
  quote,
  author,
  actions,
  className,
  ...props
}: EndQuoteProps) {
  return (
    <figure
      data-slot="end-quote"
      className={cn(
        "group/end-quote mx-auto flex max-w-[44ch] flex-col items-center gap-2 px-6 text-center",
        className,
      )}
      {...props}
    >
      <blockquote className="text-quote text-balance">“{quote}”</blockquote>
      <figcaption className="text-xs text-muted-foreground">
        <span className="relative inline-block">
          {author}
          {actions != null ? (
            <span
              data-slot="end-quote-actions"
              className="absolute start-full top-1/2 ms-1 -translate-y-1/2 opacity-0 transition-opacity duration-quick group-focus-within/end-quote:opacity-100 group-hover/end-quote:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100"
            >
              {actions}
            </span>
          ) : null}
        </span>
      </figcaption>
    </figure>
  );
}
