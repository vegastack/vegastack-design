// @vegastack record-details@0.186.0 sha256-q0rnk4Y2Fj1Xj3ILda0sFu7RziVF4WfRPssS6Z+9lcA=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { disclosureTriggerClasses } from "@/lib/disclosure-trigger";
import { Card, CardContent } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Item, ItemContent, ItemGroup } from "@/components/ui/item";
import {
  PersonAvatar,
  PersonBadge,
  type Person,
} from "@/components/ui/person-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ------------------------------------------------------------------------------------------------
 * RecordAside — the cards of a record page's right rail (and of its small-screen Details sheet):
 * a `RecordDetails` holds `RecordDetailsSection`s, each a small header (title, count, an icon
 * action with a tooltip, or a button) above its content — an inline `PropertyList`, a
 * `PropertySection`, or an `ActionList` whose rows run to the card's edges like the Inbox's.
 * `PropertyPerson` and `PropertyClamp` are the rail's value shapes (people stacks are
 * `MembersStack`), and the `*Skeleton` parts draw the same layout while it loads.
 * ----------------------------------------------------------------------------------------------*/

/** Native container props for `RecordDetails`. */
export type RecordDetailsProps = React.ComponentPropsWithRef<"div">;

/**
 * `RecordDetails` — one card of the rail: a small `Card` on the surface step with no border
 * (BRD-14: tone, not a line; `data-surface` draws its edge in forced colours), whose sections stack
 * with a steady gap. A record page's side panel is `RecordPanel`; this card is for a rail inside
 * other content (a peek body, a settings overview).
 *
 * @example
 * <RecordDetails><RecordDetailsSection title="Details">…</RecordDetailsSection></RecordDetails>
 */
export function RecordDetails({
  className,
  children,
  ...props
}: RecordDetailsProps) {
  return (
    <Card
      size="sm"
      data-slot="record-details"
      data-surface=""
      // The small card's inset, restated here: ActionList rows use it to run edge to edge.
      className={cn(
        "shrink-0 bg-surface [--card-spacing:--spacing(3)]",
        className,
      )}
      {...props}
    >
      <CardContent className="flex min-w-0 flex-col gap-5">
        {children}
      </CardContent>
    </Card>
  );
}

/** Props for `RecordDetailsSection`. */
export interface RecordDetailsSectionProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "title"
> {
  /** The section's title, e.g. "Details" or "Tasks from this meeting". */
  title: React.ReactNode;
  /** A count shown muted after the title. @default undefined */
  count?: number;
  /** The header's trailing control: a `RecordDetailsAction`, or a small `Button`. @default undefined */
  action?: React.ReactNode;
  /**
   * The title folds the section open and shut (a chevron after the count). Any section whose
   * `count` is 0 is its header alone, as one quiet line — nothing to open — and keeps its `action`.
   * @default false
   */
  collapsible?: boolean;
  /** Open state of a collapsible section (controlled). @default undefined */
  open?: boolean;
  /** Open state of an uncontrolled collapsible section at first render. @default true */
  defaultOpen?: boolean;
  /** Called when a collapsible section opens or closes. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /**
   * A line under the header that shows open or shut — a drop target, a load error.
   * @default undefined
   */
  notice?: React.ReactNode;
  /**
   * The title's heading level: `h2` in a page's rail, `h3` inside a peek under its `h2` title.
   * @default "h2"
   */
  headingLevel?: "h2" | "h3";
}

/**
 * `RecordDetailsSection` — a titled block inside a `RecordDetails` or a peek body: its title with a
 * muted `count` and an `action` at the end. `collapsible` turns the title into a disclosure that
 * folds the section; a section with nothing in it (`count` 0) is one quiet line: its muted title
 * and its action, no "0" and no empty-state line under it (R4).
 *
 * @example
 * <RecordDetailsSection title="Action items" count={3} action={<Button size="xs">Create 3 tasks</Button>}>
 *   <ActionList>…</ActionList>
 * </RecordDetailsSection>
 *
 * @example
 * <RecordDetailsSection
 *   collapsible
 *   headingLevel="h3"
 *   title="Attachments"
 *   count={files.length}
 *   action={<RecordDetailsAction label="Add attachment" icon={<Plus />} onClick={add} />}
 * >
 *   <FileList files={files} />
 * </RecordDetailsSection>
 */
