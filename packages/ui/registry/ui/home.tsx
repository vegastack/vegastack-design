// @vegastack home@0.178.0 sha256-/Nu2IbDbbV47AyNcbP1kD2Ylsh/OuPbwl3YwxkAd7dI=

"use client";

import * as React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Calendar as CalendarIcon,
  ChartColumn,
  CheckCheck,
  ChevronDown,
  Circle,
  Clock,
  EyeOff,
  History,
  Hourglass,
  Info,
  Lightbulb,
  Megaphone,
  MessageSquare,
  Mic,
  MoreHorizontal,
  Quote,
  Scale,
  SlidersHorizontal,
  Sun,
  Sunset,
  Target,
  ThumbsDown,
  TriangleAlert,
  Trophy,
  Users,
  WifiOff,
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
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  EmptyHeroMark,
  type EmptyHeroMarkName,
} from "@/components/ui/empty-hero";
import { AppLink } from "@/components/ui/link-provider";
import { LinkChip } from "@/components/ui/link-chip";
import { ListError } from "@/components/ui/list-error";
import { SplitChip, SplitChipButton } from "@/components/ui/record-chip";
import {
  AnswerPair,
  RespondMenu,
  type AnswerField,
  type AnswerInput,
  type LoadAnswerPeople,
  type RequestAnswer,
} from "@/components/ui/respond";
import { Skeleton } from "@/components/ui/skeleton";
import { SnoozePickTime, type SnoozeChoice } from "@/components/ui/snooze-menu";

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
 * A leaving card fades on `duration-fast` and its row collapses to nothing: the outer element (no
 * padding of its own) shrinks its one grid row to `0fr`, and its child clips. It is `inert`, so it
 * leaves the tab order at once.
 */
const LEAVING_CLASS =
  "grid min-w-0 grid-rows-[1fr] transition-[grid-template-rows,flex-basis,margin,opacity] duration-fast ease-exit data-leaving:pointer-events-none data-leaving:grid-rows-[0fr] data-leaving:opacity-0";

/* ------------------------------------------------------------------ frame */

/** Props for {@link HomeFrame}. Each slot given nothing takes no space. */
export interface HomeFrameProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The opening (`HomeOpening`). @default undefined */
  opening?: React.ReactNode;
  /**
   * Ask your Assistant: the compact capsule. It floats at the bottom of Home's content, centred,
   * at most 640px wide, and opens into the full composer on focus (the caller's). @default undefined
   */
  composer?: React.ReactNode;
  /** The For you line (`HomeForYouCount`), at the end of the Your work heading. @default undefined */
  forYouCount?: React.ReactNode;
  /** Your work (`WorkList`). @default undefined */
  work?: React.ReactNode;
  /** The Check-in card (`CheckInCard`), at the top of the right column. @default undefined */
  checkIn?: React.ReactNode;
  /** Quick actions: one row directly above the floating composer, travelling with it. @default undefined */
  quickActions?: React.ReactNode;
  /** Today (`TodayList`). @default undefined */
  today?: React.ReactNode;
  /** My reports (`ReportsList` with `rows`), in the left column under Your work. @default undefined */
  reports?: React.ReactNode;
  /** For you today (`ForYouTodayList`). @default undefined */
  forYouToday?: React.ReactNode;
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
  children: React.ReactNode;
}) {
  if (!given(children)) return null;
  return (
    <div data-slot={`home-frame-${name}`} className={cn("min-w-0", className)}>
      {children}
    </div>
  );
}

/**
 * HomeFrame — Home's layout. The DOM is the narrow reading order — the opening, the Check-in card,
 * Today, Your work, My reports, For you today, then the floating quick actions and composer — so
 * focus follows what a narrow frame shows. Wide (the frame wider than 860px) places Your work and
 * My reports under the opening on the left, scrolling with the page, and the Check-in card, Today
 * and For you today in a 304px column on the right that stays in place (For you today drawn at the
 * column's end there; the narrow copy after My reports is hidden). The column sticks
 * `--home-frame-top` below the scroll area's top (a bar that overlaps it) and is never taller than
 * `--home-frame-height` (the scroll area's height) less that offset.
 *
 * The composer floats: sticky to the bottom of the scroll area, centred over the content (the left
 * column when wide, so it never covers the right column), at most 640px wide, over a fade into the
 * page. Quick actions are one row directly above it and travel with it. Being sticky it keeps its
 * own height at the end of the content, so the last row never hides behind it. It sits
 * `--home-frame-bottom` above the scroll area's bottom (a phone's bottom bar), never less than the
 * safe area. Set the three variables on the frame (`style`); they default to 0, the window's
 * height and 0.
 *
 * @example
 * <HomeFrame opening={<HomeOpening date="Wed 9 Dec 2026">…</HomeOpening>}
 *   composer={<AskCapsule />} quickActions={<QuickActions />}
 *   forYouCount={<HomeForYouCount count={4} href="/for-you" />} work={<WorkList>…</WorkList>}
 *   checkIn={<CheckInCard purpose="Tell me how today looks." onStart={start} />} />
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
  className,
  ...props
}: HomeFrameProps) {
  const hasTop = given(opening);
  const hasRail = given(checkIn) || given(today) || given(forYouToday);
  const hasMain = given(work) || given(reports);
  const hasDock = given(composer) || given(quickActions);
  const workHeadingId = React.useId();
  return (
    <div
      data-slot="home-frame"
      className={cn(
        "@container/home-frame w-full [--home-frame-bottom:0rem] [--home-frame-height:100dvh] [--home-frame-top:0rem]",
        className,
      )}
      {...props}
    >
      <div
        data-slot="home-frame-grid"
        className="flex flex-col gap-8 @min-[53.8125rem]/home-frame:grid @min-[53.8125rem]/home-frame:grid-cols-[minmax(0,1fr)_19rem] @min-[53.8125rem]/home-frame:grid-rows-[auto_1fr_auto] @min-[53.8125rem]/home-frame:gap-x-14"
      >
        {hasTop ? (
          <div
            data-slot="home-frame-top"
            className="flex min-w-0 flex-col gap-8 @min-[53.8125rem]/home-frame:col-start-1 @min-[53.8125rem]/home-frame:row-start-1"
          >
            <Slot name="opening">{opening}</Slot>
          </div>
        ) : null}
        {hasRail ? (
          <div
            data-slot="home-frame-aside"
            className="min-w-0 @min-[53.8125rem]/home-frame:sticky @min-[53.8125rem]/home-frame:top-(--home-frame-top) @min-[53.8125rem]/home-frame:col-start-2 @min-[53.8125rem]/home-frame:row-span-2 @min-[53.8125rem]/home-frame:row-start-1 @min-[53.8125rem]/home-frame:self-start"
          >
            <div
              data-slot="home-frame-aside-scroll"
              className="flex flex-col gap-8 @min-[53.8125rem]/home-frame:relative @min-[53.8125rem]/home-frame:max-h-[calc(var(--home-frame-height)-var(--home-frame-top))] @min-[53.8125rem]/home-frame:gap-9 @min-[53.8125rem]/home-frame:overflow-y-auto"
            >
              <Slot name="check-in">{checkIn}</Slot>
              <Slot name="today">{today}</Slot>
              <Slot
                name="for-you-today"
                className="hidden @min-[53.8125rem]/home-frame:block"
              >
                {forYouToday}
              </Slot>
            </div>
          </div>
        ) : null}
        {hasMain ? (
          <div
            data-slot="home-frame-main"
            className={cn(
              "flex min-w-0 flex-col gap-8 @min-[53.8125rem]/home-frame:col-start-1 @min-[53.8125rem]/home-frame:gap-12",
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
                <div className="flex min-h-7 items-center justify-between gap-3">
                  <h2 id={workHeadingId} className="text-lg font-semibold">
                    Your work
                  </h2>
                  {forYouCount}
                </div>
                {work}
              </section>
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
        {hasDock ? (
          // Sticky, not fixed: it floats over the content while there is more below and keeps its
          // own height at the end, so nothing hides behind it. The fade lets clicks through.
          <div
            data-slot="home-frame-dock"
            className="pointer-events-none sticky bottom-[max(var(--home-frame-bottom),env(safe-area-inset-bottom))] z-10 flex justify-center bg-linear-to-t from-background from-60% to-transparent pt-6 pb-4 @min-[53.8125rem]/home-frame:col-start-1 @min-[53.8125rem]/home-frame:row-start-3"
          >
            <div className="pointer-events-auto flex w-full max-w-160 min-w-0 flex-col gap-2">
              <Slot
                name="quick-actions"
                className="relative flex flex-nowrap items-center gap-2 overflow-x-auto"
              >
                {quickActions}
              </Slot>
              <Slot name="composer">{composer}</Slot>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- opening */

