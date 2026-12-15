// @vegastack record-overview@0.173.0 sha256-3E4HyG6QdswjuEppxLig08zst6kIwB9c18y6IvptduE=

import * as React from "react";
import { cn } from "@vegastack/design";

/* ------------------------------------------------------------------------------------------------
 * RecordOverview — a record's Overview tab, one column in the reading width (L21, API-51):
 *
 *   Brief (RecordBrief) → Up next (UpNext) → related records (PreviewCardGrid) → People
 *   (PeopleStrip) → Recent (three entries and "See all activity")
 *
 * Sections part by space, never by lines or boxes (L1, L22). On a first visit the sections settle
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
 *   <RecordOverviewSection title="People"><PeopleStrip people={people} /></RecordOverviewSection>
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
        "mx-auto flex w-full max-w-reading min-w-0 flex-col gap-10",
        // At most five settle; the stagger's tail shares the fifth's delay.
        settle && "motion-stagger [--vs-stagger-step:40ms]",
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
}

/**
 * `RecordOverviewSection` — one Overview section: a title row (title, muted count, one action at
 * the end) over its content, 12px below.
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
  headingLevel: Heading = "h2",
  className,
  children,
  ...props
}: RecordOverviewSectionProps) {
  const id = React.useId();
  return (
    <section
      data-slot="record-overview-section"
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      {/* The section title row; it becomes `SectionHeader` once that part ships. */}
      <div
        data-slot="record-overview-section-header"
        className="flex min-h-8 min-w-0 items-center justify-between gap-3"
      >
        <Heading
          id={id}
          className="min-w-0 text-base font-semibold text-foreground wrap-break-word"
        >
          {title}
          {count == null ? null : (
            <>
              {" "}
              <span className="ms-0.5 font-normal text-muted-foreground tabular-nums">
                {count}
              </span>
            </>
          )}
        </Heading>
        {action ? (
          <div className="flex shrink-0 items-center gap-1">{action}</div>
        ) : null}
      </div>
      {children}
    </section>
  );
}
