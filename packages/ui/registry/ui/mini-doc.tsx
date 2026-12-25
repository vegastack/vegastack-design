// @vegastack preview-card@0.205.10 sha256-laFw45mtsWwfSwIwhQfbyE730XNstVH/SdHKMJK9Dug=

import * as React from "react";
import { cn } from "@vegastack/design";

/* ------------------------------------------------------------------------------------------------
 * MiniDoc — a page drawn small for a PreviewCard (L12): a sheet of paper rising from the bottom of
 * the frame with the page's first heading in Geist Serif (TYP-22, a human moment) and two faded
 * lines of its opening. Real data in, static.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `MiniDoc`. */
export interface MiniDocProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "title"
> {
  /** The page's first heading, in serif: plain text the host prepares for this reader. */
  title: string;
  /**
   * The opening words, faded into the page; omit for two placeholder lines. Plain text the host
   * prepares for this reader, not Markdown: a host cutting it from a page resolves the page's
   * mentions first (Text Edit › Restricted mentions, rule (f)). @default undefined
   */
  excerpt?: string;
  /** A small muted line above the heading ("Library · edited 2h ago"). @default undefined */
  kicker?: React.ReactNode;
  /** What a screen reader hears. Without it the preview is decorative. @default undefined */
  label?: string;
}

/**
 * `MiniDoc` — a page's first heading in Geist Serif and two faded lines, on a sheet of paper that
 * rises out of the card's preview area. Static; light and dark.
 *
 * @example
 * <MiniDoc kicker="Proposal" title="AI outreach for accounting firms" excerpt="Gulshan's list is cleaned, de-duplicated and split by region and segment." />
 */
export function MiniDoc({
  title,
  excerpt,
  kicker,
  label,
  className,
  ref,
  ...props
}: MiniDocProps) {
  return (
    <div
      ref={ref}
      data-slot="mini-doc"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex size-full min-w-0 items-end justify-center px-5 pt-4 select-none",
        className,
      )}
      {...props}
    >
      <div
        data-slot="mini-doc-page"
        className="flex h-full w-full max-w-80 flex-col gap-1.5 rounded-t-block border border-b-0 border-border bg-raised px-4 pt-3.5 shadow-sm"
      >
        {kicker != null ? (
          <span className="truncate text-xs text-muted-foreground">
            {kicker}
          </span>
        ) : null}
        <span
          data-slot="mini-doc-title"
          className="line-clamp-2 font-serif text-lg leading-snug text-foreground"
        >
          {title}
        </span>
        {excerpt ? (
          <span
            data-slot="mini-doc-excerpt"
            className="line-clamp-2 mask-b-from-30% text-xs leading-relaxed text-muted-foreground"
          >
            {excerpt}
          </span>
        ) : (
          <span aria-hidden className="flex flex-col gap-1.5 pt-1">
            <span className="h-1.5 w-full rounded-full bg-muted" />
            <span className="h-1.5 w-4/5 rounded-full bg-muted/60" />
          </span>
        )}
      </div>
    </div>
  );
}
