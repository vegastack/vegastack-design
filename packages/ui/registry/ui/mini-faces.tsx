// @vegastack preview-card@0.173.0 sha256-QkyAfIhiM6ESPRwGl+qjKn6kKmxL9RqK6mLko3pmQuY=

import * as React from "react";
import { cn } from "@vegastack/design";

import type { FaceState } from "@/components/ui/agent-face";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";

/* ------------------------------------------------------------------------------------------------
 * MiniFaces — agents and people as one ordered cluster, drawn small for a PreviewCard (L12): a
 * space's members, the agents at work on something, who a template is for. Two sizes only: agents
 * first, side by side at 40px (their faces, holding their still pose), then people as an
 * overlapping 32px stack (photo or initials, each ringed in the preview's canvas), then "+n" —
 * centred on one line, never scattered. Static.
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
  /** Who to draw, in order; agents draw first. Six show, then "+n". */
  people: readonly MiniFacesPerson[];
  /** A muted line under the cluster ("4 agents working"). @default undefined */
  caption?: React.ReactNode;
  /** What a screen reader hears ("Scout, Asha and 3 more"). Without it the preview is decorative. @default undefined */
  label?: string;
}

/** How many faces show before "+n". */
const SHOWN = 6;

/**
 * `MiniFaces` — agent faces side by side, then a stack of person avatars, then "+n", centred. Fits a PreviewCard's preview area; light and dark; static.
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
  const shown = people.slice(0, SHOWN);
  const more = people.length - shown.length;
  const agents = shown.filter((person) => person.kind === "agent");
  const humans = shown.filter((person) => person.kind !== "agent");
  return (
    <div
      ref={ref}
      data-slot="mini-faces"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex size-full min-w-0 flex-col justify-center gap-3 p-3 select-none",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center justify-center gap-3">
        {agents.length ? (
          <span
            data-slot="mini-faces-agents"
            className="flex items-center gap-1"
          >
            {agents.map((person, index) => (
              <PersonAvatar
                key={person.id ?? `agent-${index}`}
                person={person}
                size="lg"
                faceState={person.state}
                aria-hidden
              />
            ))}
          </span>
        ) : null}
        {humans.length || more > 0 ? (
          <span data-slot="mini-faces-people" className="flex items-center">
            {humans.map((person, index) => (
              <span
                key={person.id ?? `person-${index}`}
                className="rounded-full ring-2 ring-canvas not-first:-ms-2"
              >
                <PersonAvatar person={person} size="default" aria-hidden />
              </span>
            ))}
            {more > 0 ? (
              <span
                data-slot="mini-faces-more"
                className="grid size-8 place-items-center rounded-full bg-muted text-xs text-muted-foreground tabular-nums ring-2 ring-canvas not-first:-ms-2"
              >
                +{more}
              </span>
            ) : null}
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
