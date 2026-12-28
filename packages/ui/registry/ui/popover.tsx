// @vegastack popover@0.218.0 sha256-R990D9C9jvavx2VOhFf2owfjRZiFXcxl1+e92fE9oXQ=

"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn, FLOATING } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";

import { useQuietFocus } from "@/lib/quiet-focus";

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger({ onFocus, ...props }: PopoverPrimitive.Trigger.Props) {
  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-trigger"
      onFocus={useQuietFocus(onFocus)}
      {...props}
    />
  );
}

/** A popover's width: 288px by default, 320 (`md`), 384 within the window (`lg`), 392 for a floating list (`panel`), or its content's own up to 320 (`fit`). */
const POPOVER_SIZES = {
  default: "w-72",
  md: "w-80",
  lg: "w-96 max-w-[calc(100vw-2rem)]",
  // A list one reads beside the page: rounder corners and the wide drop.
  panel: "w-98 max-w-[calc(100vw-2rem)]",
  fit: "w-auto max-w-80",
} as const;

/**
 * The page's own region (`ShellMain`, `[data-shell-region=main]`): a panel opened from a page's
 * toolbar stays inside it and never covers the side navigation (TBH-5). The whole window where
 * there is no shell.
 */
function pageBoundary(): Element | "clipping-ancestors" {
  if (typeof document === "undefined") return "clipping-ancestors";
  return (
    document.querySelector("[data-shell-region=main]") ?? "clipping-ancestors"
  );
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  size = "default",
  anchor,
  collisionAvoidance,
  collisionBoundary,
  collisionPadding = FLOATING.collisionPadding,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    | "align"
    | "alignOffset"
    | "side"
    | "sideOffset"
    | "anchor"
    | "collisionAvoidance"
    | "collisionPadding"
  > & {
    /**
     * Where the panel may go. `page` keeps it inside the page's own region (`ShellMain`), never
     * over the side navigation — for panels opened from a page's toolbar.
     * @default "clipping-ancestors"
     */
    collisionBoundary?:
      PopoverPrimitive.Positioner.Props["collisionBoundary"] | "page";
    /**
     * The popover's width: `default` 288px, `md` 320px, `lg` 384px (never wider than the window
     * less 2rem), `panel` 392px with 20px corners and a wide, soft shadow (a list that floats over
     * the page), `fit` its content's own width up to 320px.
     * @default "default"
     */
    size?: keyof typeof POPOVER_SIZES;
  }) {
  const themeScope = useInternalThemeScope();

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        // A `Command` in it leaves its own frame padding out: its search and rows stand on the
        // panel's inset, as a menu's do.
        data-slot="popover-positioner"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        anchor={anchor}
        collisionAvoidance={collisionAvoidance}
        collisionBoundary={
          collisionBoundary === "page" ? pageBoundary() : collisionBoundary
        }
        collisionPadding={collisionPadding}
        // A panel that holds more room than it fills (`data-held`, a cell's editor) lets presses on the
        // rest through.
        className={cn(
          "isolate z-50 has-[>[data-held]]:pointer-events-none",
          themeScope,
        )}
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            POPOVER_SIZES[size],
            // It moves by its opening and closing animation alone. Their duration would otherwise run
            // every other change too: a box given a height grew into it, and a panel whose content
            // comes a moment later (`empty:invisible`) was still hidden as that content took focus.
            "transition-none",
            // Never taller than the part of the screen that is in sight: above a phone's keyboard a
            // list in it scrolls and its search field stays, and a panel without a list of its own
            // scrolls whole. With more room on the trigger's other side it opens there.
            "relative empty:invisible max-h-(--available-height) overflow-x-hidden overflow-y-auto",
            "z-50 flex origin-(--transform-origin) flex-col gap-2.5 overscroll-contain rounded-card bg-popover p-2.5 text-sm wrap-break-word text-popover-foreground shadow-md border border-popover-border surface-popup outline-hidden data-open:duration-instant data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit data-[side=bottom]:slide-in-from-top-1 data-[side=inline-end]:slide-in-from-start-1 data-[side=inline-start]:slide-in-from-end-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98",
            size === "panel" && "rounded-bubble shadow-panel",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

/**
 * `PopoverBody` — a popover's content that may run long (a list of requests): it scrolls inside
 * the popover from 70% of the window's height, its parts 12px apart.
 */
function PopoverBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-body"
      className={cn(
        "relative flex max-h-[70vh] min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `PopoverAnchor` — an invisible 0×0 trigger, for a popover opened from elsewhere (a menu item, a
 * shortcut) that still needs a place to appear: put it where the popover should point. Never a
 * tab stop, hidden from assistive technology. To point at an element elsewhere on the page, or at
 * a point in the window (a caret, a selection), pass `anchor` to `PopoverContent` instead (an
 * element, or a virtual element with `getBoundingClientRect`): the positioner tracks it in the
 * window's own coordinates, so it lands right inside a transformed panel too, where a `fixed` box
 * would be placed against the panel.
 */
function PopoverAnchor({
  className,
  render,
  ...props
}: Omit<PopoverPrimitive.Trigger.Props, "nativeButton">) {
  // The hidden, untabbable 0×0 box is the anchor's whole point: it holds whatever `render` is. It
  // jumps and never transitions: reduced motion gives every element a 0.01ms transition, and the
  // popover would be placed where the box still was.
  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-anchor"
      nativeButton={false}
      aria-hidden
      tabIndex={-1}
      className={cn(
        "pointer-events-none absolute size-0 transition-none",
        className,
      )}
      render={render ?? <span />}
      {...props}
    />
  );
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      {...props}
    />
  );
}

function PopoverTitle({
  className,
  size = "default",
  ...props
}: PopoverPrimitive.Title.Props & {
  /** `lg`: the title of a `panel`, 16px and semibold. @default "default" */
  size?: "default" | "lg";
}) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn(
        size === "lg" ? "text-base font-semibold" : "font-medium",
        className,
      )}
      {...props}
    />
  );
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      // Line breaks in the text are kept (a quoted message); a `strong` is in the foreground ink.
      className={cn(
        "whitespace-pre-line text-muted-foreground [&_strong]:font-medium [&_strong]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export {
  Popover,
  PopoverAnchor,
  PopoverBody,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
};
