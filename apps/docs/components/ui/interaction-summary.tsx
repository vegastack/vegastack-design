// @vegastack interaction-summary@0.173.1 sha256-aIc0bwlUO021G2oCcAJAnRmLNGhmyfCGH1OQQ3DsXDA=

"use client";

import * as React from "react";
import { CalendarClock, History, MessageCircle, Users } from "lucide-react";
import { cn } from "@vegastack/design";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { DateTime, RelativeTime } from "@/components/ui/relative-time";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Stat,
  StatEmpty,
  StatLabel,
  StatSkeleton,
  StatValue,
} from "@/components/ui/stat";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ---
`InteractionSummary` is how a company, contact, lead or deal has been in touch, from what the
reader can open: `InteractionTiles` (First interaction, Last interaction, Next activity),
`InteractionCounts` (Interactions (90 days), then a count per activity type, by its icon when the
host passes one), `ConnectionsList` (the
teammates, the strongest first, each with a `StrengthMeter`). The parts draw what they are given;
the host counts. Opening a page is not an interaction.
--- */

/** A strength band, 1 (Very weak) to 5 (Very strong). */
export type StrengthLevel = 1 | 2 | 3 | 4 | 5;

/** The words of the summary's parts. */
export interface InteractionSummaryLabels {
  /** @default "First interaction" */
  first: string;
  /** @default "Last interaction" */
  last: string;
  /** @default "Next activity" */
  next: string;
  /** An absent tile's value. @default "None" */
  none: string;
  /** The counts strip's name. @default "Interactions (90 days)" */
  counts: string;
  /** The connections heading. @default "Connections" */
  connections: string;
  /** Leads the first connection's line. @default "Strongest connection" */
  strongest: string;
  /** A connection's count. @default (n) => "1 interaction" | "n interactions" */
  interactions: (count: number) => string;
  /** No connections yet. @default "No interactions yet" */
  empty: string;
  /** The meter's name. @default "Strength" */
  strength: string;
  /** The five bands, weakest first. @default Very weak · Weak · Medium · Strong · Very strong */
  levels: readonly [string, string, string, string, string];
}

const DEFAULT_LABELS: InteractionSummaryLabels = {
  first: "First interaction",
  last: "Last interaction",
  next: "Next activity",
  none: "None",
  counts: "Interactions (90 days)",
  connections: "Connections",
  strongest: "Strongest connection",
  interactions: (n) => `${n} ${n === 1 ? "interaction" : "interactions"}`,
  empty: "No interactions yet",
  strength: "Strength",
  levels: ["Very weak", "Weak", "Medium", "Strong", "Very strong"],
};

const labelsOf = (labels?: Partial<InteractionSummaryLabels>) => ({
  ...DEFAULT_LABELS,
  ...labels,
});

/* ------------------------------------------------------------------------------------------------
 * StrengthMeter
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `StrengthMeter`. */
export interface StrengthMeterProps {
  /** The band, 1 (Very weak) to 5 (Very strong). */
  level: StrengthLevel;
  /** The component's words (`strength`, `levels`). @default English */
  labels?: Partial<Pick<InteractionSummaryLabels, "strength" | "levels">>;
  /** Classes for the meter. @default undefined */
  className?: string;
}

/**
 * `StrengthMeter` — five rising 3px bars, `level` of them filled; a `meter` whose value reads
 * Very weak → Very strong, the word in a tooltip on hover, keyboard focus or a tap.
 *
 * @example
 * <StrengthMeter level={4} />
 */
