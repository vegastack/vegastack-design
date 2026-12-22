// @vegastack place-card@0.183.0 sha256-LRsg5mIbfVP+Mp+nTk8Li5TZkTGJVqn6Gs7bMjkCykI=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "@vegastack/design";
import { Check, Lock } from "lucide-react";

import type { IconValue } from "@/lib/icon-data";
import type { AvatarHue } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { TagHue } from "@/components/ui/icon-tile";
import { ItemTrailing } from "@/components/ui/item";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { PlaceIcon } from "@/components/ui/place-icon";
import { ProjectRing } from "@/components/ui/project-ring";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusGlyph } from "@/components/ui/status-glyph";
import { toast, UndoToast } from "@/components/ui/toast";
import { TruncatedText } from "@/components/ui/truncated-text";

/* ------------------------------------------------------------------------------------------------
 * PlaceCard — a space, as a card (decision 84): a wash of its hue with a little grain at the top, its
 * mark, its name, two lines about it, one quiet line of its active projects, then who is in it and
 * when it last moved. The ⋯ takes the time's place (API-66); a space you can join shows Join there
 * instead, which joins at once with Undo. On hover the card's fill deepens; nothing in it moves.
 * ----------------------------------------------------------------------------------------------*/

/** One of a place's active projects, as its card draws it. */
export interface PlaceCardProject {
  /** A stable key. */
  id: string;
  /** The project's name, said when it is the only one. */
  name: string;
  /** Tasks closed. @default 0 */
  done?: number;
  /** All its tasks. @default 0 */
  total?: number;
  /** The project's hue. @default "blue" */
  hue?: TagHue;
  /** A paused project's ring is dashed. @default false */
  paused?: boolean;
}

/** The space a `PlaceCard` shows. */
export interface PlaceCardPlace {
  /** The name; the card's one link when `href` is set. */
  name: string;
  /** Where the card goes. @default undefined */
  href?: string;
  /** Its icon; an emoji shows as its nearest icon (ICO-12). @default the space icon */
  icon?: IconValue | null;
  /** Its hue: the mark's and the wash's. None is neutral. @default undefined */
  hue?: AvatarHue | null;
  /** `private` shows a lock after the name; `personal` (My space) reads "Just you". @default "open" */
  access?: "open" | "private" | "personal";
  /** What it is for; two lines at most. @default undefined */
  description?: React.ReactNode;
  /** Who is in it; the first three show as faces. @default [] */
  members?: readonly Pick<Person, "id" | "name" | "image" | "hue">[];
  /** How many people are in it. @default members.length */
  memberCount?: number;
  /** Its active projects; up to three rings, then the one name or the count. @default [] */
  projects?: readonly PlaceCardProject[];
  /** How many active projects it has, when `projects` holds only the first few. @default projects.length */
  projectCount?: number;
}

/** Props accepted by `PlaceCard`. */
export interface PlaceCardProps extends Omit<
  React.ComponentPropsWithRef<"article">,
  "children"
> {
  /** The space. */
  place: PlaceCardPlace;
  /** The link element to render instead of `<a>` (a router `Link`). @default undefined */
  linkRender?: React.ReactElement<Record<string, unknown>>;
  /** How many things here wait on the reader: "3 need you", level with the mark. Hidden at 0. @default 0 */
  needsYou?: number;
  /** When it last moved (a `RelativeTime`), at the end of the last line. @default undefined */
  time?: React.ReactNode;
  /** The ⋯ menu's trigger; it takes the time's place on hover and focus, on a long press on touch. @default undefined */
  action?: React.ReactNode;
  /**
   * Join it: the last line ends in Join, which reads "Joined" at once while this runs. A rejection
   * puts Join back and says so. @default undefined
   */
  onJoin?: () => void | Promise<void>;
  /** Leave it again: the toast after a join offers Undo, once the join has settled. @default undefined */
  onUndo?: () => void | Promise<void>;
  /** Already joined; a new value replaces the card's own after a press. @default false */
  joined?: boolean;
  /** The element the name renders in, continuing the page's outline. @default "h3" */
  titleAs?: "h2" | "h3" | "h4" | "p";
}

