// @vegastack activity-item@0.249.0 sha256-pgecJ5zeoN8qlbKa41BiqKWqc8pOWi8wuUqB17HDxTM=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  ActivityKindIcon,
  type TouchpointKind,
} from "@/components/ui/activity-feed";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconTile, type TagHue } from "@/components/ui/icon-tile";
import { RelativeTime } from "@/components/ui/relative-time";
import { Skeleton } from "@/components/ui/skeleton";
import { TruncatedText } from "@/components/ui/truncated-text";

/* ---
`ActivityItem` is one entry on a record's Activity tab — a call, a WhatsApp, an email, a meeting,
a site visit, a note, a recording, a task — rendered inside an `ActivityFeedItem`. A row is the
kind's tinted 32px tile, one title line ("Call · with Vikram Rao"), one muted secondary line (two at most when it wraps) and
the time; an entry rolled up from a related record carries it as a badge ("via Nitin Shah",
"on Hotel Pune – Job 214"). The row
holds no buttons: Log activity lives in the record's header, and opening the entry is the row.
--- */

/** Props accepted by `ActivityItem`. */
export interface ActivityItemProps {
  /** The entry's kind; picks the tile's icon and colour. */
  kind: TouchpointKind;
  /**
   * The title line, built by the host: "Call · with Vikram Rao", "Site visit · Hotel Pune". Put the
   * counterpart's name in `ActivityName`.
   */
  title: React.ReactNode;
  /** One muted line under the title, truncated. @default undefined */
  secondary?: React.ReactNode;
  /**
   * A secondary longer than its two lines gets **Show more** under it, which opens it in full in
   * place (**Show less** folds it again): for a note people read on the timeline itself. Ignored
   * with `onOpen`, where the row is the button. @default false
   */
  expandable?: boolean;
  /** When it happened; the full date shows on hover. */
  at: Date | string;
  /**
   * A rolled-up entry's related record, as an outline badge in the host's words: "via Nitin Shah"
   * for a contact's entry on its company, "on Hotel Pune – Job 214" for a deal's. A link to it when
   * `href` is given and the row has no `onOpen`. @default undefined
   */
  via?: { label: string; href?: string };
  /** Opens the entry: the whole row becomes a button. @default undefined */
  onOpen?: () => void;
  /** Pin the clock (docs, tests). @default undefined */
  now?: number;
  /** Classes for the row. @default undefined */
  className?: string;
}

/** Each kind's tile colour, the same on a record's timeline everywhere. */
const KIND_HUE: Record<TouchpointKind, TagHue> = {
  call: "green",
  whatsapp: "cyan",
  email: "blue",
  meeting: "purple",
  "site-visit": "orange",
  note: "gray",
  recording: "pink",
  clip: "magenta",
  "voice-note": "pink",
  event: "yellow",
  task: "lime",
};

const ROW =
  "flex w-full min-w-0 items-start gap-3 rounded-item px-2 py-2 text-start";

/**
 * `ActivityItem` — one Activity entry: the kind's tinted tile, the title, one muted
 * line and the time at the end. `onOpen` makes the row itself the button; it never carries others.
 *
 * @example
 * <ActivityFeedItem>
 *   <ActivityItem kind="call" title={<>Call · with <ActivityName>Vikram Rao</ActivityName></>} secondary="Wants samples by Monday" at={at} />
 * </ActivityFeedItem>
 */
export function ActivityItem({
  kind,
  title,
  secondary,
  expandable = false,
  at,
  via,
  onOpen,
  now,
  className,
}: ActivityItemProps) {
  const titleId = React.useId();
  const body = (
    <>
      <IconTile
        aria-hidden
        data-slot="activity-item-tile"
        size={32}
        tone={KIND_HUE[kind]}
        icon={<ActivityKindIcon kind={kind} className="size-4 text-current" />}
        className="shrink-0"
      />
      {/* A title alone centres on the tile; with a second line it starts at the tile's top. */}
      <span className="flex min-h-8 min-w-0 flex-1 flex-col justify-center">
        {/* The via badge wraps under the title on a narrow row instead of both cutting short. */}
        {/* Its id names the entry for the secondary's Show more (no part writes over it). */}
        <span
          id={titleId}
          className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5"
        >
          {/* The row is the button: its cut words are never one too (a tap would do both). */}
          {onOpen ? (
            <span
              data-slot="activity-item-title"
              className="min-w-0 truncate text-sm"
            >
              {title}
            </span>
          ) : (
            <TruncatedText
              data-slot="activity-item-title"
              className="min-w-0 text-sm"
            >
              {title}
            </TruncatedText>
          )}
          {via ? (
            <Badge
              variant="outline"
              data-slot="activity-item-via"
              // A link of its own only when the row isn't the button (no control in a control).
              render={via.href && !onOpen ? <a href={via.href} /> : undefined}
              className="min-w-0 max-w-40 shrink"
            >
              <span className="min-w-0 truncate">{via.label}</span>
            </Badge>
          ) : null}
        </span>
        {secondary == null || secondary === "" ? null : onOpen ? (
          <span
            data-slot="activity-item-secondary"
            className="line-clamp-2 min-w-0 text-xs text-muted-foreground"
          >
            {secondary}
          </span>
        ) : expandable ? (
          <ExpandableSecondary describedBy={titleId}>
            {secondary}
          </ExpandableSecondary>
        ) : (
          <TruncatedText
            data-slot="activity-item-secondary"
            lines={2}
            className="min-w-0 text-xs text-muted-foreground"
          >
            {secondary}
          </TruncatedText>
        )}
      </span>
      <span
        className={cn(
          "flex shrink-0 items-center text-xs text-muted-foreground tabular-nums",
          secondary != null && secondary !== "" ? "h-5" : "h-8",
        )}
      >
        <RelativeTime
          date={at}
          now={now}
          // The row is the button: its time takes no tab stop of its own.
          focusable={onOpen ? false : undefined}
        />
      </span>
    </>
  );
  if (onOpen)
    return (
      <div
        role="button"
        tabIndex={0}
        data-slot="activity-item"
        data-kind={kind}
        className={cn(ROW, "state-layer", className)}
        onClick={onOpen}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen();
          }
        }}
      >
        {body}
      </div>
    );
  return (
    <div
      data-slot="activity-item"
      data-kind={kind}
      className={cn(ROW, className)}
    >
      {body}
    </div>
  );
}

