// @vegastack skeleton@0.205.10 sha256-0akga4fEW8l9wHBsM/VvFM2QlNDbFhU+7+RrdzoqV10=

import { cn } from "@vegastack/design";

// A `<span>`, drawn as a block: a placeholder often stands in for words inside a `<p>`, where the
// browser moves a `<div>` out of the paragraph and hydration fails (React #418).
function Skeleton({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="skeleton"
      className={cn("block skeleton-breathe rounded-inline", className)}
      {...props}
    />
  );
}

/** Line widths for `SkeletonText`'s `text` variant, cycled: a paragraph never reads as a block. */
const TEXT_WIDTHS = ["w-48", "w-full", "w-3/4"];

/**
 * API-67 (DS-2.31): a bar's height and the gap between bars follow the line they stand for — the
 * cap height of the text size inside its line box — so a placeholder sits where its text will.
 */
const TEXT_SIZES = {
  xs: { bar: "h-3", gap: "gap-1" },
  sm: { bar: "h-3.5", gap: "gap-1.5" },
  base: { bar: "h-4", gap: "gap-2" },
  title: { bar: "h-7", gap: "gap-1" },
} as const;

/**
 * `SkeletonText` — placeholder lines while text loads: `text`, bars of varied widths sized from
 * the text they stand for (`size`); `rows`, full-width 20px bars 8px apart (a list's rows). Hidden
 * from assistive technology; name the loading region around it.
 *
 * @example
 * <SkeletonText lines={3} />
 * <SkeletonText size="title" />
 */
function SkeletonText({
  lines = 1,
  size = "sm",
  variant = "text",
  className,
  ...props
}: React.ComponentProps<"div"> & {
  /** How many lines. @default 1 */
  lines?: number;
  /**
   * The text the lines stand for: `xs` 12px, `sm` 13px body, `base` 15px, `title` a page title.
   * `rows` ignores it. @default "sm"
   */
  size?: keyof typeof TEXT_SIZES;
  /** `text` lines of varied width, or full-width `rows`. @default "text" */
  variant?: "text" | "rows";
}) {
  const text = TEXT_SIZES[size] ?? TEXT_SIZES.sm;
  return (
    <div
      aria-hidden
      data-slot="skeleton-text"
      data-variant={variant}
      data-size={variant === "text" ? size : undefined}
      className={cn(
        "flex flex-col",
        variant === "text" ? text.gap : "gap-2",
        className,
      )}
      {...props}
    >
      {Array.from({ length: Math.max(0, lines) }, (_, index) => (
        <Skeleton
          key={index}
          className={
            variant === "text"
              ? cn(
                  text.bar,
                  lines === 1
                    ? "w-48 max-w-full"
                    : TEXT_WIDTHS[index % TEXT_WIDTHS.length],
                )
              : "h-5 w-full rounded-item"
          }
        />
      ))}
    </div>
  );
}

export { Skeleton, SkeletonText };