export function RecordDetailsSection({
  className,
  title,
  count,
  action,
  collapsible = false,
  open,
  defaultOpen = true,
  onOpenChange,
  notice,
  headingLevel = "h2",
  children,
  ...props
}: RecordDetailsSectionProps) {
  const id = React.useId();
  const Heading = headingLevel;
  // R4: a section with nothing in it (`count` 0) is one quiet line — its title, muted, and its
  // action — never a heading over an empty line or a "0".
  const empty = count === 0;
  const counted =
    count !== undefined && !empty ? (
      <>
        {/* A real space, so the accessible name reads "Tasks 3", not "Tasks3". */}{" "}
        <span className="ms-1 text-muted-foreground tabular-nums">{count}</span>
      </>
    ) : null;
  const header = (titleNode: React.ReactNode) => (
    <div
      data-slot="record-details-section-header"
      className="flex min-h-6 min-w-0 items-center justify-between gap-2"
    >
      {titleNode}
      {action}
    </div>
  );

  if (collapsible && count !== 0) {
    return (
      <Collapsible
        open={open}
        defaultOpen={open === undefined ? defaultOpen : undefined}
        onOpenChange={onOpenChange}
        render={
          <section
            data-slot="record-details-section"
            data-collapsible=""
            aria-labelledby={id}
            className={cn("flex min-w-0 flex-col gap-2", className)}
            {...props}
          />
        }
      >
        {header(
          <Heading className="min-w-0 text-sm font-medium">
            <CollapsibleTrigger
              render={
                <Button
                  data-disclosure=""
                  variant="ghost"
                  size="xs"
                  className={cn(
                    "group/fold -mx-2 h-6 min-w-0 gap-0 px-2 text-sm font-medium",
                    disclosureTriggerClasses,
                  )}
                />
              }
            >
              <span id={id} className="truncate">
                {title}
              </span>
              {counted}
              <ChevronRight
                aria-hidden
                className="ms-1 text-muted-foreground transition-transform group-data-panel-open/fold:rotate-90 rtl:rotate-180 rtl:group-data-panel-open/fold:rotate-90"
              />
            </CollapsibleTrigger>
          </Heading>,
        )}
        {notice}
        <CollapsibleContent
          data-slot="record-details-section-content"
          className="flex min-w-0 flex-col gap-2"
        >
          {children}
        </CollapsibleContent>
      </Collapsible>
    );
  }

  return (
    <section
      data-slot="record-details-section"
      data-collapsible={collapsible ? "" : undefined}
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {header(
        <Heading
          id={id}
          className={cn(
            "min-w-0 text-sm font-medium",
            empty && "font-normal text-muted-foreground",
          )}
        >
          {title}
          {counted}
        </Heading>,
      )}
      {notice}
      {collapsible || empty ? null : children}
    </section>
  );
}

/** Props for `RecordDetailsAction`. */
export interface RecordDetailsActionProps extends Omit<
  React.ComponentProps<typeof Button>,
  "children"
> {
  /** The tooltip, and the button's accessible name. */
  label: string;
  /** The icon shown. */
  icon: React.ReactNode;
}

/**
 * `RecordDetailsAction` — a section header's icon action: a ghost `icon-xs` Button with a tooltip.
 * Pass `render={<a href="…" />}` (with `nativeButton={false}`) for a link.
 *
 * @example
 * <RecordDetailsAction label="View in all tasks" icon={<ArrowUpRight />} render={<Link href="/tasks" />} nativeButton={false} />
 */
export function RecordDetailsAction({
  label,
  icon,
  ...props
}: RecordDetailsActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={label}
            {...props}
          />
        }
      >
        {icon}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/** Native container props for `ActionList`. */
export type ActionListProps = React.ComponentPropsWithRef<"div">;

/**
 * `ActionList` — full-width rows that run to 6px from the card's edges (the Inbox's rows), for a
 * section's records: tasks, suggestions. The inset lets each row's `rounded-item` hover show its
 * corners, concentric with the card (16 − 6 = 10). Put `ActionListItem`s inside, or one
 * `ActionListEmpty`.
 *
 * @example
 * <ActionList><ActionListItem>…</ActionListItem></ActionList>
 */
export function ActionList({ className, ...props }: ActionListProps) {
  return (
    <ItemGroup
      data-slot="action-list"
      className={cn(
        "-mx-(--card-spacing) w-auto gap-0 px-1.5 has-data-[size=sm]:gap-0 has-data-[size=xs]:gap-0",
        className,
      )}
      {...props}
    />
  );
}

/** Props for `ActionListItem` — `Item`'s own, less the size and variant it fixes. */
export type ActionListItemProps = Omit<
  React.ComponentProps<typeof Item>,
  "size" | "variant"