/** The wash at the top, in each hue. Literal for Tailwind. */
const WASH: Record<AvatarHue, string> = {
  blue: "from-tag-blue-subtle",
  cyan: "from-tag-cyan-subtle",
  green: "from-tag-green-subtle",
  lime: "from-tag-lime-subtle",
  yellow: "from-tag-yellow-subtle",
  orange: "from-tag-orange-subtle",
  red: "from-tag-red-subtle",
  pink: "from-tag-pink-subtle",
  magenta: "from-tag-magenta-subtle",
  purple: "from-tag-purple-subtle",
};

const LINK_STRETCH =
  "min-w-0 truncate outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-['']";

/**
 * `PlaceCard` — a space's card: its wash and mark, name, two lines, its projects, its people and
 * when it last moved, with ⋯ or Join.
 *
 * @example
 * <PlaceCard
 *   place={{
 *     name: "Sales",
 *     href: "/spaces/sales",
 *     icon: { kind: "icon", name: "handshake" },
 *     hue: "orange",
 *     description: "Deals, quotes and the accounts we look after.",
 *     members,
 *     memberCount: 9,
 *     projects,
 *   }}
 *   time={<RelativeTime date={space.activeAt} />}
 *   action={<SpaceMenu space={space} />}
 * />
 *
 * @example
 * <PlaceCard place={space} onJoin={() => join(space.id)} onUndo={() => leave(space.id)} />
 */
