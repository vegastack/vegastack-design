// @vegastack alert-dialog@0.192.0 sha256-Tws+epghNB0+o56ZwHHVyd7Cbcp8dlAhELAhNYMN1eA=

"use client";

import * as React from "react";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { cn, mergeRefs } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import {
  firstFocusTarget,
  useModalInert,
} from "@/components/ui/use-modal-inert";
import { useScrollTabStop } from "@/components/ui/use-overflow";

import { Button } from "@/components/ui/button";

/**
 * What every question shares, `ConfirmDialog`'s own popup included. It is never taller than the
 * screen: the title and the buttons keep their size and only what is between them scrolls
 * (`AlertDialogBody`, or a long description). Where even that leaves no room (a window under 16rem
 * high: a small screen zoomed in), the whole popup scrolls. It sits on the phone's keyboard, whose
 * height `AlertDialogViewport` measures.
 *
 * Below 640px it is the phone app's sheet: inset from the screen's edges with a grabber, its title
 * on the left and full-width capsules, 52px for the action and 48px for the way out in grey.
 */
const alertDialogSheet = {
  // A phone's sheet leaves a strip of the page above it, unless the phone lies on its side.
  popup:
    "flex max-h-[calc(100dvh-2rem-var(--drawer-keyboard-inset,0px))] flex-col gap-4 overflow-y-auto sm:top-[calc(50%-var(--drawer-keyboard-inset,0px)/2)] max-sm:inset-x-2 max-sm:bottom-[calc(--spacing(2)+var(--drawer-keyboard-inset,0px))] max-sm:mx-auto max-sm:max-h-[min(calc(100dvh-4rem),calc(100dvh-1rem-var(--drawer-keyboard-inset,0px)))] max-sm:[@media(max-height:24rem)]:max-h-[calc(100dvh-1rem-var(--drawer-keyboard-inset,0px))] max-sm:gap-3 max-sm:rounded-overlay max-sm:border max-sm:border-popover-border max-sm:px-5 max-sm:pt-7 max-sm:pb-[calc(--spacing(5)+env(safe-area-inset-bottom))] max-sm:shadow-lg max-sm:[--corner-overlay:2.125rem]",
  title: "max-sm:text-xl max-sm:font-semibold",
  /** The header while nothing else can scroll: its description gives way, never its title. */
  header: "grid-rows-[auto_minmax(0,1fr)] [@media(max-height:16rem)]:shrink-0",
  // The way out is a step lower and grey, whatever variant it wears on the desktop.
  footer:
    "shrink-0 max-sm:gap-2.5 max-sm:pt-1 max-sm:[&>:is(button,a)]:h-auto max-sm:[&>:is(button,a)]:min-h-13 max-sm:[&>:is(button,a)]:w-full max-sm:[&>:is(button,a)]:rounded-capsule max-sm:[&>:is(button,a)]:px-4 max-sm:[&>:is(button,a)]:py-1.5 max-sm:[&>:is(button,a)]:text-base max-sm:[&>:is(button,a)]:font-semibold max-sm:[&>:is(button,a)]:whitespace-normal max-sm:[&>button[data-slot$=-cancel]]:min-h-12 max-sm:[&>button[data-slot$=-cancel]]:border-transparent max-sm:[&>button[data-slot$=-cancel]]:bg-secondary max-sm:[&>button[data-slot$=-cancel]]:text-secondary-foreground max-sm:[&>button[data-slot$=-cancel]]:shadow-none",
} as const;

/** The parts that scroll, as tab stops of their own: a question opens on its first control. */
const SCROLLERS =
  ':is([data-slot$="-dialog-description"],[data-slot$="-dialog-body"])[tabindex="0"]';

/**
 * `questionFocus` — where a question opens: its first field or button, or by touch the popup itself,
 * so no keyboard comes up and nothing lights up. For a popup of your own (`alertDialogSheet`).
 *
 * @example
 * <AlertDialogPrimitive.Popup initialFocus={(openedBy) => questionFocus(popup.current, openedBy)} />
 */
