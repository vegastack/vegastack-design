// @vegastack alert-dialog@0.192.0 sha256-V7oTvGlA3Z+Zx+V2Dcjv/NV5EK8gBIovfaH50rYntHA=

"use client";

import * as React from "react";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { cn } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import { useModalInert } from "@/components/ui/use-modal-inert";

import { Button } from "@/components/ui/button";

/**
 * A question on a phone (below 640px): the phone app's sheet, inset from the screen's edges with a
 * grabber, its title on the left and full-width capsules, 52px for the action and 48px for the
 * way out in grey. Shared with `ConfirmDialog`, whose popup is its own.
 */
const alertDialogSheet = {
  popup:
    "max-sm:inset-x-2 max-sm:bottom-2 max-sm:mx-auto max-sm:max-h-[calc(100dvh-4rem)] max-sm:gap-3 max-sm:overflow-y-auto max-sm:rounded-overlay max-sm:border max-sm:border-popover-border max-sm:px-5 max-sm:pt-7 max-sm:pb-[calc(--spacing(5)+env(safe-area-inset-bottom))] max-sm:shadow-lg max-sm:[--corner-overlay:2.125rem]",
  title: "max-sm:text-xl max-sm:font-semibold",
  // The way out is a step lower and grey, whatever variant it wears on the desktop.
  footer:
    "max-sm:gap-2.5 max-sm:pt-1 max-sm:[&>:is(button,a)]:h-auto max-sm:[&>:is(button,a)]:min-h-13 max-sm:[&>:is(button,a)]:w-full max-sm:[&>:is(button,a)]:rounded-capsule max-sm:[&>:is(button,a)]:px-4 max-sm:[&>:is(button,a)]:py-1.5 max-sm:[&>:is(button,a)]:text-base max-sm:[&>:is(button,a)]:font-semibold max-sm:[&>:is(button,a)]:whitespace-normal max-sm:[&>button[data-slot$=-cancel]]:min-h-12 max-sm:[&>button[data-slot$=-cancel]]:border-transparent max-sm:[&>button[data-slot$=-cancel]]:bg-secondary max-sm:[&>button[data-slot$=-cancel]]:text-secondary-foreground max-sm:[&>button[data-slot$=-cancel]]:shadow-none",
} as const;

function AlertDialog({ ...props }: AlertDialogPrimitive.Root.Props) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />;
}

function AlertDialogTrigger({ ...props }: AlertDialogPrimitive.Trigger.Props) {
  return (
    <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
  );
}

function AlertDialogPortal({
  children,
  ...props
}: AlertDialogPrimitive.Portal.Props) {
  const themeScope = useInternalThemeScope();

  return (
    <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props}>
      <div className={cn("contents", themeScope)}>{children}</div>
    </AlertDialogPrimitive.Portal>
  );
}

function AlertDialogOverlay({
  className,
  ...props
}: AlertDialogPrimitive.Backdrop.Props) {
  return (
    <AlertDialogPrimitive.Backdrop
      forceRender
      data-slot="alert-dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/20 data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit dark:bg-black/50 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className,
      )}
      {...props}
    />
  );
}

/** How far down, or how fast, a pull on the grabber closes the sheet. */
const PULL_PX = 72;
const FLICK_PX_PER_MS = 0.5;

/**
 * `AlertDialogGrabber` — the grabber at the top of a question's phone sheet. Pulled down it closes
 * the sheet as Cancel does, through the root's `onOpenChange`: a host that keeps the dialog open
 * (its action is running) keeps it here too, and the sheet goes back. `AlertDialogContent` draws it;
 * use it only in a popup of your own.
 *
 * @example
 * <AlertDialogPrimitive.Popup><AlertDialogGrabber />…</AlertDialogPrimitive.Popup>
 */
