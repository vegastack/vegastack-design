"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/relative-time` (dogfoods the registry) → auto-scanned.
import {
  DateTime,
  DueLabel,
  Duration,
  RelativeTime,
  TimeZoneProvider,
} from "@/components/ui/relative-time";

/**
 * The live examples read the clock, which differs between the server render and hydration (a
 * mismatched `dateTime` attribute). They render against a fixed instant first, then the real clock
 * once mounted, so hydration always matches.
 */
const DEMO_NOW = Date.UTC(2026, 11, 15, 9, 0, 0);
function useDemoNow(): number {
  const [now, setNow] = useState(DEMO_NOW);
  useEffect(() => setNow(Date.now()), []);
  return now;
}
import {
  formatCalendarDate,
  formatDate,
  formatDateRange,
  formatDateTime,
  formatDueLabel,
  formatDuration,
  formatLongDate,
  formatRelative,
  formatTimeOfDay,
  groupByDay,
  type DateFormat,
} from "@/lib/date-time";
import { groupByDayAndMonth } from "@/lib/date-time-months";

// A fixed reference instant so the showcase renders stable, predictable strings
// (no live clock drift in docs/screenshots). `offset()` builds dates around it.
const NOW = Date.UTC(2026, 0, 15, 12, 0, 0); // 2026-01-15T12:00:00Z
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const offset = (ms: number) => new Date(NOW + ms);

export function relativeTime(): ReactNode {
  return (
    <Wrapper>
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Last deployed</span>
        <RelativeTime
          date={offset(-2 * HOUR)}
          now={NOW}
          mode="ago"
          className="text-foreground"
        />
      </div>
    </Wrapper>
  );
}

export function relativeTimeExamples(): ReactNode {
  return (
    <Wrapper className="gap-4 text-sm text-muted-foreground">
      <RelativeTime date={offset(-30_000)} now={NOW} />
      <RelativeTime date={offset(-5 * MIN)} now={NOW} />
      <RelativeTime date={offset(-2 * HOUR)} now={NOW} />
      <RelativeTime date={offset(-3 * DAY)} now={NOW} />
      <RelativeTime date={offset(-3 * 7 * DAY)} now={NOW} />
      <RelativeTime date={offset(-5 * 30 * DAY)} now={NOW} />
      <RelativeTime date={offset(-400 * DAY)} now={NOW} />
      <RelativeTime date={offset(-22 * HOUR)} now={NOW} clock />
      <RelativeTime date={offset(2 * HOUR)} now={NOW} />
      <RelativeTime date={offset(3 * DAY)} now={NOW} />
    </Wrapper>
  );
}

export function relativeTimeModes(): ReactNode {
  return (
    <Wrapper className="gap-4 text-sm text-muted-foreground">
      {/* ago: duration-relative — a −2h instant so it reads "2 hours ago", visibly
          different from the calendar-relative "yesterday" items next to it */}
      <RelativeTime date={offset(-2 * HOUR)} now={NOW} mode="ago" />
      {/* day: calendar-relative */}
      <RelativeTime date={offset(-1 * DAY)} now={NOW} mode="day" />
      <RelativeTime date={offset(0)} now={NOW} mode="day" />
      <RelativeTime date={offset(1 * DAY)} now={NOW} mode="day" />
      <RelativeTime
        date={new Date(Date.UTC(2026, 2, 15, 12))}
        now={NOW}
        mode="day"
      />
    </Wrapper>
  );
}

export function relativeTimeStates(): ReactNode {
  return (
    <Wrapper className="gap-4 text-sm text-muted-foreground">
      {/* Hover or focus to reveal the absolute date-time tooltip (default) */}
      <RelativeTime date={offset(-2 * HOUR)} now={NOW} />
      {/* Tooltip disabled */}
      <RelativeTime date={offset(-2 * HOUR)} now={NOW} title={false} />
      {/* Custom tooltip label */}
      <RelativeTime
        date={offset(-2 * HOUR)}
        now={NOW}
        title="Created at launch"
      />
    </Wrapper>
  );
}

export function relativeTimeLocale(): ReactNode {
  return (
    <Wrapper className="gap-6 text-sm">
      {(["en-US", "de-DE", "fr-FR"] as const).map((locale) => (
        <div key={locale} className="flex items-center gap-2">
          <span className="text-muted-foreground">{locale}</span>
          <RelativeTime
            date={offset(-1 * DAY)}
            now={NOW}
            mode="day"
            locale={locale}
            className="text-foreground"
          />
          <span aria-hidden className="text-muted-foreground">
            ·
          </span>
          <RelativeTime
            date={offset(-2 * HOUR)}
            now={NOW}
            format="long"
            locale={locale}
            className="text-foreground"
          />
        </div>
      ))}
    </Wrapper>
  );
}

