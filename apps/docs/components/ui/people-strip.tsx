// @vegastack record-overview@0.186.0 sha256-oHlRIgjQOxoZb1c5dpc6MDc6f08pfCGyaAKImrAsmzk=

import * as React from "react";
import { cn } from "@vegastack/design";

import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { RelativeTime } from "@/components/ui/relative-time";
import {
  StrengthBars,
  strengthLevelFromBand,
  type StrengthBand,
} from "@/components/ui/strength-bars";

/* ------------------------------------------------------------------------------------------------
 * PeopleStrip — a record's people as a group (L21, R6, API-51): small cards in a grid that wraps,
 * each with the face, the name, one muted role line (left out, not left empty, when there is none),
 * when you last touched base (`RelativeTime`)
 * and the relationship's strength as `StrengthBars` (R16): four signal bars in the ink. Never bars
 * plus a printed word, never a traffic-light colour (L22): the band's words are for a screen reader
 * and the hover. The section that holds it is titled by whose people they
 * are ("People at ABC Contractors"). Cards sit on the surface step with its edge (BRD-14, R1), the
 * same separation as the record's other cards. Strongest connection first is the host's order.
 * With nobody, it is one quiet line and a starter (R4), or nothing. Server-safe; a card is a link
 * when it has an `href`.
 * ----------------------------------------------------------------------------------------------*/

/** One person in `PeopleStrip`. */
export interface PeopleStripPerson {
  /** Stable id. */
  id: string;
  /** Who they are. */
  person: Pick<Person, "name" | "image" | "hue" | "kind" | "face">;
  /** One muted line: their role ("Purchase head"). @default undefined */
  role?: React.ReactNode;
  /** When you last touched base (a call, an email, a visit), on the name's line. @default undefined */
  lastTouch?: Date | string | number;
  /** The connection's strength band (`StrengthBars` via `strengthLevelFromBand`); no bars without it. @default undefined */
  strength?: StrengthBand;
  /** Their page. @default undefined */
  href?: string;
}

/** Props accepted by `PeopleStrip`. */
export interface PeopleStripProps extends Omit<
  React.ComponentPropsWithRef<"ul">,
  "children"
> {
  /** The people, strongest connection first. Six show. */
  people: readonly PeopleStripPerson[];
  /**
   * How many cards show at most, the "+n more" card included: past it, `max - 1` people and one
   * "+n more" card linked to `moreHref`, so the grid keeps an even count. @default 6
   */
  max?: number;
  /** Where "+n more" goes. @default undefined */
  moreHref?: string;
  /** What a screen reader hears before the last-touch time. @default "Last touch" */
  lastTouchLabel?: string;
  /** The line shown when there is nobody (R4). Without it and `emptyStarter`, nothing renders. @default undefined */
  emptyLabel?: React.ReactNode;
  /** The one starter after the empty line: a small ghost `Button` ("Add a person"). @default undefined */
  emptyStarter?: React.ReactNode;
  /** The list's accessible name. @default "People" */
  label?: string;
  /** Pin the clock (docs, tests). @default undefined */
  now?: number;
}

/** A person's card: the surface step and its edge (BRD-14), the face top-aligned to the name. */
const CARD =
  "flex h-full min-w-0 items-start gap-3 rounded-card bg-surface p-3 text-start no-underline";

/**
 * `PeopleStrip` — a record's people as small cards: face, name, role, last touch and the
 * strength bars each, in a grid that wraps.
 *
 * @example
 * <RecordOverviewSection title={`People at ${company.name}`} count={people.length}>
 *   <PeopleStrip
 *     people={[
 *       { id: "p", person: { name: "Priya Deshpande", hue: "blue" }, role: "Purchase head", lastTouch: callAt, strength: "Very strong" },
 *       { id: "r", person: { name: "Ravi Joshi", hue: "green" }, role: "Site engineer", strength: "Strong" },
 *     ]}
 *   />
 * </RecordOverviewSection>
 *
 * @deprecated Use `MembersStack` in the details panel. Kept while the web app's record overview imports it.
 */
