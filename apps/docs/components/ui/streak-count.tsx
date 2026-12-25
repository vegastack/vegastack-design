// @vegastack streak-count@0.205.10 sha256-1rGeAWT8zlkduP9jXR399aLs8e2mI14FA+RNq2ChurY=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Flame } from "lucide-react";
import { formatCalendarDate } from "@/lib/date-time";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDateFormat } from "@/components/ui/relative-time";
import { Skeleton } from "@/components/ui/skeleton";

/* ---
The check-in streak as a quiet count — beside the check-in box, in a Group's members list and on
a profile — and the four weeks behind it. Only the number is shown: no ranking, no milestone
drawing (a milestone is a message in the check-in thread). The server counts the streak; these
parts draw what it returns.
--- */

/** The words `StreakCount` and `StreakDays` show. */
export interface StreakLabels {
  /** The streak's name — the inline count's tooltip and the row's label. */
  title: string;
  /** The inline count: "{n} days". */
  days: (count: number) => string;
  /** The profile row's count: "{n} working days". */
  workingDays: (count: number) => string;
  /** Under the count in `StreakDays`. */
  unit: string;
  /** One line per forgiven day in `StreakDays`: "{date} · forgiven". */
  forgiven: (date: string) => string;
  /** Each day's accessible name: "{date}: kept|forgiven|missed|off". */
  day: (date: string, state: StreakDayState) => string;
}

/** How a day in `StreakDays` reads. */
export type StreakDayState = "kept" | "forgiven" | "missed" | "off";

const LABELS: StreakLabels = {
  title: "Check-in streak",
  days: (count) => (count === 1 ? "1 day" : `${count} days`),
  workingDays: (count) =>
    count === 1 ? "1 working day" : `${count} working days`,
  unit: "working days in a row",
  forgiven: (date) => `${date} · forgiven`,
  day: (date, state) => `${date}: ${state}`,
};

/** One day behind the streak, as the server returns it. */
export interface StreakDay {
  /** The calendar day, `"YYYY-MM-DD"`. */
  day: string;
  /** What kept the day, `"forgiven"` for the month's forgiven day, `null` for a missed one. */
  countedBy: "check_in" | "log" | "moment" | "forgiven" | null;
  /** Whether the day is one of the person's working days. */
  workDay: boolean;
}

/** Props accepted by `StreakDays`. */
export interface StreakDaysProps {
  /** The streak, in working days. */
  count: number;
  /** The days behind it, oldest first (four weeks). */
  days: StreakDay[];
  /**
   * A skeleton grid while the days load.
   * @default false
   */
  loading?: boolean;
  /** Replace any of the words (`StreakLabels`). @default undefined */
  labels?: Partial<StreakLabels>;
  /** Extra classes for the root. @default undefined */
  className?: string;
}

function stateOf(day: StreakDay): StreakDayState {
  if (!day.workDay) return "off";
  if (day.countedBy === "forgiven") return "forgiven";
  return day.countedBy === null ? "missed" : "kept";
}