/** Props accepted by `ActivityName`. */
export interface ActivityNameProps extends React.ComponentPropsWithRef<"span"> {
  /** The counterpart was deleted: the name stays, muted. @default false */
  deleted?: boolean;
}

/**
 * `ActivityName` — the counterpart's name in a title, in `font-medium`; muted when deleted.
 *
 * @example
 * <ActivityName deleted>Vikram Rao</ActivityName>
 */
export function ActivityName({
  deleted = false,
  className,
  ...props
}: ActivityNameProps) {
  return (
    <span
      data-slot="activity-name"
      data-deleted={deleted ? "" : undefined}
      className={cn(
        "font-medium",
        deleted ? "text-muted-foreground" : "text-foreground",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `ActivityItemSkeleton` — an entry while it loads, the row's own height.
 *
 * @example
 * <ActivityItemSkeleton />
 */
export function ActivityItemSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      data-slot="activity-item-skeleton"
      className={cn(ROW, className)}
    >
      <Skeleton className="size-8 shrink-0 rounded-item" />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </span>
      <Skeleton className="h-3 w-10 shrink-0" />
    </div>
  );
}

/**
 * The secondary clamped to two lines, with **Show more** under it only while it is cut; open, it
 * reads in full with **Show less**. The cut is measured before paint, again once the font is in and
 * whenever the box or its words change, never guessed from the text's length. `describedBy`: the
 * row's title, so each row's button says which entry it opens.
 */
function ExpandableSecondary({
  describedBy,
  children,
}: {
  describedBy: string;
  children: React.ReactNode;
}) {
  const box = React.useRef<HTMLSpanElement>(null);
  const more = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  const [cut, setCut] = React.useState(false);
  const id = React.useId();
  React.useLayoutEffect(() => {
    const node = box.current;
    // Not measured while open: the unclamped text would read as fitting and fold itself.
    if (open || !node) return;
    // A late answer (the font, a frame) after this effect ended measures nothing.
    let live = true;
    const measure = () => {
      if (!live) return;
      const next = node.scrollHeight > node.clientHeight + 1;
      // Folded back to words that now fit: focus stays on the entry, not lost with the button.
      if (!next && document.activeElement === more.current) node.focus();
      setCut(next);
    };
    measure();
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    void document.fonts?.ready.then(later);
    const watchers: { disconnect(): void }[] = [];
    if (typeof ResizeObserver !== "undefined") {
      const resized = new ResizeObserver(later);
      resized.observe(node);
      watchers.push(resized);
    }
    // New words under the same box (its height stays two lines) are measured again too.
    if (typeof MutationObserver !== "undefined") {
      const changed = new MutationObserver(later);
      changed.observe(node, {
        childList: true,
        subtree: true,
        characterData: true,
      });
      watchers.push(changed);
    }
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      for (const w of watchers) w.disconnect();
    };
  }, [open]);
  return (
    <>
      <span
        ref={box}
        id={id}
        tabIndex={-1}
        data-slot="activity-item-secondary"
        className={cn(
          "min-w-0 break-words text-xs text-muted-foreground outline-none",
          !open && "line-clamp-2",
        )}
      >
        {children}
      </span>
      {cut || open ? (
        <Button
          ref={more}
          variant="inline"
          data-slot="activity-item-more"
          aria-expanded={open}
          aria-controls={id}
          aria-describedby={describedBy}
          onClick={() => setOpen((was) => !was)}
          className="mt-1 self-start text-small text-link hover:text-link-hover aria-expanded:text-link aria-expanded:hover:text-link-hover"
        >
          {open ? "Show less" : "Show more"}
        </Button>
      ) : null}
    </>
  );
}
