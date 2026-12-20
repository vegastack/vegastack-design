// @vegastack empty-hero@0.183.0 sha256-E5tKvBS2rvptewD3o/Q4aIPSsUIuxvUPthN/brDUCew=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";

/* ---
`EmptyHero` is tier 1 of the empty states (L8, API-50): a whole view with nothing in it yet — no
tasks, no chats, no pages. It is the one place an empty state gets a moment of its own: the canvas
takes the grain (COL-31), a dot-matrix mark draws the thing in the machine's voice (Geist Pixel's
idiom, TYP-22), a Geist Sans headline names it (18/600; R3, Regent operator 15-12-2026: serif is
for Library documents only, never an empty state), one sentence says what goes here, and there is one primary action. Where it helps, a few one-tap `starters` (an agent prompt, a
template) sit under it.

It arrives once, quietly — the mark, the headline and the rest rise in a short stagger (MOT-16) — and
then holds still. Nothing loops. Reduced motion shows it at rest.

Every other tier (a panel, a value, no matches, couldn't load) stays the quiet `Empty`.
--- */

/** The built-in dot-matrix marks. */
export type EmptyHeroMarkName =
  | "tasks"
  | "chats"
  | "pages"
  | "files"
  | "agents"
  | "people"
  | "search"
  | "inbox"
  | "done";

/** 11 × 11 dot matrices: `#` lit, `.` unlit. */
const MARKS: Record<EmptyHeroMarkName, readonly string[]> = {
  tasks: [
    ".#########.",
    "#.........#",
    "#.........#",
    "#.......#.#",
    "#......##.#",
    "#.#...##..#",
    "#.##.##...#",
    "#..###....#",
    "#...#.....#",
    "#.........#",
    ".#########.",
  ],
  chats: [
    "...........",
    ".#########.",
    "#.........#",
    "#.........#",
    "#..#.#.#..#",
    "#.........#",
    "#.........#",
    ".###.#####.",
    "...#.#.....",
    "...##......",
    "...........",
  ],
  pages: [
    ".######....",
    ".#....##...",
    ".#....#.#..",
    ".#....####.",
    ".#.......#.",
    ".#.####..#.",
    ".#.......#.",
    ".#.#####.#.",
    ".#.......#.",
    ".#.###...#.",
    ".#########.",
  ],
  files: [
    "...........",
    "####.......",
    "#...#......",
    "#....######",
    "#.........#",
    "###########",
    "#.........#",
    "#.........#",
    "#.........#",
    "###########",
    "...........",
  ],
  agents: [
    ".....#.....",
    ".....#.....",
    ".#########.",
    "#.........#",
    "#..##.##..#",
    "#..##.##..#",
    "#.........#",
    "#...###...#",
    "#.........#",
    ".#########.",
    "...........",
  ],
  people: [
    "....###....",
    "...#...#...",
    "...#...#...",
    "...#...#...",
    "....###....",
    "...........",
    "..#######..",
    ".#.......#.",
    "#.........#",
    "#.........#",
    "###########",
  ],
  inbox: [
    "...........",
    ".#########.",
    "#.........#",
    "#.........#",
    "#.........#",
    "###.....###",
    "#..#...#..#",
    "#...###...#",
    "#.........#",
    ".#########.",
    "...........",
  ],
  done: [
    "...#####...",
    ".##.....##.",
    ".#.......#.",
    "#.........#",
    "#.......#.#",
    "#..#...#..#",
    "#...#.#...#",
    "#....#....#",
    ".#.......#.",
    ".##.....##.",
    "...#####...",
  ],
  search: [
    "..#####....",
    ".#.....#...",
    "#.......#..",
    "#.......#..",
    "#.......#..",
    "#.......#..",
    ".#.....#...",
    "..#####.#..",
    "........##.",
    ".........##",
    "..........#",
  ],
};

