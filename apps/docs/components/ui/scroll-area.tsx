// @vegastack scroll-area@0.205.10 sha256-RNTcQwfg2x3d7Af84gAHWY53qbG5TkoupgKQw7gNpDw=

"use client";

import * as React from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { cn } from "@vegastack/design";

function ScrollArea({
  className,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  tabIndex,
  viewportRef,
  viewportClassName,
  viewportRender,
  viewportProps,
  fade = "both",
  scrollbars = "vertical",
  overscroll = "contain",
  snap,
  ...props
}: ScrollAreaPrimitive.Root.Props & {
  viewportRef?: React.Ref<HTMLDivElement>;
  /** Classes for the scrolling element (padding, `flex-col`). */
  viewportClassName?: string;
  /**
   * The element the viewport renders as — a `<nav>` for a navigation column — so the scroller is
   * the landmark itself. @default a `<div>`
   */
  viewportRender?: React.ReactElement;
  /** Attributes for the scrolling element (`data-slot`, `aria-*`), spread after the defaults. */
  viewportProps?: React.HTMLAttributes<HTMLElement> & {
    [key: `data-${string}`]: string | undefined;
  };
  /**
   * Scroll shadows (L17): the content fades out at an edge only while there is more past it, so
   * a header above the list needs no border and a cut row always reads as "more". `both` fades
   * whichever edges have content past them, on either axis; `y` or `x` limits it to one axis;
   * `none` turns it off for a scroller that draws its own edge. Reads Base UI's
   * `--scroll-area-overflow-*` distances, so it works in every browser.
   * @default "both"
   */
  fade?: "none" | "x" | "y" | "both";
  /**
   * Which overlay bars to draw. A sideways strip takes `horizontal`.
   * @default "vertical"
   */
  scrollbars?: "vertical" | "horizontal" | "both";
  /**
   * `contain` stops a scroll that reaches the end from scrolling the page behind (panels,
   * sheets, menus); `auto` lets it chain.
   * @default "contain"
   */
  overscroll?: "contain" | "auto";
  /**
   * Snap the viewport on an axis (proximity, so free scrolling still works); give the items
   * `snap-start`. @default undefined
   */
  snap?: "x" | "y";
}) {
  const named = ariaLabel !== undefined || ariaLabelledBy !== undefined;
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      data-fade={fade === "none" ? undefined : fade}
      data-snap={snap}
      className={cn("relative", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        render={viewportRender}
        className={cn(
          // `relative`: the scroller is the containing block of what it scrolls (BRD-SCR).
          "relative size-full rounded-[inherit] transition-[color,box-shadow]",
          overscroll === "contain" && "overscroll-contain",
          fade === "y" && "scroll-area-fade-y",
          fade === "x" && "scroll-area-fade-x",
          fade === "both" && "scroll-area-fade-xy",
          snap === "x" && "snap-x snap-proximity",
          snap === "y" && "snap-y snap-proximity",
          viewportClassName,
        )}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        {...(named && !viewportRender ? { role: "region" } : {})}
        {...(tabIndex !== undefined ? { tabIndex } : {})}
        {...viewportProps}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {scrollbars !== "horizontal" ? <ScrollBar /> : null}
      {scrollbars !== "vertical" ? (
        <ScrollBar orientation="horizontal" />
      ) : null}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        // BRD-SCR: an overlay bar — it takes no room, shows while the pointer is over the area or it
        // scrolls, and its thumb is the global scrollbar's colour (`--scrollbar-thumb`), so an
        // overlay scroller and a native one look the same. It fades in on `quick` and out on
        // `quick-exit` (MOT-16).
        "flex touch-none p-0.5 opacity-0 transition-opacity duration-quick-exit ease-exit select-none data-hovering:opacity-100 data-hovering:duration-quick data-hovering:ease-enter data-scrolling:opacity-100 data-scrolling:duration-quick data-scrolling:ease-enter data-horizontal:h-2 data-horizontal:flex-col data-vertical:h-full data-vertical:w-2",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-(--scrollbar-thumb) hover:bg-(--scrollbar-thumb-hover) data-scrolling:bg-(--scrollbar-thumb-hover)"
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollArea, ScrollBar };