export function StrengthMeter({
  level,
  labels: labelsProp,
  className,
}: StrengthMeterProps) {
  const labels = labelsOf(labelsProp);
  const word = labels.levels[level - 1] ?? labels.levels[0];
  const [open, setOpen] = React.useState(false);
  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger
        render={
          <span
            // A tab stop so the word is reachable by keyboard; a tap shows it on touch.
            tabIndex={0}
            onClick={() => setOpen((was) => !was)}
            role="meter"
            aria-label={labels.strength}
            aria-valuemin={1}
            aria-valuemax={5}
            aria-valuenow={level}
            aria-valuetext={word}
            data-slot="strength-meter"
            data-level={level}
            className={cn(
              "relative inline-flex h-3 shrink-0 items-end gap-0.5 rounded-mark before:absolute before:-inset-x-2 before:-inset-y-1.5 before:content-['']",
              className,
            )}
          />
        }
      >
        {BAR_HEIGHTS.map((height, index) => (
          <span
            key={index}
            aria-hidden
            data-filled={index < level ? "" : undefined}
            className={cn(
              "w-0.75 rounded-full",
              height,
              index < level ? "bg-foreground" : "bg-muted",
            )}
          />
        ))}
      </TooltipTrigger>
      <TooltipContent>{word}</TooltipContent>
    </Tooltip>
  );
}

const BAR_HEIGHTS = ["h-1", "h-1.5", "h-2", "h-2.5", "h-3"] as const;

/* ------------------------------------------------------------------------------------------------
 * InteractionTiles
 * ----------------------------------------------------------------------------------------------*/

/** A first or last interaction. */
export interface InteractionTouch {
  /** When it happened. */
  at: Date | string;
  /** Its activity type's name ("Call"). */
  type: string;
  /** The teammate who had it. */
  teammate: string;
}

/** The next planned activity. */
export interface NextActivity {
  /** When it is due. */
  at: Date | string;
  /** Its title: text, or the host's link to it (a task's peek). */
  title: React.ReactNode;
}

// One tile: the record page's hairline card, its icon tile at the start (the inbox row's recipe).
const TILE_CLASS =
  "flex min-w-0 items-start gap-3 rounded-card border border-border px-3 py-2.5";
const ICON_TILE_CLASS =
  "flex size-7 shrink-0 items-center justify-center rounded-tile bg-state-tile text-muted-foreground [&_svg]:size-4";
const TILES_GRID_CLASS =
  "grid min-w-0 grid-cols-1 gap-2 @lg/interaction-tiles:grid-cols-3";

/** Props accepted by `InteractionTiles`. */
export interface InteractionTilesProps {
  /** The first interaction, or `null`. @default null */
  first?: InteractionTouch | null;
  /** The last interaction, or `null`. @default null */
  last?: InteractionTouch | null;
  /** The next activity, or `null`. @default null */
  next?: NextActivity | null;
  /** The component's words. @default English */
  labels?: Partial<InteractionSummaryLabels>;
  /** Classes for the row. @default undefined */
  className?: string;
}

/** The icon of each tile: where it sits in the record's story. */
const TILE_ICONS = {
  first: History,
  last: MessageCircle,
  next: CalendarClock,
} as const;

/**
 * `InteractionTiles` — three bordered tiles, each led by its icon tile: First interaction and Last
 * interaction (the date, then "Call · Priya Shah"), and Next activity (the date, then its title);
 * an absent one reads "None". Side by side from 32rem of their own width, stacked below it.
 *
 * @example
 * <InteractionTiles first={first} last={last} next={next} />
 */