/** Props accepted by `EmptyHeroMark`. */
export interface EmptyHeroMarkProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** Which mark to draw. */
  mark: EmptyHeroMarkName;
  /**
   * `default` — the hero's mark, 6px dots on a 4px gap (106px). `sm` — a tier-2 empty's mark (a
   * tab, a panel, a section), the same matrix at half the scale (53px).
   * @default "default"
   */
  size?: "default" | "sm";
  /**
   * The lit dots draw themselves in once, row by row (about 300ms), as the mark mounts. Pair it
   * with a first-view-ever check (`EmptyHero`'s `drawIn`), or a tier-2 empty's first show; never
   * on every visit. Reduced motion shows the mark at rest. @default false
   */
  draw?: boolean;
}

/**
 * `EmptyHeroMark` — one of `EmptyHero`'s dot-matrix marks on its own (decorative): 11 × 11 dots, the
 * lit ones in ink, the rest a faint grid.
 *
 * @deprecated Use `Empty` with `art` (an illustration of the sketch set). Retired in R2 (DS-2.24).
 * @example
 * <EmptyHeroMark mark="tasks" />
 * <EmptyHeroMark mark="inbox" size="sm" draw />
 */
export function EmptyHeroMark({
  mark,
  size = "default",
  draw = false,
  className,
  ...props
}: EmptyHeroMarkProps) {
  const rows = MARKS[mark];
  return (
    <div
      aria-hidden
      data-slot="empty-hero-mark"
      data-mark={mark}
      data-size={size}
      data-draw={draw ? "" : undefined}
      className={cn(
        "grid w-fit grid-cols-11 gap-1 data-[size=sm]:gap-0.5 data-[size=sm]:*:size-0.75",
        className,
      )}
      {...props}
    >
      {rows.flatMap((row, y) =>
        Array.from(row).map((dot, x) => (
          <span
            key={`${y}-${x}`}
            data-lit={dot === "#" ? "" : undefined}
            className={cn(
              "size-1.5 rounded-full bg-foreground/8 data-lit:bg-foreground/85",
              draw &&
                dot === "#" &&
                "animate-in duration-quick ease-enter fill-mode-both fade-in-0 zoom-in-50",
            )}
            // Row by row, a third of a loader frame apart: the whole mark in about 300ms.
            style={
              draw && dot === "#"
                ? {
                    animationDelay: `calc(var(--duration-loader-frame) * ${y} / 3)`,
                  }
                : undefined
            }
          />
        )),
      )}
    </div>
  );
}

/** A one-tap starter under the action: an agent prompt or a template. */
export interface EmptyHeroStarter {
  /** Stable id. */
  id: string;
  /** What it starts, short ("Plan my week"). */
  label: string;
  /**
   * A 16px icon.
   * @default undefined
   */
  icon?: React.ReactNode;
  /** Starts it. */
  onSelect: () => void;
}

/** Props accepted by `EmptyHero`. */
export interface EmptyHeroProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "title" | "children"
> {
  /** The headline, in Geist Sans 18/600: "No tasks yet". */
  title: React.ReactNode;
  /**
   * One sentence on what goes here and why it is worth starting.
   * @default undefined
   */
  description?: React.ReactNode;
  /**
   * The mark: a built-in dot-matrix mark of the thing, or your own node (a `font-pixel` line, an
   * illustration). `null` for none.
   * @default undefined
   */
  mark?: EmptyHeroMarkName | React.ReactNode;
  /**
   * The one primary action — usually the page's `NewButton`.
   * @default undefined
   */
  action?: React.ReactNode;
  /**
   * A few one-tap starters under the action (at most four).
   * @default undefined
   */
  starters?: readonly EmptyHeroStarter[];
  /**
   * The starters' group name.
   * @default "Start with"
   */
  startersLabel?: string;
  /**
   * The headline's element, for the page outline.
   * @default "h2"
   */
  headingLevel?: "h1" | "h2" | "h3";
  /**
   * The built-in mark draws itself in on the person's first view ever, and never again: `seen`
   * reads, and `markSeen` writes, the app's per-person store under `storageKey` (a user
   * preference, not this browser). Until it has read, the mark waits hidden; seen, it is simply
   * there. @default undefined
   */
  drawIn?: {
    storageKey: string;
    seen: (storageKey: string) => boolean;
    markSeen: (storageKey: string) => void;
  };
}

