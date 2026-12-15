// @vegastack preview-card@0.173.0 sha256-f3lgl+poWDvSwFK0DsjlbyGMah7VgAMsKZNSYwPoH08=

import * as React from "react";
import { cn } from "@vegastack/design";

import type { ChipHue } from "@/components/ui/chip";

/* ------------------------------------------------------------------------------------------------
 * MiniCalendar — a few time slots of a day or a week, drawn small for a PreviewCard (L12): day
 * columns, each event a soft block at its time with its title. Real data in, no fetching, static.
 * ----------------------------------------------------------------------------------------------*/

/** One event or slot in a `MiniCalendar`. */
export interface MiniCalendarEvent {
  /** A stable key. @default its index */
  id?: string;
  /** Which column it sits in, by index into `days`. @default 0 */
  day?: number;
  /** Start, in hours from midnight (`9.5` is 9:30). */
  start: number;
  /** End, in hours from midnight. */
  end: number;
  /** What it is ("Standup", "Free"). */
  title: string;
  /** A second line, shown when the block is tall enough for it ("10:30 AM"). @default undefined */
  time?: string;
  /**
   * `default` an event · `highlight` the one that matters (a free slot to offer, the next
   * meeting) in the accent · `muted` a quiet block (focus time, a tentative hold).
   * @default "default"
   */
  tone?: "default" | "highlight" | "muted";
  /** A tag hue instead of the tone, for a calendar's own colour. @default undefined */
  hue?: ChipHue;
}

/** Props accepted by `MiniCalendar`. */
export interface MiniCalendarProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The events to draw. */
  events: readonly MiniCalendarEvent[];
  /** Column names, one per day ("Mon", "Tue"); one column is a single day. @default ["Today"] */
  days?: readonly string[];
  /** The first hour shown. @default 9 */
  from?: number;
  /** The last hour shown. @default 17 */
  to?: number;
  /**
   * Now, in hours, drawn as a line across the `nowDay` column; omit for none.
   * @default undefined
   */
  now?: number;
  /** The column `now` is drawn in. @default 0 */
  nowDay?: number;
  /** Hide the day names (a single day whose card already says "Today"). @default false */
  hideDays?: boolean;
  /**
   * What a screen reader hears ("Today: Standup 9 AM, Design review 11 AM"). Without it the
   * preview is decorative and the card's words carry it.
   * @default undefined
   */
  label?: string;
}

const HUE: Record<ChipHue, string> = {
  neutral: "bg-muted text-foreground",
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
  gray: "bg-tag-gray-subtle text-tag-gray-text",
};

const TONE = {
  default: "bg-surface text-foreground",
  highlight: "bg-primary text-primary-foreground",
  muted: "bg-muted/60 text-muted-foreground",
} as const;

const pct = (value: number) => `${Math.max(0, Math.min(100, value))}%`;

/**
 * `MiniCalendar` — today or a few days as columns of time blocks, each event at its time with its
 * title, one `highlight` in the accent. Fits a PreviewCard's preview area; light and dark; static.
 *
 * @example
 * <MiniCalendar
 *   days={["Mon", "Tue", "Wed"]}
 *   events={[
 *     { day: 0, start: 9, end: 10, title: "Planning" },
 *     { day: 1, start: 10.5, end: 11.5, title: "Free", time: "10:30 AM", tone: "highlight" },
 *     { day: 2, start: 14, end: 15, title: "Review", tone: "muted" },
 *   ]}
 * />
 */
export function MiniCalendar({
  events,
  days = ["Today"],
  from = 9,
  to = 17,
  now,
  nowDay = 0,
  hideDays = false,
  label,
  className,
  ref,
  ...props
}: MiniCalendarProps) {
  const span = Math.max(1, to - from);
  const at = (hour: number) => ((hour - from) / span) * 100;
  return (
    <div
      ref={ref}
      data-slot="mini-calendar"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex size-full min-w-0 flex-col gap-1.5 p-3 text-xs select-none",
        className,
      )}
      {...props}
    >
      {!hideDays && (
        <div className="flex gap-1.5">
          {days.map((day, index) => (
            <span
              key={index}
              className="min-w-0 flex-1 truncate text-center text-muted-foreground"
            >
              {day}
            </span>
          ))}
        </div>
      )}
      <div className="relative flex min-h-0 flex-1 gap-1.5">
        {days.map((_, column) => (
          <div
            key={column}
            data-slot="mini-calendar-day"
            className="relative min-w-0 flex-1 overflow-hidden rounded-segment bg-muted/40"
          >
            {events.map((event, index) =>
              (event.day ?? 0) === column ? (
                <div
                  key={event.id ?? index}
                  data-slot="mini-calendar-event"
                  data-tone={event.hue ? undefined : (event.tone ?? "default")}
                  className={cn(
                    // A line that does not fit the block's height wraps into a second column, which the
                    // overflow hides: a short block shows its name whole, never half a time line.
                    "absolute inset-x-0.5 flex min-h-5 flex-col flex-wrap content-start overflow-hidden rounded-mark py-0.5 leading-4",
                    event.hue ? HUE[event.hue] : TONE[event.tone ?? "default"],
                  )}
                  style={{
                    top: pct(at(event.start)),
                    height: `calc(${pct(at(event.end) - at(event.start))} - var(--spacing) * 0.5)`,
                  }}
                >
                  <span className="w-full truncate px-1.5 font-medium">
                    {event.title}
                  </span>
                  {event.time ? (
                    <span className="w-full truncate px-1.5 opacity-80">
                      {event.time}
                    </span>
                  ) : null}
                </div>
              ) : null,
            )}
            {now !== undefined &&
            column === nowDay &&
            now >= from &&
            now <= to ? (
              <div
                data-slot="mini-calendar-now"
                className="absolute inset-x-0 h-px bg-primary-text"
                style={{ top: pct(at(now)) }}
              >
                <span className="absolute -top-0.75 -left-0.75 size-1.75 rounded-full bg-primary-text" />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
