// @vegastack suggested@0.196.0 sha256-4lIi4nh0qK1grqbwRS1YSq0yhc9qDfhsSp23ZZQj4ps=

"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Lightbulb, X } from "lucide-react";
import { cn } from "@vegastack/design";

import type { AgentFaceSpec } from "@/components/ui/agent-face";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { Toggle } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ---
The Tasks board's own parts (decision 59, "Tasks keeps both groups"): what an agent proposes, and
what waits on you.

- `SuggestedCard` is a proposal, not a task yet: no fill and a dashed hairline, who proposed it, the
  title, where it came from and why, then the place with Start and Dismiss.
- `SuggestedRail` is the quiet lane those cards sit in, for the board's `leading` slot. It folds to a
  40px rail that reads "2 suggested" upwards. The host remembers the choice per person.
- `NeedsChip` is the board header's "Needs you · 2": a toggle. Pressed, the host fades every other
  card (`BoardCard faded`, `SuggestedCard faded`); the lanes never move.

Deliberately NOT done here: no data, no storage and no toast. Start and Dismiss are the host's.
--- */

/** Props accepted by `SuggestedCard`. */
export interface SuggestedCardProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "title"
> {
  /** The agent that proposed it: its name and, when you have it, its face. */
  by: { name: string; face?: AgentFaceSpec | null };
  /** The proposed task's title, on two lines at most. */
  title: string;
  /**
   * Where it came from and why, on two lines at most ("Orchid site walk · Sara asked for them by
   * Friday").
   * @default undefined
   */
  reason?: React.ReactNode;
  /** The place it will go to when started: a mark and a name. @default undefined */
  place?: React.ReactNode;
  /** Makes it a task. */
  onStart: () => void;
  /** Takes the suggestion away. */
  onDismiss: () => void;
  /**
   * The press in flight: both controls wait, and Start shows its loader.
   * @default undefined
   */
  pending?: "start" | "dismiss";
  /**
   * Quieten the card to 35% while "Needs you" is pressed; its controls stop taking input.
   * @default false
   */
  faded?: boolean;
}

/**
 * `SuggestedCard` — a task an agent proposes, in the board's Suggested lane.
 *
 * @example
 * <SuggestedCard
 *   by={{ name: "Meeting notes" }}
 *   title="Send Orchid the drawing comments from the site walk"
 *   reason="Orchid site walk · Sara asked for them by Friday"
 *   place="Design"
 *   onStart={start}
 *   onDismiss={dismiss}
 * />
 */
export function SuggestedCard({
  by,
  title,
  reason,
  place,
  onStart,
  onDismiss,
  pending,
  faded = false,
  className,
  ...props
}: SuggestedCardProps) {
  const titleId = React.useId();
  const busy = pending !== undefined;
  return (
    <div
      role="group"
      aria-labelledby={titleId}
      aria-busy={busy || undefined}
      data-slot="suggested-card"
      data-faded={faded ? "" : undefined}
      inert={faded || undefined}
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-block border border-dashed border-foreground/16 px-3 pt-2.5 pb-2 text-start transition-opacity duration-quick ease-standard",
        faded && "opacity-35",
        className,
      )}
      {...props}
    >
      <span
        data-slot="suggested-card-by"
        className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground"
      >
        <PersonAvatar
          person={{ name: by.name, face: by.face, kind: "agent" }}
          size="2xs"
          aria-hidden
        />
        <span className="truncate font-medium">{by.name}</span>
      </span>
      <span
        id={titleId}
        data-slot="suggested-card-title"
        className="line-clamp-2 text-sm leading-5 font-medium text-pretty break-words text-foreground/90"
      >
        {title}
      </span>
      {reason != null ? (
        <span
          data-slot="suggested-card-reason"
          className="line-clamp-2 text-xs text-pretty text-muted-foreground"
        >
          {reason}
        </span>
      ) : null}
      <span className="mt-1 flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
        <span
          data-slot="suggested-card-place"
          className="flex min-w-0 flex-1 items-center gap-1.5 [&>span]:truncate [&>svg]:shrink-0"
        >
          {typeof place === "string" ? <span>{place}</span> : place}
        </span>
        <span className="flex shrink-0 items-center gap-0.5">
          <Button
            size="xs"
            variant="secondary"
            shape="pill"
            aria-describedby={titleId}
            loading={pending === "start"}
            disabled={busy}
            onClick={onStart}
          >
            Start
          </Button>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  size="icon-xs"
                  variant="ghost"
                  aria-label="Dismiss"
                  aria-describedby={titleId}
                  disabled={busy}
                  onClick={onDismiss}
                  className="text-muted-foreground"
                />
              }
            >
              <X aria-hidden />
            </TooltipTrigger>
            <TooltipContent>Dismiss</TooltipContent>
          </Tooltip>
        </span>
      </span>
    </div>
  );
}

/** Props accepted by `SuggestedRail`. */
export interface SuggestedRailProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "ref"
> {
  /** How many suggestions there are. At 0 nothing is drawn. */
  count: number;
  /** Open shows the lane with its cards; closed, the slim rail. */
  open: boolean;
  /** Called with the next state when the lane is folded or opened. */
  onOpenChange: (open: boolean) => void;
  /** The `SuggestedCard`s. @default undefined */
  children?: React.ReactNode;
}

