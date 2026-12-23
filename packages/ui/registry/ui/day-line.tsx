// @vegastack day-line@0.196.0 sha256-umZvhGVTzaLW2d9JYbWBSIIovzxmTyGkNGPychXrOSc=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

import {
  useDateFormat,
  useDateTimeNow,
  useTimeZone,
} from "@/components/ui/relative-time";
import { dayDelta, formatLongDate, type DateInput } from "@/lib/date-time";

/* ------------------------------------------------------------------------------------------------
 * DayLine — the one line a thread draws per day, at the day's first message: "Today", "Yesterday",
 * then "Thursday, 24 September", in the reader's zone. Quiet text, no rules. NewLine — new since you
 * left: an accent hairline with "New". When it falls on a day's first message it replaces that
 * day's line and carries the day ("New · Today"), so two lines never stack. Both carry
 * `data-turn="day"`, so the `thread-rhythm` gives them 40 above and 16 below (LAY-33).
 * ----------------------------------------------------------------------------------------------*/

/**
 * "Today", "Yesterday", else the long date, in the reader's zone. The long date too until the
 * browser's clock is known, so the server's day and the browser's never disagree.
 */
function useDayLabel(date: DateInput): string {
  const timeZone = useTimeZone();
  const dateFormat = useDateFormat();
  const now = useDateTimeNow();
  const options = { timeZone, dateFormat, now: now ?? date };
  const delta = now === undefined ? null : dayDelta(date, options);
  return delta === 0
    ? "Today"
    : delta === -1
      ? "Yesterday"
      : formatLongDate(date, options);
}

/** Props accepted by `DayLine`. */
export interface DayLineProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** Any moment of the day it heads. */
  date: DateInput;
  /** The time of the day's first message, already formatted ("09:18"): "Today · 09:18". @default undefined */
  time?: string;
}

/**
 * `DayLine` — the day a thread's messages fall on, once per day, centred in quiet 12 px text with
 * no rules. Put it straight in the `thread-rhythm` list, before the day's first message; where
 * `NewLine` lands on that message, render `NewLine` with the date instead.
 *
 * @example
 * <div className="thread-rhythm">
 *   <DayLine date={day} />
 *   <ThreadMessage text={ask} />
 * </div>
 */
function DayLine({ date, time, className, ...props }: DayLineProps) {
  const day = useDayLabel(date);
  const label = time ? `${day} · ${time}` : day;
  return (
    <div
      role="separator"
      aria-label={label}
      data-slot="day-line"
      data-turn="day"
      className={cn(
        "flex h-4 items-center justify-center text-xs font-medium text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true">{label}</span>
    </div>
  );
}

/** Props accepted by `NewLine`. */
export interface NewLineProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * The day it carries when it lands on a day's first message ("New · Today"); it then takes that
   * day's `DayLine` place. @default undefined
   */
  date?: DateInput;
  /** The word on the line. @default "New" */
  label?: string;
  /** With `date`, the time of that day's first message ("New · Today · 09:18"). @default undefined */
  time?: string;
}

/** The accent hairline either side of the label: the accent (`unread`) at 32%. */
const RULE =
  "h-px min-w-0 flex-1 bg-[color-mix(in_oklab,var(--unread)_32%,transparent)]";

/**
 * `NewLine` — where the messages new since the reader left begin: an accent hairline either side
 * of a dot and "New". With `date` it also carries the day ("New · Today") and replaces that day's
 * `DayLine`, so two dividers never stack.
 *
 * @example
 * <div className="thread-rhythm">
 *   <ThreadMessage text={earlier} />
 *   <NewLine date={today} />
 *   <ThreadMessage text={latest} />
 * </div>
 */
function NewLine({
  date,
  time,
  label = "New",
  className,
  ...props
}: NewLineProps) {
  return date !== undefined ? (
    <NewLineWithDay
      date={date}
      time={time}
      label={label}
      className={className}
      {...props}
    />
  ) : (
    <NewLineBody label={label} className={className} {...props} />
  );
}

/** The day half of `NewLine`: only rendered with a date, so the zone hooks run only then. */
function NewLineWithDay({
  date,
  time,
  ...props
}: Omit<NewLineProps, "date"> & { date: DateInput; label: string }) {
  const day = useDayLabel(date);
  return <NewLineBody day={time ? `${day} · ${time}` : day} {...props} />;
}

function NewLineBody({
  day,
  label,
  className,
  ...props
}: Omit<NewLineProps, "date" | "time"> & { day?: string; label: string }) {
  return (
    <div
      role="separator"
      aria-label={`${label} since you left${day ? `, ${day}` : ""}`}
      data-slot="new-line"
      data-turn="day"
      className={cn(
        "flex h-4 items-center gap-3 text-xs font-medium text-link",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className={RULE} />
      <span aria-hidden="true" className="flex flex-none items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-unread" />
        {label}
        {day ? <span className="text-muted-foreground">· {day}</span> : null}
      </span>
      <span aria-hidden="true" className={RULE} />
    </div>
  );
}

export { DayLine, NewLine };