export function InteractionTiles({
  first = null,
  last = null,
  next = null,
  labels: labelsProp,
  className,
}: InteractionTilesProps) {
  const labels = labelsOf(labelsProp);
  const tile = (
    key: keyof typeof TILE_ICONS,
    label: string,
    value: { at: Date | string; line: React.ReactNode } | null,
  ) => {
    const Icon = TILE_ICONS[key];
    return (
      <div
        key={key}
        data-slot="interaction-tile"
        data-tile={key}
        className={TILE_CLASS}
      >
        <span aria-hidden className={ICON_TILE_CLASS}>
          <Icon />
        </span>
        <Stat className="flex-1">
          <StatLabel>{label}</StatLabel>
          {value ? (
            <>
              <StatValue>
                <DateTime date={value.at} />
              </StatValue>
              <div className="min-w-0 truncate text-xs text-muted-foreground">
                {value.line}
              </div>
            </>
          ) : (
            <StatEmpty>{labels.none}</StatEmpty>
          )}
        </Stat>
      </div>
    );
  };
  const touch = (t: InteractionTouch | null) =>
    t ? { at: t.at, line: `${t.type} · ${t.teammate}` } : null;
  return (
    <div
      data-slot="interaction-tiles"
      className={cn("@container/interaction-tiles min-w-0", className)}
    >
      <div className={TILES_GRID_CLASS}>
        {tile("first", labels.first, touch(first))}
        {tile("last", labels.last, touch(last))}
        {tile(
          "next",
          labels.next,
          next ? { at: next.at, line: next.title } : null,
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * InteractionCounts
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `InteractionCounts`. */
export interface InteractionCountsProps {
  /** Every interaction in the 90 days. */
  total: number;
  /**
   * The count per activity type, in the workspace's option order (Note and custom types
   * included); a type at 0 is left out.
   */
  byType: readonly {
    id: string;
    name: string;
    count: number;
    /**
     * The type's icon (`ACTIVITY_TYPE_ICONS` by seed key): the count reads by its icon, the name
     * kept for screen readers. Leave it out (a custom type) and the name shows.
     */
    icon?: React.ReactNode;
  }[];
  /** The component's words. @default English */
  labels?: Partial<InteractionSummaryLabels>;
  /** Classes for the strip. @default undefined */
  className?: string;
}

/**
 * `InteractionCounts` — one strip: "Interactions (90 days) 24", then each type above 0 in the order
 * given, by its icon ("☎ 10") or, with none, its name ("Site visit 2").
 *
 * @example
 * <InteractionCounts total={24} byType={[{ id: "t1", name: "Call", count: 10 }]} />
 */
export function InteractionCounts({
  total,
  byType,
  labels: labelsProp,
  className,
}: InteractionCountsProps) {
  const labels = labelsOf(labelsProp);
  const shown = byType.filter((type) => type.count > 0);
  return (
    <dl
      data-slot="interaction-counts"
      className={cn(
        "flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 text-sm tabular-nums",
        className,
      )}
    >
      <div className="flex items-baseline gap-1.5">
        <dt className="text-xs font-medium text-muted-foreground">
          {labels.counts}
        </dt>
        <dd className="font-medium">{total}</dd>
      </div>
      {shown.map((type) => (
        <div
          key={type.id}
          data-slot="interaction-count"
          className="flex items-baseline gap-1"
        >
          {type.icon ? (
            <dt className="self-center text-muted-foreground [&_svg]:size-3.5">
              <span aria-hidden className="flex">
                {type.icon}
              </span>
              <span className="sr-only">{type.name}</span>
            </dt>
          ) : (
            <dt className="text-muted-foreground">{type.name}</dt>
          )}
          <dd>{type.count}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------------------------------------------
 * ConnectionsList
 * ----------------------------------------------------------------------------------------------*/

/** One teammate in touch with the record. */
export interface Connection {
  /** A stable id. */
  id: string;
  /** The teammate. */
  person: Pick<Person, "name" | "email" | "image" | "hue" | "kind" | "face">;
  /** Their interactions the reader can open. */
  count: number;
  /** Their last touch. */
  lastAt: Date | string;
  /** Their strength band. */
  strength: StrengthLevel;
}

/** Props accepted by `ConnectionsList`. */
export interface ConnectionsListProps {
  /** The teammates, the strongest first. */
  connections: readonly Connection[];
  /** The component's words. @default English */
  labels?: Partial<InteractionSummaryLabels>;
  /** Pin the clock (docs, tests). @default undefined */
  now?: number;
  /** Classes for the section. @default undefined */
  className?: string;
}

/**
 * `ConnectionsList` — "Connections": one row per teammate, the strongest first — avatar, name,
 * "12 interactions · 3d ago" (the first leads with "Strongest connection · ") and a
 * `StrengthMeter`. With none, "No interactions yet".
 *
 * @example
 * <ConnectionsList connections={connections} />
 */
export function ConnectionsList({
  connections,
  labels: labelsProp,
  now,
  className,
}: ConnectionsListProps) {
  const labels = labelsOf(labelsProp);
  const headingId = React.useId();
  return (
    <section
      data-slot="connections-list"
      aria-labelledby={headingId}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      <h3 id={headingId} className="text-sm font-medium">
        {labels.connections}
      </h3>
      {connections.length === 0 ? (
        <Empty size="sm" icon={<Users aria-hidden />}>
          <EmptyHeader>
            <EmptyTitle>{labels.empty}</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col">
          {connections.map((connection, index) => (
            <li
              key={connection.id}
              data-slot="connection"
              className="flex min-h-11 min-w-0 items-center gap-3 py-1.5"
            >
              <PersonAvatar person={connection.person} size="default" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="min-w-0 truncate text-sm font-medium">
                  {connection.person.name}
                </span>
                <span className="min-w-0 truncate text-xs text-muted-foreground">
                  {index === 0 ? `${labels.strongest} · ` : null}
                  {labels.interactions(connection.count)} ·{" "}
                  <RelativeTime
                    date={connection.lastAt}
                    now={now}
                    focusable={false}
                  />
                </span>
              </span>
              <StrengthMeter level={connection.strength} labels={labels} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------
 * InteractionSummarySkeleton
 * ----------------------------------------------------------------------------------------------*/

/**
 * `InteractionSummarySkeleton` — the summary while it loads: three tiles, the counts strip and
 * three connection rows.
 *
 * @example
 * <InteractionSummarySkeleton />
 */
export function InteractionSummarySkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden
      data-slot="interaction-summary-skeleton"
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      <div className="@container/interaction-tiles min-w-0">
        <div className={TILES_GRID_CLASS}>
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className={TILE_CLASS}>
              <Skeleton className="size-7 shrink-0 rounded-tile" />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <StatSkeleton />
                {/* The tile's third line ("Call · Priya Shah"), so it loads at its own height. */}
                <span className="flex h-4 items-center">
                  <Skeleton className="h-3 w-24" />
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <Skeleton className="h-4 w-2/3" />
      <div className="flex flex-col">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex min-h-11 items-center gap-3 py-1.5">
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </span>
            <Skeleton className="h-3 w-5 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * InteractionSummary
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `InteractionSummary`. */
export interface InteractionSummaryProps
  extends
    Pick<InteractionTilesProps, "first" | "last" | "next">,
    Pick<InteractionCountsProps, "total" | "byType">,
    Pick<ConnectionsListProps, "connections" | "now"> {
  /** `InteractionSummarySkeleton` while the counts load. @default false */
  loading?: boolean;
  /** The component's words. @default English */
  labels?: Partial<InteractionSummaryLabels>;
  /** Classes for the summary. @default undefined */
  className?: string;
}

/**
 * `InteractionSummary` — the three parts in their order: the tiles, the counts strip, then
 * Connections.
 *
 * @example
 * <InteractionSummary first={first} last={last} next={next} total={24} byType={byType} connections={connections} />
 */
export function InteractionSummary({
  first,
  last,
  next,
  total,
  byType,
  connections,
  now,
  loading = false,
  labels,
  className,
}: InteractionSummaryProps) {
  if (loading) return <InteractionSummarySkeleton className={className} />;
  return (
    <div
      data-slot="interaction-summary"
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      <InteractionTiles first={first} last={last} next={next} labels={labels} />
      <InteractionCounts total={total} byType={byType} labels={labels} />
      <ConnectionsList connections={connections} now={now} labels={labels} />
    </div>
  );
}
