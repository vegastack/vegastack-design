// @vegastack card@0.176.0 sha256-VWU+Jrv0xFC79iw4pVDqggpFfiDQzRUXvEQ2xCOgfNE=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@vegastack/design";
import { Skeleton } from "@/components/ui/skeleton";

function Card({
  className,
  size = "default",
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm";
  variant?: "default" | "outline";
}) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-variant={variant}
      // BRD-14: the default card is a tonal surface with no border; forced colours draw its edge.
      data-surface={variant === "default" ? "" : undefined}
      className={cn(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-card bg-card py-(--card-spacing) text-sm text-card-foreground [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-card *:[img:last-child]:rounded-b-card data-[variant=outline]:border data-[variant=outline]:border-border data-[variant=outline]:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-card px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className,
      )}
      {...props}
    />
  );
}

function CardTitle({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "card-title",
    },
  });
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className,
      )}
      {...props}
    />
  );
}

/**
 * LAY-34 (DS-2.31): a body slot stacks its children in a column, 16px apart by default, and takes
 * `gap` for another step; the app never re-stacks it with `flex flex-col gap-N`. Literal classes,
 * so a consumer's Tailwind scanner sees them.
 */
const BODY_GAP = {
  0: "gap-0",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
} as const;

function CardContent({
  className,
  gap = 4,
  ...props
}: React.ComponentProps<"div"> & {
  /** The space between the children, in spacing steps. @default 4 */
  gap?: keyof typeof BODY_GAP;
}) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        "flex flex-col px-(--card-spacing)",
        BODY_GAP[gap] ?? BODY_GAP[4],
        className,
      )}
      {...props}
    />
  );
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-card bg-state-tile p-(--card-spacing)",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `CardSkeleton` — a card's placeholder (API-67, DS-2.31): the card's own surface and padding, a
 * title bar, an optional description bar and `lines` lines of body, hidden from assistive
 * technology. Name the loading region around it.
 *
 * @example
 * <CardSkeleton lines={3} />
 */
function CardSkeleton({
  lines = 2,
  description = false,
  size = "default",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** How many body lines. @default 2 */
  lines?: number;
  /** Draws a description bar under the title. @default false */
  description?: boolean;
  /** The card's size, as `Card`'s. @default "default" */
  size?: "default" | "sm";
}) {
  return (
    <Card
      aria-hidden
      size={size}
      data-slot="card-skeleton"
      className={className}
      {...props}
    >
      <CardHeader>
        <Skeleton className="h-4 w-32" />
        {description ? <Skeleton className="h-3.5 w-48 max-w-full" /> : null}
      </CardHeader>
      {lines > 0 ? (
        <CardContent gap={2}>
          {Array.from({ length: lines }, (_, i) => (
            <Skeleton
              key={i}
              className={cn("h-3.5", i % 2 === 0 ? "w-full" : "w-3/4")}
            />
          ))}
        </CardContent>
      ) : null}
    </Card>
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
  CardSkeleton,
};
