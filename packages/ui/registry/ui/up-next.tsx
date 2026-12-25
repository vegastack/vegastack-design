// @vegastack record-overview@0.205.10 sha256-wTOsgkiV8u2aW0vumpEp3qW9ftbsG/pmPd7w5GvUVtQ=

import * as React from "react";
import { CalendarClock, Circle } from "lucide-react";
import { cn } from "@vegastack/design";

import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { RelativeTime } from "@/components/ui/relative-time";

/* ------------------------------------------------------------------------------------------------
 * UpNext — a record's next activity and its open work as one short timeline (L21, API-51), in date
 * order: a 16px mark on a quiet rail, the title, one muted line, and the relative date at the
 * end, top-aligned to the title. At most five rows, then "See all". An activity is a calendar
 * mark; a piece of work a circle. Overdue work says so in the destructive ink, nothing else is
 * coloured. Server-safe; a row is a link when it has an `href`.
 * ----------------------------------------------------------------------------------------------*/

/** One row of `UpNext`. */
export interface UpNextItem {
  /** Stable id. */
  id: string;
  /** `activity` — a meeting, call or visit on the calendar; `task` — open work. */
  kind: "activity" | "task";
  /** What it is: "Site visit · Hotel Pune", "Send revised quote". */
  title: React.ReactNode;
  /** One muted line: who and where ("Ravi Joshi · Baner"). @default undefined */
  detail?: React.ReactNode;
  /** When it happens or is due. */
  at: Date | string | number;
  /** Past due: the date reads in the destructive ink. @default false */
  overdue?: boolean;
  /** Who owns it, a 16px face before the date (its slot is held on every row). @default undefined */
  owner?: Pick<Person, "name" | "image" | "hue" | "kind" | "face">;
  /** Replaces the kind's mark: a task's `StatusIcon`. @default the kind's icon */
  icon?: React.ReactNode;
  /** Where the row goes. @default undefined */
  href?: string;
}

/** Props accepted by `UpNext`. */
export interface UpNextProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** The rows, soonest first. Five show; the rest wait behind "See all". */
  items: readonly UpNextItem[];
  /** How many rows show. @default 5 */
  max?: number;
  /** Where "See all" goes; shown when there are more rows than `max`. @default undefined */
  seeAllHref?: string;
  /** "See all"'s words. @default "See all" */
  seeAllLabel?: string;
  /** The line shown when there is nothing next. @default "Nothing scheduled" */
  emptyLabel?: React.ReactNode;
  /**
   * The one starter after the empty line (R4): a small ghost `Button` ("Plan a follow-up"). Inside
   * a `RecordOverviewSection`, pass the section `empty` instead, so no heading sits over the line.
   * @default undefined
   */
  emptyStarter?: React.ReactNode;
  /** The list's accessible name. @default "Up next" */
  label?: string;
  /** Pin the clock (docs, tests). @default undefined */
  now?: number;
}

/**
 * `UpNext` — the next activity and open work as one short timeline with relative dates, at most
 * five rows and "See all".
 *
 * @example
 * <UpNext
 *   seeAllHref="#work"
 *   items={[
 *     { id: "v", kind: "activity", title: "Site visit · Hotel Pune", detail: "Ravi Joshi", at: visitAt },
 *     { id: "q", kind: "task", title: "Send revised quote", at: dueAt, overdue: true },
 *   ]}
 * />
 */
export function UpNext({
  items,
  max = 5,
  seeAllHref,
  seeAllLabel = "See all",
  emptyLabel = "Nothing scheduled",
  emptyStarter,
  label = "Up next",
  now,
  className,
  ...props
}: UpNextProps) {
  const shown = items.slice(0, max);
  const more = items.length - shown.length;
  return (
    <div
      data-slot="up-next"
      className={cn("flex min-w-0 flex-col gap-1", className)}
      {...props}
    >
      {shown.length === 0 ? (
        <p
          data-slot="up-next-empty"
          className="flex min-h-8 flex-wrap items-center gap-x-1 text-sm text-muted-foreground"
        >
          {emptyLabel}
          {emptyStarter}
        </p>
      ) : (
        <ol aria-label={label} className="-mx-2 flex min-w-0 flex-col">
          {shown.map((item) => (
            <UpNextRow key={item.id} item={item} now={now} />
          ))}
        </ol>
      )}
      {more > 0 && seeAllHref ? (
        <a
          href={seeAllHref}
          data-slot="up-next-see-all"
          className="w-fit rounded-inline text-sm text-muted-foreground no-underline hover:text-foreground"
        >
          {seeAllLabel}
        </a>
      ) : null}
    </div>
  );
}

function UpNextRow({ item, now }: { item: UpNextItem; now?: number }) {
  const Mark = item.kind === "activity" ? CalendarClock : Circle;
  const body = (
    <>
      {/* The mark sits on the title's first line (checklist 1). */}
      <span
        aria-hidden
        data-slot="up-next-mark"
        className="flex h-5 w-4 shrink-0 items-center justify-center text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
      >
        {item.icon ?? <Mark />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          data-slot="up-next-title"
          className="line-clamp-2 min-w-0 text-sm text-foreground"
        >
          {item.title}
        </span>
        {item.detail != null && item.detail !== "" ? (
          <span
            data-slot="up-next-detail"
            // Two lines before it clamps, as a touchpoint's line: a phone's narrow column wraps
            // "Ravi Joshi with Mr Shah" instead of cutting it after one.
            className="line-clamp-2 min-w-0 text-xs text-muted-foreground"
          >
            {item.detail}
          </span>
        ) : null}
      </span>
      <span
        data-slot="up-next-when"
        data-overdue={item.overdue ? "" : undefined}
        className="flex h-5 shrink-0 items-center gap-2 text-xs text-muted-foreground tabular-nums data-overdue:text-destructive-text"
      >
        {/* The owner's slot is always held, before the date, so the dates end on the row's edge
            like every other list's times and the faces line up in their own column. */}
        {item.owner ? (
          <PersonAvatar person={item.owner} size="2xs" aria-hidden />
        ) : (
          <span aria-hidden data-slot="up-next-owner-slot" className="size-4" />
        )}
        <span className="min-w-16 text-end">
          <RelativeTime date={item.at} now={now} focusable={false} />
        </span>
      </span>
    </>
  );
  const row =
    "flex min-w-0 items-start gap-3 rounded-item px-2 py-2 no-underline";
  return (
    <li
      data-slot="up-next-row"
      data-kind={item.kind}
      className={cn(
        "relative min-w-0",
        // The rail: from under this row's mark to just above the next one's, never after the last.
        "after:absolute after:start-4 after:top-8 after:-bottom-1 after:w-px after:-translate-x-1/2 after:bg-border after:content-[''] last:after:hidden rtl:after:translate-x-1/2",
      )}
    >
      {item.href ? (
        <a href={item.href} className={cn(row, "state-layer")}>
          {body}
        </a>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  );
}