function AlertDialogGrabber() {
  const close = React.useRef<HTMLButtonElement>(null);
  const pull = React.useRef<{ y: number; at: number; popup: HTMLElement }>(
    null,
  );
  const end = (event: React.PointerEvent, cancelled: boolean) => {
    const from = pull.current;
    pull.current = null;
    if (!from) return;
    const { popup } = from;
    const moved = event.clientY - from.y;
    const speed = moved / Math.max(1, event.timeStamp - from.at);
    popup.style.removeProperty("transition-duration");
    if (
      !cancelled &&
      (moved > PULL_PX || (moved > 16 && speed > FLICK_PX_PER_MS))
    )
      close.current?.click();
    // Closing, it leaves from where the finger let go. Kept open, it goes back.
    requestAnimationFrame(() => {
      if (!popup.hasAttribute("data-closed"))
        popup.style.removeProperty("translate");
    });
  };
  return (
    <>
      <div
        aria-hidden
        data-slot="alert-dialog-grabber"
        className="absolute inset-x-0 top-0 flex h-9 cursor-grab touch-none justify-center pt-2 after:h-1.25 after:w-9 after:rounded-full after:bg-drawer-handle active:cursor-grabbing sm:hidden"
        onPointerDown={(event) => {
          const popup =
            event.currentTarget.closest<HTMLElement>("[role=alertdialog]");
          if (!popup || !event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          pull.current = { y: event.clientY, at: event.timeStamp, popup };
        }}
        onPointerMove={(event) => {
          if (!pull.current) return;
          const { popup, y } = pull.current;
          popup.style.transitionDuration = "0s";
          popup.style.translate = `0 ${Math.max(0, event.clientY - y)}px`;
        }}
        onPointerUp={(event) => end(event, false)}
        onPointerCancel={(event) => end(event, true)}
      />
      <AlertDialogPrimitive.Close ref={close} hidden tabIndex={-1} />
    </>
  );
}

function AlertDialogContent({
  className,
  ref,
  size = "default",
  children,
  ...props
}: AlertDialogPrimitive.Popup.Props & {
  size?: "default" | "sm";
}) {
  const popupRef = useModalInert<HTMLDivElement>({ ref });

  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        ref={popupRef}
        data-slot="alert-dialog-content"
        data-size={size}
        className={cn(
          "group/alert-dialog-content fixed z-50 grid grid-cols-1 gap-4 bg-popover wrap-break-word text-popover-foreground data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit outline-none data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
          "sm:top-1/2 sm:start-1/2 sm:w-full sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-overlay sm:border sm:border-border sm:p-4 sm:data-[size=default]:max-w-sm sm:data-[size=sm]:max-w-xs sm:data-closed:zoom-out-98 sm:data-open:zoom-in-98 rtl:sm:translate-x-1/2",
          "max-sm:transition-[translate] max-sm:data-closed:slide-out-to-bottom-10 max-sm:data-open:slide-in-from-bottom-10",
          alertDialogSheet.popup,
          className,
        )}
        {...props}
      >
        <AlertDialogGrabber />
        {children}
      </AlertDialogPrimitive.Popup>
    </AlertDialogPortal>
  );
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "grid grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr] place-items-start gap-1.5 text-start wrap-anywhere has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-4 sm:group-data-[size=sm]/alert-dialog-content:place-items-center sm:group-data-[size=sm]/alert-dialog-content:text-center sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr] sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-cols-[auto_minmax(0,1fr)]",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col gap-2 sm:flex-row sm:justify-end sm:group-data-[size=sm]/alert-dialog-content:grid sm:group-data-[size=sm]/alert-dialog-content:grid-cols-2",
        alertDialogSheet.footer,
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogMedia({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn(
        "mb-2 inline-flex size-10 items-center justify-center rounded-tile bg-muted sm:group-data-[size=default]/alert-dialog-content:row-span-2 *:[svg:not([class*='size-'])]:size-6",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn(
        "font-heading text-base font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2",
        alertDialogSheet.title,
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn(
        "text-sm text-balance text-muted-foreground md:text-pretty *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogAction({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="alert-dialog-action"
      className={cn(className)}
      {...props}
    />
  );
}

function AlertDialogCancel({
  className,
  variant = "secondary",
  size = "default",
  ...props
}: AlertDialogPrimitive.Close.Props &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      className={cn(className)}
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  );
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogGrabber,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
  alertDialogSheet,
};