/** `format`: the default `suffix` ("19m ago") and `long` ("19 minutes ago"). */
export function relativeTimeFormatVariants(): ReactNode {
  return (
    <Wrapper className="gap-6 text-sm">
      {(["suffix", "long"] as const).map((format) => (
        <div key={format} className="flex items-center gap-2">
          <span className="text-muted-foreground">{format}</span>
          <RelativeTime
            date={offset(-19 * MIN)}
            now={NOW}
            format={format}
            className="text-foreground"
          />
        </div>
      ))}
    </Wrapper>
  );
}

export function relativeTimeTooltipDelay(): ReactNode {
  return (
    <Wrapper className="gap-6 text-sm">
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">Instant (delay 0)</span>
        <RelativeTime
          date={offset(-2 * HOUR)}
          now={NOW}
          tooltipDelay={0}
          className="text-foreground"
        />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">Delayed 700ms</span>
        <RelativeTime
          date={offset(-2 * HOUR)}
          now={NOW}
          tooltipDelay={700}
          className="text-foreground"
        />
      </div>
    </Wrapper>
  );
}

// LIVE example — intentionally omits `now`, so the component reads the real clock
// and its refresh timer ticks. Non-deterministic by design (the headline feature
// can't be shown with a frozen clock). Seeded 30s in the past so it starts at "now"
// and climbs through "1 minute ago", "2 minutes ago", … as you watch.
export function relativeTimeLive(): ReactNode {
  const now = useDemoNow();
  return (
    <Wrapper className="gap-2 text-sm">
      <span className="text-muted-foreground">Updated</span>
      <RelativeTime date={now - 30_000} className="text-foreground" />
    </Wrapper>
  );
}

/** DS-11: a label that stands alone — capitalized, no tooltip, inline text at the line's height. */
export function relativeTimeStandalone(): ReactNode {
  return (
    <Wrapper className="gap-4 text-sm">
      <span className="flex items-center gap-2">
        <span className="text-muted-foreground">Due</span>
        <RelativeTime
          date={offset(0)}
          now={NOW}
          mode="day"
          capitalize
          title={false}
          timeZone="UTC"
          locale="en-US"
        />
      </span>
    </Wrapper>
  );
}

/**
 * DS-11: `timeZone` decides which calendar day an instant falls on. 23:30 UTC on 14 January is
 * already 15 January in Kolkata, so the same instant reads "yesterday" in UTC and "today" in IST.
 */
export function relativeTimeTimeZone(): ReactNode {
  const lateEvening = new Date(Date.UTC(2026, 0, 14, 23, 30));
  return (
    <Wrapper className="gap-6 text-sm">
      {(["UTC", "Asia/Kolkata"] as const).map((timeZone) => (
        <span key={timeZone} className="flex items-center gap-2">
          <span className="text-muted-foreground">{timeZone}</span>
          <RelativeTime
            date={lateEvening}
            now={NOW}
            mode="day"
            capitalize
            timeZone={timeZone}
            locale="en-US"
          />
        </span>
      ))}
    </Wrapper>
  );
}

/** DS-11: `withTime` appends the time of day; `formatOptions` shapes a distant date. */
export function relativeTimeWithTime(): ReactNode {
  return (
    <Wrapper className="gap-6 text-sm text-muted-foreground">
      <RelativeTime
        date={offset(-2 * HOUR)}
        now={NOW}
        mode="day"
        withTime
        capitalize
        timeZone="UTC"
        locale="en-US"
      />
      <RelativeTime
        date={offset(-9 * DAY)}
        now={NOW}
        mode="day"
        withTime
        timeZone="UTC"
        locale="en-IN"
        formatOptions={{ day: "numeric", month: "short" }}
      />
    </Wrapper>
  );
}

// ---------------------------------------------------------------------------
// Dates & times — the function outputs, pinned to NOW in IST.
// ---------------------------------------------------------------------------

const TZ = "Asia/Kolkata";
const O = { now: NOW, timeZone: TZ };

