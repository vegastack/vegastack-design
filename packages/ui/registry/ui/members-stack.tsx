// @vegastack members-stack@0.183.0 sha256-3ZmMZ5qiheNiZWdnoU2KI8fYQGMqN9cPXQ2X3c2pOFk=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  personAccessibleName,
  PersonAvatar,
  type Person,
} from "@/components/ui/person-avatar";
import { LazyPersonCard, PersonName } from "@/components/ui/person-hover-card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RelativeTime } from "@/components/ui/relative-time";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ------------------------------------------------------------------------------------------------
 * MembersStack — who has access to (or is in) a place, drawn one way everywhere: the page bar's
 * members slot, a space or record header, the Share button and a list row's Members cell.
 *
 * - Same-size faces (24px, or 20 with `size={20}`), first on top: each later face tucks 6px (5px at
 *   20) under the one before it with a 2px mask cut-out, which reads as the surface's colour on any
 *   fill, and centres its initials on the part still showing (DS-2.25).
 * - At most three faces, then a "+N" pill of the face's height (11px semibold tabular figures,
 *   muted fill), tucked the same way and never larger than a face. "+N" caps at "99+".
 * - `variant="assignee"` is a task's people: the Assignee whole and on top, then the Contributors.
 * - Order: people active now first (a green dot on the face), then the order given (most recent
 *   editors first, then by name). You are never the first face unless you are alone.
 * - The combinations (M3), derived from the props unless `audience` names one: the whole space or
 *   workspace can open it (`everyone`) → its tile and "Everyone in <name>", whoever the members
 *   are; only the viewer → a lock and "Only you"; you and one other → both faces; 2–3 → all faces;
 *   4+ → three faces and "+N"; a group (`audience="team"`) → its tile and "<name> · <count>";
 *   nobody → nothing.
 * - Hover names them (up to ten, then "and N more"); a click opens the one members popover, which
 *   lists everyone and ends in the host's `footer` (Manage access, Manage members).
 *
 * `mode="viewers"` (`RecordViewers`) is who has seen a
 * page or a task, at the same 24px size and place as an access stack, at most three then "+N"; a person viewing now leads, with a thin 1.5px
 * ring in their own hue instead of a dot. Its popover groups them — "Viewing now", then "Viewed"
 * with when each last looked — and ends in the `footer` (Manage access).
 * ----------------------------------------------------------------------------------------------*/

/**
 * Whether a face shows that its person is here now (the green dot, or the viewer's hue ring).
 * People only: an agent's presence is its face's own working dot, never a person's green (R14).
 */
function here(person: Pick<MembersStackPerson, "active" | "kind">): boolean {
  return Boolean(person.active) && person.kind !== "agent";
}

/** The most faces a stack shows before "+N" (M2). */
const MAX_FACES = 3;
/** The most names the hover tooltip lists before "and N more" (M5). */
const MAX_NAMES = 10;
/**
 * The "+N" pill's type: 11px semibold tabular figures, one step under the ramp's 12px floor so
 * the pill stays the faces' height (operator, UI ground rules M2, 18-11-2026; TYP-18's second
 * exception, held to this file by design-lint).
 */
const MEMBERS_COUNT_TEXT = "text-[0.6875rem]";

/** A person in a `MembersStack`. */
export interface MembersStackPerson extends Person {
  /** On the page now: drawn first, with a green dot (`viewers`: a ring in their hue). @default false */
  active?: boolean;
  /** The viewer: never the first face unless alone. @default false */
  you?: boolean;
  /** `viewers`: when they last looked, shown under "Viewed" as "3h ago". @default undefined */
  viewedAt?: Date | string | number | null;
}

/**
 * One face tucked under the face before it (DS-2.25, the design's FaceStack): the overlap is a
 * mask cut-out — a 2px gap that reads as the surface's colour on a page, a card or a row's hover
 * fill alike, never a painted ring — so the first face sits on top. 6px at 24, 5px at 20; the
 * circle cut is the previous face's, mirrored in RTL. Literal for Tailwind.
 */
