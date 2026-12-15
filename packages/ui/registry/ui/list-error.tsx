// @vegastack list-error@0.166.1 sha256-AE5Yx7dajGGuTZAepkbeGWpZjSeLMedLk9uugBP6sXE=

import * as React from "react";
import { cva } from "class-variance-authority";
import { TriangleAlert } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";

/**
 * Where the failed load stands, and so how much room it takes (API-50, the one failed-load part):
 * `inline` — one line inside a card, a panel section or a menu; `section` — where a list's rows or
 * a section's body would be; `page` — the whole view failed.
 */
export type ListErrorSize = "inline" | "section" | "page";

const listErrorVariants = cva("", {
  variants: {
    size: {
      inline:
        "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 py-1 text-start text-sm",
      section:
        "flex flex-col items-center gap-2 px-6 py-10 text-center text-balance",
      page: "flex min-h-80 flex-col items-center justify-center gap-3 px-6 py-24 text-center text-balance",
    },
  },
  defaultVariants: { size: "section" },
});

const iconVariants = cva("shrink-0 text-destructive-text", {
  variants: {
    size: {
      inline: "size-4",
      section:
        "flex size-10 items-center justify-center rounded-tile bg-muted [&_svg]:size-5",
      page: "flex size-12 items-center justify-center rounded-tile bg-muted [&_svg]:size-6",
    },
  },
  defaultVariants: { size: "section" },
});

/** Props for {@link ListError}. */
export interface ListErrorProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> {
  /**
   * What did not load, as the reader calls it ("tasks", "the Inbox", "comments"). The title reads
   * "Couldn't load {things}"; `title` replaces the whole sentence when it must say more.
   * @default undefined
   */
  things?: string;
  /**
   * The whole title, when "Couldn't load {things}" does not fit. One line, no full stop.
   * @default "Couldn't load {things}" (or "Couldn't load this" without `things`)
   */
  title?: React.ReactNode;
  /** One more line, when there is something to add. Never on `inline`. @default undefined */
  description?: React.ReactNode;
  /** Called by Try again. */
  onRetry: () => void;
  /** Try again shows its progress in place while it loads again. @default false */
  retrying?: boolean;
  /**
   * `inline` — one line (icon, title, Try again) inside a card, a section or a menu; `section` —
   * where the rows would be; `page` — the whole view failed.
   * @default "section"
   */
  size?: ListErrorSize;
}

/**
 * ListError — the one failed-load state (API-50): what did not load, and Try again. It stands where
 * the content would be, at one of three sizes; a later page that fails is `LoadMore`'s.
 *
 * @example
 * <ListError things="the Inbox" onRetry={refetch} retrying={isFetching} />
 * <ListError size="inline" things="members" onRetry={refetch} />
 * <ListError size="page" things="this project" onRetry={refetch} />
 */
export function ListError({
  things,
  title,
  description,
  onRetry,
  retrying = false,
  size = "section",
  className,
  ...props
}: ListErrorProps) {
  const heading = title ?? `Couldn’t load ${things ?? "this"}`;
  const inline = size === "inline";
  const Title = inline ? "span" : size === "page" ? "h2" : "h3";
  return (
    <div
      role="alert"
      data-slot="list-error"
      data-size={size}
      className={cn(listErrorVariants({ size }), className)}
      {...props}
    >
      <span aria-hidden className={iconVariants({ size })}>
        <TriangleAlert className={inline ? "size-4" : undefined} />
      </span>
      <Title
        className={cn(
          "font-medium",
          inline
            ? "min-w-0 text-sm"
            : size === "page"
              ? "text-base"
              : "text-sm",
        )}
      >
        {heading}
      </Title>
      {description && !inline ? (
        <p className="max-w-80 text-sm text-muted-foreground">{description}</p>
      ) : null}
      <Button
        variant={inline ? "ghost" : "outline"}
        size={inline ? "xs" : "sm"}
        className={inline ? "-my-1" : "mt-2"}
        loading={retrying}
        onClick={onRetry}
      >
        Try again
      </Button>
    </div>
  );
}