function questionFocus(popup: HTMLElement | null, openedBy: string) {
  return openedBy === "touch"
    ? (popup ?? true)
    : firstFocusTarget(popup, SCROLLERS);
}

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

/**
 * `AlertDialogViewport` — goes around the popup, takes no room of its own and measures the phone's
 * keyboard for it (`alertDialogSheet` reads it). `AlertDialogContent` draws it; use it only around a
 * popup of your own.
 *
 * @example
 * <AlertDialogViewport><AlertDialogPrimitive.Popup>…</AlertDialogPrimitive.Popup></AlertDialogViewport>
 */
function AlertDialogViewport({
  className,
  ...props
}: AlertDialogPrimitive.Viewport.Props) {
  return (
    <DrawerPrimitive.VirtualKeyboardProvider>
      <AlertDialogPrimitive.Viewport
        data-slot="alert-dialog-viewport"
        className={cn("contents", className)}
        {...props}
      />
    </DrawerPrimitive.VirtualKeyboardProvider>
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
      const back = () => {
        if (popup.hasAttribute("data-closed")) return false;
        popup.style.removeProperty("translate");
        return true;
      };
      if (back()) return;
      // Opened again before it has left: back to its place too.
      const reopened = new MutationObserver(() => {
        if (back()) reopened.disconnect();
      });
      reopened.observe(popup, { attributeFilter: ["data-closed"] });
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

/**
 * What stands between a header and a footer goes in the part that scrolls. The three keep their keys
 * when it comes and goes (an error), so the focused Cancel is never drawn anew.
 */
function withBody(children: React.ReactNode) {
  const all = React.Children.toArray(children);
  const is = (node: React.ReactNode, part: unknown) =>
    React.isValidElement(node) && node.type === part;
  const [header, ...between] = all;
  const footer = between.pop();
  if (
    !is(header, AlertDialogHeader) ||
    !is(footer, AlertDialogFooter) ||
    between.some((node) => is(node, AlertDialogBody))
  )
    return children;
  return [
    header,
    between.length > 0 ? (
      <AlertDialogBody key="body">{between}</AlertDialogBody>
    ) : null,
    footer,
  ];
}

/**
 * `AlertDialogContent` — the popup, with its backdrop and, on a phone, its grabber. Only what stands
 * between an `AlertDialogHeader` and an `AlertDialogFooter` scrolls. Written straight inside it,
 * nothing more is needed; around a form or a part of your own, use `AlertDialogBody`.
 *
 * @example
 * <AlertDialogContent>
 *   <AlertDialogHeader>…</AlertDialogHeader>
 *   <ItemGroup aria-label="Spaces using this group">…</ItemGroup>
 *   <AlertDialogFooter>…</AlertDialogFooter>
 * </AlertDialogContent>
 */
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
  const nodeRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(
    () => mergeRefs(popupRef, nodeRef),
    [popupRef],
  );

  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogViewport>
        <AlertDialogPrimitive.Popup
          ref={mergedRef}
          initialFocus={(openedBy) => questionFocus(nodeRef.current, openedBy)}
          data-slot="alert-dialog-content"
          data-size={size}
          className={cn(
            "group/alert-dialog-content fixed z-50 bg-popover wrap-break-word text-popover-foreground data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit outline-none data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
            "sm:start-1/2 sm:w-full sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-overlay sm:border sm:border-border sm:p-4 sm:data-[size=default]:max-w-sm sm:data-[size=sm]:max-w-xs sm:data-closed:zoom-out-98 sm:data-open:zoom-in-98 rtl:sm:translate-x-1/2",
            "max-sm:transition-[translate] max-sm:data-closed:slide-out-to-bottom-10 max-sm:data-open:slide-in-from-bottom-10",
            alertDialogSheet.popup,
            "[&>:not([data-slot=alert-dialog-header],[data-slot=alert-dialog-body])]:shrink-0",
            className,
          )}
          {...props}
        >
          <AlertDialogGrabber />
          {withBody(children)}
        </AlertDialogPrimitive.Popup>
      </AlertDialogViewport>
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
        "grid shrink-0 grid-cols-[minmax(0,1fr)] place-items-start gap-1.5 text-start wrap-anywhere has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_minmax(0,1fr)] has-data-[slot=alert-dialog-media]:gap-x-4 sm:group-data-[size=sm]/alert-dialog-content:place-items-center sm:group-data-[size=sm]/alert-dialog-content:text-center sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_minmax(0,1fr)] sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-cols-[auto_minmax(0,1fr)]",
        alertDialogSheet.header,
        "has-[+[data-slot=alert-dialog-footer]]:min-h-0 has-[+[data-slot=alert-dialog-footer]]:shrink [@media(min-height:16rem)]:[&:has(+[data-slot=alert-dialog-body])>[data-slot=alert-dialog-description]]:max-h-[30dvh]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `AlertDialogBody` — what a question shows between its header and its buttons, and the only part of
 * it that scrolls. A body of text that overflows is a tab stop. `AlertDialogContent` puts one around
 * what it finds there; write it yourself where the header and footer aren't straight inside it.
 *
 * @example
 * <form className="contents">
 *   <AlertDialogHeader>…</AlertDialogHeader>
 *   <AlertDialogBody><Input aria-label="Reason" /></AlertDialogBody>
 *   <AlertDialogFooter>…</AlertDialogFooter>
 * </form>
 */
function AlertDialogBody({
  className,
  ref,
  tabIndex,
  ...props
}: React.ComponentProps<"div">) {
  const [node, setNode] = React.useState<HTMLDivElement | null>(null);
  const tabStop = useScrollTabStop(node);
  const mergedRef = React.useMemo(() => mergeRefs(ref, setNode), [ref]);
  return (
    <div
      ref={mergedRef}
      tabIndex={tabIndex ?? (tabStop ? 0 : undefined)}
      data-slot="alert-dialog-body"
      className={cn(
        // Out to the popup's edges, 4px up and 12px down, so no focus ring or field shadow is cut.
        "relative -mx-4 -mt-1 -mb-3 grid min-h-0 scroll-fade-y grid-cols-1 content-start gap-4 overflow-y-auto overscroll-contain px-4 pt-1 pb-3 focus-visible:-outline-offset-2 max-sm:-mx-5 max-sm:gap-3 max-sm:px-5",
        // The field being typed in keeps its height when a keyboard leaves room for nothing else.
        "has-[textarea:focus,input:not([type=checkbox],[type=radio]):focus,[contenteditable=true]:focus]:min-h-11",
        "[@media(max-height:16rem)]:shrink-0 [@media(max-height:16rem)]:overflow-visible",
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
  ref,
  tabIndex,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  const [node, setNode] = React.useState<HTMLParagraphElement | null>(null);
  const tabStop = useScrollTabStop(node);
  const mergedRef = React.useMemo(() => mergeRefs(ref, setNode), [ref]);
  return (
    <AlertDialogPrimitive.Description
      ref={mergedRef}
      tabIndex={tabIndex ?? (tabStop ? 0 : undefined)}
      data-slot="alert-dialog-description"
      className={cn(
        // Longer than the room there is, it scrolls under the title: see `alertDialogSheet`.
        "relative -ms-1 -me-4 min-h-0 scroll-fade-y self-stretch overflow-y-auto overscroll-contain ps-1 pe-4 focus-visible:-outline-offset-2 max-sm:-me-5 max-sm:pe-5 [@media(max-height:16rem)]:overflow-visible",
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
  AlertDialogBody,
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
  AlertDialogViewport,
  alertDialogSheet,
  questionFocus,
};
