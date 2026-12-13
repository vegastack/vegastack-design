// @vegastack touchpoint-item@0.166.1 sha256-zHc6wPHKwwzrKSHNqF2tRWOo7ftRgBALFDTRBAqU/TU=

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
`TouchpointItem` is one entry on a record's Activity tab — a call, a WhatsApp, an email, a meeting,
a site visit, a note, a recording, a task — rendered inside an `ActivityFeedItem`. A row is the
kind's icon tile, one title line ("Call · with Vikram Rao"), one muted secondary line at most and
the time; an entry rolled up from a related record carries that record's name as a badge. The row
holds no buttons: Log activity lives in the record's header, and opening the entry is the row.
--- */

/** Props accepted by `TouchpointItem`. */
export interface TouchpointItemProps {
  /** The entry's kind; picks the icon. */
  kind: TouchpointKind;
  /**
   * The title line, built by the host: "Call · with Vikram Rao", "Site visit · Hotel Pune". Put the
   * counterpart's name in `TouchpointName`.
   */
  title: React.ReactNode;
  /** One muted line under the title, truncated. @default undefined */
  secondary?: React.ReactNode;
  /** When it happened; the full date shows on hover. */
  at: Date | string;
  /**
   * A rolled-up entry's related record (a contact on its company's tab), as an outline badge; a
   * link to it when `href` is given and the row has no `onOpen`. @default undefined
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
  "flex min-h-11 w-full min-w-0 items-start gap-3 rounded-item px-2 py-1.5 text-start";

/**
 * `TouchpointItem` — one Activity entry: a 28px tile with the kind's icon, the title, one muted
 * line and the time at the end. `onOpen` makes the row itself the button; it never carries others.
 *
 * @example
 * <ActivityFeedItem>
 *   <TouchpointItem kind="call" title={<>Call · with <TouchpointName>Vikram Rao</TouchpointName></>} secondary="Wants samples by Monday" at={at} />
 * </ActivityFeedItem>
 */
export function TouchpointItem({
  kind,
  title,
  secondary,
  at,
  via,
  onOpen,
  now,
  className,
}: TouchpointItemProps) {
  const body = (
    <>
      <span
        aria-hidden
        data-slot="touchpoint-item-tile"
        className="flex size-7 shrink-0 items-center justify-center rounded-tile bg-muted"
      >
        <ActivityKindIcon
          kind={kind}
          className="size-4 text-muted-foreground"
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-2">
          <span
            data-slot="touchpoint-item-title"
            className="min-w-0 truncate text-sm"
          >
            {title}
          </span>
          {via ? (
            <Badge
              variant="outline"
              data-slot="touchpoint-item-via"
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
            data-slot="touchpoint-item-secondary"
            className="min-w-0 truncate text-xs text-muted-foreground"
          >
            {secondary}
          </span>
        ) : null}
      </span>
      <span className="shrink-0 pt-0.5 text-xs text-muted-foreground">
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
        data-slot="touchpoint-item"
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
      data-slot="touchpoint-item"
      data-kind={kind}
      className={cn(ROW, className)}
    >
      {body}
    </div>
  );
}

/** Props accepted by `TouchpointName`. */
export interface TouchpointNameProps extends React.ComponentPropsWithRef<"span"> {
  /** The counterpart was deleted: the name stays, muted. @default false */
  deleted?: boolean;
}

/**
 * `TouchpointName` — the counterpart's name in a title, in `font-medium`; muted when deleted.
 *
 * @example
 * <TouchpointName deleted>Vikram Rao</TouchpointName>
 */
export function TouchpointName({
  deleted = false,
  className,
  ...props
}: TouchpointNameProps) {
  return (
    <span
      data-slot="touchpoint-name"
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
 * `TouchpointItemSkeleton` — an entry while it loads, the row's own height.
 *
 * @example
 * <TouchpointItemSkeleton />
 */
export function TouchpointItemSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      data-slot="touchpoint-item-skeleton"
      className={cn(ROW, className)}
    >
      <Skeleton className="size-7 shrink-0 rounded-tile" />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </span>
      <Skeleton className="h-3 w-10 shrink-0" />
    </div>
  );
}