function Rows({ rows }: { rows: ReadonlyArray<readonly [string, string]> }) {
  return (
    // On a phone each input sits over its output, so neither column squeezes the other into
    // one-word lines; from `sm` they share a row.
    <div className="grid w-full max-w-md grid-cols-1 gap-y-3 text-sm sm:grid-cols-[1fr_auto] sm:gap-x-6 sm:gap-y-1.5">
      {rows.map(([code, out]) => (
        <div key={code} className="flex flex-col sm:contents">
          <code className="text-muted-foreground">{code}</code>
          <span className="tabular-nums sm:text-right">{out}</span>
        </div>
      ))}
    </div>
  );
}

export function dateTimeRelative(): ReactNode {
  return (
    <Wrapper>
      <Rows
        rows={[
          ["30s ago", formatRelative(offset(-30_000), O)],
          ["2 min ago", formatRelative(offset(-2 * MIN), O)],
          ["3 h ago", formatRelative(offset(-3 * HOUR), O)],
          ["5 days ago", formatRelative(offset(-5 * DAY), O)],
          ["9 days ago", formatRelative(offset(-9 * DAY), O)],
          ["70 days ago", formatRelative(offset(-70 * DAY), O)],
          ["400 days ago", formatRelative(offset(-400 * DAY), O)],
          ["in 2 days", formatRelative(offset(2 * DAY), O)],
          [
            "suffix",
            formatRelative(offset(-2 * MIN), { ...O, style: "suffix" }),
          ],
          ["long", formatRelative(offset(-2 * MIN), { ...O, style: "long" })],
        ]}
      />
    </Wrapper>
  );
}

export function dateTimeDuration(): ReactNode {
  return (
    <Wrapper>
      <Rows
        rows={[
          ["42", formatDuration(42)],
          ["150", formatDuration(150)],
          ["4500", formatDuration(4500)],
          ["3600", formatDuration(3600)],
          ["183600", formatDuration(183_600)],
          ["4504, clock", formatDuration(4504, { clock: true })],
          ["4500, long", formatDuration(4500, { style: "long" })],
        ]}
      />
    </Wrapper>
  );
}

export function dateTimeDates(): ReactNode {
  return (
    <Wrapper>
      <Rows
        rows={[
          ["today", formatDate(offset(0), O)],
          ["+1 day", formatDate(offset(DAY), O)],
          ["-1 day", formatDate(offset(-DAY), O)],
          ["+3 days", formatDate(offset(3 * DAY), O)],
          ["-4 days", formatDate(offset(-4 * DAY), O)],
          ["+20 days", formatDate(offset(20 * DAY), O)],
          ["last year", formatDate(offset(-40 * DAY), O)],
          [
            "+20 days, looseFuture",
            formatDate(offset(20 * DAY), { ...O, looseFuture: true }),
          ],
          ["formatTimeOfDay", formatTimeOfDay(offset(0), O)],
          ["formatLongDate", formatLongDate(offset(0), O)],
          [
            "formatLongDate, en-IN",
            formatLongDate(offset(0), { ...O, locale: "en-IN" }),
          ],
        ]}
      />
    </Wrapper>
  );
}

export function dateTimeDateTimes(): ReactNode {
  return (
    <Wrapper>
      <Rows
        rows={[
          ["today", formatDateTime(offset(0), O)],
          ["-10 days", formatDateTime(offset(-10 * DAY), O)],
          ["last year", formatDateTime(offset(-40 * DAY), O)],
          [
            "comma",
            formatDateTime(offset(-10 * DAY), { ...O, separator: "comma" }),
          ],
          ["range, same day", formatDateRange(offset(0), offset(90 * MIN), O)],
          [
            "range, same month",
            formatDateRange(offset(2 * DAY), offset(5 * DAY), O),
          ],
          [
            "range, two months",
            formatDateRange(offset(10 * DAY), offset(20 * DAY), O),
          ],
          [
            "range, two years",
            formatDateRange(offset(-20 * DAY), offset(-10 * DAY), O),
          ],
        ]}
      />
    </Wrapper>
  );
}

export function dateTimeDue(): ReactNode {
  const rows = [-2, 0, 1, 3, 9].map((d) => {
    const { label, tone } = formatDueLabel(offset(d * DAY), O);
    return [`${d > 0 ? "+" : ""}${d} days`, `${label} (${tone})`] as const;
  });
  const now = useDemoNow();
  return (
    <Wrapper className="flex-col items-start gap-4">
      <Rows rows={rows} />
      <div className="flex flex-wrap gap-4 text-sm">
        {[-2, 0, 3].map((d) => (
          <DueLabel key={d} date={new Date(now + d * DAY)} />
        ))}
      </div>
    </Wrapper>
  );
}