/** Monday 0 … Sunday 6, for a `"YYYY-MM-DD"` day. */
function weekdayOf(isoDay: string): number {
  const [y, m, d] = isoDay.split("-").map(Number) as [number, number, number];
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

/** The days in calendar weeks, Monday to Sunday; a week starts a new row after a Sunday. */
function toWeeks(days: StreakDay[]): (StreakDay | null)[][] {
  const weeks: (StreakDay | null)[][] = [];
  let week: (StreakDay | null)[] | null = null;
  let last = -1;
  let lastTime = 0;
  for (const day of days) {
    const weekday = weekdayOf(day.day);
    const time = Date.parse(`${day.day}T00:00:00Z`);
    if (!week || weekday <= last || time - lastTime >= 7 * 86_400_000) {
      week = Array.from({ length: 7 }, () => null);
      weeks.push(week);
    }
    week[weekday] = day;
    last = weekday;
    lastTime = time;
  }
  return weeks;
}

const DOT: Record<StreakDayState, string> = {
  kept: "bg-primary",
  forgiven: "border border-primary",
  missed: "bg-muted",
  off: "bg-muted opacity-40",
};

/**
 * `StreakDays` — the four weeks behind the check-in streak: the count, then one row per calendar
 * week (Monday to Sunday) with kept days filled, forgiven ones outlined, missed ones muted and off
 * days faint; then one line per forgiven day.
 *
 * @example
 * <StreakDays count={12} days={streak.days} />
 */
export function StreakDays({
  count,
  days,
  loading = false,
  labels: labelsProp,
  className,
}: StreakDaysProps) {
  const labels = { ...LABELS, ...labelsProp };
  const dateFormat = useDateFormat();
  const date = (isoDay: string) =>
    formatCalendarDate(isoDay, { dateFormat, format: "short" });
  const weeks = toWeeks(days);
  const forgiven = days.filter((day) => stateOf(day) === "forgiven");
  return (
    <div
      data-slot="streak-days"
      aria-busy={loading || undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <div className="flex flex-col gap-1">
        <span className="text-sm font-semibold">{labels.title}</span>
        <span className="flex flex-col">
          <span
            data-slot="streak-days-count"
            className="text-base font-semibold tabular-nums"
          >
            {count}
          </span>
          <span className="text-xs text-muted-foreground">{labels.unit}</span>
        </span>
      </div>
      {loading ? (
        <div
          data-slot="streak-days-skeleton"
          aria-hidden="true"
          className="grid w-fit grid-cols-7 gap-1.5"
        >
          {Array.from({ length: 28 }, (_, index) => (
            <Skeleton key={index} className="size-3 rounded-full" />
          ))}
        </div>
      ) : (
        <>
          <ul
            data-slot="streak-days-grid"
            aria-label={labels.title}
            className="grid w-fit grid-cols-7 gap-1.5"
          >
            {weeks.flatMap((week, row) =>
              week.map((day, column) =>
                day ? (
                  <li
                    key={day.day}
                    data-slot="streak-day"
                    data-state={stateOf(day)}
                    aria-label={labels.day(date(day.day), stateOf(day))}
                    className={cn("size-3 rounded-full", DOT[stateOf(day)])}
                  />
                ) : (
                  <li
                    key={`${row}-${column}`}
                    aria-hidden="true"
                    className="size-3"
                  />
                ),
              ),
            )}
          </ul>
          {forgiven.length > 0 ? (
            <ul data-slot="streak-days-forgiven" className="flex flex-col">
              {forgiven.map((day) => (
                <li key={day.day} className="text-xs text-muted-foreground">
                  {labels.forgiven(date(day.day))}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </div>
  );
}

/** Props accepted by `StreakCount`. */
export interface StreakCountProps {
  /** The streak in working days; `null` when the person turned it off. */
  count: number | null;
  /**
   * `inline` beside the check-in box ("12 days"); `cell` in a Group's members list (the number,
   * "—" when off); `row` on a profile card ("Check-in streak · 25 working days").
   * @default "inline"
   */
  variant?: "inline" | "cell" | "row";
  /**
   * Inline only: the count becomes a button that opens the days behind it. Called when it
   * opens, so the host can load them into `days`.
   * @default undefined
   */
  onClick?: () => void;
  /**
   * Inline with `onClick`: the days `StreakDays` shows.
   * @default []
   */
  days?: StreakDay[];
  /**
   * Inline with `onClick`: the days are loading.
   * @default false
   */
  daysLoading?: boolean;
  /** Replace any of the words (`StreakLabels`). @default undefined */
  labels?: Partial<StreakLabels>;
  /** Extra classes for the root. @default undefined */
  className?: string;
}

/**
 * `StreakCount` — the check-in streak as a quiet count. `inline` and `row` render nothing when the
 * streak is off; `inline` also renders nothing at 0. `cell` shows "—" when off. An inline count
 * with `onClick` opens the days behind it (`StreakDays`) in a popover.
 *
 * @example
 * <StreakCount count={12} onClick={loadDays} days={days} />
 * <StreakCount variant="cell" count={member.streak} />
 */
export function StreakCount({
  count,
  variant = "inline",
  onClick,
  days = [],
  daysLoading = false,
  labels: labelsProp,
  className,
}: StreakCountProps) {
  const labels = { ...LABELS, ...labelsProp };

  if (variant === "cell")
    return (
      <span
        data-slot="streak-count"
        data-variant="cell"
        className={cn(
          "inline-flex items-center gap-1 text-sm tabular-nums",
          className,
        )}
      >
        {count === null ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <>
            <Flame
              aria-hidden="true"
              className="size-3.5 text-muted-foreground"
            />
            {count}
          </>
        )}
      </span>
    );

  if (count === null) return null;

  if (variant === "row")
    return (
      <div
        data-slot="streak-count"
        data-variant="row"
        className={cn("flex min-w-0 items-center gap-2 text-sm", className)}
      >
        <Flame
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
        <span className="min-w-0 flex-1 truncate text-muted-foreground">
          {labels.title}
        </span>
        <span className="shrink-0 font-medium tabular-nums">
          {labels.workingDays(count)}
        </span>
      </div>
    );

  if (count === 0) return null;

  const inner = (
    <>
      <Flame aria-hidden="true" className="size-3.5" />
      <span className="tabular-nums">{labels.days(count)}</span>
    </>
  );

  if (!onClick)
    return (
      <span
        data-slot="streak-count"
        data-variant="inline"
        title={labels.title}
        className={cn(
          "inline-flex items-center gap-1 text-xs text-muted-foreground",
          className,
        )}
      >
        {inner}
      </span>
    );

  return (
    <Popover
      onOpenChange={(open) => {
        if (open) onClick();
      }}
    >
      <PopoverTrigger
        render={
          <Button
            data-slot="streak-count"
            data-variant="inline"
            variant="ghost"
            size="xs"
            title={labels.title}
            aria-label={`${labels.title}: ${labels.days(count)}`}
            className={cn(
              "text-xs font-normal text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5",
              className,
            )}
          />
        }
      >
        {inner}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={labels.title}
        className="w-auto"
      >
        <StreakDays
          count={count}
          days={days}
          loading={daysLoading}
          labels={labelsProp}
        />
      </PopoverContent>
    </Popover>
  );
}
