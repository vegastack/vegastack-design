// @vegastack made-card@0.183.0 sha256-AJ6vxP29PHABhyMEvrX4yTtpVVrvem/zOn91rbvB034=

import * as React from "react";
import { cn } from "@vegastack/design";

import { buttonVariants } from "@/components/ui/button";
import { FileTile } from "@/components/ui/file-tile";
import { AppLink } from "@/components/ui/link-provider";

/* ------------------------------------------------------------------------------------------------
 * MadeCard — a page or a table the agent made, shown in the thread as itself: a compact,
 * transparent card with a neutral kind tile (`FileTile mono`), the title, a quiet line (kind and
 * place in Library), Open, and the first lines (a page) or the first rows (a table) fading at the
 * foot. Never a full preview in the thread: Open goes to the page or table. Real files (a PDF, a
 * spreadsheet) are a `FileCard size="lg"`, not this.
 * ----------------------------------------------------------------------------------------------*/

/** The words `MadeCard` says. */
export interface MadeCardLabels {
  /** @default "Open" */
  open: string;
  /** The Open link's accessible name. @default "Open {title}" */
  openNamed: (title: string) => string;
}

const DEFAULT_LABELS: MadeCardLabels = {
  open: "Open",
  openNamed: (title) => `Open ${title}`,
};

/** Props accepted by `MadeCard`. */
export interface MadeCardProps extends Omit<
  React.ComponentPropsWithRef<"article">,
  "title" | "children"
> {
  /** The page's or table's title. */
  title: string;
  /** What the agent made. */
  kind: "page" | "table";
  /**
   * The first lines of a page (a heading and a paragraph) or the first rows of a table; it fades
   * at its foot. @default undefined
   */
  preview?: React.ReactNode;
  /** Where Open goes. */
  href: string;
  /** The quiet line under the title ("Table · 14 rows · Library › Halo Hotels"). @default undefined */
  meta?: React.ReactNode;
  /** The words shown. @default English */
  labels?: Partial<MadeCardLabels>;
}

/**
 * `MadeCard` — a page or table the agent made: a neutral kind tile, the title, a quiet line and
 * Open, then the first lines or rows fading at the foot.
 *
 * @example
 * <MadeCard kind="page" title="Halo lobby lighting brief" meta="Page · Library › Halo Hotels"
 *   href="/library/pages/42" preview={<p>Warm, even light on the east wall…</p>} />
 */
export function MadeCard({
  title,
  kind,
  preview,
  href,
  meta,
  labels: labelsProp,
  className,
  ...props
}: MadeCardProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  return (
    <article
      data-slot="made-card"
      data-kind={kind}
      aria-label={title}
      className={cn(
        "flex max-w-130 min-w-0 flex-col gap-3 corner-scope rounded-(--corner-inner) [--corner-outer:var(--corner-bubble)] [--inset:calc(var(--spacing)*1.5)] border border-thread-hairline px-3.5 pt-3 pb-3",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-3">
        <FileTile kind={kind} mono size={32} aria-hidden="true" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span
            data-slot="made-card-title"
            className="min-w-0 truncate text-sm font-medium text-foreground"
          >
            {title}
          </span>
          {meta != null ? (
            <span
              data-slot="made-card-meta"
              className="min-w-0 truncate text-small text-muted-foreground"
            >
              {meta}
            </span>
          ) : null}
        </div>
        <AppLink
          href={href}
          data-slot="made-card-open"
          aria-label={labels.openNamed(title)}
          className={cn(
            buttonVariants({ variant: "secondary", size: "sm", shape: "pill" }),
            "shrink-0 px-3 no-underline",
          )}
        >
          {labels.open}
        </AppLink>
      </div>
      {preview != null ? (
        <div
          data-slot="made-card-preview"
          className={cn(
            "min-w-0 overflow-hidden text-small",
            kind === "page"
              ? "max-h-21 text-muted-foreground mask-b-from-55%"
              : "mask-b-from-60%",
          )}
        >
          {preview}
        </div>
      ) : null}
    </article>
  );
}