/** Props for {@link HomeOpening}. */
export interface HomeOpeningProps extends React.ComponentProps<"div"> {
  /** The line above the opening, short form ("Wed 9 Dec 2026"). */
  date: string;
  /** The opening: two or three sentences, one block. With `plain`, the app's greeting line. @default undefined */
  children?: React.ReactNode;
  /**
   * The by-line under it, 14px below: the Assistant's 20px face, then "Your Assistant · 09:02"
   * (the caller's words). @default undefined
   */
  by?: React.ReactNode;
  /** The AI off or Offline line (`HomeStatusLine`), under `by`. @default undefined */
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
 * page's sans heading instead and drops `by`. It has no Reply link.
 *
 * @example
 * <HomeOpening date="Saturday 12 December" by={<>Scout · 7:02</>}>
 *   Two quotes wait on you before the Mehta call at 11.
 * </HomeOpening>
 */
export function HomeOpening({
  date,
  children,
  by,
  status,
  plain = false,
  loading = false,
  className,
  ...props
}: HomeOpeningProps) {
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
          className="max-w-[65ch] text-base text-pretty text-foreground"
        >
          {children}
        </p>
      )}
      {by && !plain && !loading ? (
        <div
          data-slot="home-opening-by"
          className="mt-0.5 flex min-w-0 items-center gap-2 text-sm text-muted-foreground"
        >
          {by}
        </div>
      ) : null}
      {status ? (
        <div
          data-slot="home-opening-status"
          className="mt-0.5 flex min-w-0 flex-col gap-1 text-sm text-muted-foreground"
        >
          {status}
        </div>
      ) : null}
    </div>
  );
}

/** Props for {@link HomeStatusLine}. */
export interface HomeStatusLineProps extends React.ComponentProps<"p"> {
  /** Which state: AI is off for the workspace, or the page is the saved copy. */
  kind: "ai-off" | "offline";
  /**
   * Offline: when the copy was saved ("11:42"), for "This is the copy saved at {savedAt}. …".
   * @default undefined
   */
  savedAt?: string;
  /** The sentence, in place of the default for `kind`. @default undefined */
  children?: React.ReactNode;
}

/**
 * HomeStatusLine — the opening's state line: an icon and one full sentence. AI off: "AI is off for
 * this workspace. Home shows For you, Today and My reports." Offline: "This is the copy saved at
 * {savedAt}. Nothing newer can load, and Ask your Assistant needs a connection." Pass it to
 * `HomeOpening`'s `status`.
 *
 * @example
 * <HomeOpening date="Wed 9 Dec 2026" status={<HomeStatusLine kind="offline" savedAt="11:42" />}>…</HomeOpening>
 */