const TUCK: Record<MembersStackSize, string> = {
  24: "-ms-1.5 [mask-image:radial-gradient(circle_at_-6px_50%,transparent_14px,#000_14.5px)] rtl:[mask-image:radial-gradient(circle_at_calc(100%+6px)_50%,transparent_14px,#000_14.5px)]",
  20: "-ms-[5px] [mask-image:radial-gradient(circle_at_-5px_50%,transparent_12px,#000_12.5px)] rtl:[mask-image:radial-gradient(circle_at_calc(100%+5px)_50%,transparent_12px,#000_12.5px)]",
};

/**
 * A tucked face's initials centre on the part still showing, its end side: the mirror of
 * `PERSON_AVATAR_STACK_ITEM`'s shift, for a first-on-top stack ("PN", never "N").
 */
const TUCKED_INITIALS: Record<MembersStackSize, string> = {
  24: "[&_[data-slot=person-avatar-initials]]:translate-x-1 rtl:[&_[data-slot=person-avatar-initials]]:-translate-x-1",
  20: "[&_[data-slot=person-avatar-initials]]:translate-x-[3px] rtl:[&_[data-slot=person-avatar-initials]]:-translate-x-[3px]",
};

/**
 * The classes that tuck one face under the face before it, first on top: a mask cut-out that reads
 * as the surface's colour on any fill. For a stack that draws its own faces (`PeopleRow`'s agents in
 * their state ring); every other stack is a `MembersStack`.
 *
 * @example
 * <span className={cn("inline-flex", i > 0 && membersTuck(20))}>{face}</span>
 */
export function membersTuck(size: MembersStackSize): string {
  return cn(
    "inline-flex shrink-0 rounded-full",
    TUCK[size],
    TUCKED_INITIALS[size],
  );
}

/** The face's `PersonAvatar` step for each stack size. */
const STEP = { 24: "sm", 20: "xs" } as const;

/** The two face sizes: 24 (a header, a row's cell) and 20 (a dense row, a board card). */
export type MembersStackSize = 20 | 24;

/** A viewer's ring in their own hue (ten tag hues), else the muted ink. Literal for Tailwind. */
const VIEWER_RING: Record<NonNullable<Person["hue"]>, string> = {
  blue: "ring-tag-blue",
  cyan: "ring-tag-cyan",
  green: "ring-tag-green",
  lime: "ring-tag-lime",
  yellow: "ring-tag-yellow",
  orange: "ring-tag-orange",
  red: "ring-tag-red",
  pink: "ring-tag-pink",
  magenta: "ring-tag-magenta",
  purple: "ring-tag-purple",
};

/**
 * Who the stack stands for. `people` — the faces; `only-you` — a lock and "Only you";
 * `everyone` — the `group`'s tile and "Everyone in <group>"; `team` — the `group`'s tile and
 * "<group> · <total>".
 */
export type MembersStackAudience = "people" | "only-you" | "everyone" | "team";

