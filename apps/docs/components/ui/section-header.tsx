// @vegastack section-header@0.188.0 sha256-BWThxW92Z0HX49VGbNcFDbN2zHTi9tYymjVzWtTK4u0=

import * as React from "react";
import { cn } from "@vegastack/design";

/* ---
`SectionHeader` is the one title row of a section in a page's content or a panel: the title, an
optional count in tabular figures, and an optional action at the end, centred on the title's line
(P1a, polish Sales feedback 2026-12-15). A create-a-linked-thing action lives here — "New task" in
a contact's Open work, "Log activity" in its Activity — as a ghost `Button size="sm"`; the
record's own verbs live in the page bar's ⋯, and its one primary on the `RecordHeader` title row.

Deliberately NOT done here: no section wrapper, no folding and no frame. The host owns the
`section` (name it with `titleId`), `RecordDetailsSection` and `RecordPanelSection` own a rail's
folding sections, and `BlockHeader` owns an embedded block's header.
--- */

/** Props accepted by `SectionHeader`. */
export interface SectionHeaderProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "title"
> {
  /** The section's title ("Open work", "Activity"). */
  title: React.ReactNode;
  /**
   * How many the section holds, after the title in the muted ink and tabular figures.
   * @default undefined
   */
  count?: React.ReactNode;
  /** One quiet line under the title: what the section is for. @default undefined */
  description?: React.ReactNode;
  /**
   * `muted` sets the title in the muted ink, for a quiet section beside the page's main one.
   * @default "default"
   */
  tone?: "default" | "muted";
  /**
   * The section's action at the end of the row, centred on the title's line: a create-a-linked-
   * thing action as `Button variant="ghost" size="sm"`, or the section's view controls.
   * @default undefined
   */
  action?: React.ReactNode;
  /**
   * The heading's level: `h2` for a section of a page, `h3` inside a peek or under an `h2`.
   * @default "h2"
   */
  headingLevel?: "h2" | "h3";
  /**
   * `lg` — a page-level section that heads a grid of cards ("Your spaces"), 18/600, one step
   * above the cards' 16/600 titles. `default` — a section of a record's content, 16/600. `sm` — a
   * section of a side panel or a card, 14/500.
   * @default "default"
   */
  size?: "lg" | "default" | "sm";
  /**
   * The heading's id, so the host's `section` can name itself with `aria-labelledby`.
   * @default undefined
   */
  titleId?: string;
}

/**
 * `SectionHeader` — a section's title row: the title, an optional `count`, and an optional
 * `action` right-aligned on the title's line.
 *
 * @example
 * <section aria-labelledby="open-work">
 *   <SectionHeader titleId="open-work" title="Open work" count={3}
 *     action={<Button variant="ghost" size="sm"><Plus />New task</Button>} />
 *   …
 * </section>
 */
export function SectionHeader({
  title,
  count,
  description,
  tone = "default",
  action,
  headingLevel = "h2",
  size = "default",
  titleId,
  className,
  ...props
}: SectionHeaderProps) {
  const Heading = headingLevel;
  const row = (
    <div
      data-slot="section-header"
      data-size={size}
      className={cn(
        // One line box the height of a 32px (`sm`: 28px) button, so the action and the title share
        // a centre and a row with an action is as tall as one without.
        "flex min-w-0 items-center justify-between gap-3",
        size === "sm" ? "min-h-7" : "min-h-8",
        description == null && className,
      )}
      {...(description == null ? props : undefined)}
    >
      <Heading
        id={titleId}
        data-slot="section-header-title"
        className={cn(
          "min-w-0 wrap-break-word",
          tone === "muted" ? "text-muted-foreground" : "text-foreground",
          size === "sm"
            ? "text-sm font-medium"
            : size === "lg"
              ? "text-lg font-semibold"
              : "text-base font-semibold",
        )}
      >
        {title}
        {count == null ? null : (
          <>
            {/* A real space, so the accessible name reads "Open work 3", not "Open work3". */}{" "}
            <span
              data-slot="section-header-count"
              className="ms-0.5 font-normal text-muted-foreground tabular-nums"
            >
              {count}
            </span>
          </>
        )}
      </Heading>
      {action ? (
        <div
          data-slot="section-header-action"
          // Optical alignment: a ghost button last at the edge is pulled out by its own inline
          // padding (10px), so its label, not its invisible box, ends on the content's edge.
          className="flex shrink-0 items-center gap-1 [&>[data-variant=ghost]:last-child]:-me-2.5"
        >
          {action}
        </div>
      ) : null}
    </div>
  );
  if (description == null) return row;
  return (
    <div
      data-slot="section-header-group"
      className={cn("flex min-w-0 flex-col", className)}
      {...props}
    >
      {row}
      <p
        data-slot="section-header-description"
        className="text-small text-pretty wrap-break-word text-muted-foreground"
      >
        {description}
      </p>
    </div>
  );
}