>;

/**
 * `ActionListItem` — one inset row: a `rounded-item` hover tint, no underline, its text at the
 * card's own inset. A row
 * that opens something takes `render` (a link or a button) or an `onClick`; `highlighted` flashes
 * a row that just arrived.
 *
 * @example
 * <ActionListItem render={<a href="/tasks/1" />}><ItemContent><ItemTitle>Send the quote</ItemTitle></ItemContent></ActionListItem>
 */
export function ActionListItem({ className, ...props }: ActionListItemProps) {
  return (
    <Item
      size="xs"
      data-slot="action-list-item"
      className={cn(
        "flex-nowrap items-start px-[calc(var(--card-spacing)-var(--spacing)*1.5)] no-underline state-layer",
        className,
      )}
      {...props}
    />
  );
}

/** Native container props for `ActionListChips`. */
export type ActionListChipsProps = React.ComponentPropsWithRef<"div">;

/**
 * `ActionListChips` — a row's small picker chips (ghost `sm` triggers: assignee, due date,
 * priority), wrapping when the rail is narrow.
 *
 * @example
 * <ActionListChips><Button variant="ghost" size="xs">Assignee</Button></ActionListChips>
 */
export function ActionListChips({ className, ...props }: ActionListChipsProps) {
  return (
    <div
      data-slot="action-list-chips"
      className={cn("flex min-w-0 flex-wrap items-center gap-1", className)}
      {...props}
    />
  );
}

/** Native paragraph props for `ActionListEmpty`. */
export type ActionListEmptyProps = React.ComponentPropsWithRef<"p">;

/**
 * `ActionListEmpty` — the compact one-line empty state of a section: the one `Empty` at `inline`.
 * @deprecated Use `<Empty tier="inline" title="No suggestions" />`. Retired in R2.
 * @example <ActionListEmpty>No suggestions</ActionListEmpty>
 */
export function ActionListEmpty({
  className,
  children,
  ...props
}: ActionListEmptyProps) {
  return (
    <Empty
      tier="inline"
      data-slot="action-list-empty"
      title={children}
      className={className}
      {...(props as React.ComponentProps<"div">)}
    />
  );
}

/** A person shown by `PropertyPerson`. */
export interface PropertyPersonValue {
  /** The name shown, and the avatar's initials. */
  name: string;
  /** The avatar image. @default undefined */
  image?: string | null;
  /** The person's colour behind their initials. @default undefined */
  hue?: Person["hue"];
  /** A status after the name, such as "Inactive" — a string is a small muted outline badge. @default undefined */
  badge?: React.ReactNode;
}

/** Props for `PropertyPerson`. */
export interface PropertyPersonProps
  extends PropertyPersonValue, React.ComponentPropsWithRef<"span"> {}

/**
 * `PropertyPerson` — a person value: a 20px avatar and the name (the ghost RecordChip's person,
 * read-only). Like every property value it wraps rather than truncates: the box is bounded by its
 * column, a long name breaks onto further lines beside the avatar (which stays on the first line),
 * and a badge follows the last word, moving to the next line when it doesn't fit.
 *
 * @example <PropertyPerson name="Asha Rao" />
 */
export function PropertyPerson({
  name,
  image,
  hue,
  badge,
  className,
  ...props
}: PropertyPersonProps) {
  return (
    <span
      data-slot="property-person"
      className={cn(
        // Bounded by its column (`max-w-full`), top-aligned on the 20px line: an inline-flex box
        // is otherwise as wide as its content, so a long name ran past a panel's edge.
        "inline-flex max-w-full min-w-0 items-start gap-2 align-top",
        className,
      )}
      {...props}
    >
      <PersonAvatar
        person={{ name, image, hue }}
        className="shrink-0 data-[size=sm]:size-5"
      />
      <span className="min-w-0 wrap-break-word">
        {name}
        {/* Inside the name's box, so a badge follows the last word (and moves to the next line
            when it doesn't fit) instead of squeezing the name into a sliver beside it. The space
            before it collapses when it wraps, so a wrapped badge starts flush with the name. */}
        {badge == null || badge === false ? null : (
          <>
            {" "}
            <span className="inline-flex align-top">
              <PersonBadge badge={badge} />
            </span>
          </>
        )}
      </span>
    </span>
  );
}

/** Props for `PropertyClamp`. */
export interface PropertyClampProps {
  /** The long value. */
  children: React.ReactNode;
  /** Classes for the text. @default undefined */
  className?: string;
}