/** Props for `MembersStack`. */
export interface MembersStackProps {
  /** The people, most relevant first (recent editors, then by name). @default [] */
  people?: readonly MembersStackPerson[];
  /**
   * How many people there are, when `people` is only the first of them (a space with 23 members,
   * 3 loaded). "+N" and the count count from it.
   * @default people.length
   */
  total?: number;
  /**
   * Who the stack stands for. Omit it and the stack derives it (M3): `everyone` when `everyone` is
   * set, `only-you` when the only person is the viewer, else `people`.
   * @default derived
   */
  audience?: MembersStackAudience;
  /** The space, workspace or group for `everyone` and `team`, drawn as its tile. @default undefined */
  group?: Person;
  /**
   * The space or workspace whose every member can open it (an Open project, a workspace-wide
   * space): the stack is its tile and "Everyone in <name>" — never "Only you", however few explicit
   * members there are — and the popover still lists `people`. Sets `group` and the `everyone`
   * audience in one prop.
   * @default undefined
   */
  everyone?: Person | null;
  /** The stack's accessible name and the popover list's title. @default "Members" (`viewers`: "Viewers") */
  label?: string;
  /**
   * What the stack stands for in the page bar (operator side-panel ruling, 19-11-2026): `access`
   * (who can open it; a project, space, company, deal, table or skill) or `viewers` (who has looked;
   * a page or a task). Same size and place either way; the tooltip says which. `viewers` rings
   * whoever is viewing now in their hue and groups the popover "Viewing now" and "Viewed" (with
   * each `viewedAt`); `audience` and `count` apply to `access` only.
   * @default "access"
   */
  mode?: "access" | "viewers";
  /** `viewers`: the popover groups' headings. @default { now: "Viewing now", viewed: "Viewed" } */
  groupLabels?: { now?: string; viewed?: string };
  /**
   * The count after the faces, 8px on (a list row's Members cell): `true` reads "N members", a
   * function writes it.
   * @default false
   */
  count?: boolean | ((total: number) => string);
  /** The end of the members popover: "Manage access", "Manage members". @default undefined */
  footer?: React.ReactNode;
  /** Classes for the stack. @default undefined */
  className?: string;
  /** The faces' size: 24, or 20 in a dense row or on a board card. @default 24 */
  size?: MembersStackSize;
  /**
   * `faces` — who has access, as above. `assignee` — a task's people (decision 36): the
   * `assignee` whole and on top (an empty dashed circle when there is none), then up to
   * `maxContributors` `contributors` tucked under it, then "+N"; hover names them. No popover.
   * @default "faces"
   */
  variant?: "faces" | "assignee";
  /** `assignee`: the task's Assignee, drawn first and whole. @default undefined */
  assignee?: Person | null;
  /**
   * `false`: the faces only, decorative and inert — inside another control (a picker's trigger, a
   * card, a timeline pin) whose own words say who. No tooltip, popover or count.
   * @default true
   */
  popover?: boolean;
  /** `assignee`: the Contributors, in the host's order (people, then agents). @default [] */
  contributors?: readonly Person[];
  /** `assignee`: how many Contributors show before "+N" (a board card: 1). @default 2 */
  maxContributors?: number;
  /** `assignee`: the hover line's words. @default { assignee: "Assignee", none: "No assignee", contributors: "Contributors" } */
  assigneeLabels?: { assignee?: string; none?: string; contributors?: string };
}

