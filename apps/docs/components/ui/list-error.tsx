// @vegastack list-error@0.205.10 sha256-MZrIpEx28jrdeBp6HLcjnyvQKYGCPuv1rxBfjyxZwsc=

import * as React from "react";
import { RotateCw, TriangleAlert } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";

/**
 * Where the failed load stands, and so how much room it takes (API-50, the one failed-load part):
 * `inline` — one line inside a card, a panel section or a menu; `section` — where a list's rows or
 * a section's body would be; `page` — the whole view failed.
 */
export type ListErrorSize = "inline" | "section" | "page";

/** The one-line failure inside a card, a section or a menu; `section` and `page` are `Empty`'s. */
const INLINE = "flex min-w-0 items-start gap-x-2 py-1 text-start text-sm";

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
  if (size !== "inline")
    // A view or a list that failed is an empty state in the same drawing family (DS-2.24): the
    // error preset's sketch, what didn't load, one line and Try again as a pill.
    return (
      <Empty
        tier={size}
        preset="error"
        data-slot="list-error"
        data-size={size}
        title={heading}
        description={description}
        action={
          <Button
            variant="secondary"
            size="sm"
            shape="pill"
            loading={retrying}
            onClick={onRetry}
          >
            <RotateCw aria-hidden />
            Try again
          </Button>
        }
        className={cn(size === "page" && "min-h-80", className)}
        {...props}
      />
    );
  return (
    <div
      role="alert"
      data-slot="list-error"
      data-size={size}
      className={cn(INLINE, className)}
      {...props}
    >
      <TriangleAlert
        aria-hidden
        className="mt-0.5 size-4 shrink-0 text-destructive-text"
      />
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="min-w-0 text-sm font-medium">{heading}</span>
        <Button
          variant="ghost"
          size="xs"
          className="-my-1 -ms-2"
          loading={retrying}
          onClick={onRetry}
        >
          Try again
        </Button>
      </span>
    </div>
  );
}
