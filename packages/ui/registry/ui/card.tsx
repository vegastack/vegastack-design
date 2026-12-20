// @vegastack card@0.183.0 sha256-x2asKviC9Xyijw9df8H/hx497HKsgifaMUGm0uAu8Kg=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@vegastack/design";
import { Skeleton } from "@/components/ui/skeleton";

/** The card's ground (DS-2.27): `tonal` is the resting surface step (BRD-14); `plain` has no fill. */
type CardSurface = "tonal" | "plain";
/** A faint texture under the content (decision 28): only on cards that stand for a thing. */
type CardPattern = "grain" | "dots" | "iso" | "mesh";

/** Each pattern's layer: the `surface-*` utilities (DS-2.5), under the content. */
const CARD_PATTERN: Record<CardPattern, string> = {
  grain: "surface-grain",
  dots: "surface-dots",
  iso: "surface-iso",
  mesh: "surface-mesh",
};

/** Props accepted by `Card`. */
type CardProps = Omit<React.ComponentProps<"div">, "ref"> & {
  ref?: React.Ref<HTMLElement>;
  /** The element the card renders as (`<article />`, `<section />`), Base UI's `render`. @default undefined */
  render?: useRender.RenderProp;
  /** `sm` tightens the card's spacing to 12px. @default "default" */
  size?: "default" | "sm";
  /**
   * `outline` is the tone-less bordered card. Kept until R2: new code sets `surface`.
   * @default "default"
   */
  variant?: "default" | "outline";
  /** `tonal`: the resting surface step, no border. `plain`: no fill (it sits on its section's ground). @default "tonal" */
  surface?: CardSurface;
  /** A faint texture under the content, for a card that stands for a thing (a company, a space, an agent). @default undefined */
  pattern?: CardPattern;
  /** Full-bleed media on top (a cover, a preview, a scene), clipped by the card's top corners. @default undefined */
  media?: React.ReactNode;
  /** Where the whole card goes: the card renders as one link. Put no other control inside it. @default undefined */
  href?: string;
  /** The link element to render instead of `<a>` (a router `Link`); it receives `href`, `className` and the card's attributes. @default undefined */
  linkRender?: React.ReactElement<Record<string, unknown>>;
  /** A pressed linked card sinks (`press`, T3). @default true when `href` is set */
  press?: boolean;
  /**
   * The hover lift (MOT-20): on hover or keyboard focus the surface widens 6px each side, never
   * its height. A tonal card keeps its surface and gains one soft shadow (`hover-lift`); a plain
   * card's fill arrives widened (`hover-lift-fill`). Overview and template cards only.
   * @default false
   */
  lift?: boolean;
};

function Card({
  className,
  size = "default",
  variant = "default",
  surface = "tonal",
  pattern,
  media,
  href,
  linkRender,
  press,
  lift = false,
  children,
  ref,
  render,
  ...props
}: CardProps) {
  const linked = href !== undefined;
  const plain = surface === "plain" || variant === "outline";
  const pressed = press ?? linked;
  const cardProps = {
    "data-slot": "card",
    "data-size": size,
    "data-variant": variant,
    "data-surface-kind": surface,
    "data-pattern": pattern,
    "data-lift": lift ? "" : undefined,
    // BRD-14: the default card is a tonal surface with no border; forced colours draw its edge.
    "data-surface": !plain && !lift ? "" : undefined,
    className: cn(
      "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-card bg-card py-(--card-spacing) text-sm text-card-foreground [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-card *:[img:last-child]:rounded-b-card data-[variant=outline]:border data-[variant=outline]:border-border data-[variant=outline]:bg-transparent",
      // DS-2.27: the ground, the texture layer, full-bleed media, the whole-card link and the lift.
      surface === "plain" && "bg-transparent",
      (pattern !== undefined || lift) && "relative isolate",
      media != null && "pt-0",
      linked &&
        "text-inherit no-underline outline-none hover:no-underline focus-visible:no-underline",
      linked && !lift && "state-layer focus-visible:layer-focus",
      pressed && "press",
      lift &&
        cn(
          "overflow-visible bg-transparent",
          plain ? "hover-lift-fill" : "hover-lift",
          "focus-visible:before:-inset-x-1.5",
        ),
      className,
    ),
  };
  const content = (
    <>
      {pattern !== undefined ? (
        <span
          aria-hidden="true"
          data-slot="card-pattern"
          className={cn(
            "pointer-events-none absolute inset-0 -z-1 rounded-[inherit]",
            CARD_PATTERN[pattern],
          )}
        />
      ) : null}
      {media != null ? (
        <div
          data-slot="card-media"
          className="relative min-w-0 overflow-hidden rounded-t-card"
        >
          {media}
        </div>
      ) : null}
      {children}
    </>
  );
  return useRender({
    defaultTagName: linked ? "a" : "div",
    render: linked ? (linkRender ?? render) : render,
    ref,
    props: mergeProps<"div">(
      cardProps as React.ComponentProps<"div">,
      props,
      { children: content },
      linked ? ({ href } as React.ComponentProps<"div">) : {},
    ),
  });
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

export type { CardProps, CardSurface, CardPattern };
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
