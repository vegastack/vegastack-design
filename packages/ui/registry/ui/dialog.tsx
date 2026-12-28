// @vegastack dialog@0.219.0 sha256-dDas+hQ8pfT+UcQ6DeuquwEwRaj4cuNJl9Jg9ZTzDXk=

"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn, mergeRefs } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import {
  HELD_CLOSE,
  firstFocusTarget,
  useModalInert,
} from "@/components/ui/use-modal-inert";
import { useScrollTabStop } from "@/components/ui/use-overflow";

import { Button } from "@/components/ui/button";
import { XIcon } from "lucide-react";

const DialogModalContext =
  React.createContext<DialogPrimitive.Root.Props["modal"]>(true);

function Dialog({ modal = true, ...props }: DialogPrimitive.Root.Props) {
  return (
    <DialogModalContext.Provider value={modal}>
      <DialogPrimitive.Root data-slot="dialog" modal={modal} {...props} />
    </DialogModalContext.Provider>
  );
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ children, ...props }: DialogPrimitive.Portal.Props) {
  const themeScope = useInternalThemeScope();

  return (
    <DialogPrimitive.Portal data-slot="dialog-portal" {...props}>
      <div className={cn("contents", themeScope)}>{children}</div>
    </DialogPrimitive.Portal>
  );
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      forceRender
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/20 data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit dark:bg-black/50 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `over="content"`: the page's part of the window in a `Shell` (`shell-content`), in custom
 * properties the scrim and the popup are placed by. It follows the side list being folded and the
 * window being resized. `from` stands where the dialog was written: its own shell, else the first.
 * Without a shell in sight, and on a phone, it stays the ordinary dialog over the window.
 */
function placeOverContent(
  node: HTMLDivElement | null,
  from: HTMLElement | null,
) {
  const content = (
    from?.closest('[data-slot="shell"]') ?? document
  ).querySelector<HTMLElement>('[data-slot="shell-content"]');
  if (!node || !content) return;
  const card = content.closest<HTMLElement>('[data-slot="shell-card"]');
  const shell = content.closest<HTMLElement>('[data-slot="shell"]');
  const place = () => {
    const r = content.getBoundingClientRect();
    // A page that scrolls the document is taller than what is in sight.
    const top = Math.max(0, r.top);
    const bottom = Math.min(window.innerHeight, r.bottom);
    node.toggleAttribute(
      "data-over-content",
      // A shell goes to its phone layout by its own width, not by the window's.
      Math.min(window.innerWidth, shell?.offsetWidth ?? Infinity) >= 640 &&
        r.width > 0 &&
        bottom > top,
    );
    node.style.setProperty("--dialog-top", `${top}px`);
    node.style.setProperty("--dialog-left", `${r.left}px`);
    node.style.setProperty("--dialog-x", `${r.left + r.width / 2}px`);
    node.style.setProperty("--dialog-y", `${(top + bottom) / 2}px`);
    node.style.setProperty("--dialog-width", `${r.width}px`);
    node.style.setProperty("--dialog-height", `${bottom - top}px`);
    // The scrim ends in the page card's own corners.
    const box = card?.getBoundingClientRect();
    const at = (side: "left" | "right" | "bottom") =>
      box !== undefined && Math.abs(r[side] - box[side]) < 2;
    node.toggleAttribute("data-ends-right", at("bottom") && at("right"));
    node.toggleAttribute("data-ends-left", at("bottom") && at("left"));
  };
  place();
  const observer = new ResizeObserver(place);
  observer.observe(content);
  window.addEventListener("resize", place);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", place);
  };
}

const OVER_SCRIM =
  "in-data-over-content:top-(--dialog-top) in-data-over-content:right-auto in-data-over-content:bottom-auto in-data-over-content:left-(--dialog-left) in-data-over-content:h-(--dialog-height) in-data-over-content:w-(--dialog-width) in-data-ends-right:rounded-br-block in-data-ends-left:rounded-bl-block";
