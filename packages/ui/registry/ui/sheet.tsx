// @vegastack sheet@0.176.0 sha256-Py5CkMCS9zclp+9h/qMVkPxPJhTki1PsXLzP358myl4=

"use client";

import * as React from "react";
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";
import { cn, mergeRefs } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import { useModalInert } from "@/components/ui/use-modal-inert";
import { useScrollTabStop } from "@/components/ui/use-overflow";

import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { XIcon } from "lucide-react";

const SheetModalContext =
  React.createContext<SheetPrimitive.Root.Props["modal"]>(true);

/**
 * `Sheet` — the edge panel primitive under ResponsiveDialog's phone form and a non-modal panel
 * docked beside the page. A side panel that opens over a page (a form, a record peek, a detail or
 * research view) is a `Drawer` with `swipeDirection="right"` (L26, OVL-33): `DrawerContent size`
 * for `SheetContent size`, `DrawerHeader`, `DrawerBody` and `DrawerFooter` for their Sheet parts.
 */
function Sheet({ modal = true, ...props }: SheetPrimitive.Root.Props) {
  return (
    <SheetModalContext.Provider value={modal}>
      <SheetPrimitive.Root data-slot="sheet" modal={modal} {...props} />
    </SheetModalContext.Provider>
  );
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

function SheetPortal({ children, ...props }: SheetPrimitive.Portal.Props) {
  const themeScope = useInternalThemeScope();

  return (
    <SheetPrimitive.Portal data-slot="sheet-portal" {...props}>
      <div className={cn("contents", themeScope)}>{children}</div>
    </SheetPrimitive.Portal>
  );
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      data-reduced-motion="fade"
      className={cn(
        "fixed inset-0 z-50 bg-black/20 transition-opacity duration-panel ease-enter data-ending-style:duration-panel-exit data-ending-style:ease-exit data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/50",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Where focus lands when the popup opens: the first field or control in the content, never the
 * close ×, else the popup itself — so opening it never lights up the × (FOC-13).
 */
function initialFocusTarget(popup: HTMLElement | null): HTMLElement | true {
  if (!popup) return true;
  const first = Array.from(
    popup.querySelectorAll<HTMLElement>(
      'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled), [contenteditable="true"], button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
    ),
  ).find((el) => !el.closest('[data-slot$="-close"]'));
  return first ?? popup;
}

function SheetContent({
  className,
  children,
  ref,
  side = "right",
  showCloseButton = true,
  size = "default",
  closeLabel = "Close",
  showOverlay = true,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left";
  showCloseButton?: boolean;
  size?: "sm" | "default" | "lg" | "xl";
  closeLabel?: string;
  /** `false` drops the dimmed backdrop — for a non-modal panel docked beside the page. */
  showOverlay?: boolean;
}) {
  const modal = React.useContext(SheetModalContext);
  const popupRef = useModalInert<HTMLDivElement>({
    ref,
    enabled: modal === true,
  });
  const nodeRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(
    () => mergeRefs(popupRef, nodeRef),
    [popupRef],
  );

  return (
    <SheetPortal>
      {showOverlay ? <SheetOverlay /> : null}
      <SheetPrimitive.Popup
        ref={mergedRef}
        initialFocus={() => initialFocusTarget(nodeRef.current)}
        data-slot="sheet-content"
        data-reduced-motion="fade"
        data-side={side}
        data-size={size}
        className={cn(
          "fixed z-50 flex flex-col gap-4 surface-popup border-popover-border bg-popover bg-clip-padding text-sm wrap-break-word text-popover-foreground shadow-lg outline-none transition-[opacity,translate] duration-panel ease-spring-sheet data-ending-style:duration-panel-exit data-ending-style:ease-exit data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:max-h-[85dvh] data-[side=bottom]:pb-[env(safe-area-inset-bottom)] data-[side=bottom]:border-t data-[side=bottom]:data-ending-style:translate-y-[calc(100%*var(--motion-travel,1))] data-[side=bottom]:data-starting-style:translate-y-[calc(100%*var(--motion-travel,1))] data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-full data-[side=left]:sm:w-3/4 data-[side=left]:border-e data-[side=left]:data-ending-style:translate-x-[calc(-100%*var(--motion-travel,1))] data-[side=left]:data-starting-style:translate-x-[calc(-100%*var(--motion-travel,1))] data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-full data-[side=right]:sm:w-3/4 data-[side=right]:border-s data-[side=right]:data-ending-style:translate-x-[calc(100%*var(--motion-travel,1))] data-[side=right]:data-starting-style:translate-x-[calc(100%*var(--motion-travel,1))] data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:max-h-[85dvh] data-[side=top]:border-b data-[side=top]:data-ending-style:translate-y-[calc(-100%*var(--motion-travel,1))] data-[side=top]:data-starting-style:translate-y-[calc(-100%*var(--motion-travel,1))] data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm data-[side=left]:data-[size=sm]:sm:max-w-xs data-[side=right]:data-[size=sm]:sm:max-w-xs data-[side=left]:data-[size=lg]:sm:max-w-2xl data-[side=right]:data-[size=lg]:sm:max-w-2xl data-[side=left]:data-[size=xl]:sm:max-w-5xl data-[side=right]:data-[size=xl]:sm:max-w-5xl data-[side=left]:max-sm:border-e-0 data-[side=right]:max-sm:border-s-0 data-[side=left]:max-sm:py-[env(safe-area-inset-top)_env(safe-area-inset-bottom)] data-[side=right]:max-sm:py-[env(safe-area-inset-top)_env(safe-area-inset-bottom)]",
          // LAY-17: the corner × sits over the header's end; a header with no `SheetAction` (which
          // clears it already) keeps clear of it, so a long title wraps before the ×.
          showCloseButton &&
            "**:data-[slot=sheet-header]:not-has-data-[slot=sheet-action]:pe-12",
          // LAY-24: in the desktop app a sheet on the left, right or top edge starts below the
          // window's title row, so its header never sits under the traffic lights or caption buttons;
          // a top sheet there fades without sliding, so its motion never crosses the row either.
          "in-data-desktop-titlebar:data-[side=left]:top-(--shell-globalbar-height) in-data-desktop-titlebar:data-[side=left]:h-auto in-data-desktop-titlebar:data-[side=right]:top-(--shell-globalbar-height) in-data-desktop-titlebar:data-[side=right]:h-auto in-data-desktop-titlebar:data-[side=top]:top-(--shell-globalbar-height) in-data-desktop-titlebar:data-[side=top]:data-starting-style:translate-y-0 in-data-desktop-titlebar:data-[side=top]:data-ending-style:translate-y-0",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-3 end-3 active:not-aria-[haspopup]:translate-y-0 in-data-[side=left]:max-sm:top-[calc(--spacing(3)+env(safe-area-inset-top))] in-data-[side=right]:max-sm:top-[calc(--spacing(3)+env(safe-area-inset-top))]"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">{closeLabel}</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "flex flex-col gap-0.5 p-4 has-data-[slot=sheet-action]:grid has-data-[slot=sheet-action]:grid-cols-[minmax(0,1fr)_auto] has-data-[slot=sheet-action]:gap-x-4",
        className,
      )}
      {...props}
    />
  );
}

function SheetAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end me-8",
        className,
      )}
      {...props}
    />
  );
}