/** The built-in mark, drawn in on the first view ever (see `EmptyHero`'s `drawIn`). */
function FirstViewMark({
  mark,
  drawIn,
}: {
  mark: EmptyHeroMarkName;
  drawIn: NonNullable<EmptyHeroProps["drawIn"]>;
}) {
  const [phase, setPhase] = React.useState<"reading" | "draw" | "rest">(
    "reading",
  );
  const { storageKey, seen, markSeen } = drawIn;
  React.useEffect(() => {
    if (seen(storageKey)) setPhase("rest");
    else {
      setPhase("draw");
      markSeen(storageKey);
    }
    // Once per mount: the store is read on arrival only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);
  return (
    <EmptyHeroMark
      mark={mark}
      draw={phase === "draw"}
      className={cn("mb-2", phase === "reading" && "invisible")}
    />
  );
}

/**
 * `EmptyHero` — the immersive tier-1 empty state: grain canvas, a dot-matrix mark, a sans headline,
 * one sentence, one primary action and optional starters, arriving once in a quiet stagger.
 *
 * @deprecated Use `<Empty tier="hero" art="sketch-tasks" title=… description=… action=… />`.
 * Retired in R2 (DS-2.24).
 * @example
 * <EmptyHero
 *   mark="tasks"
 *   title="No tasks yet"
 *   description="Tasks you create or that agents hand you land here."
 *   action={<NewButton thing="task" onClick={createTask} />}
 *   starters={[{ id: "week", label: "Plan my week", onSelect: () => ask("Plan my week") }]}
 * />
 */
export function EmptyHero({
  title,
  description,
  mark,
  action,
  starters,
  startersLabel = "Start with",
  headingLevel: Heading = "h2",
  drawIn,
  className,
  ...props
}: EmptyHeroProps) {
  const markNode =
    typeof mark === "string" && mark in MARKS ? (
      drawIn ? (
        <FirstViewMark mark={mark as EmptyHeroMarkName} drawIn={drawIn} />
      ) : (
        <EmptyHeroMark mark={mark as EmptyHeroMarkName} className="mb-2" />
      )
    ) : (
      (mark as React.ReactNode)
    );
  return (
    <section
      data-slot="empty-hero"
      className={cn(
        "surface-grain flex w-full min-w-0 flex-1 flex-col items-center justify-center rounded-card bg-canvas px-6 py-16 text-center max-md:py-12",
        // The default 3.5% grain is lost on the light canvas (multiply on near-white) and faint
        // on the dark one; the hero is the grain's showcase moment (COL-31), so it reads stronger
        // here only (its own data-slot outranks the utility's default). Text sits above it.
        "data-[slot=empty-hero]:[--grain-opacity:0.16] dark:data-[slot=empty-hero]:[--grain-opacity:0.1]",
        className,
      )}
      {...props}
    >
      <div className="motion-stagger flex max-w-md flex-col items-center gap-3">
        {markNode != null ? (
          <div data-slot="empty-hero-media">{markNode}</div>
        ) : null}
        <Heading
          data-slot="empty-hero-title"
          className="font-heading text-lg font-semibold text-balance text-foreground"
        >
          {title}
        </Heading>
        {description ? (
          <p
            data-slot="empty-hero-description"
            className="text-sm text-muted-foreground"
          >
            {description}
          </p>
        ) : null}
        {action ? (
          <div
            data-slot="empty-hero-action"
            className="mt-3 flex justify-center"
          >
            {action}
          </div>
        ) : null}
        {starters && starters.length > 0 ? (
          <div
            role="group"
            aria-label={startersLabel}
            data-slot="empty-hero-starters"
            className="mt-2 flex flex-wrap justify-center gap-2"
          >
            {starters.slice(0, 4).map((starter) => (
              <Button
                key={starter.id}
                variant="secondary"
                size="sm"
                shape="pill"
                data-slot="empty-hero-starter"
                onClick={starter.onSelect}
              >
                {starter.icon}
                {starter.label}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
