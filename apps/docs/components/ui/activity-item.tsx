// @vegastack activity-item@0.183.0 sha256-jpgwYJp/t1/ts5sxr2W6WXW4tlQOea76L5W88Va4EMM=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  ActivityKindIcon,
  type TouchpointKind,
} from "@/components/ui/activity-feed";
import { Badge } from "@/components/ui/badge";
import { RelativeTime } from "@/components/ui/relative-time";
import { Skeleton } from "@/components/ui/skeleton";

/* ---
`ActivityItem` is one entry on a record's Activity tab — a call, a WhatsApp, an email, a meeting,
a site visit, a note, a recording, a task — rendered inside an `ActivityFeedItem`. A row is the
kind's 16px icon, one title line ("Call · with Vikram Rao"), one muted secondary line (two at most when it wraps) and
the time; an entry rolled up from a related record carries it as a badge ("via Nitin Shah",
"on Hotel Pune – Job 214"). The row
holds no buttons: Log activity lives in the record's header, and opening the entry is the row.
--- */

/** Props accepted by `ActivityItem`. */
export interface ActivityItemProps {
  /** The entry's kind; picks the icon. */
  kind: TouchpointKind;
  /**
   * The title line, built by the host: "Call · with Vikram Rao", "Site visit · Hotel Pune". Put the
   * counterpart's name in `ActivityName`.
   */
  title: React.ReactNode;
  /** One muted line under the title, truncated. @default undefined */
  secondary?: React.ReactNode;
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

const ROW =
  "flex w-full min-w-0 items-start gap-3 rounded-item px-2 py-2 text-start";

/**
 * `ActivityItem` — one Activity entry: the kind's 16px icon on the title's line, the title, one muted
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
  at,
  via,
  onOpen,
  now,
  className,
}: ActivityItemProps) {
  const body = (
    <>
      <span
        aria-hidden
        data-slot="activity-item-tile"
        // A plain 16px icon on the title's first line, the one icon treatment of every record
        // timeline (Up next, Recent, Activity; L4) — no tile.
        className="flex h-5 w-4 shrink-0 items-center justify-center"
      >
        <ActivityKindIcon
          kind={kind}
          className="size-4 text-muted-foreground"
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        {/* The via badge wraps under the title on a narrow row instead of both cutting short. */}
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
          <span
            data-slot="activity-item-title"
            className="min-w-0 truncate text-sm"
          >
            {title}
          </span>
          {via ? (
            <Badge
              variant="outline"
              data-slot="activity-item-via"
              // A link of its own only when the row isn't the button (no control in a control).
              render={via.href && !onOpen ? <a href={via.href} /> : undefined}
              className="min-w-0 max-w-40 shrink"
            >
              <span className="truncate">{via.label}</span>
            </Badge>
          ) : null}
        </span>
        {secondary != null && secondary !== "" ? (
          <span
            data-slot="activity-item-secondary"
            className="line-clamp-2 min-w-0 text-xs text-muted-foreground"
          >
            {secondary}
          </span>
        ) : null}
      </span>
      <span className="flex h-5 shrink-0 items-center text-xs text-muted-foreground tabular-nums">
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
      <span className="flex h-5 w-4 shrink-0 items-center">
        <Skeleton className="size-4 rounded-mark" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </span>
      <Skeleton className="h-3 w-10 shrink-0" />
    </div>
  );
}