/** LAY-34 (DS-2.31): the body stacks in a column, 16px apart unless `gap` says otherwise. */
const BODY_GAP = {
  0: "gap-0",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
} as const;

function SheetBody({
  className,
  ref,
  tabIndex,
  gap = 4,
  ...props
}: React.ComponentProps<"div"> & {
  /** The space between the children, in spacing steps. @default 4 */
  gap?: keyof typeof BODY_GAP;
}) {
  // A11Y-6 (API-21): a body of text that overflows is a tab stop, so a keyboard can scroll it; a
  // body holding fields or controls is reached through them and gains no stop.
  const [node, setNode] = React.useState<HTMLDivElement | null>(null);
  const tabStop = useScrollTabStop(node);
  const mergedRef = React.useMemo(() => mergeRefs(ref, setNode), [ref]);
  return (
    <div
      ref={mergedRef}
      tabIndex={tabIndex ?? (tabStop ? 0 : undefined)}
      data-slot="sheet-body"
      className={cn(
        // It fades at the edge it runs past (the global `scroll-fade-y`), as `DialogBody` does,
        // so content cut by the footer reads as "more", not a hard cut.
        "relative flex min-h-0 flex-1 scroll-fade-y flex-col overflow-y-auto overscroll-contain px-4 focus-visible:-outline-offset-2",
        BODY_GAP[gap] ?? BODY_GAP[4],
        className,
      )}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "mt-auto flex flex-wrap items-center justify-end gap-2 p-4 *:data-[slot=sheet-cancel]:me-auto",
        className,
      )}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "font-heading text-base font-medium text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Props accepted by `SheetSection`. */
interface SheetSectionProps extends Omit<
  React.ComponentProps<"section">,
  "title"
> {
  /** The section's title; with it, the shared `SectionHeader` (`sm`, an `h3`) names the section. */
  title?: React.ReactNode;
  /** How many the section holds, after the title in the muted ink. */
  count?: React.ReactNode;
  /** The section's action at the end of its title row. */
  action?: React.ReactNode;
}

/**
 * `SheetSection` — one part of a sheet's body: with a `title`, its title row is the shared
 * `SectionHeader` (title, `count`, `action` at the end) over its content, 8px apart. Space a
 * body's sections with the body's own gap.
 *
 * @example
 * <SheetSection title="Open comments" action={<Button variant="ghost" size="xs">Resolve all</Button>}>
 *   <SheetSectionDescription>No open comments.</SheetSectionDescription>
 * </SheetSection>
 */
function SheetSection({
  title,
  count,
  action,
  className,
  children,
  ...props
}: SheetSectionProps) {
  const id = React.useId();
  return (
    <section
      data-slot="sheet-section"
      aria-labelledby={title == null ? undefined : id}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {title == null ? null : (
        <SectionHeader
          size="sm"
          headingLevel="h3"
          titleId={id}
          title={title}
          count={count}
          action={action}
        />
      )}
      {children}
    </section>
  );
}

/**
 * `SheetSectionLabel` — a quiet group label over a list ("Earlier"): 12px medium, muted — a
 * heading for a run of cards rather than a section of its own.
 */
function SheetSectionLabel({
  className,
  ...props
}: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="sheet-section-label"
      className={cn("text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

/** `SheetSectionDescription` — a section's line of muted text: its state, an empty note. */
function SheetSectionDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="sheet-section-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetAction,
  SheetBody,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  SheetSection,
  type SheetSectionProps,
  SheetSectionLabel,
  SheetSectionDescription,
};
