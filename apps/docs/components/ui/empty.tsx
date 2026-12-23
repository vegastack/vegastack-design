// @vegastack empty@0.192.0 sha256-i9tjEjXlG0291MonJsgg5t9NAKUy0o7k+8y+gQKwXu8=

"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { Inbox } from "lucide-react";
import { cn } from "@vegastack/design";
import {
  Illustration,
  type IllustrationName,
} from "@/components/ui/illustration";

/** How much room the empty state takes, from a whole view down to one line in a card. */
type EmptyTier = "hero" | "page" | "section" | "compact" | "inline";

const EMPTY_TIER: Record<
  EmptyTier,
  { root: string; art: number; title: string; description: string }
> = {
  hero: {
    root: "px-6 py-16",
    art: 150,
    title: "mt-5 text-lg font-semibold",
    description: "mt-1.5 text-sm/6",
  },
  page: {
    root: "px-6 py-10",
    art: 150,
    title: "mt-5 text-lg font-semibold",
    description: "mt-1.5 text-sm/6",
  },
  section: {
    root: "px-4 py-8",
    art: 120,
    title: "mt-4 text-base font-semibold",
    description: "mt-1 text-sm/6",
  },
  // A menu or the ⌘K palette with nothing to list: the same drawing, small.
  compact: {
    root: "px-4 py-6",
    art: 72,
    title: "mt-2 text-sm font-medium",
    description: "mt-0.5 text-small",
  },
  // One muted line where the list would be, read from the start like the rows it stands in
  // for (the design's "No related tasks"): no box, no art.
  inline: {
    root: "items-start text-start text-sm",
    art: 0,
    title: "text-muted-foreground",
    description: "mt-0.5",
  },
};

/** The two empties every list shares: nothing matched, and nothing loaded. */
const EMPTY_PRESET = {
  "no-results": {
    art: "sketch-search" as IllustrationName,
    title: "No results",
  },
  error: {
    art: "sketch-connect" as IllustrationName,
    title: "Couldn’t load this",
  },
} as const;

/** The one-part empty state (DS-2.24): art, a title, a line, one action. */
interface EmptyStateProps {
  /**
   * `hero` a whole view with nothing yet, `page` a page's list, `section` a section or panel,
   * `compact` a menu or the ⌘K palette (inside `CommandEmpty`), `inline` one line in a card (no
   * art). @default "section"
   */
  tier?: EmptyTier;
  /** A drawing of the set by name, or your own node. Not drawn at `inline`. @default the preset's */
  art?: IllustrationName | React.ReactNode;
  /** `no-results` (search art, "No results") or `error` ("Couldn't load this"). @default undefined */
  preset?: keyof typeof EMPTY_PRESET;
  /** What's empty, in the words of copy.md › Empty states. @default the preset's */
  title?: React.ReactNode;
  /** One line: why, or what to do. @default undefined */
  description?: React.ReactNode;
  /** One action: a Button. @default undefined */
  action?: React.ReactNode;
}

function Empty({
  className,
  icon,
  size = "default",
  tier,
  art,
  preset,
  title,
  description,
  action,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> &
  EmptyStateProps & {
    icon?: React.ReactNode;
    /** The composed empty's size; kept until R2. Prefer `tier`. @default "default" */
    size?: "default" | "sm";
  }) {
  if (
    title !== undefined ||
    description !== undefined ||
    action !== undefined ||
    tier ||
    art !== undefined ||
    preset
  ) {
    const t = EMPTY_TIER[tier ?? "section"];
    const p = preset ? EMPTY_PRESET[preset] : undefined;
    const drawing = art !== undefined ? art : p?.art;
    const heading = title ?? p?.title;
    return (
      <div
        data-slot="empty"
        data-tier={tier ?? "section"}
        data-preset={preset}
        role={preset === "error" ? "alert" : undefined}
        className={cn(
          "flex w-full min-w-0 flex-col text-balance",
          tier !== "inline" && "items-center justify-center text-center",
          // Composed from the parts: the same distances as the one-part empty.
          "[&>[data-slot=empty-header]]:gap-1.5 [&>*+[data-slot=empty-content]]:mt-5",
          tier === "inline" &&
            "[&>*+[data-slot=empty-content]]:mt-2 [&>[data-slot=empty-content]]:items-start [&>[data-slot=empty-header]]:items-start",
          t.root,
          className,
        )}
        {...props}
      >
        {tier !== "inline" && drawing != null ? (
          typeof drawing === "string" ? (
            <Illustration name={drawing as IllustrationName} size={t.art} />
          ) : (
            drawing
          )
        ) : null}
        {heading != null ? (
          <div
            data-slot="empty-title"
            className={cn(
              "wrap-anywhere",
              t.title,
              (tier === "inline" || drawing == null) && "mt-0",
            )}
          >
            {heading}
          </div>
        ) : null}
        {description ? (
          <p
            data-slot="empty-description"
            className={cn(
              // Said on the paragraph itself: the base style of every `p` is `pretty`.
              "max-w-[38ch] text-balance text-muted-foreground wrap-anywhere",
              t.description,
              // A line with no title above it keeps the title's distance from the art.
              heading == null && drawing != null && tier !== "inline" && "mt-4",
            )}
          >
            {description}
          </p>
        ) : null}
        {action ? (
          <div
            data-slot="empty-content"
            className={tier === "inline" ? "mt-2" : "mt-5"}
          >
            {action}
          </div>
        ) : null}
        {children}
      </div>
    );
  }
  return (
    <div
      data-slot="empty"
      data-size={size}
      className={cn(
        "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-5 rounded-card border-dashed p-6 text-center text-balance",
        // An empty state always shows an icon: the default one stands down when the
        // composition brings its own `EmptyMedia`.
        "has-[[data-slot=empty-icon]:not([data-default])]:[&>[data-default]]:hidden",
        // The compact size for a small inline empty — "No tasks yet" inside a card.
        "data-[size=sm]:gap-3 data-[size=sm]:rounded-block data-[size=sm]:p-4 data-[size=sm]:[&_[data-slot=empty-icon]]:mb-0 data-[size=sm]:[&_[data-slot=empty-icon][data-variant=icon]]:size-10 data-[size=sm]:[&_[data-slot=empty-icon][data-variant=icon]_svg]:size-5",
        className,
      )}
      {...props}
    >
      <EmptyMedia variant="icon" data-default="" className="mb-0">
        {icon ?? <Inbox aria-hidden />}
      </EmptyMedia>
      {children}
    </div>
  );
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center gap-1.5", className)}
      {...props}
    />
  );
}

const emptyMediaVariants = cva(
  "mb-3.5 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        // A 48px neutral tile (IconTile's `neutral` tone and `rounded-tile`) with a 24px muted
        // icon; the tile sizes ANY icon passed in, so a consumer's own `size-*` on the svg cannot
        // shrink it (the compact `sm` Empty takes 40px / 20px). Kept for the composed empty
        // until R2; the one `Empty` draws art or nothing.
        icon: "flex size-12 shrink-0 items-center justify-center rounded-tile bg-state-tile text-muted-foreground [&_svg]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  );
}

function EmptyTitle({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "font-heading text-sm font-medium wrap-anywhere",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "empty-title",
    },
  });
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "text-sm/relaxed text-muted-foreground wrap-anywhere [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary-text accented:[&>a]:text-link accented:[&>a:hover]:text-link-hover",
        className,
      )}
      {...props}
    />
  );
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5 text-sm text-balance",
        className,
      )}
      {...props}
    />
  );
}

export type { EmptyTier, EmptyStateProps };

export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
};
