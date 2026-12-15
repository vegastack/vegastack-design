// @vegastack record-overview@0.173.0 sha256-GUx4AW1MsioZ1GLsmkwsZtQp5nLCj7ZatV1MtoXeeZA=

import * as React from "react";
import { cn } from "@vegastack/design";

import { PersonAvatar, type Person } from "@/components/ui/person-avatar";

/* ------------------------------------------------------------------------------------------------
 * PeopleStrip — the people on a record (L21, API-51): faces in a row, each with the name, one
 * muted role line and one quiet relationship-strength meter — four dots in the ink, lit by
 * strength, drawn like Geist Pixel. Never bars plus a word, never a traffic-light colour (L22):
 * the meter's words are for a screen reader and the tooltip. Strongest connection first is the
 * host's order. Server-safe; a face is a link when it has an `href`.
 * ----------------------------------------------------------------------------------------------*/

/** How strong the connection is: 1 very weak · 2 weak · 3 strong · 4 very strong. */
export type PeopleStripStrength = 1 | 2 | 3 | 4;

/** One person in `PeopleStrip`. */
export interface PeopleStripPerson {
  /** Stable id. */
  id: string;
  /** Who they are. */
  person: Pick<Person, "name" | "image" | "hue" | "kind" | "face">;
  /** One muted line: their role ("Director"). @default undefined */
  role?: React.ReactNode;
  /** The connection's strength; no meter without it. @default undefined */
  strength?: PeopleStripStrength;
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
  /** How many show; the rest are counted in a "+n" tile linked to `moreHref`. @default 6 */
  max?: number;
  /** Where "+n" goes. @default undefined */
  moreHref?: string;
  /** The strength words, very weak to very strong. @default ["Very weak connection", "Weak connection", "Strong connection", "Very strong connection"] */
  strengthLabels?: readonly [string, string, string, string];
  /** The list's accessible name. @default "People" */
  label?: string;
}

const STRENGTH_LABELS = [
  "Very weak connection",
  "Weak connection",
  "Strong connection",
  "Very strong connection",
] as const;

const TILE =
  "flex min-w-0 flex-col items-center gap-2 rounded-item px-2 py-3 text-center no-underline";

/** The "+n" face: the count in a 40px circle, named "n more". */
function MoreFace({ more }: { more: number }) {
  return (
    <span className="grid size-10 place-items-center rounded-full bg-muted text-sm text-muted-foreground tabular-nums">
      <span aria-hidden>+{more}</span>
      <span className="sr-only">{`${more} more`}</span>
    </span>
  );
}

/**
 * `PeopleStripMeter` — the four-dot strength meter on its own: lit dots in the ink, the rest a
 * faint grid. Name it with `label`.
 *
 * @example
 * <PeopleStripMeter strength={3} label="Strong connection" />
 */
export function PeopleStripMeter({
  strength,
  label,
  className,
  ...props
}: Omit<React.ComponentPropsWithRef<"span">, "children"> & {
  /** Lit dots, 1–4. */
  strength: PeopleStripStrength;
  /** What it means, for a screen reader and the tooltip. */
  label: string;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      data-slot="people-strip-meter"
      data-strength={strength}
      className={cn("inline-flex items-center gap-0.5", className)}
      {...props}
    >
      {[1, 2, 3, 4].map((dot) => (
        <span
          key={dot}
          data-lit={dot <= strength ? "" : undefined}
          className="size-1 rounded-full bg-foreground/15 data-lit:bg-foreground/70"
        />
      ))}
    </span>
  );
}

/**
 * `PeopleStrip` — faces in a row with name, role and one quiet strength meter each.
 *
 * @example
 * <PeopleStrip
 *   people={[
 *     { id: "p", person: { name: "Priya Deshpande", hue: "blue" }, role: "Purchase head", strength: 4 },
 *     { id: "r", person: { name: "Ravi Joshi", hue: "green" }, role: "Site engineer", strength: 3 },
 *   ]}
 * />
 */
export function PeopleStrip({
  people,
  max = 6,
  moreHref,
  strengthLabels = STRENGTH_LABELS,
  label = "People",
  className,
  ...props
}: PeopleStripProps) {
  const shown = people.slice(0, max);
  const more = people.length - shown.length;
  return (
    <ul
      role="list"
      aria-label={label}
      data-slot="people-strip"
      className={cn(
        "-mx-2 grid min-w-0 grid-cols-[repeat(auto-fill,minmax(--spacing(28),1fr))] gap-1",
        className,
      )}
      {...props}
    >
      {shown.map((entry) => {
        const body = (
          <>
            <PersonAvatar person={entry.person} size="lg" aria-hidden />
            <span
              data-slot="people-strip-name"
              className="w-full min-w-0 truncate text-sm text-foreground"
            >
              {entry.person.name}
            </span>
            {entry.role != null && entry.role !== "" ? (
              <span
                data-slot="people-strip-role"
                className="-mt-1.5 w-full min-w-0 truncate text-xs text-muted-foreground"
              >
                {entry.role}
              </span>
            ) : null}
            {entry.strength ? (
              <PeopleStripMeter
                strength={entry.strength}
                label={strengthLabels[entry.strength - 1] ?? ""}
              />
            ) : null}
          </>
        );
        return (
          <li
            key={entry.id}
            data-slot="people-strip-person"
            className="min-w-0"
          >
            {entry.href ? (
              <a href={entry.href} className={cn(TILE, "state-layer")}>
                {body}
              </a>
            ) : (
              <div className={TILE}>{body}</div>
            )}
          </li>
        );
      })}
      {more > 0 ? (
        <li data-slot="people-strip-more" className="min-w-0">
          {moreHref ? (
            <a href={moreHref} className={cn(TILE, "state-layer")}>
              <MoreFace more={more} />
            </a>
          ) : (
            <div className={TILE}>
              <MoreFace more={more} />
            </div>
          )}
        </li>
      ) : null}
    </ul>
  );
}
