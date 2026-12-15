// @vegastack responsive-dialog@0.166.1 sha256-QsCP+Jgb3FuIX3IM6fHMZyUZzcaD3fMI8jjuFKD8qc0=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/components/ui/use-mobile";

/* ------------------------------------------------------------------------------------------------
 * ResponsiveDialog — THE dialog (API-50: one component per job): a centred `Dialog` from `sm`
 * (640px) up and a bottom `Sheet` below it: the same header, body and footer, a drag handle, a footer that stays at the bottom and
 * clears the home indicator (safe-area inset). The consumer writes no layout code and no
 * `useIsMobile` branch. The form follows the viewport while closed and is locked while open. Both are Base UI Dialog, so
 * the focus trap, Escape and focus return are the same in either. Reach for a plain `Dialog` only
 * where a phone must never get a sheet (there is no such case in the apps today).
 *
 * Motion (MOT-16): the dialog scales in on `quick` with `ease-enter` and leaves on `quick-exit`
 * with `ease-exit`; the sheet rises on `layout` and drops on `state-exit`. Exits are faster than
 * entries; reduced motion zeroes the durations (base.css).
 * ----------------------------------------------------------------------------------------------*/

/** MOT-16: the dialog form arrives on `quick` and leaves faster, on `quick-exit`. */
const DIALOG_MOTION =
  "duration-quick ease-enter data-closed:duration-quick-exit data-closed:ease-exit";
/** MOT-16: the sheet form rises on `layout` and drops on `state-exit`. */
const SHEET_MOTION =
  "duration-layout ease-enter data-ending-style:duration-state-exit data-ending-style:ease-exit";

const ResponsiveDialogContext = React.createContext(false);

/**
 * `useResponsiveMobile` — whether the nearest `ResponsiveDialog` is showing its phone (bottom
 * sheet) form: content that differs by form renders the right one, never a hidden copy.
 *
 * @example
 * const mobile = useResponsiveMobile();
 * return mobile ? <PhoneChoices /> : <CommandList>…</CommandList>;
 */
export function useResponsiveMobile(): boolean {
  return React.useContext(ResponsiveDialogContext);
}

/** Props for `ResponsiveDialog` — `Dialog`'s own. */
export type ResponsiveDialogProps = React.ComponentProps<typeof Dialog> & {
  /**
   * Viewport width (px) at and above which it is a Dialog; below it, a bottom Sheet. The default
   * is Tailwind's `sm`, so a phone in either orientation gets the sheet and a tablet the dialog.
   * @default 640
   */
  breakpoint?: number;
};

/**
 * `ResponsiveDialog` — the root: a `Dialog` on wide screens, a bottom `Sheet` on phones. Takes
 * `Dialog`'s props (`open`, `onOpenChange`, `defaultOpen`, `modal`). The form is chosen when it
 * opens and held until it closes, so resizing across the breakpoint never closes it or resets
 * what is inside it.
 *
 * @example
 * <ResponsiveDialog open={open} onOpenChange={setOpen}>
 *   <ResponsiveDialogContent size="md">
 *     <ResponsiveDialogHeader>
 *       <ResponsiveDialogTitle>Members · Product</ResponsiveDialogTitle>
 *     </ResponsiveDialogHeader>
 *     <ResponsiveDialogBody>…</ResponsiveDialogBody>
 *     <ResponsiveDialogFooter>…</ResponsiveDialogFooter>
 *   </ResponsiveDialogContent>
 * </ResponsiveDialog>
 */
