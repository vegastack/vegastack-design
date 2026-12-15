// @vegastack record-header@0.166.1 sha256-X22AbNe7AG8CEw9atCTiEufD93wuqjbqPv/M30Cs8tw=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Badge } from "@/components/ui/badge";
import { EditableCell } from "@/components/ui/editable-cell";
import { Skeleton } from "@/components/ui/skeleton";
import { TruncatedText } from "@/components/ui/truncated-text";

/* ------------------------------------------------------------------------------------------------
 * RecordHeader — the head of any record, the same on its full page and inside a peek (L4, R5):
 *
 *   [where it lives] · [id chip]
 *   [leading] [icon] Title                [primary]   26/600 (`reading`: Geist Serif 32/40)
 *   One description line
 *   [ScopeTabs]
 *
 * Nothing else: no status, owner, meta or chip row — a record's facts live in its side panel's
 * Details (R5). Actions (P1a): record-level verbs in the page bar's ⋯ (`PageActions`), a
 * create-a-linked-thing action in its section's header (`SectionHeader`), and at most one record
 * primary (Convert on a lead) on the title row, right-aligned on the title's first line — never
 * floating above it. It knows no record kinds.
 * ----------------------------------------------------------------------------------------------*/

/**
 * `default` — the UI title, 26/600 Geist Sans (T1); `reading` — a Library page in its reading
 * view: the title in Geist Serif 32/40 (`text-reading-title`, TYP-22).
 */
export type RecordHeaderVariant = "default" | "reading";

/** Props accepted by `RecordHeader`. */
export interface RecordHeaderProps extends Omit<
  React.ComponentPropsWithRef<"header">,
  "title"
> {
  /** The record's title. */
  title: string;
  /**
   * Rename in place: the title becomes an `EditableCell` heading that saves on Enter or blur and
   * rolls back on a failed save. Omit for a read-only title.
   * @default undefined
   */
  onRename?: (next: string) => void | Promise<void>;
  /**
   * The most characters the title may hold while renamed (`String.length`, as a server counts it).
   * Nothing typed or pasted is cut: a quiet `n/max` count shows under the title from 90% of it,
   * past it the count turns destructive with `titleMaxLengthMessage`, and the rename doesn't save
   * until the title is shorter.
   * @default undefined
   */
  titleMaxLength?: number;
  /**
   * What the title says while past `titleMaxLength`, given how many characters are over.
   * @default (excess) => `Remove ${excess} characters`
   */
  titleMaxLengthMessage?: (excess: number) => string;
  /** The title's accessible label while it is editable. @default "Title" */
  titleLabel?: string;
  /** What an empty title reads as. @default "Untitled" */
  placeholder?: string;
  /** The heading level: `1` on the record's own page, `2` inside a peek or a dialog. @default 1 */
  level?: 1 | 2;
  /** `default` (26/600) or `reading` (a Library page's serif title, TYP-22). @default "default" */
  variant?: RecordHeaderVariant;
  /** The record's icon or emoji before the title (an `IconGlyph`, a file-kind icon). @default undefined */
  icon?: React.ReactNode;
  /**
   * A control before the title (a task's status circle in a peek): it stays in the accessibility
   * tree and comes before the title in focus order. Centred on the title's first line.
   * @default undefined
   */
  leading?: React.ReactNode;
  /**
   * The record's id chip ("TASK-42", "J-4") — a string is drawn as `RecordKey`, the one id chip
   * every surface uses; pass a node to wrap one (a `RecordKey` rendered as a link or a copy button).
   * @default undefined
   */
  keyBadge?: React.ReactNode;
  /**
   * The record's one primary action, if its type has one (Convert on a lead): a single `Button`
   * at the end of the title row, centred on the title's first line. Never more than one — the
   * record's other verbs go in the page bar's ⋯, and create-a-linked-thing actions ("New task",
   * "Log activity") in their section's header (`SectionHeader`).
   * @default undefined
   */
  primary?: React.ReactNode;
  /**
   * Where the record lives, before the id chip: a breadcrumb, a space chip. On a full page this is
   * the page bar's job; inside a peek it belongs here.
   * @default undefined
   */
  eyebrow?: React.ReactNode;
  /** One description line under the title (a project's brief, an agent's purpose); it truncates. @default undefined */
  description?: React.ReactNode;
  /** The record's view tabs under the description: one `ScopeTabs`. @default undefined */
  tabs?: React.ReactNode;
}

/**
 * `RecordHeader` — a record's title block: where it lives and its id chip, an optional `leading`
 * control and `icon`, the title (renamed in place with `onRename`), one `description` line and
 * the `tabs`. Every slot but the title is optional, and an empty slot leaves no gap. Facts go in
 * the side panel, actions in the page bar (R5).
 *
 * @example
 * <RecordHeader
 *   keyBadge="J-4"
 *   title={project.title}
 *   onRename={(title) => rename({ title })}
 *   description={project.brief}
 *   tabs={<ScopeTabs … />}
 * />
 * @example
 * <RecordHeader variant="reading" title={page.title} onRename={rename} />
 * @example
 * <RecordHeader keyBadge="L-12" title={lead.name} primary={<Button>Convert</Button>} />
 */