export function dateTimeGroups(): ReactNode {
  const items = [0, -1, -2, -9, -40].map((d) => ({
    id: d,
    at: offset(d * DAY),
  }));
  return (
    <Wrapper>
      <div className="flex w-full max-w-md flex-col gap-3 text-sm">
        {groupByDay(items, (i) => i.at, O).map((g) => (
          <div key={g.key}>
            <div className="text-xs font-medium text-muted-foreground">
              {g.label}
            </div>
            {g.items.map((i) => (
              <div key={i.id}>{formatDateTime(i.at, O)}</div>
            ))}
          </div>
        ))}
      </div>
    </Wrapper>
  );
}

/** `groupByDayAndMonth`: a thread list's groups, then one per month. */
export function dateTimeGroupsMonths(): ReactNode {
  const items = [0, -1, -3, -12, -45, -80, -400].map((d) => ({
    id: d,
    at: offset(d * DAY),
  }));
  return (
    <Wrapper>
      <div className="flex w-full max-w-md flex-col gap-3 text-sm">
        {groupByDayAndMonth(items, (i) => i.at, O).map((g) => (
          <div key={g.key}>
            <div className="text-xs font-medium text-muted-foreground">
              {g.label}
            </div>
            {g.items.map((i) => (
              <div key={i.id}>{formatDateTime(i.at, O)}</div>
            ))}
          </div>
        ))}
      </div>
    </Wrapper>
  );
}

export function dateTimeComponents(): ReactNode {
  const now = useDemoNow();
  return (
    <Wrapper className="flex-wrap gap-6 text-sm">
      <RelativeTime date={new Date(now - 2 * MIN)} />
      <DateTime date={new Date(now - 3 * DAY)} />
      <DateTime date={new Date(now)} variant="datetime" />
      <Duration value={4500} />
      <Duration value={4504} clock />
      <DueLabel date={new Date(now + DAY)} />
    </Wrapper>
  );
}

const FORMATS: ReadonlyArray<readonly [string, DateFormat]> = [
  ["dmy · h23", { dateStyle: "dmy", hourCycle: "h23" }],
  ["dmy · h12", { dateStyle: "dmy", hourCycle: "h12" }],
  ["mdy · h12", { dateStyle: "mdy", hourCycle: "h12" }],
  ["ymd · h23", { dateStyle: "ymd", hourCycle: "h23" }],
];

export function dateTimeFormats(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-6">
      {FORMATS.map(([name, dateFormat]) => {
        const o = { ...O, dateFormat };
        return (
          <div key={name} className="flex w-full max-w-md flex-col gap-2">
            <div className="text-xs font-medium text-muted-foreground">
              {name}
            </div>
            <Rows
              rows={[
                ["formatDate", formatDate(offset(-10 * DAY), o)],
                ["formatDateTime", formatDateTime(offset(-10 * DAY), o)],
                ["formatTimeOfDay", formatTimeOfDay(offset(0), o)],
                ["formatLongDate", formatLongDate(offset(0), o)],
                [
                  "formatDateRange",
                  formatDateRange(offset(2 * DAY), offset(5 * DAY), o),
                ],
                [
                  "formatCalendarDate",
                  formatCalendarDate("2026-10-08", { dateFormat }),
                ],
              ]}
            />
          </div>
        );
      })}
    </Wrapper>
  );
}

export function dateTimeFormatProvider(): ReactNode {
  // Fixed instants and a request clock, so the server render and hydration agree.
  const now = NOW;
  return (
    <Wrapper className="flex-col items-start gap-4 text-sm">
      {FORMATS.map(([name, dateFormat]) => (
        <TimeZoneProvider
          key={name}
          timeZone={TZ}
          dateFormat={dateFormat}
          referenceNow={NOW}
        >
          {/* The format name holds its own column; a wrapped value line starts under the values,
              and stays closer to its own format than to the next one. */}
          <div className="flex items-baseline gap-x-6">
            <span className="w-24 shrink-0 text-xs font-medium text-muted-foreground">
              {name}
            </span>
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-6 gap-y-1">
              <DateTime date={new Date(now - 10 * DAY)} variant="datetime" />
              <DateTime date={new Date(now)} variant="time" />
              <DueLabel date={new Date(now + 12 * DAY)} />
              <RelativeTime date={new Date(now - 2 * HOUR)} />
            </div>
          </div>
        </TimeZoneProvider>
      ))}
    </Wrapper>
  );
}
