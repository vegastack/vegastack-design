// @vegastack message-scroller@0.205.10 sha256-seXACml/S5Jlis4RPPStouTI7p2fLvIJfSCV8G5Wz7w=

"use client";

import * as React from "react";
import {
  MessageScroller as MessageScrollerPrimitive,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
} from "@shadcn/react/message-scroller";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/components/ui/use-media-query";
import { ArrowDownIcon } from "lucide-react";

function MessageScrollerProvider(
  props: React.ComponentProps<typeof MessageScrollerPrimitive.Provider>,
) {
  return <MessageScrollerPrimitive.Provider {...props} />;
}

function MessageScroller({
  className,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Root>) {
  return (
    <MessageScrollerPrimitive.Root
      data-slot="message-scroller"
      className={cn(
        "group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden",
        className,
      )}
      {...props}
    />
  );
}

function MessageScrollerViewport({
  className,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Viewport>) {
  return (
    <MessageScrollerPrimitive.Viewport
      data-slot="message-scroller-viewport"
      className={cn(
        // FOC-9: the viewport IS a tab stop (the primitive gives it `role="region"`,
        // `aria-label="Messages"` and `tabIndex={0}`), and `MessageScroller` above it clips with
        // `overflow-hidden` — so `base.css`'s outward `outline-offset: 1px` is drawn and then cut
        // away by the ancestor. FOC-9 is the one permitted local deviation: pull the outline
        // inside the clip. Nothing else about the affordance changes.
        "relative size-full min-h-0 min-w-0 scroll-fade-y scrollbar-thin scrollbar-gutter-stable overflow-y-auto overscroll-contain contain-content focus-visible:-outline-offset-2 data-autoscrolling:scrollbar-thumb-transparent data-autoscrolling:scrollbar-track-transparent data-pending-scroll:invisible",
        className,
      )}
      {...props}
    />
  );
}

function MessageScrollerContent({
  className,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Content>) {
  return (
    <MessageScrollerPrimitive.Content
      data-slot="message-scroller-content"
      className={cn(
        // The height of a composer docked over the end, so the end is the last readable line, whatever
        // padding the caller gives. Never eased (the reduced-motion reset eases everything): the dock
        // reads it back at once.
        "flex h-max min-h-full flex-col gap-6 transition-none has-[+[data-slot=composer-dock]]:pb-(--composer-dock,0px)",
        className,
      )}
      {...props}
    />
  );
}

function MessageScrollerItem({
  className,
  scrollAnchor = false,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Item>) {
  return (
    <MessageScrollerPrimitive.Item
      data-slot="message-scroller-item"
      scrollAnchor={scrollAnchor}
      className={cn(
        "min-w-0 shrink-0 [contain-intrinsic-size:auto_10rem] [content-visibility:auto]",
        className,
      )}
      {...props}
    />
  );
}

function MessageScrollerButton({
  direction = "end",
  className,
  children,
  render,
  variant = "ghost",
  size = "icon-sm",
  behavior = "smooth",
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Button> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  // MOT-5: the primitive scrolls with `behavior: "smooth"` and knows nothing about
  // `prefers-reduced-motion`. The global reset in `base.css` cannot reach it — a `scrollTo` that
  // asks for `smooth` explicitly outranks the `scroll-behavior` property — so the one place the
  // preference can be honoured is here, and it overrides whatever the consumer passed.
  const prefersReducedMotion = usePrefersReducedMotion();
  // The one glass on a page (`surface-chrome`): it floats over running text of any colour, so it
  // blurs what is behind it. Not for a variant with a solid fill, which keeps its own ink: the glass's would
  // not read on it.
  // At the end it is gone, so it never covers the last line.
  const glass = variant !== "default" && variant !== "secondary";
  return (
    <MessageScrollerPrimitive.Button
      data-slot="message-scroller-button"
      data-direction={direction}
      data-variant={variant}
      data-size={size}
      direction={direction}
      behavior={prefersReducedMotion ? "auto" : behavior}
      className={cn(
        "absolute inset-s-1/2 -translate-x-1/2 rtl:translate-x-1/2 rounded-capsule chrome-lift transition-[translate,scale,opacity] duration-state data-[active=false]:pointer-events-none data-[active=false]:scale-95 data-[active=false]:opacity-0 data-[active=false]:duration-quick-exit data-[active=false]:ease-exit data-[active=true]:translate-y-0 data-[active=true]:scale-100 data-[active=true]:opacity-100 data-[active=true]:ease-enter data-[direction=end]:bottom-2 data-[direction=end]:data-[active=false]:translate-y-full data-[direction=start]:top-4 data-[direction=start]:data-[active=false]:-translate-y-full rtl:translate-x-1/2 data-[direction=start]:[&_svg]:rotate-180",
        glass &&
          "border border-glass-edge text-glass-ink surface-chrome hover:text-glass-ink [&_svg:not([class*='text-']):not([data-icon-tone])]:text-current",
        className,
      )}
      render={render ?? <Button variant={variant} size={size} />}
      {...props}
    >
      {children ?? (
        <>
          <ArrowDownIcon />
          <span className="sr-only">
            {direction === "end" ? "Scroll to end" : "Scroll to start"}
          </span>
        </>
      )}
    </MessageScrollerPrimitive.Button>
  );
}

export {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
};