export function RecordHeader({
  title,
  onRename,
  titleMaxLength,
  titleMaxLengthMessage,
  titleLabel = "Title",
  placeholder = "Untitled",
  level = 1,
  variant = "default",
  icon,
  leading,
  keyBadge,
  primary,
  eyebrow,
  description,
  tabs,
  className,
  ...props
}: RecordHeaderProps) {
  const Heading = level === 1 ? "h1" : "h2";
  const reading = variant === "reading";
  // The title's first line: 32px for the 26/600 title (and a peek's 20px), 40px for the serif one.
  const line = reading ? "h-10" : level === 1 ? "h-8" : "h-7";
  return (
    <header
      data-slot="record-header"
      data-level={level}
      data-variant={variant}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {eyebrow || keyBadge ? (
        <div
          data-slot="record-header-eyebrow"
          className="flex min-h-6 min-w-0 items-center gap-2 text-sm text-muted-foreground"
        >
          {eyebrow ? (
            <div
              data-slot="record-header-location"
              className="flex min-w-0 items-center gap-1"
            >
              {eyebrow}
            </div>
          ) : null}
          {keyBadge ? (
            typeof keyBadge === "string" ? (
              <RecordKey data-slot="record-header-key">{keyBadge}</RecordKey>
            ) : (
              <span data-slot="record-header-key" className="shrink-0">
                {keyBadge}
              </span>
            )
          ) : null}
        </div>
      ) : null}

      <div
        data-slot="record-header-title-row"
        className="flex min-w-0 items-start gap-2"
      >
        {leading ? (
          <div
            data-slot="record-header-leading"
            className={cn("flex shrink-0 items-center", line)}
          >
            {leading}
          </div>
        ) : null}
        {icon ? (
          <span
            data-slot="record-header-icon"
            aria-hidden
            className={cn(
              "flex shrink-0 items-center justify-center [&_svg:not([class*='size-'])]:size-5",
              line,
            )}
          >
            {icon}
          </span>
        ) : null}
        <Heading
          data-slot="record-header-title"
          className={cn(
            "min-w-0 flex-1 wrap-anywhere text-foreground",
            reading
              ? "text-reading-title"
              : level === 1
                ? "text-page-title"
                : "text-xl font-semibold",
          )}
        >
          {onRename ? (
            <EditableCell
              variant="heading"
              wrap
              required
              label={titleLabel}
              editor={{
                type: "text",
                maxLength: titleMaxLength,
                overflow: "allow",
                maxLengthMessage: titleMaxLengthMessage,
              }}
              value={title}
              onSave={onRename}
            />
          ) : (
            <TruncatedText lines={3}>{title || placeholder}</TruncatedText>
          )}
        </Heading>
        {primary ? (
          <div
            data-slot="record-header-primary"
            // The title's first line box, so the action's centre is the title's centre: it sits on
            // the title row, right-aligned, never above it.
            className={cn("flex shrink-0 items-center gap-2 ps-2", line)}
          >
            {primary}
          </div>
        ) : null}
      </div>

      {description ? (
        <p
          data-slot="record-header-description"
          className="min-w-0 truncate text-sm text-muted-foreground"
        >
          {description}
        </p>
      ) : null}
      {tabs ? (
        <div data-slot="record-header-tabs" className="min-w-0 pt-2">
          {tabs}
        </div>
      ) : null}
    </header>
  );
}

/** Props accepted by `RecordKey`. */
export type RecordKeyProps = React.ComponentProps<typeof Badge>;

/**
 * `RecordKey` — a record's id chip ("DEAL-MHF", "J-3", "TASK-42"), the one style every surface
 * draws it in: the record header's eyebrow, a peek's path, a list row, a picker option. A quiet
 * outline chip (`rounded-chip`, 6px) in the muted ink with tabular figures, so ids line up. It is
 * a `Badge` underneath: pass `render` for a link or a copy button.
 *
 * @example
 * <RecordKey>DEAL-MHF</RecordKey>
 * @example
 * <RecordKey render={<a href="/deals/mhf" />}>DEAL-MHF</RecordKey>
 */
export function RecordKey({ className, ...props }: RecordKeyProps) {
  return (
    <Badge
      variant="outline"
      data-slot="record-key"
      className={cn(
        "shrink-0 font-medium text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

/** Props accepted by `RecordHeaderSkeleton`. */
export interface RecordHeaderSkeletonProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * The heading level it stands in for, so the title bar is the right height.
   * @default 1
   */
  level?: 1 | 2;
  /**
   * Reserve the eyebrow line.
   * @default true
   */
  eyebrow?: boolean;
  /**
   * Reserve the tabs row.
   * @default false
   */
  tabs?: boolean;
}

/**
 * `RecordHeaderSkeleton` — `RecordHeader`'s loading shape at the same heights, so nothing moves
 * when the record arrives. Decorative; the surrounding region carries the busy state.
 *
 * @example
 * <RecordHeaderSkeleton level={2} />
 */
export function RecordHeaderSkeleton({
  level = 1,
  eyebrow = true,
  tabs = false,
  className,
  ...props
}: RecordHeaderSkeletonProps) {
  return (
    <div
      data-slot="record-header-skeleton"
      aria-hidden
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {eyebrow ? (
        <div className="flex h-6 items-center gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-14" />
        </div>
      ) : null}
      <div className={cn("flex items-center", level === 1 ? "h-8" : "h-7")}>
        <Skeleton className={cn("w-3/5", level === 1 ? "h-6" : "h-5")} />
      </div>
      <div className="flex h-5 items-center">
        <Skeleton className="h-3.5 w-2/5" />
      </div>
      {tabs ? (
        <div className="flex h-9 items-end pt-2">
          <Skeleton className="h-7 w-56" />
        </div>
      ) : null}
    </div>
  );
}
