// @vegastack record-overview@0.205.10 sha256-wTOsgkiV8u2aW0vumpEp3qW9ftbsG/pmPd7w5GvUVtQ=

import * as React from "react";
import { cn } from "@vegastack/design";

import { SectionHeader } from "@/components/ui/section-header";

/* ------------------------------------------------------------------------------------------------
 * RecordOverview — a record's Overview tab, one column in the reading width (L21, API-51):
 *
 *   Brief (RecordBrief) → Up next (UpNext) → related records (PreviewCardGrid) → People
 *   (faces and names) → Recent (three entries and "See all activity")
 *
 * Sections part by space, never by lines or boxes (L1, L22). A section with nothing in it never
 * draws its heading over nothing (R4, Regent operator 15-12-2026): `empty` turns it into one quiet
 * line and one starter ("No deals yet · New deal"), or, with neither, folds it away. On a first visit the sections settle
 * in once, a short stagger of at most five (L23); pass `settle={false}` on a revisit or a back
 * navigation, where it shows at once. Server-safe; the parts it holds own their own state.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `RecordOverview`. */
export interface RecordOverviewProps extends React.ComponentPropsWithRef<"div"> {
  /** The sections settle in once (first visit). `false` on a revisit or back navigation. @default true */
  settle?: boolean;
}

/**
 * `RecordOverview` — the Overview column: its sections in the fixed order, 720px wide at most,
 * 40px apart, settling in once on a first visit.
 *
 * @example
 * <RecordOverview>
 *   <RecordBrief state="ready" text={brief.text} updatedAt={brief.at} />
 *   <RecordOverviewSection title="Up next"><UpNext items={next} /></RecordOverviewSection>
 *   <RecordOverviewSection title="Deals" count={2}><PreviewCardGrid columns={2}>…</PreviewCardGrid></RecordOverviewSection>
 *   <RecordOverviewSection title="People"><MembersStack people={people} /></RecordOverviewSection>
 *   <RecordOverviewSection title="Recent">…</RecordOverviewSection>
 * </RecordOverview>
 */
export function RecordOverview({
  settle = true,
  className,
  ...props
}: RecordOverviewProps) {
  return (
    <div
      data-slot="record-overview"
      data-settle={settle ? "" : undefined}
      className={cn(
        // On the page's start edge, under the title and tabs: a wide or narrowed page never insets it.
        "flex w-full max-w-reading min-w-0 flex-col gap-10",
        // At most five settle; the stagger's tail shares the fifth's delay.
        settle && "motion-stagger",
        // Empty sections in a row read as one short list of starters, 16px apart, not 40.
        "[&>[data-empty]+[data-empty]]:-mt-6",
        className,
      )}
      {...props}
    />
  );
}

/** Props accepted by `RecordOverviewSection`. */
export interface RecordOverviewSectionProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "title"
> {
  /** The section's title: "Up next", "Deals", "People", "Recent". */
  title: React.ReactNode;
  /** How many it holds, muted after the title. @default undefined */
  count?: React.ReactNode;
  /** One action at the title row's end: "See all activity", "New deal". @default undefined */
  action?: React.ReactNode;
  /** The heading's level. @default "h2" */
  headingLevel?: "h2" | "h3";
  /**
   * The section has nothing to show (R4): no heading, no content — `emptyLabel` and
   * `emptyStarter` on one quiet line, or nothing at all when neither is given (it folds away).
   * @default false
   */
  empty?: boolean;
  /** The empty line: "No deals yet", "Nothing scheduled". @default undefined */
  emptyLabel?: React.ReactNode;
  /**
   * The one starter after the empty line: a small ghost `Button` ("New deal", "Plan a follow-up").
   * @default undefined
   */
  emptyStarter?: React.ReactNode;
}

/**
 * `RecordOverviewSection` — one Overview section: a `SectionHeader` (title, muted count, one action
 * at the end) over its content, 12px below. Empty, it is one quiet line and a starter, or nothing.
 *
 * @example
 * <RecordOverviewSection
 *   title="Deals"
 *   empty={deals.length === 0}
 *   emptyLabel="No deals yet"
 *   emptyStarter={<Button variant="ghost" size="sm"><Plus />New deal</Button>}
 * >
 *   …
 * </RecordOverviewSection>
 *
 * @example
 * <RecordOverviewSection title="Recent" action={<Button variant="ghost" size="sm" render={<a href="#activity" />} nativeButton={false}>See all activity</Button>}>
 *   …
 * </RecordOverviewSection>
 */
export function RecordOverviewSection({
  title,
  count,
  action,
  headingLevel = "h2",
  empty = false,
  emptyLabel,
  emptyStarter,
  className,
  children,
  ...props
}: RecordOverviewSectionProps) {
  const id = React.useId();
  if (empty) {
    if (emptyLabel == null && emptyStarter == null) return null;
    // One line, named by its own words: the section's title would be a heading over nothing.
    return (
      <section
        data-slot="record-overview-section"
        data-empty=""
        aria-label={typeof title === "string" ? title : undefined}
        className={cn(
          "flex min-h-8 min-w-0 flex-wrap items-center gap-x-3 text-sm text-muted-foreground",
          // The starter (a ghost button) reads at the label's size, and its padding hangs before
          // it: inline it sits 2px after the label's words, and when a narrow column wraps it under
          // them its icon starts where the label does, never indented on a row of its own.
          "[&>[data-slot=button]]:-ms-2.5 [&>[data-slot=button]]:text-sm",
          className,
        )}
        {...props}
      >
        {emptyLabel != null ? (
          <span data-slot="record-overview-section-empty">{emptyLabel}</span>
        ) : null}
        {emptyStarter}
      </section>
    );
  }
  return (
    <section
      data-slot="record-overview-section"
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <SectionHeader
        titleId={id}
        title={title}
        count={count}
        action={action}
        headingLevel={headingLevel}
      />
      {children}
    </section>
  );
}