export function PlaceCard({
  place,
  linkRender,
  needsYou = 0,
  time,
  action,
  onJoin,
  onUndo,
  joined: joinedProp = false,
  titleAs: TitleTag = "h3",
  className,
  ...props
}: PlaceCardProps) {
  const {
    name,
    href,
    icon,
    hue,
    access = "open",
    description,
    members = [],
    projects = [],
  } = place;
  const personal = access === "personal";
  const people = place.memberCount ?? members.length;
  const projectCount = place.projectCount ?? projects.length;
  const { joined, join } = useJoin({
    name,
    joined: joinedProp,
    onJoin: onJoin ?? noop,
    onUndo,
  });

  let title: React.ReactNode = (
    <TruncatedText className="min-w-0">{name}</TruncatedText>
  );
  if (href !== undefined) {
    const linkProps = {
      href,
      "data-slot": "place-card-link",
      className: LINK_STRETCH,
      // The link covers the card, so a pointer meets the link, never the words in it.
      title: name,
      children: name,
    };
    title = linkRender ? (
      React.cloneElement(
        linkRender,
        mergeProps(linkRender.props as object, linkProps) as object,
      )
    ) : (
      <a {...linkProps} />
    );
  }

  return (
    <Card
      render={<article />}
      data-slot="place-card"
      data-access={access}
      data-interactive={href !== undefined ? "" : undefined}
      className={cn(
        // `group/item` is what `ItemTrailing`'s swap and long press read.
        "group/item relative isolate flex min-h-47 min-w-0 flex-col gap-0 py-0",
        // MOT-20: a background fill on hover, nothing else.
        href !== undefined &&
          "state-layer has-[[data-slot=place-card-link]:focus-visible]:layer-focus",
        className,
      )}
      {...(props as React.ComponentProps<"div">)}
    >
      <span
        aria-hidden
        data-slot="place-card-wash"
        className="pointer-events-none absolute inset-x-0 top-0 -z-1 h-26 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      >
        <span
          className={cn(
            "surface-grain block size-full bg-linear-to-b to-transparent dark:opacity-70",
            hue && !personal ? WASH[hue] : "from-muted",
          )}
        />
      </span>
      <div className="flex min-w-0 items-start justify-between gap-3 px-4 pt-4">
        <PlaceIcon
          kind="space"
          icon={icon}
          hue={hue}
          access={access}
          size="lg"
        />
        {needsYou > 0 ? (
          <span
            data-slot="place-card-needs-you"
            className="flex min-w-0 items-center gap-1 pt-1 text-xs font-medium"
          >
            <StatusGlyph status="needs-you" size={14} label={null} />
            <span className="truncate tabular-nums">
              {needsYou} {needsYou === 1 ? "needs" : "need"} you
            </span>
          </span>
        ) : null}
      </div>
      <TitleTag
        data-slot="place-card-title"
        className="flex min-w-0 items-center gap-1.5 px-4 pt-3.5 text-sm font-medium"
      >
        {title}
        {access === "private" ? (
          <Lock
            role="img"
            aria-label="Private"
            className="size-3.5 shrink-0 text-muted-foreground"
          />
        ) : null}
      </TitleTag>
      {description != null && description !== "" ? (
        <p
          data-slot="place-card-description"
          title={typeof description === "string" ? description : undefined}
          className="mx-4 mt-1 line-clamp-2 text-small wrap-anywhere text-muted-foreground"
        >
          {description}
        </p>
      ) : null}
      {projectCount > 0 ? (
        <div
          data-slot="place-card-projects"
          className="flex min-w-0 items-center gap-2 px-4 pt-2.5 text-small text-muted-foreground"
        >
          {projects.length > 0 ? (
            <span aria-hidden className="flex shrink-0 items-center gap-0.5">
              {projects.slice(0, 3).map((project) => (
                <ProjectRing
                  key={project.id}
                  done={project.done}
                  total={project.total}
                  hue={project.hue}
                  paused={project.paused}
                  size={14}
                  label={null}
                />
              ))}
            </span>
          ) : null}
          <TruncatedText className="min-w-0">
            {projectCount === 1 && projects[0]
              ? projects[0].name
              : `${projectCount} ${projectCount === 1 ? "project" : "projects"}`}
          </TruncatedText>
        </div>
      ) : null}
      <div
        data-slot="place-card-footer"
        className="mt-auto flex h-12 min-w-0 items-center gap-2 px-4"
      >
        {members.length > 0 ? (
          <span aria-hidden className="flex shrink-0 -space-x-1">
            {members.slice(0, 3).map((member, i) => (
              <PersonAvatar
                key={member.id ?? i}
                person={member}
                size="xs"
                className="border-2 border-surface"
              />
            ))}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 truncate text-small text-muted-foreground tabular-nums">
          {personal
            ? "Just you"
            : `${people} ${people === 1 ? "person" : "people"}`}
        </span>
        {onJoin ? (
          <span className="relative z-10 flex shrink-0 items-center">
            {/* One button through the join, so a keyboard's focus stays where it was. */}
            <Button
              data-slot="place-card-join"
              data-joined={joined ? "" : undefined}
              variant={joined ? "ghost" : "secondary"}
              size="sm"
              aria-disabled={joined || undefined}
              aria-label={joined ? `Joined ${name}` : `Join ${name}`}
              onClick={join}
              className={cn(
                joined &&
                  "-me-2 cursor-default text-muted-foreground aria-disabled:opacity-100",
              )}
            >
              {joined ? <Check aria-hidden className="text-check" /> : null}
              {joined ? "Joined" : "Join"}
            </Button>
          </span>
        ) : time != null || action ? (
          <ItemTrailing
            swap={time != null}
            action={action}
            className="relative z-10 h-7"
          >
            {time}
          </ItemTrailing>
        ) : null}
      </div>
    </Card>
  );
}

const noop = () => {};

/**
 * `PlaceCardSkeleton` — a space card's placeholder in its shape. Hidden from assistive technology.
 *
 * @example <PlaceCardSkeleton />
 */
export function PlaceCardSkeleton({ className }: { className?: string }) {
  return (
    <Card
      aria-hidden
      data-slot="place-card-skeleton"
      className={cn("min-h-47 min-w-0 gap-0 p-4", className)}
    >
      <Skeleton className="size-10 rounded-tile" />
      <Skeleton className="mt-4 h-4 w-1/2" />
      <Skeleton className="mt-2.5 h-3 w-5/6" />
      <span className="mt-auto flex items-center gap-2 pt-3">
        <Skeleton className="size-5 rounded-full" />
        <Skeleton className="h-3 w-16" />
      </span>
    </Card>
  );
}

/** What `useJoin` needs to join a place and take it back. */
export interface UseJoinOptions {
  /** The place's name, for the toasts. */
  name: string;
  /** Whether the reader is in it now. */
  joined: boolean;
  /** Join it. Runs behind the answer; a rejection takes it back. */
  onJoin: () => void | Promise<void>;
  /** Leave it again; with it the toast offers Undo. @default undefined */
  onUndo?: () => void | Promise<void>;
  /** The toast's words. @default { join: "Join", joined: "Joined" } */
  words?: { join: string; joined: string };
}

const JOIN_WORDS = { join: "Join", joined: "Joined" };

/**
 * `useJoin` — joining at once (L36): `joined` flips on the press, `onJoin` runs behind it, and with
 * `onUndo` an Undo toast takes it back, only after the join has settled. A press while one is in
 * flight does nothing, a failure puts the answer back and says so, and a new `joined` from the
 * host always wins.
 *
 * @example
 * const { joined, join } = useJoin({ name, joined: space.joined, onJoin, onUndo });
 */
export function useJoin({
  name,
  joined: joinedProp,
  onJoin,
  onUndo,
  words = JOIN_WORDS,
}: UseJoinOptions): { joined: boolean; join: () => void } {
  // The answer after a press, kept until the host's `joined` changes: a new value from the host
  // always wins, so nothing shows a membership it was told is gone.
  const [seen, setSeen] = React.useState(joinedProp);
  const [own, show] = React.useState<boolean | null>(null);
  if (seen !== joinedProp) {
    setSeen(joinedProp);
    show(null);
  }
  const joined = own ?? joinedProp;
  // Which `joined` from the parent a press started under: when a new one arrives while a join or
  // its undo is in flight, that answer is authoritative, so a late failure never reverts past it.
  const epoch = React.useRef(0);
  React.useLayoutEffect(() => {
    epoch.current++;
  }, [joinedProp]);
  const settle = (at: number, value: boolean) => {
    if (epoch.current === at) show(value);
  };
  // One step at a time: a join, then its undo, each settled before the next press counts.
  const step = React.useRef<Promise<unknown> | null>(null);
  const track = (work: Promise<unknown>) => {
    step.current = work;
    void work.finally(() => {
      if (step.current === work) step.current = null;
    });
  };

  const join = () => {
    // Once per press: a press while a join (or its undo) is in flight does nothing.
    if (step.current || joined) return;
    const at = epoch.current;
    show(true);
    const title = `${words.joined} ${name}`;
    let joining: Promise<boolean> = Promise.resolve(false);
    const id = toast.add(
      onUndo
        ? UndoToast({
            title,
            onUndo: () => {
              const undoAt = epoch.current;
              show(false);
              // The leave waits for the join it reverses; a failed join has nothing to undo.
              track(
                joining
                  .then(async (done) => {
                    if (done) await onUndo();
                  })
                  .catch(() => {
                    settle(undoAt, true);
                    toast.add({
                      title: "Couldn't undo",
                      description: "Nothing changed. Try again in a moment.",
                      type: "error",
                    });
                  }),
              );
            },
          })
        : { title },
    );
    joining = (async () => {
      try {
        await onJoin();
        return true;
      } catch {
        settle(at, false);
        toast.close(id);
        toast.add({
          title: `Couldn't ${words.join.toLowerCase()} ${name}`,
          description: "Nothing changed. Try again in a moment.",
          type: "error",
        });
        return false;
      }
    })();
    track(joining);
  };

  return { joined, join };
}
