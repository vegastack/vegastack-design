import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * For a preview whose part docks a selection `ActionBar`. The bar is `fixed` to the viewport, so in
 * a docs page it lands on whichever frame sits at the bottom of the window, or is cut by the frame's
 * edge in a capture. A transform makes this frame its containing block: the bar docks to the
 * frame's own bottom edge, centred in it from `sm` up (its measured centre is a viewport
 * coordinate). The list's own selection spacer and the frame's padding keep the last row clear of it.
 */
export const DOCKED_BAR_FRAME =
  "transform-gpu sm:[&_[data-slot$=selection-bar]]:start-1/2";

export function Wrapper({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={cn(
        // The scope for hero demos used directly in MDX, outside ComponentPreview. It carried a
        // `vs-type-product` class until the shadcn reset collapsed the two type ladders into one
        // (TYP-1 = shadcn), so there is no longer a scale to re-enter.
        // A column never wraps: with no height to wrap against, Chromium sizes each item of a
        // wrapping column at its min-content width first, so an item whose text wraps word by word
        // there keeps that tall height once stretched (a page of empty space under a card).
        // A data grid here sits on the card, so its sticky layers fill with the card.
        "not-prose flex min-h-32 flex-wrap items-center justify-center gap-3 rounded-card border border-border bg-card p-6 [&.flex-col]:flex-nowrap [&_[data-slot=data-grid]]:[--data-grid-bg:var(--card)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * A record in context for a preview whose part is a trigger (L12: a designed preview, not a lone
 * button): an icon tile, the record's title and one line, and the part at the row's end — where
 * the app puts it. Tone on the frame, never an outline (L1).
 */
export function ContextRow({
  icon,
  title,
  meta,
  children,
  className,
}: {
  icon: ReactNode;
  title: string;
  meta: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group/record-row flex w-full max-w-md items-center gap-3 rounded-block bg-raised p-3",
        className,
      )}
    >
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-tile bg-muted text-muted-foreground [&_svg]:size-4"
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{title}</span>
        {/* The meta is a date and time: it wraps on a narrow row rather than cut the time. */}
        <span className="text-xs text-pretty text-muted-foreground">
          {meta}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1">{children}</span>
    </div>
  );
}
