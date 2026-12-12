// @vegastack list-error@0.162.0 sha256-IaMaa759jfwuwkSSLmGInOOhNFaPCMQpUVlpXQjsue4=

import * as React from "react";
import { TriangleAlert } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";

/** Props for {@link ListError}. */
export interface ListErrorProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> {
  /** One sentence saying what did not load ("Couldn't load the Inbox."). */
  title: React.ReactNode;
  /** One more line, when there is something to add. @default undefined */
  description?: React.ReactNode;
  /** Called by Retry. */
  onRetry: () => void;
  /** Retry shows its progress in place while the list loads again. @default false */
  retrying?: boolean;
}

/**
 * ListError — the one failed-load state for a list: what did not load, and Retry. It stands where
 * the list's rows would be; a later page that fails is `LoadMore`'s, which reads Retry too.
 *
 * @example
 * <ListError title="Couldn't load the Inbox." onRetry={refetch} retrying={isFetching} />
 */
export function ListError({
  title,
  description,
  onRetry,
  retrying = false,
  className,
  ...props
}: ListErrorProps) {
  return (
    <div
      role="alert"
      data-slot="list-error"
      className={cn(
        "flex flex-col items-center gap-2 px-6 py-12 text-center",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className="flex size-10 items-center justify-center rounded-tile bg-muted text-destructive-text [&_svg]:size-5"
      >
        <TriangleAlert />
      </span>
      <h3 className="text-sm font-medium">{title}</h3>
      {description ? (
        <p className="max-w-64 text-xs text-muted-foreground">{description}</p>
      ) : null}
      <Button
        variant="outline"
        size="sm"
        className="mt-2"
        loading={retrying}
        onClick={onRetry}
      >
        Retry
      </Button>
    </div>
  );
}
