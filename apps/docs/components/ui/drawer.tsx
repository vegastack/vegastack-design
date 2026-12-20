// @vegastack drawer@0.183.0 sha256-cq+5om8WByTzzJf9LTUwyAvsxKngdiuPWcOhG10P2Rk=

"use client";

import * as React from "react";
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { cn, mergeRefs } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import { useModalInert } from "@/components/ui/use-modal-inert";
import { useMediaQuery } from "@/components/ui/use-media-query";

import { Button } from "@/components/ui/button";
import { XIcon } from "lucide-react";

type DrawerContextProps = {
  flush: boolean;
  hasSnapPoints: boolean;
  modal: DrawerPrimitive.Root.Props["modal"];
  /** A side drawer (`left`/`right`), in either form: the side layout of OVL-33. */
  panel: boolean;
  /** The side drawer is showing its phone form, a bottom drawer with a handle (OVL-33). */
  phone: boolean;
  showSwipeHandle: boolean;
  swipeDirection: NonNullable<DrawerPrimitive.Root.Props["swipeDirection"]>;
};

/** No store to watch: `useSyncExternalStore` only tells the hydration render from the ones after. */
const subscribeNothing = () => () => {};

const DrawerContext = React.createContext<DrawerContextProps | null>(null);

function useDrawer() {
  const context = React.useContext(DrawerContext);

  if (!context) {
    throw new Error("useDrawer must be used within a Drawer.");
  }

  return context;
}

/**
 * `Drawer` — the root. A `left` or `right` drawer is a side drawer (OVL-33, L26): inset 12px off the
 * frame, sized by `DrawerContent`'s `size`, a sticky header with a close ×, its own scrolling
 * `DrawerBody` and a sticky footer; below 640px it becomes a bottom drawer with a grab handle. The
 * form is chosen when it opens and held until it closes, so resizing never closes it or resets it.
 *
 * @example
 * <Drawer swipeDirection="right">
 *   <DrawerTrigger render={<Button variant="outline" />}>Log activity</DrawerTrigger>
 *   <DrawerContent size="md">
 *     <DrawerHeader><DrawerTitle>Log activity</DrawerTitle></DrawerHeader>
 *     <DrawerBody>…</DrawerBody>
 *     <DrawerFooter>
 *       <DrawerClose render={<Button variant="secondary" />}>Cancel</DrawerClose>
 *       <Button>Log</Button>
 *     </DrawerFooter>
 *   </DrawerContent>
 * </Drawer>
 */
function Drawer({
  flush = false,
  modal = true,
  showSwipeHandle = false,
  snapPoints,
  swipeDirection = "down",
  defaultOpen = false,
  onOpenChange,
  ...props
}: DrawerPrimitive.Root.Props & {
  flush?: boolean;
  showSwipeHandle?: boolean;
}) {
  const hasSnapPoints = snapPoints != null && snapPoints.length > 0;
  const panel = swipeDirection === "left" || swipeDirection === "right";
  // OVL-33: a side drawer's phone form (below 40rem) is a bottom drawer. The form is LOCKED while
  // open, as ResponsiveDialog's is: swapping the swipe direction mid-gesture would drop the panel.
  const viewportPhone = useMediaQuery("phone");
  // The server render and the hydration render only assume the viewport (desktop): a drawer open
  // from the first paint locks its form on the first render that has read the real one.
  const measured = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = props.open ?? openState;
  const [locked, setLocked] = React.useState({
    phone: viewportPhone,
    measured,
  });
  if (
    (!open || !locked.measured) &&
    (locked.phone !== viewportPhone || locked.measured !== measured)
  )
    setLocked({ phone: viewportPhone, measured });
  const phone = panel && (open ? locked.phone : viewportPhone);
  const direction = phone ? "down" : swipeDirection;
  const handle = showSwipeHandle || phone;
  const contextValue = React.useMemo(
    () => ({
      flush,
      hasSnapPoints,
      modal,
      panel,
      phone,
      showSwipeHandle: handle,
      swipeDirection: direction,
    }),
    [flush, hasSnapPoints, modal, panel, phone, handle, direction],
  );

  return (
    <DrawerContext.Provider value={contextValue}>
      <DrawerPrimitive.Root
        data-slot="drawer"
        modal={modal}
        snapPoints={snapPoints}
        swipeDirection={direction}
        defaultOpen={defaultOpen}
        onOpenChange={(next, details) => {
          setOpenState(next);
          onOpenChange?.(next, details);
        }}
        {...props}
      />
    </DrawerContext.Provider>
  );
}

