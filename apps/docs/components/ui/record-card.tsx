// @vegastack record-card@0.173.0 sha256-nFOyPFFStQ0acFrdxlnA+LBJXEAK+FxNsnpJOUB3+2I=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import { Ban, Link2 } from "lucide-react";
import { cn } from "@vegastack/design";

import { Skeleton } from "@/components/ui/skeleton";
import {
  StatusChip,
  type StatusChipProps,
} from "@/components/ui/status-picker";

/* ------------------------------------------------------------------------------------------------
 * RecordCard — a record as a card in a chat (L7): what an agent's AI SDK `data-resource` part
 * points at, and every record an agent created. The kind's icon on a tile, the title, one meta
 * line, the status as `StatusChip`, and the whole card opens the record. Two sizes: `default` for
 * a result that stands on its own, `compact` for a row of several.
 *
 * It never renders nothing. A record that was deleted, or that the reader cannot see, or whose
 * part arrived without a title, is the same card in its quiet unavailable state ("No longer
 * available", the kind's word, no link) — so the turn never loses a line silently.
 * ----------------------------------------------------------------------------------------------*/

export const recordCardVariants = cva(
  "group/record-card @container/record-card relative flex w-full max-w-md min-w-0 items-center rounded-card bg-surface text-sm text-foreground",
  {
    variants: {
      size: {
        default: "gap-3 p-3",
        compact: "gap-2 px-2 py-1.5",
      },
      interactive: {
        true: "transition-colors duration-quick state-layer",
        false: "",
      },
    },
    defaultVariants: { size: "default", interactive: false },
  },
);

/** The words the card shows. */
export interface RecordCardLabels {
  /** The unavailable state's title. @default "No longer available" */
  unavailable: string;
}

/** Props accepted by `RecordCard`. */
export interface RecordCardProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "title" | "children"
> {
  /** The record's title. Empty (`null`, `""`) shows the unavailable state. */
  title: React.ReactNode;
  /**
   * The kind's word ("Task", "Google Doc"): the meta line's lead, and the unavailable state's line.
   * @default undefined
   */
  kind?: string;
  /**
   * The kind's icon (16px, on a tile).
   * @default a link glyph
   */
  icon?: React.ReactNode;
  /**
   * One meta line after the kind ("J-12 · Due Fri", "#sales"). One line; it truncates. A `compact`
   * card narrower than 24rem hides it, so the title is not cut.
   * @default undefined
   */
  meta?: React.ReactNode;
  /**
   * The record's status: `StatusChip`, small and plain, at the card's end.
   * @default undefined
   */
  status?: StatusChipProps["status"] | null;
  /**
   * Where the card opens. The whole card is one link named by the title.
   * @default undefined
   */
  href?: string;
  /**
   * The link element — your router's `<Link />` — that `href` renders through, via Base UI
   * `render`.
   * @default an `<a>`
   */
  render?: useRender.RenderProp;
  /**
   * Opens the record instead of navigating (a peek). With `href`, a ⌘- or Ctrl-click still
   * follows the link.
   * @default undefined
   */
  onOpen?: () => void;
  /**
   * `default` — a 32px icon tile, the title over the meta line; `compact` — a 24px tile and one
   * line, the meta after the title.
   * @default "default"
   */
  size?: "default" | "compact";
  /**
   * `ready` draws the record; `loading` its skeleton; `unavailable` the quiet state for a record
   * that was deleted or that the reader cannot see.
   * @default "ready" — "unavailable" when `title` is empty
   */
  state?: "ready" | "loading" | "unavailable";
  /**
   * The words shown.
   * @default English
   */
  labels?: Partial<RecordCardLabels>;
}

/**
 * `RecordCard` — a record a chat points at or an agent made: kind icon, title, one meta line and
 * status; the whole card opens it. A deleted or unknown record shows a quiet unavailable state.
 *
 * @example
 * <RecordCard
 *   kind="Task"
 *   icon={<CircleCheck />}
 *   title="Send the Q3 pricing to Acme"
 *   meta="J-142 · Due Fri"
 *   status={{ group: "unstarted", label: "Todo" }}
 *   href="/tasks/J-142"
 *   render={<Link href="/tasks/J-142" />}
 * />
 * @example
 * <RecordCard kind="Google Doc" title={null} /> // "No longer available · Google Doc"
 */
