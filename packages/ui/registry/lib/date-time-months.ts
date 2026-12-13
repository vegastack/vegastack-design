// @vegastack date-time@0.133.0 sha256-UqAZn0XH4zHac6ssgGXBBe3t8GFSdKcJ4V8/0h/+wt8=

import {
  DEFAULT_LOCALE,
  groupByDay,
  toCalendarDay,
  type DateInput,
  type GroupByDayOptions,
} from "@/lib/date-time";

/*
 * Month groups for long lists (a thread list): its own file, so the many pages that group by day
 * with `groupByDay` carry none of it.
 */

/** A month group's key: `today`, `yesterday`, `this-week`, `this-month`, or `month:YYYY-MM`. */
export type MonthGroupKey =
  "today" | "yesterday" | "this-week" | "this-month" | `month:${string}`;

/** One group from `groupByDayAndMonth`. */
export interface MonthGroup<T> {
  key: MonthGroupKey;
  label: string;
  items: T[];
}

const LABELS: Record<string, string> = {
  today: "Today",
  yesterday: "Yesterday",
  "this-week": "Earlier this week",
  "this-month": "Earlier this month",
};

/**
 * Bucket items into Today / Yesterday / Earlier this week / Earlier this month, then one group per
 * month ("October", or "October 2025" outside the current year), newest first; empty groups are
 * dropped and order within a group is kept. Last week folds into this month or its own month.
 *
 * @example groupByDayAndMonth(threads, (t) => t.updatedAt, { timeZone });
 */
export function groupByDayAndMonth<T>(
  items: readonly T[],
  getDate: (item: T) => DateInput,
  options: GroupByDayOptions = {},
): MonthGroup<T>[] {
  const now = toCalendarDay(options.now ?? Date.now(), options);
  const groups: MonthGroup<T>[] = [];
  const months = new Map<string, T[]>();
  for (const group of groupByDay(items, getDate, options)) {
    if (group.key === "last-week" || group.key === "earlier") {
      for (const item of group.items) {
        const month = toCalendarDay(getDate(item), options).slice(0, 7);
        const key = month === now.slice(0, 7) ? "this-month" : `month:${month}`;
        const list = months.get(key) ?? [];
        list.push(item);
        months.set(key, list);
      }
    } else
      groups.push({
        key: group.key,
        label: LABELS[group.key]!,
        items: group.items,
      });
  }
  const keys = [...months.keys()].sort().reverse();
  // "this-month" sorts after every "month:" key, so it leads once reversed.
  for (const key of keys)
    groups.push({
      key: key as MonthGroupKey,
      label: LABELS[key] ?? monthLabel(key, now, options.locale),
      items: months.get(key)!,
    });
  return groups;
}

/** "October", or "October 2025" outside the current year. Noon UTC on the 15th names the month in every zone. */
function monthLabel(key: string, now: string, locale?: string): string {
  const [year, month] = key.slice("month:".length).split("-").map(Number);
  return new Intl.DateTimeFormat(locale ?? DEFAULT_LOCALE, {
    month: "long",
    ...(String(year) === now.slice(0, 4) ? {} : { year: "numeric" }),
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year!, month! - 1, 15, 12)));
}