/** `PropertyClamp` — a long value clamped to three lines, with "Show more" / "Show less". @example <PropertyClamp>{notes}</PropertyClamp> */
export function PropertyClamp({ children, className }: PropertyClampProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  const [clamped, setClamped] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || open) return;
    const measure = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children, open]);
  return (
    <div
      data-slot="property-clamp"
      className="flex min-w-0 flex-col items-start"
    >
      <div
        ref={ref}
        className={cn(
          "min-w-0 text-sm wrap-anywhere",
          !open && "line-clamp-3",
          className,
        )}
      >
        {children}
      </div>
      {clamped || open ? (
        <Button
          variant="ghost"
          size="xs"
          className="-ms-2 text-muted-foreground"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Show less" : "Show more"}
        </Button>
      ) : null}
    </div>
  );
}

/** Props for `PropertyListSkeleton`. */
export interface PropertyListSkeletonProps {
  /** How many rows. @default 4 */
  rows?: number;
}

/** `PropertyListSkeleton` — inline property rows while they load: an icon, a label bar and a value bar. @example <PropertyListSkeleton rows={4} /> */
export function PropertyListSkeleton({ rows = 4 }: PropertyListSkeletonProps) {
  return (
    <div
      aria-hidden
      data-slot="property-list-skeleton"
      className="flex flex-col gap-1"
    >
      {Array.from({ length: rows }, (_, i) => (
        // The inline PropertyList row's own tracks: a 112px label column, then the value.
        <div
          key={i}
          className="grid min-h-7 grid-cols-[--spacing(28)_minmax(0,1fr)] items-center gap-x-3"
        >
          <div className="flex items-center gap-1.5">
            <Skeleton className="size-3.5 rounded-mark" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-3.5 w-24" />
        </div>
      ))}
    </div>
  );
}

/** Props for `PropertySectionSkeleton`. */
export interface PropertySectionSkeletonProps {
  /** How many chips under the title. @default 2 */
  chips?: number;
}

/** `PropertySectionSkeleton` — a section's title bar with chip bars stacked below. @example <PropertySectionSkeleton chips={2} /> */
export function PropertySectionSkeleton({
  chips = 2,
}: PropertySectionSkeletonProps) {
  return (
    <div
      aria-hidden
      data-slot="property-section-skeleton"
      className="flex flex-col gap-2"
    >
      <Skeleton className="h-3 w-20" />
      {Array.from({ length: chips }, (_, i) => (
        <Skeleton key={i} className="h-6 w-36 rounded-chip" />
      ))}
    </div>
  );
}

/** Props for `ActionListSkeleton`. */
export interface ActionListSkeletonProps {
  /** How many rows. @default 3 */
  rows?: number;
}

/** `ActionListSkeleton` — inset action rows while they load: a status circle, a title bar and a meta bar. @example <ActionListSkeleton rows={3} /> */
export function ActionListSkeleton({ rows = 3 }: ActionListSkeletonProps) {
  return (
    <ActionList aria-hidden data-slot="action-list-skeleton">
      {Array.from({ length: rows }, (_, i) => (
        <ActionListItem key={i} className="hover:not-focus-visible:bg-none">
          <Skeleton className="size-4 rounded-full" />
          {/* Each bar sits in its text line's height (a 20px title, a 16px meta line), so the
              two keep the row's height and a gap between them. */}
          <ItemContent>
            <Skeleton className="my-0.75 h-3.5 w-40" />
            <Skeleton className="my-0.5 h-3 w-24" />
          </ItemContent>
        </ActionListItem>
      ))}
    </ActionList>
  );
}

/** Props for `RecordDetailsSectionSkeleton`. */
export interface RecordDetailsSectionSkeletonProps {
  /** What loads under the header bar. @default undefined */
  children?: React.ReactNode;
}

/** `RecordDetailsSectionSkeleton` — a section header bar over its loading content. @example <RecordDetailsSectionSkeleton><ActionListSkeleton /></RecordDetailsSectionSkeleton> */
export function RecordDetailsSectionSkeleton({
  children,
}: RecordDetailsSectionSkeletonProps) {
  return (
    <div
      aria-hidden
      data-slot="record-details-section-skeleton"
      className="flex min-w-0 flex-col gap-2"
    >
      <div className="flex min-h-6 items-center">
        <Skeleton className="h-3.5 w-28" />
      </div>
      {children}
    </div>
  );
}
