import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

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
        // A column never wraps: a wrapping column sizes each child at its content width before
        // stretching it, so a child whose height follows its width (an editor, an image) keeps the
        // narrow height and spills over the next one.
        "not-prose flex min-h-32 flex-wrap items-center justify-center gap-3 rounded-card border border-border bg-card p-6 [&.flex-col]:flex-nowrap",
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
        <span className="truncate text-xs text-muted-foreground">{meta}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1">{children}</span>
    </div>
  );
}
