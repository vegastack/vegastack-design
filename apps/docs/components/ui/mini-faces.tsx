// @vegastack preview-card@0.173.0 sha256-f3lgl+poWDvSwFK0DsjlbyGMah7VgAMsKZNSYwPoH08=

import * as React from "react";
import { cn } from "@vegastack/design";

import type { FaceState } from "@/components/ui/agent-face";
import {
  PersonAvatar,
  type Person,
  type PersonAvatarSize,
} from "@/components/ui/person-avatar";

/* ------------------------------------------------------------------------------------------------
 * MiniFaces — agents and people in a loose cluster, drawn small for a PreviewCard (L12): a space's
 * members, the agents at work on something, who a template is for. The first leads, larger, in
 * the middle; the rest sit around it at set places and sizes, never overlapping its face. Agents
 * draw their faces (holding their still pose), people their photo or initials. Static.
 * ----------------------------------------------------------------------------------------------*/

/** One face in a `MiniFaces` cluster. */
export interface MiniFacesPerson extends Pick<
  Person,
  "name" | "image" | "hue" | "kind" | "face"
> {
  /** A stable key. @default its index */
  id?: string;
  /** An agent's state, shown on its face. @default "idle" */
  state?: FaceState;
}

/** Props accepted by `MiniFaces`. */
export interface MiniFacesProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** Who to draw; the first leads. Six show, then "+n". */
  people: readonly MiniFacesPerson[];
  /** A muted line under the cluster ("4 agents working"). @default undefined */
  caption?: React.ReactNode;
  /** What a screen reader hears ("Scout, Asha and 3 more"). Without it the preview is decorative. @default undefined */
  label?: string;
}

// Where each face sits (centre, as a share of the frame) and its size step; the lead first.
const SEATS: readonly { x: number; y: number; size: PersonAvatarSize }[] = [
  { x: 50, y: 48, size: "xl" },
  { x: 24, y: 26, size: "default" },
  { x: 76, y: 24, size: "default" },
  { x: 78, y: 72, size: "lg" },
  { x: 25, y: 74, size: "lg" },
  { x: 7, y: 50, size: "sm" },
];

/**
 * `MiniFaces` — a cluster of agent faces and person avatars, the first larger in the middle, then
 * "+n". Fits a PreviewCard's preview area; light and dark; static.
 *
 * @example
 * <MiniFaces
 *   caption="3 agents working"
 *   people={[
 *     { name: "Scout", kind: "agent", state: "working" },
 *     { name: "Asha Rao", hue: "green" },
 *     { name: "Ledger", kind: "agent" },
 *   ]}
 * />
 */
export function MiniFaces({
  people,
  caption,
  label,
  className,
  ref,
  ...props
}: MiniFacesProps) {
  const shown = people.slice(0, SEATS.length);
  const more = people.length - shown.length;
  return (
    <div
      ref={ref}
      data-slot="mini-faces"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex size-full min-w-0 flex-col p-3 select-none",
        className,
      )}
      {...props}
    >
      <div className="relative min-h-0 flex-1">
        {shown.map((person, index) => {
          const seat = SEATS[index]!;
          return (
            <span
              key={person.id ?? index}
              data-slot="mini-faces-seat"
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${seat.x}%`, top: `${seat.y}%` }}
            >
              <PersonAvatar
                person={person}
                size={seat.size}
                faceState={person.state}
                aria-hidden
              />
            </span>
          );
        })}
        {more > 0 ? (
          <span
            data-slot="mini-faces-more"
            className="absolute top-1/2 right-1 grid h-6 min-w-6 -translate-y-1/2 place-items-center rounded-chip bg-muted px-1.5 text-xs text-muted-foreground tabular-nums"
          >
            +{more}
          </span>
        ) : null}
      </div>
      {caption != null ? (
        <span
          data-slot="mini-faces-caption"
          className="truncate text-center text-xs text-muted-foreground"
        >
          {caption}
        </span>
      ) : null}
    </div>
  );
}