/** The `assignee` look: Assignee on top, Contributors tucked under it, then "+N". */
function AssigneeStack({
  assignee,
  contributors = [],
  maxContributors = 2,
  size = 24,
  labels,
  className,
}: {
  assignee?: Person | null;
  contributors?: readonly Person[];
  maxContributors?: number;
  size: MembersStackSize;
  labels?: MembersStackProps["assigneeLabels"];
  className?: string;
}) {
  const words = {
    assignee: "Assignee",
    none: "No assignee",
    contributors: "Contributors",
    ...labels,
  };
  const shown = contributors.slice(0, Math.max(0, maxContributors));
  const extra = contributors.length - shown.length;
  const tip = [
    assignee
      ? `${words.assignee} ${personAccessibleName(assignee)}`
      : words.none,
    contributors.length
      ? `${words.contributors} ${contributors.map((c) => personAccessibleName(c)).join(", ")}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            role="img"
            aria-label={tip}
            data-slot="members-stack"
            data-variant="assignee"
            data-size={size}
            className={cn("inline-flex shrink-0 items-center", className)}
          />
        }
      >
        <span
          aria-hidden
          data-slot="avatar-group"
          className="inline-flex items-center"
        >
          {assignee ? (
            <PersonAvatar person={assignee} size={STEP[size]} />
          ) : (
            <span
              data-slot="members-stack-no-assignee"
              className={cn(
                "inline-block shrink-0 rounded-full border border-dashed border-foreground/25",
                size === 24 ? "size-6" : "size-5",
              )}
            />
          )}
          {shown.map((person, i) => (
            <span
              key={`${person.id ?? person.name}-${i}`}
              className={membersTuck(size)}
            >
              <PersonAvatar person={person} size={STEP[size]} />
            </span>
          ))}
          {extra > 0 ? (
            <span
              data-slot="members-stack-overflow"
              className="ms-1 text-xs text-muted-foreground tabular-nums"
            >
              +{extra}
            </span>
          ) : null}
        </span>
      </TooltipTrigger>
      <TooltipContent>{tip}</TooltipContent>
    </Tooltip>
  );
}

/** "+N" for the people the faces leave out, capped at "99+". */
export function membersOverflowLabel(hidden: number): string {
  return hidden > 99 ? "99+" : `+${hidden}`;
}

/** Active people first, then the order given; the viewer is never first unless alone (M4). */
export function orderMembers<T extends MembersStackPerson>(
  people: readonly T[],
): T[] {
  const ordered = [
    ...people.filter((p) => p.active),
    ...people.filter((p) => !p.active),
  ];
  if (ordered.length > 1 && ordered[0]!.you) {
    const [you, next, ...rest] = ordered;
    return [next!, you!, ...rest];
  }
  return ordered;
}

/**
 * The M3 audience a stack's props describe: a workspace-wide place is `everyone`; a list holding
 * only the viewer is `only-you`; anything else shows its faces.
 */
export function deriveAudience(
  people: readonly MembersStackPerson[],
  total: number | undefined,
  everyone?: Person | null,
): MembersStackAudience {
  if (everyone) return "everyone";
  if (people.length === 1 && people[0]!.you && (total ?? 1) <= 1)
    return "only-you";
  return "people";
}

/** The hover text: up to ten names, then "and N more". */
function namesLine(people: readonly Person[], total: number): string {
  const names = people.slice(0, MAX_NAMES).map(personAccessibleName);
  const more = total - names.length;
  return more > 0 ? `${names.join(", ")} and ${more} more` : names.join(", ");
}

function defaultCount(total: number): string {
  return `${total} ${total === 1 ? "member" : "members"}`;
}

/**
 * `MembersStack` — the one members stack (UI ground rules M1–M5).
 *
 * @example
 * <MembersStack people={members} total={23} footer={<Button variant="ghost" size="sm">Manage members</Button>} />
 * @example
 * <MembersStack audience="only-you" />
 * @example
 * <MembersStack everyone={{ name: "Acme", kind: "workspace", hue: "blue" }} people={members} />
 * @example
 * <MembersStack people={[{ name: "Manoj Kumar", you: true }]} /> // a lock and "Only you"
 * @example
 * <MembersStack people={members} total={23} count />
 * @example
 * <MembersStack mode="viewers" people={viewers} footer={<Button variant="ghost" size="sm">Manage access</Button>} />
 */
export function MembersStack({
  people = [],
  total,
  audience: audienceProp,
  group: groupProp,
  everyone,
  label: labelProp,
  count: countProp = false,
  footer,
  mode = "access",
  groupLabels,
  className,
  size = 24,
  variant = "faces",
  assignee,
  contributors,
  maxContributors,
  assigneeLabels,
  popover = true,
}: MembersStackProps) {
  if (variant === "assignee")
    return (
      <AssigneeStack
        assignee={assignee}
        contributors={contributors}
        maxContributors={maxContributors}
        size={size}
        labels={assigneeLabels}
        className={className}
      />
    );
  const viewers = mode === "viewers";
  const group = groupProp ?? everyone ?? undefined;
  const audience: MembersStackAudience = viewers
    ? "people"
    : (audienceProp ?? deriveAudience(people, total, everyone));
  const count = viewers ? false : countProp;
  const label = labelProp ?? (viewers ? "Viewers" : "Members");
  const all = Math.max(total ?? people.length, people.length);
  const ordered = orderMembers(people);

  if (audience === "only-you")
    return (
      <span
        data-slot="members-stack"
        data-audience="only-you"
        className={cn(
          "inline-flex h-7 shrink-0 items-center gap-1.5 px-1.5 text-sm text-muted-foreground",
          className,
        )}
      >
        <Lock aria-hidden className="size-4" />
        Only you
      </span>
    );

  const grouped =
    (audience === "everyone" || audience === "team") && group != null;
  if (!grouped && ordered.length === 0) return null;

  const shown = ordered.slice(0, MAX_FACES);
  const hidden = all - shown.length;
  const groupText = grouped
    ? audience === "everyone"
      ? `Everyone in ${group.name}`
      : `${group.name} · ${all}`
    : null;
  const countText =
    !grouped && count !== false
      ? typeof count === "function"
        ? count(all)
        : defaultCount(all)
      : null;
  // The visible words lead the name, so speech input can target it (WCAG 2.5.3).
  const accessible = grouped
    ? `${label}: ${groupText}`
    : countText != null
      ? `${label}: ${countText}, ${namesLine(ordered, all)}`
      : `${label}: ${namesLine(ordered, all)}`;

  const faces = grouped ? (
    <PersonAvatar person={group} size={STEP[size]} />
  ) : (
    // `avatar-group`: the slot `PersonAvatar` reads to give an agent's face its surface halo
    // and to centre overlapped initials, as in any avatar stack.
    <span
      aria-hidden
      data-slot="avatar-group"
      data-members-stack-faces=""
      className="flex items-center"
    >
      {shown.map((person, i) => (
        <span
          key={`${person.id ?? person.name}-${i}`}
          data-active={viewers && here(person) ? "" : undefined}
          className={cn(
            "inline-flex",
            // First on top: each later face tucks under the one before it, its initials centred
            // on the part showing; the here-now dot sits at the bottom-end corner, clear of the
            // face before.
            i > 0 && TUCK[size],
            i > 0 && TUCKED_INITIALS[size],
            // At 20px the here-now dot steps down to 6px on a 1.5px ring, so it stays in the
            // corner and off the initials.
            size === 20 &&
              "[&_[data-slot=person-avatar-indicator]]:size-1.5 [&_[data-slot=person-avatar-indicator]]:ring-[1.5px]",
            person.kind === "team" ||
              person.kind === "workspace" ||
              person.kind === "project"
              ? "rounded-tile"
              : "rounded-full",
          )}
        >
          <PersonAvatar
            person={person}
            size={STEP[size]}
            // `viewers`: whoever is viewing now wears a thin ring in their own hue; the gap
            // between faces is the cut-out, never a ring.
            className={
              viewers && here(person)
                ? cn(
                    "ring-[1.5px]",
                    person.hue
                      ? VIEWER_RING[person.hue]
                      : "ring-muted-foreground",
                  )
                : undefined
            }
            indicator={
              here(person) && !viewers ? (
                <span
                  data-slot="members-stack-active"
                  className="size-full rounded-full bg-success"
                />
              ) : undefined
            }
          />
        </span>
      ))}
      {hidden > 0 ? (
        <span
          data-slot="members-stack-overflow"
          className={cn(
            "relative inline-flex shrink-0 items-center justify-center rounded-full bg-muted px-1.5 font-semibold text-muted-foreground tabular-nums",
            size === 24 ? "h-6 min-w-6" : "h-5 min-w-5",
            MEMBERS_COUNT_TEXT,
            // Tucked like a face: its start padding grows by the overlap, so "+N" clears it.
            shown.length > 0 && cn(TUCK[size], "ps-3"),
          )}
        >
          {membersOverflowLabel(hidden)}
        </span>
      ) : null}
    </span>
  );

  if (!popover)
    return (
      <span
        aria-hidden
        data-slot="members-stack"
        data-audience={audience}
        data-size={size}
        className={cn("inline-flex shrink-0 items-center", className)}
      >
        {faces}
      </span>
    );

  return (
    <Popover>
      <PopoverTrigger
        render={
          <MembersStackTrigger
            tooltip={`${viewers ? "Viewed by" : "Who has access"}: ${groupText ?? namesLine(ordered, all)}`}
            aria-label={accessible}
            data-audience={audience}
            data-mode={mode}
            className={className}
          />
        }
      >
        {faces}
        {groupText != null ? (
          <span className="min-w-0 truncate text-sm text-muted-foreground">
            {groupText}
          </span>
        ) : null}
        {countText != null ? (
          <span
            data-slot="members-stack-count"
            className="min-w-0 truncate text-sm text-muted-foreground tabular-nums"
          >
            {countText}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        // Opens from the stack's start edge, over the column it sits in (a side panel, a row); at
        // the page bar's end there is no room, and it flips to end-aligned.
        align="start"
        aria-label={label}
        data-slot="members-stack-popover"
        className="w-64 p-2"
        // The popover is portalled but its events bubble through React: a stack in a list row
        // must not open the row from inside its list.
        onClick={(event) => event.stopPropagation()}
      >
        {viewers ? (
          <ViewersGroups people={ordered} labels={groupLabels} />
        ) : ordered.length > 0 ? (
          <ul
            aria-label={label}
            className="relative flex max-h-80 flex-col gap-2 overflow-y-auto"
          >
            {ordered.map((person, i) => (
              <li key={`${person.id ?? person.name}-${i}`}>
                <LazyPersonCard person={person} layout="row" />
              </li>
            ))}
          </ul>
        ) : groupText != null ? (
          <p className="px-1 text-sm text-muted-foreground">{groupText}</p>
        ) : null}
        {all > ordered.length && ordered.length > 0 ? (
          <p className="px-1 pt-2 text-xs text-muted-foreground">
            and {all - ordered.length} more
          </p>
        ) : null}
        {footer != null ? (
          <div
            data-slot="members-stack-footer"
            className="-mx-2 -mb-2 mt-2 border-t border-border p-1"
          >
            {footer}
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

/** The stack's one button: a ghost button the page bar's height, with the names on hover. */
function MembersStackTrigger({
  tooltip,
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button> & { tooltip: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            {...props}
            // After the injected props: the trigger's own slot is the stack's public marker.
            data-slot="members-stack"
            className={cn(
              "h-7 max-w-full shrink-0 gap-2 px-1 active:not-aria-[haspopup]:translate-y-0",
              className,
            )}
            // A stack in a list row opens its popover without opening the row.
            onClick={(event) => {
              event.stopPropagation();
              onClick?.(event);
            }}
          />
        }
      />
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

/** One viewer row: the face, the name and a muted line (when they last looked). */
function ViewerRow({
  person,
  line,
}: {
  person: MembersStackPerson;
  line?: React.ReactNode;
}) {
  return (
    <li
      data-slot="members-stack-viewer"
      className="flex min-w-0 items-center gap-2 px-1"
    >
      <PersonAvatar person={person} size="sm" />
      <span className="flex min-w-0 flex-col">
        <PersonName person={person} className="truncate text-sm font-medium" />
        {line != null ? (
          <span className="truncate text-xs text-muted-foreground">{line}</span>
        ) : null}
      </span>
    </li>
  );
}

/** The viewers popover: "Viewing now", then "Viewed" with when each last looked. */
function ViewersGroups({
  people,
  labels,
}: {
  people: readonly MembersStackPerson[];
  labels?: { now?: string; viewed?: string };
}) {
  const id = React.useId();
  const now = people.filter((p) => p.active);
  const viewed = people.filter((p) => !p.active);
  const groups = [
    { key: "now", title: labels?.now ?? "Viewing now", people: now },
    { key: "viewed", title: labels?.viewed ?? "Viewed", people: viewed },
  ].filter((g) => g.people.length > 0);
  return (
    <div className="relative flex max-h-80 flex-col gap-3 overflow-y-auto">
      {groups.map((g) => (
        <div
          key={g.key}
          data-slot="members-stack-group"
          data-group={g.key}
          className="flex flex-col gap-2"
        >
          <p
            id={`${id}-${g.key}`}
            className="px-1 text-xs font-medium text-muted-foreground"
          >
            {g.title}
          </p>
          <ul
            aria-labelledby={`${id}-${g.key}`}
            className="flex flex-col gap-2"
          >
            {g.people.map((person, i) => (
              <ViewerRow
                key={`${person.id ?? person.name}-${i}`}
                person={person}
                line={
                  g.key === "viewed" && person.viewedAt != null ? (
                    <RelativeTime date={person.viewedAt} />
                  ) : undefined
                }
              />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Props for `RecordViewers`: `MembersStack`'s, in viewers mode. */
export type RecordViewersProps = Omit<
  MembersStackProps,
  "mode" | "audience" | "count"
>;

/**
 * `RecordViewers` — the page bar's members slot on a page or a task: who has looked at it, drawn
 * by `MembersStack` at the same size and place as an access stack (operator, 19-11-2026). Other
 * records show access (`MembersStack`, `mode="access"`).
 *
 * @example
 * <RecordViewers people={viewers} footer={<Button variant="ghost" size="sm">Share</Button>} />
 */
export function RecordViewers(props: RecordViewersProps) {
  return <MembersStack {...props} mode="viewers" />;
}
