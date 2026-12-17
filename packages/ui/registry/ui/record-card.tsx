// @vegastack record-card@0.176.0 sha256-p9OgDbe0u8rZs10k5u3TWprg4Wi1vJCUR3MdMNGEaFA=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import { Ban, Link2, Lock, Trash2 } from "lucide-react";
import { cn } from "@vegastack/design";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  StatusChip,
  type StatusChipProps,
} from "@/components/ui/status-picker";
import { mentionStateLabel, withoutIdentifying } from "@/lib/text-edit-grammar";

/* ------------------------------------------------------------------------------------------------
 * RecordCard — a record as a card in a chat (L7): what an agent's AI SDK `data-resource` part
 * points at, and every record an agent created. The kind's icon on a tile, the title, one meta
 * line, the status as `StatusChip`, and the whole card opens the record. Two sizes: `default` for
 * a result that stands on its own, `compact` for a row of several.
 *
 * A step's record says what the step did (A7): `verb` leads the meta line, "Created" or "Updated".
 * It keeps `InlineChip`'s states and words (API-59): `restricted` is "Restricted <kind>", muted,
 * with a lock, and never shows the record's title, key, meta, status or link — nor any `id`,
 * `title`, `aria-*` or `data-*` the caller put on it; `deleted` is "Deleted <kind>" for everyone;
 * `trashed` keeps the title muted with an "In Trash" tag and no link.
 *
 * It never renders nothing. A record whose part arrived without a title is the same card in its
 * quiet unavailable state ("No longer available", the kind's word, no link) — so the turn never
 * loses a line silently.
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
  /** The restricted state's title. @default "Restricted <kind>" */
  restricted: string;
  /** The deleted state's title. @default "Deleted <kind>" */
  deleted: string;
  /** The trashed state's tag. @default "In Trash" */
  inTrash: string;
  /** The `verb` words. @default "Created", "Updated" */
  created: string;
  /** @default "Updated" */
  updated: string;
}

/** Props accepted by `RecordCard`. */
export interface RecordCardProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "title" | "children"
> {
  /**
   * The record's title. Empty (`null`, `""`) shows the unavailable state. A `restricted` card
   * never shows it, so the host may pass what it has; on web the server sends none.
   */
  title: React.ReactNode;
  /**
   * What the step did to the record: "Created" or "Updated", leading the meta line (A7).
   * @default undefined
   */
  verb?: "created" | "updated";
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
   * `ready` draws the record; `loading` its skeleton; `restricted` the reader may not open it
   * ("Restricted task", a lock, nothing identifying); `deleted` it is gone ("Deleted task");
   * `trashed` it is in the Trash (the title muted, "In Trash", no link); `unavailable` the quiet
   * state for a record the part says nothing about.
   * @default "ready" — "unavailable" when `title` is empty
   */
  state?:
    "ready" | "loading" | "restricted" | "deleted" | "trashed" | "unavailable";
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
 * <RecordCard kind="Task" verb="created" title="Measure lobby ceiling" meta="#57" href="/tasks/57" />
 * @example
 * <RecordCard kind="Task" verb="updated" state="restricted" title={null} /> // "Restricted task · Updated"
 * @example
 * <RecordCard kind="Google Doc" title={null} /> // "No longer available · Google Doc"
 */
export function RecordCard({
  title,
  verb,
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
  // Restricted, deleted or unavailable: the record itself is not shown, only its kind's words.
  const hidden =
    state === "restricted" || state === "deleted" || state === "unavailable";
  const opens = ready && (href !== undefined || onOpen !== undefined);
  const compact = size === "compact";
  const noun = kind ?? "Item";
  const hiddenTitle =
    state === "restricted"
      ? (labelsProp?.restricted ?? mentionStateLabel(noun, "restricted", noun))
      : state === "deleted"
        ? (labelsProp?.deleted ?? mentionStateLabel(noun, "deleted", noun))
        : unavailableTitle;
  const verbWord =
    verb === "created"
      ? (labelsProp?.created ?? "Created")
      : verb === "updated"
        ? (labelsProp?.updated ?? "Updated")
        : null;

  const tile = (
    <span
      aria-hidden
      data-slot="record-card-icon"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-tile bg-muted text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        compact ? "size-6 [&_svg:not([class*='size-'])]:size-3.5" : "size-8",
      )}
    >
      {state === "restricted" ? (
        <Lock />
      ) : state === "trashed" ? (
        <Trash2 />
      ) : state === "unavailable" ? (
        <Ban />
      ) : (
        (icon ?? <Link2 />)
      )}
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
    ) : hidden ? (
      <span className="min-w-0 truncate text-muted-foreground">
        {hiddenTitle}
      </span>
    ) : state === "trashed" ? (
      <span className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 truncate text-muted-foreground">{title}</span>
        <Badge
          variant="outline"
          data-slot="record-card-trashed"
          className="shrink-0 font-normal text-muted-foreground"
        >
          {labelsProp?.inTrash ?? "In Trash"}
        </Badge>
      </span>
    ) : opens ? (
      link
    ) : (
      <span className="min-w-0 truncate font-medium">{title}</span>
    );

  // The verb leads; a hidden record's kind is already its title, and its meta never shows.
  const metaParts = [
    verbWord,
    state === "restricted" || state === "deleted" ? null : kind,
    state === "ready" || state === "trashed" ? meta : null,
  ].filter((part) => part != null && part !== "");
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

  // A record the reader may not see keeps none of the caller's identifying attributes either.
  const shownProps = state === "restricted" ? withoutIdentifying(props) : props;

  return (
    <div
      {...shownProps}
      data-slot="record-card"
      data-size={size}
      data-state={state}
      data-verb={verb}
      data-surface=""
      aria-busy={state === "loading" || undefined}
      className={cn(
        recordCardVariants({ size, interactive: opens }),
        // The title's link is the control; its focus tints the whole card (FOC-13).
        "has-[[data-slot=record-card-title]:focus-visible]:bg-accent/50",
        className,
      )}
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