export function HomeStatusLine({
  kind,
  savedAt,
  children,
  className,
  ...props
}: HomeStatusLineProps) {
  const Icon = kind === "offline" ? WifiOff : Info;
  const sentence =
    children ??
    (kind === "offline"
      ? `${savedAt ? `This is the copy saved at ${savedAt}.` : "This is the saved copy."} Nothing newer can load, and Ask your Assistant needs a connection.`
      : "AI is off for this workspace. Home shows For you, Today and My reports.");
  return (
    <p
      data-slot="home-status-line"
      data-kind={kind}
      className={cn(
        "flex min-w-0 items-start gap-2 text-sm text-muted-foreground",
        className,
      )}
      {...props}
    >
      <Icon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
      <span className="min-w-0 text-pretty">{sentence}</span>
    </p>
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
              // TYP-22's one serif role (32/40), the same line a Library title reads in.
              className="text-reading-title text-balance text-foreground"
            >
              {title}
            </h2>
            {children != null ? (
              <p
                data-slot="conversation-opening-text"
                className="max-w-[65ch] text-base text-pretty text-muted-foreground"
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

// The card's tone lives on `::before`, so hover can widen it 4px each side on the inline axis
// while the card's own box, and every neighbour, stays put; still under reduced motion. The tone
// carries BRD-14's surface edge with it (the step alone is too small on the page).
const STARTER = [
  "group/starter relative isolate flex w-full min-w-0 flex-col items-start gap-3 p-3 text-start no-underline outline-none",
  "before:absolute before:inset-0 before:-z-10 before:rounded-card before:bg-surface before:outline before:outline-1 before:-outline-offset-1 before:outline-surface-edge before:transition-[inset,box-shadow] before:duration-quick before:ease-enter",
  "hover:before:-inset-x-1 hover:before:shadow-sm hover:before:layer-hover focus-visible:before:-inset-x-1 focus-visible:before:shadow-sm focus-visible:before:layer-focus",
  "motion-reduce:before:transition-none motion-reduce:hover:before:inset-x-0 motion-reduce:focus-visible:before:inset-x-0",
].join(" ");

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
      <div data-slot="conversation-starter" className={STARTER}>
        {content}
      </div>
    );
  if (!starter.onSelect && starter.href)
    return (
      <AppLink
        href={starter.href}
        data-slot="conversation-starter"
        className={STARTER}
      >
        {content}
      </AppLink>
    );
  return (
    <button
      type="button"
      data-slot="conversation-starter"
      onClick={starter.onSelect}
      className={cn(STARTER, "cursor-pointer")}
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
   * How many more wait beyond the cards shown, for the count under the list ("12 more after
   * these"). @default undefined
   */
  more?: number;
  /** What is due next, for the empty state: "Next: {next}.". @default undefined */
  next?: string;
  /** The words, for a caller that counts differently. @default WORK_LIST_LABELS */
  labels?: Partial<WorkListLabels>;
  /**
   * The empty state's pixel mark (`EmptyHeroMark` at `sm`, L27) in place of the check tile.
   * Leave it out for the tile.
   * @default undefined
   */
  mark?: EmptyHeroMarkName;
}

/** The words of {@link WorkList}. */
export interface WorkListLabels {
  /** The count under the list. */
  more: (count: number) => string;
}

/** The default {@link WorkListLabels}: a plain count of what comes after the cards shown. */
export const WORK_LIST_LABELS: WorkListLabels = {
  more: (count) => `${count} more after these`,
};

/**
 * WorkList — Your work: one surface with a 1px border whose cards open in place, a line saying how
 * many more come after these, and, when there is nothing, "Nothing needs you." with what is next
 * in a dashed box.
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
  mark,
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
        <div
          data-slot="work-list-empty"
          className="flex flex-col items-center gap-2 rounded-card border border-dashed border-border px-6 py-12 text-center"
        >
          {mark ? (
            <EmptyHeroMark mark={mark} size="sm" className="mb-1" />
          ) : (
            <span
              aria-hidden
              className="mb-1 flex size-10 items-center justify-center rounded-tile bg-state-tile text-muted-foreground [&_svg]:size-5"
            >
              <CheckCheck />
            </span>
          )}
          <p className="text-base font-semibold">Nothing needs you.</p>
          {next ? (
            <p className="text-sm text-muted-foreground">Next: {next}.</p>
          ) : null}
        </div>
      ) : (
        <ul
          role="list"
          data-slot="work-list-items"
          data-surface=""
          className="rounded-card border border-border bg-card p-1"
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

/**
 * One fact in an opened card's body, in the 132px label grid ("After discount", "₹16,26,240").
 * The value may carry people with their avatars inline, or a bold word ("Records point to:
 * **Approve**").
 */
export interface WorkCardFact {
  /** The fact's name; neighbours with the same label are drawn under one label. */
  label: string;
  /** The fact. */
  value: React.ReactNode;
}

/** One line of a {@link WorkCardFactGroup}. */
export interface WorkCardFactLine {
  /** The line ("Call Anika about quotes"). */
  text: React.ReactNode;
  /** A muted line under it ("Ravi asked you yesterday"). @default undefined */
  sub?: React.ReactNode;
  /** Where the line comes from, as a source chip at its end. @default undefined */
  source?: HomeSource;
}

/** Facts under a header with their count ("Left open yesterday 2"), one line each. */
export interface WorkCardFactGroup {
  /** The header. */
  group: string;
  /** The lines, in order. */
  lines: readonly WorkCardFactLine[];
}

/** What a card's body lists: label-and-value facts and grouped facts, in order. */
export type WorkCardBodyFact = WorkCardFact | WorkCardFactGroup;

/** What `WorkCard`'s Snooze takes; the app serves the choices, the card holds none. */
export interface WorkCardSnooze {
  /** The choices, as the server serves them (In 1 hour, Next working day, Next week). */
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
  /**
   * The facts in its body, in order: label-and-value facts in a 132px label grid, and groups with
   * a header, a count and a source chip per line. @default []
   */
  facts?: readonly WorkCardBodyFact[];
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
  /** Discuss with your Assistant, first in the ⋯ menu. @default undefined */
  onDiscuss?: () => void;
  /**
   * Snooze, a section of the ⋯ menu: the server's choices, then Pick a time…. The app passes
   * DS-5's choices. @default undefined
   */
  snooze?: WorkCardSnooze;
  /** Not useful, in the ⋯ menu. @default undefined */
  onNotUseful?: () => void;
  /** Don't show this kind, in the ⋯ menu. @default undefined */
  onHideKind?: () => void;
  /**
   * An action from its menu is in flight: the card is busy, the ⋯ button shows its spinner and
   * the menu and the answers wait. An answer's own progress is its button's.
   * @default false
   */
  pending?: boolean;
  /** An action failed: "Couldn't do that. Try again." under the buttons. @default false */
  error?: boolean;
  /** Leaving: it fades, its row collapses and it leaves the tab order (`inert`). @default false */
  leaving?: boolean;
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
 * The open card's ⋯ menu: Discuss with your Assistant; Snooze (the server's choices, then Pick a
 * time…, which turns the menu into the calendar); Not useful and Don't show this kind.
 */
function WorkCardMenu({
  label,
  pending,
  onDiscuss,
  snooze,
  onNotUseful,
  onHideKind,
}: Pick<
  WorkCardBaseProps,
  "label" | "onDiscuss" | "snooze" | "onNotUseful" | "onHideKind"
> & { pending: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [picking, setPicking] = React.useState(false);
  const openChange = (next: boolean, details?: { reason?: string }) => {
    // Esc while picking goes back to the menu.
    if (!next && picking && details?.reason === "escape-key") {
      setPicking(false);
      return;
    }
    setOpen(next);
    if (!next) setPicking(false);
  };
  const snoozeUntil = (until: string) => {
    snooze?.onSnooze(until);
    setOpen(false);
    setPicking(false);
  };
  const feedback = onNotUseful || onHideKind;
  return (
    <DropdownMenu open={open} onOpenChange={openChange}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="More actions"
            loading={pending}
          >
            <MoreHorizontal />
          </Button>
        }
      />
      <DropdownMenuContent
        align="end"
        data-slot="work-card-menu"
        className={cn("w-max max-w-80 min-w-64", picking && "w-80 p-3")}
      >
        {picking && snooze ? (
          <SnoozePickTime
            maxUntil={snooze.maxUntil}
            onBack={() => setPicking(false)}
            onSnooze={snoozeUntil}
          />
        ) : (
          <>
            {onDiscuss ? (
              <DropdownMenuItem onClick={onDiscuss}>
                <MessageSquare />
                Discuss with your Assistant
              </DropdownMenuItem>
            ) : null}
            {onDiscuss && snooze ? <DropdownMenuSeparator /> : null}
            {snooze ? (
              <DropdownMenuGroup>
                <DropdownMenuLabel>Snooze</DropdownMenuLabel>
                {snooze.choices.map((choice) => (
                  <DropdownMenuItem
                    key={choice.key}
                    data-slot="snooze-choice"
                    onClick={() => snoozeUntil(choice.until)}
                    className="min-h-9 gap-3"
                  >
                    <Clock />
                    <span className="min-w-0 flex-1 truncate text-start">
                      {choice.label}
                    </span>
                    {choice.timeLabel ? (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {choice.timeLabel}
                      </span>
                    ) : null}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem
                  data-slot="snooze-choice"
                  closeOnClick={false}
                  onClick={() => setPicking(true)}
                  className="min-h-9 gap-3"
                >
                  <CalendarIcon />
                  Pick a time…
                </DropdownMenuItem>
              </DropdownMenuGroup>
            ) : null}
            {(onDiscuss || snooze) && feedback ? (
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
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * WorkCard — one card in Your work: a 60px row that opens in place. Closed, a kind tile (an at-risk
 * card's on the warning tint), the title and one line ("Decide · …"; `meta` joins it only on a
 * narrow card), `meta` at the right and a chevron. Open, the title large, its line and facts (a
 * 132px label grid, and groups with a header, a count and a source chip per line), the answers
 * (one or two as `AnswerPair`, three or more as `RespondMenu`) and the source; the ⋯ menu in its
 * head holds Discuss with your Assistant, Snooze, Not useful and Don't show this kind.
 *
 * @example
 * <WorkCard id="card-1" kind="decide" label="Decide" title="Discount for Acme" meta="Due today"
 *   source={{ label: "Acme quote", href: "/quotes/12" }} answers={answers} onAnswer={answer}
 *   open={open} onOpenChange={setOpen} snooze={{ choices, maxUntil, onSnooze }} />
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
  className,
  ...props
}: WorkCardProps) {
  const Icon = WORK_KIND_ICONS[kind];
  const blocks = bodyBlocks(facts);
  const menu = onDiscuss || snooze || onNotUseful || onHideKind;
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
      <Collapsible
        open={open}
        onOpenChange={(next) => onOpenChange(next)}
        // The head's hover fill is a row in the list's inset card, so it takes the row corner.
        className="min-h-0 overflow-hidden rounded-item"
      >
        <div
          data-slot="work-card-head"
          className={cn(
            "group/work-card relative flex min-h-15 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 transition-colors hover:bg-state-hover has-[[data-slot=work-card-trigger]:focus-visible]:bg-state-hover",
            open && "items-start pt-4",
          )}
        >
          <span
            aria-hidden
            data-slot="work-card-tile"
            className={cn(
              "flex size-6 shrink-0 items-center justify-center rounded-tile [&_svg]:size-3.5",
              // The kind's tile; at risk in the warning ink. A warning-tint fill is a status fill,
              // which agent UI keeps out (COL-25).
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
            className="flex min-w-0 flex-1 flex-col gap-0.5 text-start outline-none after:absolute after:inset-0 after:content-['']"
          >
            {open ? (
              <>
                <span className="text-lg font-semibold break-words text-foreground">
                  {title}
                </span>
                <span className="text-sm text-muted-foreground">
                  {label}
                  <NarrowMeta meta={meta} warn={warn} />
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
                  {label}
                  <NarrowMeta meta={meta} warn={warn} />
                  {line ? ` · ${line}` : null}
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
          {open && menu ? (
            <div
              data-slot="work-card-actions"
              className="relative z-10 -my-0.5 flex shrink-0 items-center gap-0.5"
            >
              <WorkCardMenu
                label={label}
                pending={pending}
                onDiscuss={onDiscuss}
                snooze={snooze}
                onNotUseful={onNotUseful}
                onHideKind={onHideKind}
              />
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
          className="flex flex-col gap-3.5 ps-13 pe-4 pb-4 @max-[32.5rem]/work-card:ps-4"
        >
          {line ? (
            <p className="text-sm text-muted-foreground">{line}</p>
          ) : null}
          {blocks.map((block, index) =>
            block.type === "facts" ? (
              <dl
                key={index}
                data-slot="work-card-facts"
                className="grid grid-cols-[8.25rem_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm @max-[32.5rem]/work-card:grid-cols-[6.5rem_minmax(0,1fr)] @max-[32.5rem]/work-card:gap-x-3"
              >
                {block.groups.map((group, at) => (
                  <React.Fragment key={`${group.label}-${at}`}>
                    <dt className="text-muted-foreground">{group.label}</dt>
                    <dd className="flex min-w-0 flex-col gap-1 text-foreground">
                      {group.values.map((value, n) => (
                        <span
                          key={n}
                          className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1"
                        >
                          {value}
                        </span>
                      ))}
                    </dd>
                  </React.Fragment>
                ))}
              </dl>
            ) : (
              <div
                key={index}
                data-slot="work-card-fact-group"
                className="flex min-w-0 flex-col"
              >
                <p className="flex items-baseline gap-1.5 pb-1 text-xs font-medium text-muted-foreground">
                  <span>{block.group.group}</span>
                  <span className="font-normal tabular-nums">
                    {block.group.lines.length}
                  </span>
                </p>
                <ul role="list" className="flex flex-col">
                  {block.group.lines.map((entry, at) => (
                    <li
                      key={at}
                      className="flex min-w-0 items-start gap-3 border-t border-border py-1.5 text-sm @max-[32.5rem]/work-card:flex-col @max-[32.5rem]/work-card:gap-1"
                    >
                      <span className="min-w-0 flex-1 text-foreground">
                        {entry.text}
                        {entry.sub ? (
                          <span className="block text-xs text-muted-foreground">
                            {entry.sub}
                          </span>
                        ) : null}
                      </span>
                      {entry.source ? (
                        <span className="flex max-w-full shrink-0">
                          <HomeSourceChip source={entry.source} />
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ),
          )}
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
                  <RespondMenu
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
    </li>
  );
}

/** `meta` inside the line under the title, on a narrow card only (wide, it sits at the right). */
function NarrowMeta({ meta, warn }: { meta?: string; warn: boolean }) {
  if (!meta) return null;
  return (
    <span
      data-slot="work-card-line-meta"
      className={cn(
        "hidden @max-[32.5rem]/work-card:inline",
        warn && "text-warning-text",
      )}
    >
      {" · "}
      {meta}
    </span>
  );
}

const isFactGroup = (fact: WorkCardBodyFact): fact is WorkCardFactGroup =>
  "group" in fact;

/**
 * The body's blocks in order: neighbouring label-and-value facts as one grid (neighbours with the
 * same label under one label), and each group on its own.
 */
function bodyBlocks(facts: readonly WorkCardBodyFact[]) {
  const blocks: (
    | {
        type: "facts";
        groups: { label: string; values: React.ReactNode[] }[];
      }
    | { type: "group"; group: WorkCardFactGroup }
  )[] = [];
  for (const fact of facts) {
    if (isFactGroup(fact)) {
      blocks.push({ type: "group", group: fact });
      continue;
    }
    let last = blocks.at(-1);
    if (!last || last.type !== "facts") {
      last = { type: "facts", groups: [] };
      blocks.push(last);
    }
    const group = last.groups.at(-1);
    if (group && group.label === fact.label) group.values.push(fact.value);
    else last.groups.push({ label: fact.label, values: [fact.value] });
  }
  return blocks;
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

/* ---------------------------------------------------------------- check-in */

/** The moment a check-in asks about, in place of its purpose (the deprecated Speak or type card). */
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
  /** The line for the time of day ("Tell me how today looks and what you need."). */
  purpose: string;
  /** The evening check-in: the sunset icon. @default false */
  evening?: boolean;
  /** The streak, in the card's top-right corner ("5 days"). @default undefined */
  streak?: React.ReactNode;
  /** When the last one was ("2 hours ago"): "Last check-in {lastCheckIn}" under the button. @default undefined */
  lastCheckIn?: string;
  /**
   * Start check-in: opens the check-in itself (its own thread, the big mic ready). Given, the card
   * is the design refresh's card; the Speak box, the mic and moments live in the check-in.
   * @default undefined
   */
  onStart?: () => void;
  /**
   * A moment to ask about, on the Speak or type card only.
   * @deprecated Moments live in the check-in itself; pass `onStart`.
   * @default undefined
   */
  moment?: CheckInMoment;
  /**
   * Speak or type: opens the check-in to type, on the Speak or type card only.
   * @deprecated Pass `onStart`.
   * @default undefined
   */
  onType?: () => void;
  /**
   * The mic: opens the check-in speaking, on the Speak or type card only.
   * @deprecated Pass `onStart`.
   * @default undefined
   */
  onSpeak?: () => void;
  /** The check-in is opening: the button shows its spinner. @default false */
  pending?: boolean;
  /** Offline: Start check-in is disabled. @default false */
  disabled?: boolean;
  /** A skeleton in the card, at the card's height. @default false */
  loading?: boolean;
}

/**
 * The Check-in card's surface: the one highlighted surface on Home (decision 2, operator
 * 17-12-2026), the design refresh's lilac gradient at 135deg with a 1px violet line, in light and
 * dark. Its colours are scoped to the card as variables.
 */
const CHECK_IN_SURFACE = [
  "[--ci-a:rgb(243_239_255)] [--ci-b:rgb(226_218_254)] [--ci-c:rgb(207_193_253)] [--ci-ink:rgb(35_29_56)] [--ci-ink2:rgb(75_63_120)] [--ci-line:rgb(122_74_220/0.18)]",
  "dark:[--ci-a:rgb(35_29_56)] dark:[--ci-b:rgb(47_37_82)] dark:[--ci-c:rgb(67_48_126)] dark:[--ci-ink:rgb(255_255_255)] dark:[--ci-ink2:rgb(226_218_254)] dark:[--ci-line:rgb(166_140_250/0.26)]",
  "border border-(--ci-line) bg-linear-135 from-(--ci-a) via-(--ci-b) via-58% to-(--ci-c) text-(--ci-ink)",
].join(" ");

/**
 * CheckInCard — the only way into a check-in from Home, and the one highlighted surface there: the
 * lilac gradient with a violet line. A kicker (sun, or sunset in the evening, and "Check-in") with
 * the streak in the top-right corner, the line for the time of day, an outline Start check-in
 * button and, under it, the quiet "Last check-in …" line. Start opens the check-in itself; nothing
 * opens inside the card. Offline the button is disabled.
 *
 * Without `onStart` it draws the earlier Speak or type card (a field-like capsule that opens the
 * check-in to type, a round mic, a moment's question); that form is deprecated and goes once the
 * app passes `onStart`.
 *
 * @example
 * <CheckInCard purpose="Tell me how today looks and what you need." streak="5 days"
 *   lastCheckIn="2 hours ago" onStart={() => openCheckIn()} />
 */
export function CheckInCard({
  purpose,
  evening = false,
  streak,
  moment,
  lastCheckIn,
  onStart,
  onType,
  onSpeak,
  pending = false,
  disabled = false,
  loading = false,
  className,
  ...props
}: CheckInCardProps) {
  const TimeIcon = evening ? Sunset : Sun;
  if (!onStart)
    return (
      <SpeakOrTypeCheckIn
        purpose={purpose}
        evening={evening}
        streak={streak}
        moment={moment}
        lastCheckIn={lastCheckIn}
        onType={onType}
        onSpeak={onSpeak}
        pending={pending}
        disabled={disabled}
        loading={loading}
        className={className}
        {...props}
      />
    );
  return (
    <div
      data-slot="check-in-card"
      data-start=""
      aria-busy={pending || loading || undefined}
      className={cn(
        "flex min-w-0 flex-col gap-2.5 rounded-card p-4",
        CHECK_IN_SURFACE,
        className,
      )}
      {...props}
    >
      <div className="flex min-h-5 items-center gap-1.5 text-xs font-medium text-(--ci-ink2)">
        <TimeIcon aria-hidden className="size-3.5" />
        <span>Check-in</span>
        {streak != null ? (
          <span
            data-slot="check-in-card-streak"
            className="ms-auto tabular-nums"
          >
            {streak}
          </span>
        ) : null}
      </div>
      {loading ? (
        <div aria-hidden className="flex flex-col gap-2.5">
          <Skeleton className="my-0.5 h-4.5 w-3/4" />
          <Skeleton className="h-8 w-32 rounded-control" />
          <Skeleton className="h-4 w-36" />
        </div>
      ) : (
        <>
          <p
            data-slot="check-in-card-purpose"
            className="text-base font-medium text-pretty"
          >
            {purpose}
          </p>
          <div className="flex flex-col items-start gap-2">
            <Button
              variant="outline"
              size="sm"
              data-slot="check-in-card-start"
              disabled={disabled}
              loading={pending}
              onClick={onStart}
              className="border-(--ci-line) bg-card text-foreground hover:bg-card dark:border-(--ci-line) dark:bg-card dark:hover:bg-card"
            >
              Start check-in
            </Button>
            {lastCheckIn ? (
              <p
                data-slot="check-in-card-last"
                className="text-xs text-(--ci-ink2)"
              >
                Last check-in {lastCheckIn}
              </p>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}

/** The deprecated Speak or type card: what `CheckInCard` draws without `onStart`. */
function SpeakOrTypeCheckIn({
  purpose,
  evening,
  streak,
  moment,
  lastCheckIn,
  onType,
  onSpeak,
  pending,
  disabled,
  loading,
  className,
  ...props
}: Omit<CheckInCardProps, "onStart">) {
  const TimeIcon = evening ? Sunset : Sun;
  return (
    <div
      data-slot="check-in-card"
      data-moment={moment ? "" : undefined}
      aria-busy={pending || loading || undefined}
      className={cn(
        "flex flex-col gap-3 rounded-card bg-state-tile p-4 text-foreground",
        className,
      )}
      {...props}
    >
      <div className="flex min-h-7 items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <TimeIcon aria-hidden className="size-3.5" />
        <span>Check-in</span>
        {streak != null || moment ? (
          <span className="ms-auto flex items-center gap-1">
            {streak != null ? (
              <span data-slot="check-in-card-streak">{streak}</span>
            ) : null}
            {moment ? (
              <HomeMenu
                label="Check-in actions"
                className="-me-1.5 text-muted-foreground"
              >
                <DropdownMenuItem onClick={moment.onDismiss}>
                  Dismiss
                </DropdownMenuItem>
              </HomeMenu>
            ) : null}
          </span>
        ) : null}
      </div>
      {loading ? (
        <div aria-hidden className="flex flex-col gap-3">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-10 w-full rounded-capsule" />
        </div>
      ) : (
        <>
          {moment ? (
            <div className="flex flex-col gap-1">
              <p className="text-base font-medium">{moment.question}</p>
              {moment.context ? (
                <div className="text-sm text-muted-foreground">
                  {moment.context}
                </div>
              ) : null}
            </div>
          ) : (
            <p className="text-base font-medium">{purpose}</p>
          )}
          <div
            data-slot="check-in-card-input"
            className="flex items-center gap-2"
          >
            <Button
              variant="outline"
              data-slot="check-in-card-type"
              disabled={disabled || pending}
              onClick={onType}
              className="h-10 min-w-0 flex-1 justify-start rounded-capsule bg-card px-4 font-normal text-muted-foreground hover:bg-card dark:bg-card"
            >
              <span className="truncate">Speak or type</span>
            </Button>
            <Button
              size="icon"
              data-slot="check-in-card-speak"
              aria-label="Speak"
              disabled={disabled}
              loading={pending}
              onClick={onSpeak}
              className="size-10 rounded-capsule"
            >
              <Mic />
            </Button>
          </div>
          {lastCheckIn ? (
            <p className="text-xs text-muted-foreground">
              Last check-in {lastCheckIn}
            </p>
          ) : null}
        </>
      )}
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
  "h-auto min-h-8 w-full justify-start gap-2 rounded-item px-2 py-1.5 text-start font-normal whitespace-normal";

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
  /** A task's number, before its line ("#161" → "#161 · Due today"). @default undefined */
  number?: string;
  /** A task's line under the title ("Due today"). @default undefined */
  sub?: string;
  /** A meeting that has ended: its title is muted. @default false */
  past?: boolean;
  /**
   * An ended meeting whose notes are ready: "Notes ready" under its title, and the row opens its
   * recording at this address. @default undefined
   */
  notesHref?: string;
  /** A task's status mark (`StatusIcon`). @default a muted circle */
  mark?: React.ReactNode;
  /** Selecting the row: jump to its card, or open the recording. Ignored with `notesHref`. */
  onSelect: () => void;
}

/** Props for {@link TodayList}. */
export interface TodayListProps extends LiveListProps {
  /** Today's meetings and tasks, in order. */
  items: readonly TodayItem[];
}

/**
 * TodayList — Today on Home: the day's meetings (time, then title) and tasks (status mark, title,
 * "#161 · Due today" under it), each row jumping to its card. An ended meeting is muted; with its
 * notes ready it says "Notes ready" and opens its recording. A failed refresh says "Couldn't
 * refresh" with Try again. Empty, "No meetings and nothing due." In a narrow frame it is one line
 * that shows the rows.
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
          {items.map((item) => {
            const sub = item.notesHref
              ? "Notes ready"
              : [item.number, item.sub].filter(Boolean).join(" · ");
            return (
              <li
                key={item.id}
                data-slot="today-item"
                data-kind={item.kind}
                data-past={item.past ? "" : undefined}
              >
                <Button
                  variant="ghost"
                  {...(item.notesHref
                    ? {
                        nativeButton: false,
                        render: <AppLink href={item.notesHref} />,
                      }
                    : { onClick: item.onSelect })}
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
                    {sub ? (
                      <span className="min-w-0 truncate text-xs text-muted-foreground">
                        {sub}
                      </span>
                    ) : null}
                  </span>
                </Button>
              </li>
            );
          })}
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

/** One person's row in {@link ReportsList}: who, and what is late or stuck. */
export interface ReportRow {
  /** Its key. */
  id: string;
  /** The person with their 20px avatar (`PersonName`). */
  person: React.ReactNode;
  /** What is new from them, one phrase: "2 overdue", "1 blocked". */
  count: string;
  /** `count` in the warning ink (overdue); blocked stays muted. @default false */
  warn?: boolean;
  /** Opens their work. @default undefined */
  onSelect?: () => void;
  /** Their work's address, when the row is a link. Ignored with `onSelect`. @default undefined */
  href?: string;
}

/** Props for {@link ReportsList}. */
export interface ReportsListProps extends Omit<LiveListProps, "summary"> {
  /** "4 new since Mon 7 Dec", beside the heading. */
  note: string;
  /**
   * One row per person ("Priya Nair · 2 overdue"), in order: the design refresh's My reports, a
   * section with its heading in Home's left column under Your work. @default undefined
   */
  rows?: readonly ReportRow[];
  /**
   * One block per person with every item listed, in the right column's plain-list form.
   * @deprecated Pass `rows`.
   * @default []
   */
  people?: readonly ReportPerson[];
  /** One line for the narrow form of the `people` blocks ("3 new"). Unused with `rows`. @default "" */
  summary?: string;
}

/**
 * ReportsList — My reports on Home, for a manager: a section in the left column under Your work,
 * headed "My reports" with "4 new since Mon 7 Dec", and one row per person in a bordered list —
 * their avatar and name, then "2 overdue" (warning ink) or "1 blocked". A failed refresh says
 * "Couldn't refresh" with Try again; a failed first read is `ListError`. The app does not render it
 * for someone with no reports.
 *
 * Given `people` instead of `rows` it draws the earlier blocks (every item listed, a plain list in
 * the right column); that form is deprecated.
 *
 * @example
 * <ReportsList note="4 new since Mon 7 Dec" rows={[{ id: "priya",
 *   person: <PersonName person={priya} />, count: "2 overdue", warn: true, onSelect: open }]} />
 */
export function ReportsList({
  note,
  rows,
  people = [],
  summary = "",
  ...props
}: ReportsListProps) {
  if (rows) return <ReportRows note={note} rows={rows} {...props} />;
  return (
    <LiveList
      name="My reports"
      slot="reports-list"
      icon={<Users className="size-4" />}
      note={note}
      summary={summary}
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

/** A My reports row: a person's line in the bordered list. */
const REPORT_ROW_CLASS =
  "flex min-h-10 w-full min-w-0 items-center gap-2.5 rounded-item px-3 py-1.5 text-start text-sm";
/** The same row as a ghost button (or a link drawn as one). */
const REPORT_ROW_BUTTON_CLASS =
  "h-auto min-h-10 w-full justify-start gap-2.5 rounded-item px-3 py-1.5 text-start text-sm font-normal";

/** My reports as one row per person: the left column's section. */
function ReportRows({
  note,
  rows,
  stale = false,
  failed = false,
  onRetry,
  loading = false,
  className,
}: Omit<LiveListProps, "summary"> & {
  note: string;
  rows: readonly ReportRow[];
}) {
  const headingId = React.useId();
  return (
    <section
      data-slot="reports-list"
      data-rows=""
      aria-labelledby={headingId}
      aria-busy={loading || undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <div className="flex min-h-7 flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <h2 id={headingId} className="text-lg font-semibold">
          My reports
        </h2>
        {!loading ? (
          <span className="text-sm text-muted-foreground">{note}</span>
        ) : null}
        {stale ? (
          <span
            data-slot="home-list-stale"
            className="ms-auto flex shrink-0 items-center gap-1 text-xs text-muted-foreground"
          >
            Couldn’t refresh
            <Button variant="link" size="xs" onClick={onRetry} className="px-1">
              Try again
            </Button>
          </span>
        ) : null}
      </div>
      {failed ? (
        <ListError
          things="My reports"
          onRetry={onRetry ?? (() => {})}
          className="py-6"
        />
      ) : (
        <ul
          role="list"
          data-surface=""
          className="flex flex-col rounded-card border border-border bg-card p-1"
        >
          {loading
            ? [0, 1, 2].map((at) => (
                <li
                  key={at}
                  aria-hidden
                  className="flex min-h-10 items-center gap-2.5 px-3"
                >
                  <Skeleton className="size-5 rounded-capsule" />
                  <Skeleton className={at ? "h-3 w-2/5" : "h-3 w-1/2"} />
                </li>
              ))
            : rows.map((row) => {
                const content = (
                  <>
                    <span className="min-w-0 flex-1 truncate">
                      {row.person}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 text-sm",
                        row.warn
                          ? "text-warning-text"
                          : "text-muted-foreground",
                      )}
                    >
                      {row.count}
                    </span>
                  </>
                );
                return (
                  <li key={row.id} data-slot="reports-row">
                    {row.onSelect || row.href ? (
                      <Button
                        variant="ghost"
                        {...(row.onSelect
                          ? { onClick: row.onSelect }
                          : {
                              nativeButton: false,
                              render: <AppLink href={row.href!} />,
                            })}
                        className={REPORT_ROW_BUTTON_CLASS}
                      >
                        {content}
                      </Button>
                    ) : (
                      <div className={REPORT_ROW_CLASS}>{content}</div>
                    )}
                  </li>
                );
              })}
        </ul>
      )}
    </section>
  );
}

/* ---------------------------------------------------------- for you today */

/** Props for {@link ForYouTodayList}. */
export interface ForYouTodayListProps extends React.ComponentProps<"section"> {
  /** `ForYouTodayCard`s, in the Assistant's order. @default undefined */
  children?: React.ReactNode;
}

/**
 * ForYouTodayList — For you today: the heading with "Chosen by your Assistant", then its cards,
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
        <span className="text-xs text-muted-foreground">
          Chosen by your Assistant
        </span>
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
  whats_new: { label: "What’s new", icon: Megaphone },
  thought: { label: "Thought for the day", icon: Quote },
};

/**
 * A For you today card's shell, shared by every kind: the tile fill, the kind's 24px tile on the
 * page background and its label, the ⋯ menu (on hover and focus; always on a touch screen), and
 * the leaving collapse.
 */
function ForYouTodayShell({
  kind,
  icon: Icon,
  heading,
  size = "small",
  leaving = false,
  label,
  menu,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"article">, "title"> & {
  kind: string;
  icon: typeof Trophy;
  heading: string;
  size?: "small" | "large";
  leaving?: boolean;
  label: string;
  menu?: React.ReactNode;
}) {
  return (
    <article
      data-slot="for-you-today-card"
      data-kind={kind}
      data-size={size}
      data-leaving={leaving ? "" : undefined}
      inert={leaving || undefined}
      aria-label={label}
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
              className="flex size-6 shrink-0 items-center justify-center rounded-tile bg-background text-foreground [&_svg]:size-3.5"
            >
              <Icon />
            </span>
            <span className="min-w-0 flex-1 truncate text-xs font-medium text-muted-foreground">
              {heading}
            </span>
            {menu ? (
              <HomeMenu className="-me-1.5 pointer-fine:opacity-0 pointer-fine:group-focus-within/fyt:opacity-100 pointer-fine:group-hover/fyt:opacity-100 pointer-fine:data-popup-open:opacity-100">
                {menu}
              </HomeMenu>
            ) : null}
          </div>
          {children}
        </div>
      </div>
    </article>
  );
}

/** Less like this, a For you today card's menu item. */
function LessLikeThis({ onClick }: { onClick: () => void }) {
  return (
    <DropdownMenuItem onClick={onClick}>
      <ThumbsDown />
      Less like this
    </DropdownMenuItem>
  );
}

/** Props for {@link ForYouTodayCard}. */
export interface ForYouTodayCardProps extends Omit<
  React.ComponentProps<"article">,
  "title"
> {
  /** The card's kind; its label is fixed ("A win", "Tip for you"). */
  kind: ForYouTodayKind;
  /** The Assistant's pick: `large` takes both columns of the two-column form. @default "small" */
  size?: "small" | "large";
  /** The title, 600 weight. @default undefined */
  title?: string;
  /** The text. @default undefined */
  children?: React.ReactNode;
  /** One action, a ghost button. @default undefined */
  action?: { label: string; href: string };
  /** What it is about, at the foot's end. A thought shows none. @default undefined */
  source?: HomeSource;
  /** Less like this, in the card's menu. @default undefined */
  onLessLikeThis?: () => void;
  /** A thought's Choose topics, in the card's menu after Less like this. @default undefined */
  onChooseTopics?: () => void;
  /** A thought's quote, set in curly quotes a step above the body. @default undefined */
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
 * ForYouTodayCard — one For you today card on the tile fill: the kind's 24px tile on the page
 * background and its fixed label (What's new with the megaphone), the title (600) and text, an
 * action and the source. A thought (prefer `ThoughtCard`) sets its quote in curly quotes a step
 * above the body with who said it and where, and no source chip. Its menu (on hover and focus;
 * always on a touch screen) holds Less like this, and Choose topics on a thought; it has no close
 * button.
 *
 * @example
 * <ForYouTodayCard kind="tip" title="Say it once" onLessLikeThis={less}>
 *   You updated six tasks by hand yesterday. You can say them in one check-in.
 * </ForYouTodayCard>
 */
export function ForYouTodayCard({
  kind,
  size = "small",
  title,
  children,
  action,
  source,
  onLessLikeThis,
  onChooseTopics,
  quote,
  author,
  work,
  topic,
  leaving = false,
  ...props
}: ForYouTodayCardProps) {
  const { label, icon } = FOR_YOU_TODAY_KINDS[kind];
  const thought = kind === "thought";
  const heading = thought && topic ? `${label} · ${topic}` : label;
  const by = [author, work].filter(Boolean).join(" · ");
  const menu =
    onLessLikeThis || (thought && onChooseTopics) ? (
      <>
        {onLessLikeThis ? <LessLikeThis onClick={onLessLikeThis} /> : null}
        {thought && onChooseTopics ? (
          <DropdownMenuItem onClick={onChooseTopics}>
            <SlidersHorizontal />
            Choose topics
          </DropdownMenuItem>
        ) : null}
      </>
    ) : null;
  const foot = action || (source && !thought);
  return (
    <ForYouTodayShell
      kind={kind}
      icon={icon}
      heading={heading}
      size={size}
      leaving={leaving}
      label={title ?? heading}
      menu={menu}
      {...props}
    >
      {title ? (
        <p className="text-base font-semibold text-foreground">{title}</p>
      ) : null}
      {thought && quote ? (
        <blockquote
          data-slot="for-you-today-quote"
          className="mt-1 text-lg text-balance text-foreground"
        >
          “{quote}”
        </blockquote>
      ) : null}
      {thought && by ? (
        <p className="text-sm text-muted-foreground">{by}</p>
      ) : null}
      {children ? (
        <div className="text-sm text-muted-foreground">{children}</div>
      ) : null}
      {foot ? (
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
          {source && !thought ? <HomeSourceChip source={source} /> : null}
        </div>
      ) : null}
    </ForYouTodayShell>
  );
}

/** Props for {@link ThoughtCard}. */
export interface ThoughtCardProps extends Omit<
  React.ComponentProps<"article">,
  "title"
> {
  /** The topic the Assistant picked it for: "Thought for the day · {topic}". @default undefined */
  topic?: string;
  /** The quote, without quotation marks; the card sets it in curly quotes. */
  quote: string;
  /** Who said it. */
  author: string;
  /** Where it is from: "{author} · {work}". @default undefined */
  work?: string;
  /** Less like this, in the card's menu. @default undefined */
  onLessLikeThis?: () => void;
  /** Choose topics, in the card's menu. @default undefined */
  onChooseTopics?: () => void;
  /** The Assistant's pick: `large` takes both columns of the two-column form. @default "small" */
  size?: "small" | "large";
  /** Leaving: it fades, collapses and leaves the tab order. @default false */
  leaving?: boolean;
}

/**
 * ThoughtCard — the thought for the day, a For you today card: "Thought for the day · {topic}",
 * the quote in curly quotes a step above the body (Geist Sans, `text-lg`: Home wears no serif),
 * then "{author} · {work}". No source chip. Its menu holds Less like this and Choose topics.
 *
 * @example
 * <ThoughtCard topic="Design" quote="Good design is as little design as possible."
 *   author="Dieter Rams" work="Ten principles for good design"
 *   onLessLikeThis={less} onChooseTopics={chooseTopics} />
 */
export function ThoughtCard({
  topic,
  quote,
  author,
  work,
  onLessLikeThis,
  onChooseTopics,
  ...props
}: ThoughtCardProps) {
  return (
    <ForYouTodayCard
      kind="thought"
      topic={topic}
      quote={quote}
      author={author}
      work={work}
      onLessLikeThis={onLessLikeThis}
      onChooseTopics={onChooseTopics}
      {...props}
    />
  );
}

/** One day's bar in {@link YourWeekCard}. */
export interface YourWeekDay {
  /** The day's short name ("Mon"). */
  label: string;
  /** Tasks closed that day. */
  closed: number;
  /** Today: its bar in ink. @default false */
  today?: boolean;
}

/** Props for {@link YourWeekCard}. */
export interface YourWeekCardProps extends Omit<
  React.ComponentProps<"article">,
  "title"
> {
  /** This week's days, Monday first; days still ahead may be left out or given 0. */
  days: readonly YourWeekDay[];
  /**
   * The one encouraging line, framed positively ("12 closed this week, 3 more than last week").
   * No goal or target line.
   */
  children: React.ReactNode;
  /** A title above the line. @default undefined */
  title?: string;
  /** Less like this, in the card's menu. @default undefined */
  onLessLikeThis?: () => void;
  /** The Assistant's pick: `large` takes both columns of the two-column form. @default "small" */
  size?: "small" | "large";
  /** Leaving: it fades, collapses and leaves the tab order. @default false */
  leaving?: boolean;
}

/**
 * YourWeekCard — "Your week", a For you today card: a small bar chart of the tasks you closed each
 * day this week, today's bar in ink and the others muted, and one encouraging line the caller
 * writes. Progress only: no goal, target or line to reach. The chart is one image named with every
 * day's count.
 *
 * @example
 * <YourWeekCard days={[{ label: "Mon", closed: 3 }, { label: "Tue", closed: 5 },
 *   { label: "Wed", closed: 4, today: true }]}>
 *   12 closed this week, 3 more than last week.
 * </YourWeekCard>
 */
export function YourWeekCard({
  days,
  children,
  title,
  onLessLikeThis,
  size = "small",
  leaving = false,
  ...props
}: YourWeekCardProps) {
  const most = Math.max(1, ...days.map((day) => day.closed));
  const named = `Tasks closed each day this week: ${days
    .map((day) => `${day.label} ${day.closed}`)
    .join(", ")}`;
  return (
    <ForYouTodayShell
      kind="your_week"
      icon={ChartColumn}
      heading="Your week"
      size={size}
      leaving={leaving}
      label={title ?? "Your week"}
      menu={onLessLikeThis ? <LessLikeThis onClick={onLessLikeThis} /> : null}
      {...props}
    >
      {title ? (
        <p className="text-base font-semibold text-foreground">{title}</p>
      ) : null}
      <div
        role="img"
        aria-label={named}
        data-slot="your-week-chart"
        className="mt-1 grid max-w-80 grid-cols-7 gap-1.5"
      >
        {days.map((day) => (
          <div
            key={day.label}
            data-today={day.today ? "" : undefined}
            className="flex min-w-0 flex-col items-stretch gap-1"
          >
            <span className="flex h-9 items-end">
              <span
                className={cn(
                  "block min-h-0.5 w-full rounded-mark",
                  day.today ? "bg-foreground" : "bg-muted-foreground/30",
                )}
                style={{ height: `${(day.closed / most) * 100}%` }}
              />
            </span>
            <span
              className={cn(
                "truncate text-center text-xs",
                day.today
                  ? "font-medium text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {day.label}
            </span>
          </div>
        ))}
      </div>
      <div className="text-sm text-muted-foreground">{children}</div>
    </ForYouTodayShell>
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