function DrawerTrigger({ ...props }: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerPortal({ children, ...props }: DrawerPrimitive.Portal.Props) {
  const themeScope = useInternalThemeScope();

  return (
    <DrawerPrimitive.Portal data-slot="drawer-portal" {...props}>
      <div className={cn("contents", themeScope)}>{children}</div>
    </DrawerPrimitive.Portal>
  );
}

function DrawerClose({ ...props }: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerOverlay({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props) {
  return (
    <DrawerPrimitive.Backdrop
      data-slot="drawer-overlay"
      data-reduced-motion="fade"
      className={cn(
        "fixed inset-0 z-50 min-h-dvh bg-black/20 opacity-[max(var(--drawer-overlay-min-opacity,0),calc(1-var(--drawer-swipe-progress)))] transition-opacity duration-layout ease-enter data-ending-style:ease-exit select-none data-ending-style:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-state-exit data-snap-points:[--drawer-overlay-min-opacity:0.5] data-starting-style:opacity-0 data-swiping:duration-0 dark:bg-black/50 supports-[-webkit-touch-callout:none]:absolute",
        className,
      )}
      {...props}
    />
  );
}

function DrawerSwipeHandle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-swipe-handle"
      aria-hidden="true"
      className={cn(
        "relative z-10 flex shrink-0 cursor-grab transition-opacity duration-state ease-standard group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100 group-data-[swipe-axis=x]/drawer-popup:h-full group-data-[swipe-axis=x]/drawer-popup:w-3 group-data-[swipe-axis=x]/drawer-popup:items-center group-data-[swipe-axis=y]/drawer-popup:h-3 group-data-[swipe-axis=y]/drawer-popup:w-full group-data-[swipe-axis=y]/drawer-popup:justify-center group-data-[swipe-direction=down]/drawer-popup:items-end group-data-[swipe-direction=left]/drawer-popup:order-last group-data-[swipe-direction=left]/drawer-popup:justify-start group-data-[swipe-direction=right]/drawer-popup:justify-end group-data-[swipe-direction=up]/drawer-popup:order-last group-data-[swipe-direction=up]/drawer-popup:items-start after:block after:shrink-0 after:rounded-full after:bg-drawer-handle group-data-[swipe-axis=x]/drawer-popup:after:h-24 group-data-[swipe-axis=x]/drawer-popup:after:w-1 group-data-[swipe-axis=y]/drawer-popup:after:h-1 group-data-[swipe-axis=y]/drawer-popup:after:w-24 active:cursor-grabbing",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Where focus lands when a side drawer opens: the first field or control in it, never the close ×,
 * else the popup itself, so opening it never lights up the × (FOC-13). The same rule as Sheet's.
 */
function initialFocusTarget(popup: HTMLElement | null): HTMLElement | true {
  if (!popup) return true;
  const first = Array.from(
    popup.querySelectorAll<HTMLElement>(
      'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled), [contenteditable="true"], button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
    ),
  ).find((el) => !el.closest('[data-slot="drawer-dismiss"]'));
  return first ?? popup;
}

function DrawerContent({
  className,
  children,
  ref,
  size = "md",
  showCloseButton,
  closeLabel = "Close",
  ...props
}: DrawerPrimitive.Popup.Props & {
  /**
   * A side drawer's width (OVL-33): `sm` 24rem, `md` 32rem, `lg` 40rem, never wider than the window
   * less its inset. Top and bottom drawers ignore it.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * The close × at the header's end. On by default for a side drawer (and its phone form), off for
   * a top or bottom drawer.
   */
  showCloseButton?: boolean;
  /** The close ×'s accessible name. @default "Close" */
  closeLabel?: string;
}) {
  const {
    flush,
    hasSnapPoints,
    modal,
    panel,
    showSwipeHandle,
    swipeDirection,
  } = useDrawer();
  const swipeAxis =
    swipeDirection === "down" || swipeDirection === "up" ? "y" : "x";
  const popupRef = useModalInert<HTMLDivElement>({
    ref,
    enabled: modal === true,
  });
  const nodeRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(
    () => mergeRefs(popupRef, nodeRef),
    [popupRef],
  );
  const closeButton = showCloseButton ?? panel;

  return (
    <DrawerPortal data-slot="drawer-portal">
      {modal === true && (
        <DrawerOverlay data-snap-points={hasSnapPoints ? "" : undefined} />
      )}
      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        data-modal={modal}
        className="pointer-events-none fixed inset-0 z-50 select-none data-[modal=true]:pointer-events-auto in-data-desktop-titlebar:has-data-[swipe-direction=up]:[clip-path:inset(var(--shell-globalbar-height)_0_0_0)]"
      >
        <DrawerPrimitive.Popup
          ref={mergedRef}
          initialFocus={
            panel ? () => initialFocusTarget(nodeRef.current) : undefined
          }
          data-slot="drawer-popup"
          data-reduced-motion="fade"
          data-swipe-axis={swipeAxis}
          data-snap-points={hasSnapPoints ? "" : undefined}
          data-flush={flush ? "" : undefined}
          data-panel={panel ? "" : undefined}
          data-size={size}
          className={cn(
            // Base.
            "group/drawer-popup pointer-events-auto fixed z-50 m-(--drawer-inset,0px) flex h-(--drawer-content-height) max-h-(--drawer-content-max-height,none) min-h-0 w-(--drawer-content-width,auto) transform-[translate3d(var(--translate-x,0px),var(--translate-y,0px),0)_scale(var(--stack-scale))] flex-col bg-popover text-sm wrap-break-word text-popover-foreground transition-[transform,height,opacity,filter] duration-layout ease-enter will-change-transform outline-none select-none [interpolate-size:allow-keywords]",
            // Inset (OVL-21): floats off every viewport edge, fully rounded and bordered; `flush` is upstream's edge-to-edge sheet.
            flush
              ? "data-[swipe-direction=down]:rounded-t-overlay data-[swipe-direction=down]:border-t data-[swipe-direction=left]:rounded-e-overlay data-[swipe-direction=left]:border-e data-[swipe-direction=right]:rounded-s-overlay data-[swipe-direction=right]:border-s data-[swipe-direction=up]:rounded-b-overlay data-[swipe-direction=up]:border-b"
              : "rounded-overlay border border-popover-border shadow-lg [--drawer-bleed-background:transparent] [--drawer-inset:--spacing(2)] data-[swipe-axis=x]:[--drawer-inset:--spacing(3)]",
            // Nested.
            "data-nested-drawer-open:overflow-hidden data-nested-drawer-open:brightness-95",
            // Bleed.
            "after:pointer-events-none after:absolute after:bg-(--drawer-bleed-background,var(--popover)) data-[swipe-axis=x]:after:inset-y-0 data-[swipe-axis=x]:after:w-(--bleed) data-[swipe-axis=y]:after:inset-x-0 data-[swipe-axis=y]:after:h-(--bleed) data-[swipe-direction=down]:after:top-full data-[swipe-direction=left]:after:end-full data-[swipe-direction=right]:after:start-full data-[swipe-direction=up]:after:bottom-full",
            // Sizing.
            "[--drawer-content-height:var(--drawer-height,auto)] data-[swipe-axis=y]:[--drawer-content-max-height:calc(100dvh-6rem)] data-[swipe-axis=y]:data-snap-points:[--drawer-content-height:100dvh]",
            // OVL-33: a side drawer is `size` wide, never wider than the window less its inset.
            "data-[swipe-axis=x]:[--drawer-content-width:min(var(--drawer-size),calc(100vw-2*var(--drawer-inset,0px)))] data-[size=sm]:[--drawer-size:24rem] data-[size=md]:[--drawer-size:32rem] data-[size=lg]:[--drawer-size:40rem]",
            // Stack.
            "[--bleed:3rem] [--peek:1rem] [--stack-height:var(--drawer-frontmost-height,var(--drawer-height,0px))] [--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))] [--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-scale-base:max(0,calc(1-(var(--nested-drawers)*var(--stack-step))))] [--stack-scale:clamp(0,calc(var(--stack-scale-base)+(var(--stack-step)*var(--stack-progress))),1)] [--stack-shrink:calc(1-var(--stack-scale))] [--stack-step:0.05]",
            // Transitions.
            "data-ending-style:ease-exit data-ending-style:transform-(--closed-transform) data-ending-style:opacity-[min(0.9999,var(--motion-travel,1))] data-ending-style:duration-state-exit data-nested-drawer-swiping:duration-0 data-ending-style:data-nested-drawer-swiping:duration-state-exit data-starting-style:transform-(--closed-transform) data-starting-style:opacity-[var(--motion-travel,1)] data-swiping:duration-0 data-ending-style:data-swiping:duration-state-exit",
            // Axis: y.
            "data-[swipe-axis=y]:inset-x-0 data-[swipe-axis=y]:data-nested-drawer-open:h-(--stack-height)",
            // Axis: x.
            "data-[swipe-axis=x]:inset-y-0 data-[swipe-axis=x]:flex-row",
            // LAY-24: in the desktop app a side or top drawer starts below the window's title row; a
            // top drawer's viewport is also clipped there, so its bleed, snap points and swipe never
            // paint over the row (the backdrop sits outside the viewport and still covers it).
            "in-data-desktop-titlebar:data-[swipe-axis=x]:top-(--shell-globalbar-height) in-data-desktop-titlebar:data-[swipe-direction=up]:top-(--shell-globalbar-height)",
            // Direction: down.
            "data-[swipe-direction=down]:bottom-0 data-[swipe-direction=down]:origin-bottom data-[swipe-direction=down]:[--closed-transform:translate3d(0,calc((100%+var(--drawer-inset,0px)+2px)*var(--motion-travel,1)),0)] data-[swipe-direction=down]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)-var(--stack-peek-offset)-(var(--stack-shrink)*var(--stack-height)))]",
            // Direction: up.
            "data-[swipe-direction=up]:top-0 data-[swipe-direction=up]:origin-top data-[swipe-direction=up]:[--closed-transform:translate3d(0,calc((-100%-var(--drawer-inset,0px)-2px)*var(--motion-travel,1)),0)] data-[swipe-direction=up]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)+var(--stack-peek-offset)+(var(--stack-shrink)*var(--stack-height)))]",
            // Direction: left.
            "data-[swipe-direction=left]:start-0 data-[swipe-direction=left]:origin-start data-[swipe-direction=left]:[--closed-transform:translate3d(calc((-100%-var(--drawer-inset,0px)-2px)*var(--motion-travel,1)),0,0)] data-[swipe-direction=left]:[--translate-x:calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)+(var(--stack-shrink)*100%))]",
            // Direction: right.
            "data-[swipe-direction=right]:end-0 data-[swipe-direction=right]:origin-end data-[swipe-direction=right]:[--closed-transform:translate3d(calc((100%+var(--drawer-inset,0px)+2px)*var(--motion-travel,1)),0,0)] data-[swipe-direction=right]:[--translate-x:calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)-(var(--stack-shrink)*100%))]",
            className,
          )}
          {...props}
        >
          {showSwipeHandle && <DrawerSwipeHandle />}
          <DrawerPrimitive.Content
            data-slot="drawer-content"
            data-close-button={closeButton ? "" : undefined}
            className={cn(
              "relative flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain rounded-[inherit] transition-opacity duration-state ease-standard select-text group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100 group-data-swiping/drawer-popup:select-none",
            )}
          >
            {children}
            {closeButton && (
              <DrawerPrimitive.Close
                data-slot="drawer-dismiss"
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="absolute top-3 end-3 active:not-aria-[haspopup]:translate-y-0"
                  />
                }
              >
                <XIcon />
                <span className="sr-only">{closeLabel}</span>
              </DrawerPrimitive.Close>
            )}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  const panel = React.useContext(DrawerContext)?.panel ?? false;
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex shrink-0 flex-col gap-0.5 p-4 pb-0 in-data-close-button:pe-12",
        // OVL-33: a side drawer's header starts at the edge in both forms and sits 12px over its body.
        panel
          ? "pb-3 text-start"
          : "group-data-[swipe-axis=y]/drawer-popup:text-center md:gap-0.5 md:text-start",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `DrawerBody` — the scrolling middle of a drawer, between a sticky header and a sticky footer
 * (OVL-33): it takes the room left over and scrolls inside, and each edge fades while there is more
 * past it (`scroll-fade-y`, LAY-28 and MOT-17).
 *
 * @example
 * <DrawerBody className="flex flex-col gap-4">…fields…</DrawerBody>
 */
function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-body"
      className={cn(
        "relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-1 scroll-fade-y",
        className,
      )}
      {...props}
    />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  const context = React.useContext(DrawerContext);
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex shrink-0 flex-col gap-2 p-4 pt-0",
        // OVL-33: a side drawer's footer is a right-aligned row, Cancel first and the action last
        // (OVL-31); its phone form is the phone sheet's (L14), stacked in source order: Cancel a
        // quiet line on top, the action a full-width button last, clear of the home indicator.
        context?.panel &&
          (context.phone
            ? "flex-col flex-nowrap items-stretch gap-1 pt-3 pb-[calc(var(--spacing)*4+env(safe-area-inset-bottom))] *:h-10 *:w-full *:data-[slot=drawer-close]:border-transparent *:data-[slot=drawer-close]:bg-transparent *:data-[slot=drawer-close]:text-muted-foreground *:data-[slot=drawer-close]:shadow-none dark:*:data-[slot=drawer-close]:border-transparent dark:*:data-[slot=drawer-close]:bg-transparent"
            : "flex-row flex-wrap items-center justify-end pt-3"),
        className,
      )}
      {...props}
    />
  );
}

function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn(
        "font-heading text-base font-medium text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: DrawerPrimitive.Description.Props) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-sm text-balance text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerSwipeHandle,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