export function PeopleStrip({
  people,
  max = 6,
  moreHref,
  lastTouchLabel = "Last touch",
  emptyLabel,
  emptyStarter,
  label = "People",
  now,
  className,
  ...props
}: PeopleStripProps) {
  if (people.length === 0) {
    if (emptyLabel == null && emptyStarter == null) return null;
    return (
      <p
        data-slot="people-strip-empty"
        className={cn(
          "flex min-h-8 flex-wrap items-center gap-x-1 text-sm text-muted-foreground",
          className,
        )}
      >
        {emptyLabel}
        {emptyStarter}
      </p>
    );
  }
  const shown =
    people.length > max ? people.slice(0, Math.max(max - 1, 1)) : people;
  const more = people.length - shown.length;
  return (
    // The grid reads its own width: one column, two from 488px (two 240px cards and the gap),
    // three from 736px. In two columns an odd last card spans the row, so no card stands alone.
    <div
      data-slot="people-strip-frame"
      className="@container/people-strip min-w-0"
    >
      <ul
        role="list"
        aria-label={label}
        data-slot="people-strip"
        className={cn(
          "grid min-w-0 grid-cols-1 gap-2 @min-[30.5rem]/people-strip:grid-cols-2 @min-[46rem]/people-strip:grid-cols-3",
          "@min-[30.5rem]/people-strip:[&>li:last-child:nth-child(odd)]:col-span-2 @min-[46rem]/people-strip:[&>li:last-child:nth-child(odd)]:col-span-1",
          className,
        )}
        {...props}
      >
        {shown.map((entry) => {
          // No role: one line — the name, the last touch and the bars beside it, the face centred
          // on it — never an empty role row leaving the bars alone in a corner.
          const hasRole =
            entry.role != null &&
            entry.role !== "" &&
            typeof entry.role !== "boolean";
          const bars = entry.strength ? (
            <StrengthBars
              level={strengthLevelFromBand(entry.strength)}
              band={entry.strength}
            />
          ) : null;
          const body = (
            <>
              <PersonAvatar person={entry.person} aria-hidden />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex min-w-0 items-baseline gap-2">
                  <span
                    data-slot="people-strip-name"
                    className="min-w-0 flex-1 truncate text-sm font-medium text-foreground"
                  >
                    {entry.person.name}
                  </span>
                  {entry.lastTouch !== undefined ? (
                    <span
                      data-slot="people-strip-last-touch"
                      className="shrink-0 text-xs text-muted-foreground tabular-nums"
                    >
                      <span className="sr-only">{lastTouchLabel} </span>
                      <RelativeTime
                        date={entry.lastTouch}
                        mode="ago"
                        now={now}
                        focusable={false}
                      />
                    </span>
                  ) : null}
                  {!hasRole && bars ? (
                    <span className="flex shrink-0 self-center">{bars}</span>
                  ) : null}
                </span>
                {hasRole ? (
                  <span className="flex min-h-4 min-w-0 items-center gap-2">
                    <span
                      data-slot="people-strip-role"
                      className="min-w-0 flex-1 truncate text-xs text-muted-foreground"
                    >
                      {entry.role}
                    </span>
                    {bars}
                  </span>
                ) : null}
              </span>
            </>
          );
          return (
            <li
              key={entry.id}
              data-slot="people-strip-person"
              className="min-w-0"
            >
              {entry.href ? (
                <a
                  href={entry.href}
                  data-surface=""
                  className={cn(
                    CARD,
                    !hasRole && "items-center",
                    "state-layer",
                  )}
                >
                  {body}
                </a>
              ) : (
                <div
                  data-surface=""
                  className={cn(CARD, !hasRole && "items-center")}
                >
                  {body}
                </div>
              )}
            </li>
          );
        })}
        {more > 0 ? (
          <li data-slot="people-strip-more" className="min-w-0">
            {moreHref ? (
              <a
                href={moreHref}
                data-surface=""
                className={cn(CARD, "state-layer items-center")}
              >
                <MoreBody more={more} />
              </a>
            ) : (
              <div data-surface="" className={cn(CARD, "items-center")}>
                <MoreBody more={more} />
              </div>
            )}
          </li>
        ) : null}
      </ul>
    </div>
  );
}

/** The "+n more" card's face and words. */
function MoreBody({ more }: { more: number }) {
  return (
    <>
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs text-muted-foreground tabular-nums"
      >
        +{more}
      </span>
      <span className="text-sm text-muted-foreground">{`${more} more`}</span>
    </>
  );
}