/**
 * `SuggestedRail` — the board's Suggested lane: a quiet lane of `SuggestedCard`s that folds to a
 * slim rail saying how many wait. Pass it as the `Board`'s `leading`; the board narrows the slot
 * while it is folded. Keyboard focus follows the fold: from the lane's button to the rail and back.
 *
 * @example
 * <Board
 *   leading={
 *     <SuggestedRail count={suggested.length} open={open} onOpenChange={setOpen}>
 *       {suggested.map((s) => <SuggestedCard key={s.id} {...s} onStart={…} onDismiss={…} />)}
 *     </SuggestedRail>
 *   }
 *   …
 * />
 */
export function SuggestedRail({
  count,
  open,
  onOpenChange,
  children,
  className,
  ...props
}: SuggestedRailProps) {
  const control = React.useRef<HTMLButtonElement>(null);
  // Only a press here moves focus: the pressed button leaves the page with the shape it folds.
  const pressed = React.useRef(false);
  React.useLayoutEffect(() => {
    if (!pressed.current) return;
    pressed.current = false;
    control.current?.focus();
  }, [open]);
  const toggle = () => {
    pressed.current = true;
    onOpenChange(!open);
  };
  if (count <= 0) return null;
  if (!open)
    return (
      <div
        data-slot="suggested-rail"
        // Beside the lanes' cards: the rail starts under their 32px heads.
        className={cn("flex h-full min-h-70 w-10 flex-col pt-9", className)}
        {...props}
      >
        <Button
          ref={control}
          variant="ghost"
          aria-expanded={false}
          aria-label={`Show ${count} suggested`}
          onClick={toggle}
          className="h-auto min-h-0 w-full flex-1 flex-col justify-start gap-2.5 rounded-block border-dashed border-foreground/16 px-0 py-2 text-small text-muted-foreground"
        >
          <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
          <Lightbulb aria-hidden className="size-4" strokeWidth={1.8} />
          <span
            aria-hidden
            className="rotate-180 whitespace-nowrap tabular-nums [writing-mode:vertical-rl]"
          >
            {count} suggested
          </span>
        </Button>
      </div>
    );
  return (
    // Drawn as a `BoardLane quiet`, written here so a page that shows only the chip never loads the
    // board's drag code.
    <section
      data-slot="suggested-lane"
      aria-label={`Suggested, ${count} ${count === 1 ? "card" : "cards"}`}
      className={cn("flex w-full min-w-0 flex-col", className)}
      {...props}
    >
      <header className="flex h-8 min-w-0 shrink-0 items-center gap-2 px-1 text-small text-muted-foreground">
        <Lightbulb aria-hidden className="size-4 shrink-0" strokeWidth={1.8} />
        <span className="min-w-0 truncate font-medium">Suggested</span>
        <span aria-hidden className="tabular-nums">
          {count}
        </span>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                ref={control}
                size="icon-xs"
                variant="ghost"
                aria-expanded
                aria-label="Collapse Suggested"
                onClick={toggle}
                className="ms-auto text-muted-foreground"
              />
            }
          >
            <ChevronLeft aria-hidden className="rtl:rotate-180" />
          </TooltipTrigger>
          <TooltipContent>Collapse</TooltipContent>
        </Tooltip>
      </header>
      <div className="mt-1 flex min-w-0 flex-col gap-2">{children}</div>
    </section>
  );
}

/** Props accepted by `NeedsChip`. */
export interface NeedsChipProps extends Omit<
  React.ComponentProps<typeof Toggle>,
  "children" | "size" | "variant" | "pressed" | "onPressedChange"
> {
  /** How many cards need you. At 0 the chip shows only while it is pressed, so it can be cleared. */
  count: number;
  /** Pressed: the rest of the board is quiet. */
  pressed: boolean;
  /** Called with the next state. */
  onPressedChange: (pressed: boolean) => void;
}

/**
 * `NeedsChip` — the board header's "Needs you · 2" toggle. Pressed, it takes the amber wash and a ✕,
 * and the host fades the cards that don't need you.
 *
 * @example
 * <NeedsChip count={2} pressed={only} onPressedChange={setOnly} />
 */
export function NeedsChip({
  count,
  pressed,
  onPressedChange,
  className,
  ...props
}: NeedsChipProps) {
  if (count <= 0 && !pressed) return null;
  return (
    <Toggle
      data-slot="needs-chip"
      size="sm"
      variant="outline"
      pressed={pressed}
      onPressedChange={(next) => onPressedChange(next)}
      className={cn(
        "shrink-0 gap-1.5 rounded-capsule border-foreground/12 text-small text-foreground/80 hit-slop aria-pressed:border-transparent aria-pressed:bg-tag-orange/16 aria-pressed:text-tag-orange-text aria-pressed:hover:text-tag-orange-text",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-tag-orange" />
      <span>
        Needs you{" "}
        <span
          className={cn(
            "font-normal tabular-nums",
            pressed ? "opacity-80" : "text-muted-foreground",
          )}
        >
          <span aria-hidden>· </span>
          {count}
        </span>
      </span>
      {pressed ? (
        <X aria-hidden data-icon="inline-end" className="text-current" />
      ) : null}
    </Toggle>
  );
}