export function ResponsiveDialog({
  breakpoint = 640,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ResponsiveDialogProps) {
  const viewportMobile = useIsMobile(breakpoint);
  // The open state lives here, not in the swapped root, so it survives a swap.
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  // The form is LOCKED while open: crossing the breakpoint with the dialog up would replace the
  // Base UI root and popup — closing an uncontrolled dialog and dropping its children's state
  // (typed text, a scrolled list). The new form applies the next time it opens.
  const [lockedMobile, setLockedMobile] = React.useState(viewportMobile);
  if (!open && lockedMobile !== viewportMobile) setLockedMobile(viewportMobile);
  const mobile = open ? lockedMobile : viewportMobile;
  const rootProps = {
    ...props,
    open,
    onOpenChange: ((next, details) => {
      setOpenState(next);
      onOpenChange?.(next, details);
    }) as ResponsiveDialogProps["onOpenChange"],
  };
  return (
    <ResponsiveDialogContext.Provider value={mobile}>
      {mobile ? <Sheet {...rootProps} /> : <Dialog {...rootProps} />}
    </ResponsiveDialogContext.Provider>
  );
}

/** Props for `ResponsiveDialogTrigger` — `DialogTrigger`'s own. */
export type ResponsiveDialogTriggerProps = React.ComponentProps<
  typeof DialogTrigger
>;

/**
 * `ResponsiveDialogTrigger` — the element that opens it.
 *
 * @example
 * <ResponsiveDialogTrigger render={<Button variant="outline" />}>Members</ResponsiveDialogTrigger>
 */
export function ResponsiveDialogTrigger(props: ResponsiveDialogTriggerProps) {
  return useResponsiveMobile() ? (
    <SheetTrigger {...props} />
  ) : (
    <DialogTrigger {...props} />
  );
}

/** Props for `ResponsiveDialogClose` — `DialogClose`'s own. */
export type ResponsiveDialogCloseProps = React.ComponentProps<
  typeof DialogClose
>;

/**
 * `ResponsiveDialogClose` — closes it, in either form.
 *
 * @example
 * <ResponsiveDialogClose render={<Button variant="secondary" />}>Cancel</ResponsiveDialogClose>
 */
export function ResponsiveDialogClose(props: ResponsiveDialogCloseProps) {
  return useResponsiveMobile() ? (
    <SheetClose {...props} />
  ) : (
    <DialogClose {...props} />
  );
}

/** Props for `ResponsiveDialogContent`. */
export type ResponsiveDialogContentProps = React.ComponentProps<
  typeof DialogContent
>;

/**
 * `ResponsiveDialogContent` — the popup, on MOT-16's motion. `size` sizes the Dialog (`sm` … `xl`, see Dialog); the
 * phone sheet is always full width, as tall as its content up to 85% of the viewport, with a drag
 * handle at the top.
 *
 * @example
 * <ResponsiveDialogContent size="md">…</ResponsiveDialogContent>
 */
export function ResponsiveDialogContent({
  size,
  className,
  children,
  ...props
}: ResponsiveDialogContentProps) {
  if (useResponsiveMobile()) {
    return (
      <SheetContent
        side="bottom"
        data-responsive-dialog=""
        className={cn(SHEET_MOTION, "rounded-t-overlay", className)}
        {...props}
      >
        <div
          aria-hidden
          data-slot="responsive-dialog-handle"
          className="mx-auto mt-2 -mb-2 h-1 w-10 shrink-0 rounded-full bg-muted"
        />
        {children}
      </SheetContent>
    );
  }
  return (
    <DialogContent
      size={size}
      data-responsive-dialog=""
      className={cn(DIALOG_MOTION, className)}
      {...props}
    >
      {children}
    </DialogContent>
  );
}

/**
 * `ResponsiveDialogHeader` — the title block.
 *
 * @example
 * <ResponsiveDialogHeader><ResponsiveDialogTitle>Share</ResponsiveDialogTitle></ResponsiveDialogHeader>
 */
export function ResponsiveDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return useResponsiveMobile() ? (
    <SheetHeader className={cn("pb-0", className)} {...props} />
  ) : (
    <DialogHeader className={className} {...props} />
  );
}

/**
 * `ResponsiveDialogTitle` — the accessible name.
 *
 * @example
 * <ResponsiveDialogTitle>Members</ResponsiveDialogTitle>
 */
export function ResponsiveDialogTitle(
  props: React.ComponentProps<typeof DialogTitle>,
) {
  return useResponsiveMobile() ? (
    <SheetTitle {...props} />
  ) : (
    <DialogTitle {...props} />
  );
}

/**
 * `ResponsiveDialogDescription` — the muted line under the title.
 *
 * @example
 * <ResponsiveDialogDescription>Everyone in the workspace is a member.</ResponsiveDialogDescription>
 */
export function ResponsiveDialogDescription(
  props: React.ComponentProps<typeof DialogDescription>,
) {
  return useResponsiveMobile() ? (
    <SheetDescription {...props} />
  ) : (
    <DialogDescription {...props} />
  );
}

/**
 * `ResponsiveDialogBody` — the scrolling middle, between the header and the footer.
 *
 * @example
 * <ResponsiveDialogBody>…long list…</ResponsiveDialogBody>
 */
export function ResponsiveDialogBody(props: React.ComponentProps<"div">) {
  return useResponsiveMobile() ? (
    <SheetBody {...props} />
  ) : (
    <DialogBody {...props} />
  );
}

/**
 * `ResponsiveDialogFooter` — the actions. On a phone it stays at the sheet's bottom and clears
 * the home indicator, in the phone sheet's one anatomy (L14): the primary a full-width pill on
 * top, the close below it as a quiet text action ("Cancel", "Not now"), whatever variant the
 * close was given for the dialog. The field above sits one header-step (12px) away.
 *
 * @example
 * <ResponsiveDialogFooter><Button>Add</Button></ResponsiveDialogFooter>
 */
export function ResponsiveDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return useResponsiveMobile() ? (
    <SheetFooter
      className={cn(
        "flex-col-reverse flex-nowrap items-stretch gap-1 pt-3 pb-[calc(var(--spacing)*4+env(safe-area-inset-bottom))] *:h-10 *:w-full",
        "*:data-[slot=sheet-close]:border-transparent *:data-[slot=sheet-close]:bg-transparent *:data-[slot=sheet-close]:text-muted-foreground *:data-[slot=sheet-close]:shadow-none",
        className,
      )}
      {...props}
    />
  ) : (
    <DialogFooter className={className} {...props} />
  );
}
