// @vegastack record-header@0.226.0 sha256-THZ3Zbpk5zupQHt+kLc36dEWSU4pZIx5zzi0mR3QxUM=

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
 *   [leading] [icon] Title           [actions] [primary]   26/600 (`reading`: Geist Serif 32/40)
 *   One description line
 *   [ScopeTabs]
 *
 * Nothing else: no status, owner, meta or chip row — a record's facts live in its side panel's
 * Details (R5). Every action a person needs stays one click away (Amendment 5 R5, Regent operator
 * 15-12-2026: "function before minimalism"): the record's everyday actions on the title row — at
 * most one `primary` ("Log activity", Convert on a lead) and up to two `actions` before it
 * (`ContactMenu`'s "Contact ▾") — right-aligned on the title's first line, wrapping under the title
 * when the row is narrow, never floating above it. Create-a-linked-thing actions ("New task", "New
 * deal") sit in their section's header (`SectionHeader`); the record's other verbs in the page
 * bar's ⋯ (`PageActions`). It knows no record kinds.
 * ----------------------------------------------------------------------------------------------*/

/**
 * `default` — the UI title, 26/600 Geist Sans (T1); `reading` — a Library page in its reading
 * view: the title in Geist Serif 34/42 (`text-display-lg`, TYP-21).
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
   * Rename in place: the title becomes an `EditableCell` heading that saves on Enter or blur. Give
   * it a `titleSaveKey`, so a failed save keeps the typed title. Omit for a read-only title.
   * @default undefined
   */
  onRename?: (next: string) => void | Promise<void>;
  /**
   * What the title belongs to (`"task:42:title"`), as `EditableCell`'s `saveKey`: a title whose save
   * fails stays, with the reason under it. It is there again when the record is opened again, and
   * never shows on another one. Without it the saved title comes back.
   * @default undefined
   */
  titleSaveKey?: string;
  /**
   * Open with the title being renamed, the caret in it: a record made just now.
   * @default false
   */
  defaultRenaming?: boolean;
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
   * The record's one primary action, if its type has one ("Log activity" on a company, Convert on
   * a lead): a single `Button` at the end of the title row, centred on the title's first line.
   * Never more than one; the everyday others go in `actions`, create-a-linked-thing actions ("New
   * task") in their section's header (`SectionHeader`), rarer verbs in the page bar's ⋯.
   * @default undefined
   */
  primary?: React.ReactNode;
  /**
   * Up to two everyday actions before `primary`, one click away (R5): a `ContactMenu` ("Contact ▾"),
   * an outline `Button`. On a narrow header they wrap under the title with the primary.
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * Where the record lives, before the id chip: a breadcrumb, a space chip. On a full page this is
   * the page bar's job; inside a peek it belongs here.
   * @default undefined
   */
  eyebrow?: React.ReactNode;
  /**
   * One description line under the title: what the record is for (a project's brief, an agent's
   * purpose); it truncates. Never a fact the side panel shows — type, place, status, owner, source,
   * dates — so nothing is said twice (C22). @default undefined
   */
  description?: React.ReactNode;
  /** The record's view tabs under the description: one `ScopeTabs`. @default undefined */
  tabs?: React.ReactNode;
  /**
   * The record's mark beside its title and lines, over them on a narrow header: a company's `Logo`
   * at 48 or 56, a contact's `PersonAvatar size="xl"`.
   * @default undefined
   */
  mark?: React.ReactNode;
  /**
   * The record's own lines under the title and description, beside the `mark`: a contact's role, a
   * company's city and site, `RoundAction`s. Never what the side panel says.
   * @default undefined
   */
  children?: React.ReactNode;
}

/**
 * `RecordHeader` — a record's title block: where it lives and its id chip, an optional `leading`
 * control and `icon`, the title (renamed in place with `onRename`), one `description` line and
 * the `tabs`; a big `mark` (a logo, a face) stands beside them. Every slot but the title is optional, and an empty slot leaves no gap. Facts go in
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
 * @example
 * <RecordHeader
 *   title={company.name}
 *   actions={<ContactMenu phones={company.phones} emails={company.emails} />}
 *   primary={<Button><Plus />Log activity</Button>}
 * />
 * @example
 * <RecordHeader mark={<Logo name={company.name} size={56} aria-hidden />} title={company.name}>
 *   <p className="text-sm text-muted-foreground">Bengaluru · halohotels.in</p>
 * </RecordHeader>
 */
export function RecordHeader({
  title,
  onRename,
  defaultRenaming = false,
  titleMaxLength,
  titleMaxLengthMessage,
  titleSaveKey,
  titleLabel = "Title",
  placeholder = "Untitled",
  level = 1,
  variant = "default",
  icon,
  leading,
  keyBadge,
  primary,
  actions,
  eyebrow,
  description,
  tabs,
  mark,
  children,
  className,
  ...props
}: RecordHeaderProps) {
  const Heading = level === 1 ? "h1" : "h2";
  const reading = variant === "reading";
  const [renaming, setRenaming] = React.useState(defaultRenaming);
  // Another record's title doesn't open because this one's was being edited.
  const [renamingKey, setRenamingKey] = React.useState(titleSaveKey);
  if (renamingKey !== titleSaveKey) {
    setRenamingKey(titleSaveKey);
    setRenaming(false);
  }
  // The title's first line: 32px for the 26/600 title (and a peek's 20px), 40px for the serif one.
  const line = reading ? "h-10.5" : level === 1 ? "h-8" : "h-7";
  const minLine = reading ? "min-h-10.5" : level === 1 ? "min-h-8" : "min-h-7";
  const titleBlock = (
    <>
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
        // Title, actions and the description line wrap in one box: wide, the actions end the title's
        // line and the description runs under both; narrow (under 448px), the description stays
        // under the title and the actions follow it, start-aligned.
        className="flex min-w-0 flex-wrap items-start gap-x-2 gap-y-2"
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
            "min-w-0 flex-1 basis-60 wrap-anywhere text-foreground",
            reading
              ? "text-display-lg"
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
              editing={renaming}
              onEditingChange={setRenaming}
              onSave={onRename}
              saveKey={titleSaveKey}
            />
          ) : (
            <TruncatedText lines={2}>{title || placeholder}</TruncatedText>
          )}
        </Heading>
        {primary || actions ? (
          <div
            data-slot="record-header-actions"
            // The title's first line box, so the actions' centre is the title's centre: they sit on
            // the title row, right-aligned, never above it.
            className={cn(
              // A ghost button last at the edge is pulled out by its padding (optical alignment).
              // Wider than the header (large text on a phone) they wrap, never past its edge.
              "flex max-w-full shrink-0 flex-wrap items-center gap-2 ps-2 @max-md/record-header:order-2 @max-md/record-header:ps-0 @max-md/record-header:pt-1 [&>[data-variant=ghost]:last-child]:-me-2.5",
              minLine,
            )}
          >
            {actions}
            {primary ? (
              <span data-slot="record-header-primary" className="contents">
                {primary}
              </span>
            ) : null}
          </div>
        ) : null}
        {description ? (
          <p
            data-slot="record-header-description"
            // Clamped, not `truncate`: a line clamp breaks at a word, so the ellipsis follows the
            // last whole word ("with…"), never a space ("with …").
            className="line-clamp-1 min-w-0 basis-full text-sm text-muted-foreground @max-md/record-header:order-1"
          >
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </>
  );
  return (
    <header
      data-slot="record-header"
      data-level={level}
      data-variant={variant}
      className={cn(
        "@container/record-header flex min-w-0 flex-col gap-2",
        className,
      )}
      {...props}
    >
      {mark ? (
        <div className="flex min-w-0 flex-col gap-3 @md/record-header:flex-row @md/record-header:gap-4">
          <div data-slot="record-header-mark" className="flex shrink-0">
            {mark}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">{titleBlock}</div>
        </div>
      ) : (
        titleBlock
      )}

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
 * outline pill (`rounded-chip`) in the muted ink with tabular figures, so ids line up. It is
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
  /**
   * The words of the header's buttons (`actions`, then `primary`), when it will have some: each
   * keeps a button's place, beside the title or under it as the buttons themselves stand.
   * @default undefined
   */
  actions?: readonly string[];
  /** How wide the title's bar is (any CSS width). @default "60%" */
  titleWidth?: string;
}

/**
 * `RecordHeaderSkeleton` — `RecordHeader`'s loading shape at the same heights, so nothing moves
 * when the record arrives. Decorative; the surrounding region carries the busy state.
 *
 * @example
 * <RecordHeaderSkeleton level={2} />
 * @example
 * <RecordHeaderSkeleton actions={["Contact", "Log activity"]} titleWidth="12rem" />
 */
export function RecordHeaderSkeleton({
  level = 1,
  eyebrow = true,
  tabs = false,
  actions,
  titleWidth = "60%",
  className,
  ...props
}: RecordHeaderSkeletonProps) {
  return (
    <div
      data-slot="record-header-skeleton"
      aria-hidden
      className={cn(
        "@container/record-header flex min-w-0 flex-col gap-2",
        className,
      )}
      {...props}
    >
      {eyebrow ? (
        <div className="flex h-6 items-center gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-14" />
        </div>
      ) : null}
      {/* The header's own row: title, buttons and description wrap as they do there. */}
      <div className="flex min-w-0 flex-wrap items-start gap-x-2 gap-y-2">
        <div
          className={cn(
            "flex min-w-0 flex-1 basis-60 items-center",
            level === 1 ? "h-8" : "h-7",
          )}
        >
          <Skeleton
            className={cn("max-w-full", level === 1 ? "h-6" : "h-5")}
            style={{ width: titleWidth }}
          />
        </div>
        {actions?.length ? (
          <div
            data-slot="record-header-skeleton-actions"
            className={cn(
              "flex max-w-full shrink-0 flex-wrap items-center gap-2 ps-2 @max-md/record-header:order-2 @max-md/record-header:ps-0 @max-md/record-header:pt-1",
              level === 1 ? "min-h-8" : "min-h-7",
            )}
          >
            {actions.map((label) => (
              // As wide as the button: its words, unseen, and the room of its icon.
              <Skeleton
                key={label}
                className="flex h-8 items-center rounded-control ps-8 pe-2.5 text-sm font-medium whitespace-nowrap"
              >
                <span className="invisible">{label}</span>
              </Skeleton>
            ))}
          </div>
        ) : null}
        <div className="flex h-5 min-w-0 basis-full items-center @max-md/record-header:order-1">
          <Skeleton className="h-3.5 w-2/5" />
        </div>
      </div>
      {tabs ? (
        <div className="flex h-9 items-end pt-2">
          <Skeleton className="h-7 w-56" />
        </div>
      ) : null}
    </div>
  );
}