/** Centred in the content, 16px clear of its edges; `xl` leaves the page in sight on both sides. */
const OVER_POPUP =
  "in-data-over-content:start-auto in-data-over-content:left-(--dialog-x) in-data-over-content:top-(--dialog-y) in-data-over-content:-translate-x-1/2 in-data-over-content:rtl:-translate-x-1/2 in-data-over-content:w-[calc(var(--dialog-width)-2rem)] in-data-over-content:data-[size=xl]:sm:max-w-[50.25rem] in-data-over-content:has-data-[slot=dialog-body]:max-h-[calc(var(--dialog-height)-2rem)]";

function DialogContent({
  className,
  children,
  ref,
  showCloseButton = true,
  size = "default",
  closeLabel = "Close",
  closeDisabled = false,
  overlayClassName,
  over = "window",
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean;
  /**
   * Its width from `sm` up. `choice` (420px) asks one question whose answers are a few rows of two
   * lines (`Item`): the second line is 13px on 18px there.
   * @default "default"
   */
  size?:
    "sm" | "default" | "choice" | "md" | "lg" | "xl" | "page" | "fullscreen";
  closeLabel?: string;
  /**
   * Holds the ✕, as while a save runs: it looks and reads as unavailable, keeps the focus and does
   * nothing when pressed. Only the ✕: Escape, a press outside (and, on a phone, a swipe) are yours to hold, in the
   * root's `onOpenChange`.
   * @default false
   */
  closeDisabled?: boolean;
  /** OVL-35: classes on the dialog's scrim (the command palette's `scrim-palette`). */
  overlayClassName?: string;
  /**
   * What it stands over. `content`: only the page inside a `Shell`, with the scrim over that part
   * alone, so the side list and the page's bar stay as they are; `xl` is then 804px wide. It is as
   * modal as any other: a press outside closes it. For sizes `sm` to `xl`; without a `Shell`, and
   * on a phone, it is the ordinary dialog.
   * @default "window"
   */
  over?: "window" | "content";
}) {
  const modal = React.useContext(DialogModalContext);
  const popupRef = useModalInert<HTMLDivElement>({
    ref,
    enabled: modal === true,
  });
  const nodeRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(
    () => mergeRefs(popupRef, nodeRef),
    [popupRef],
  );

  const inContent = over === "content";
  const from = React.useRef<HTMLSpanElement>(null);
  const place = React.useCallback(
    (node: HTMLDivElement | null) => placeOverContent(node, from.current),
    [],
  );
  const surface = (
    <>
      <DialogOverlay
        className={cn(inContent && OVER_SCRIM, overlayClassName)}
      />
      <DialogPrimitive.Popup
        ref={mergedRef}
        // The first field or control, never the × (FOC-13), so opening it never lights that up.
        initialFocus={() =>
          firstFocusTarget(nodeRef.current, '[data-slot$="-close"]')
        }
        data-slot="dialog-content"
        data-size={size}
        className={cn(
          "fixed top-1/2 start-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] grid-cols-1 -translate-x-1/2 rtl:translate-x-1/2 -translate-y-1/2 gap-4 rounded-overlay bg-popover p-4 text-sm wrap-break-word text-popover-foreground border border-border data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit outline-none sm:max-w-sm data-[size=sm]:sm:max-w-xs data-[size=choice]:sm:max-w-105 data-[size=md]:sm:max-w-lg data-[size=lg]:sm:max-w-2xl data-[size=xl]:sm:max-w-5xl has-data-[slot=dialog-body]:flex has-data-[slot=dialog-body]:max-h-[calc(100%-2rem)] has-data-[slot=dialog-body]:flex-col data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98",
          // OVL-16 fullscreen: the viewport less a 16px inset (none on a phone), a flex column whose
          // header and footer stay put while the content between them scrolls.
          // OVL-16 page: a document-sized sheet that leaves the page visible around it — at most
          // 1200px wide, the viewport less a 32px inset; on a phone it is fullscreen exactly.
          "data-[size=page]:flex data-[size=page]:h-[calc(100dvh-4rem)] data-[size=page]:max-h-[calc(100dvh-4rem)] data-[size=page]:flex-col data-[size=page]:sm:max-w-[min(75rem,calc(100%-4rem))] data-[size=page]:max-sm:h-dvh data-[size=page]:max-sm:max-h-dvh data-[size=page]:max-sm:max-w-full data-[size=page]:max-sm:rounded-none data-[size=page]:max-sm:border-0 data-[size=page]:max-sm:pt-[calc(--spacing(4)+env(safe-area-inset-top))] data-[size=page]:max-sm:pb-[calc(--spacing(4)+env(safe-area-inset-bottom))]",
          "data-[size=fullscreen]:flex data-[size=fullscreen]:h-[calc(100dvh-2rem)] data-[size=fullscreen]:max-h-[calc(100dvh-2rem)] data-[size=fullscreen]:flex-col data-[size=fullscreen]:sm:max-w-[calc(100%-2rem)] data-[size=fullscreen]:max-sm:h-dvh data-[size=fullscreen]:max-sm:max-h-dvh data-[size=fullscreen]:max-sm:max-w-full data-[size=fullscreen]:max-sm:rounded-none data-[size=fullscreen]:max-sm:border-0 data-[size=fullscreen]:max-sm:pt-[calc(--spacing(4)+env(safe-area-inset-top))] data-[size=fullscreen]:max-sm:pb-[calc(--spacing(4)+env(safe-area-inset-bottom))]",
          // LAY-17: the corner × sits over the header's end; the header keeps clear of it, so a long
          // title wraps before the × instead of running under it.
          showCloseButton && "**:data-[slot=dialog-header]:pe-7",
          inContent && OVER_POPUP,
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            {...(closeDisabled ? HELD_CLOSE : undefined)}
            render={
              <Button
                variant="ghost"
                className="absolute top-2 end-2 rounded-capsule in-data-[size=fullscreen]:max-sm:top-[calc(--spacing(2)+env(safe-area-inset-top))] in-data-[size=page]:max-sm:top-[calc(--spacing(2)+env(safe-area-inset-top))]"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">{closeLabel}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </>
  );
  if (!inContent) return <DialogPortal>{surface}</DialogPortal>;
  return (
    <>
      <span ref={from} hidden />
      <DialogPortal>
        <div ref={place} className="contents">
          {surface}
        </div>
      </DialogPortal>
    </>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("title-hint flex flex-col gap-2", className)}
      {...props}
    />
  );
}

function DialogBody({
  className,
  ref,
  tabIndex,
  ...props
}: React.ComponentProps<"div">) {
  // A11Y-6 (API-21): a body of text that overflows is a tab stop, so a keyboard can scroll it; a
  // body holding fields or controls is reached through them and gains no stop.
  const [node, setNode] = React.useState<HTMLDivElement | null>(null);
  const tabStop = useScrollTabStop(node);
  const mergedRef = React.useMemo(() => mergeRefs(ref, setNode), [ref]);
  return (
    <div
      ref={mergedRef}
      tabIndex={tabIndex ?? (tabStop ? 0 : undefined)}
      data-slot="dialog-body"
      className={cn(
        // It fades at the edge it runs past (the global `scroll-fade-y`), so the field cut by the
        // footer band reads as "more", not a hard cut.
        "relative -mx-4 min-h-0 flex-1 scroll-fade-y overflow-y-auto px-4 focus-visible:-outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}

function DialogFooter({
  className,
  showCloseButton = false,
  closeLabel = "Close",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean;
  closeLabel?: string;
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    >
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="secondary" />}>
          {closeLabel}
        </DialogPrimitive.Close>
      )}
      {children}
    </div>
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-base leading-snug font-medium",
        className,
      )}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