export function RecordCard({
  title,
  kind,
  icon,
  meta,
  status,
  href,
  render,
  onOpen,
  size = "default",
  state: stateProp,
  labels: labelsProp,
  className,
  ...props
}: RecordCardProps) {
  const unavailableTitle = labelsProp?.unavailable ?? "No longer available";
  const empty = title == null || title === false || title === "";
  const state = stateProp ?? (empty ? "unavailable" : "ready");
  const ready = state === "ready";
  const opens = ready && (href !== undefined || onOpen !== undefined);
  const compact = size === "compact";

  const tile = (
    <span
      aria-hidden
      data-slot="record-card-icon"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-tile bg-muted text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        compact ? "size-6 [&_svg:not([class*='size-'])]:size-3.5" : "size-8",
      )}
    >
      {state === "unavailable" ? <Ban /> : (icon ?? <Link2 />)}
    </span>
  );

  // The title is the card's one control: a link (or a button for `onOpen` alone) whose box
  // covers the card, so a click anywhere opens it and assistive tech hears the title once.
  const link = useRender({
    defaultTagName: href !== undefined ? "a" : "button",
    render: opens ? render : undefined,
    props: mergeProps<"a">(
      {
        ...({ "data-slot": "record-card-title" } as React.ComponentProps<"a">),
        ...(href !== undefined
          ? { href }
          : ({ type: "button" } as React.ComponentProps<"a">)),
        onClick: onOpen
          ? (event: React.MouseEvent<HTMLAnchorElement>) => {
              if (
                href !== undefined &&
                (event.metaKey || event.ctrlKey || event.shiftKey)
              )
                return;
              event.preventDefault();
              onOpen();
            }
          : undefined,
        className:
          "min-h-6 min-w-0 truncate text-start leading-6 font-medium text-inherit no-underline after:absolute after:inset-0 after:rounded-card after:content-[''] hover:no-underline",
        children: title,
      },
      {},
    ),
  });

  const titleNode =
    state === "loading" ? (
      <Skeleton className="h-4 w-40" />
    ) : state === "unavailable" ? (
      <span className="min-w-0 truncate text-muted-foreground">
        {unavailableTitle}
      </span>
    ) : opens ? (
      link
    ) : (
      <span className="min-w-0 truncate font-medium">{title}</span>
    );

  const metaParts = [kind, state === "ready" ? meta : null].filter(
    (part) => part != null && part !== "",
  );
  const metaNode =
    state === "loading" ? (
      compact ? null : (
        <Skeleton className="h-3 w-24" />
      )
    ) : metaParts.length > 0 ? (
      <span
        data-slot="record-card-meta"
        className={cn(
          "min-w-0 truncate text-xs text-muted-foreground",
          // A compact card under 24rem keeps its title whole and lets the tile say the kind,
          // rather than cutting both to "Proj…".
          compact && "@max-sm/record-card:hidden",
        )}
      >
        {metaParts.map((part, index) => (
          <React.Fragment key={index}>
            {index > 0 ? " · " : null}
            {part}
          </React.Fragment>
        ))}
      </span>
    ) : null;

  return (
    <div
      data-slot="record-card"
      data-size={size}
      data-state={state}
      data-surface=""
      aria-busy={state === "loading" || undefined}
      className={cn(
        recordCardVariants({ size, interactive: opens }),
        // The title's link is the control; its focus tints the whole card (FOC-13).
        "has-[[data-slot=record-card-title]:focus-visible]:bg-accent/50",
        className,
      )}
      {...props}
    >
      {tile}
      <span
        className={cn(
          "flex min-w-0 flex-1",
          compact ? "items-baseline gap-2" : "flex-col gap-0.5",
        )}
      >
        {titleNode}
        {metaNode}
      </span>
      {status && ready ? (
        <StatusChip
          status={status}
          size="sm"
          className="relative z-10 shrink-0"
        />
      ) : null}
    </div>
  );
}
