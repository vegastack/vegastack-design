// @vegastack toast@0.215.0 sha256-SEgr4tBEeu2O0LTCh/VYHAcFeEPvhLva/U+ifZ4Z4zo=

"use client";

import * as React from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, FLOATING, mergeRefs } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { UNDO_MS } from "@/lib/undo";
import {
  XIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  LoaderIcon,
} from "lucide-react";

// Typed with `ToastData`, so `toast.add({ data: { actions, keepOpen, render } })` is checked.
const toast = ToastPrimitive.createToastManager<ToastData>();

// A11Y-9: what is hidden from assistive technology must not be reachable by keyboard. Base UI keeps
// a `priority: "high"` toast `aria-hidden` for as long as the viewport is unfocused — it announces a
// visually hidden `role="alert"` clone instead — while leaving the visible root and its buttons in
// the tab order. The root reads the flag off the props the engine hands it, rather than recomputing
// `priority === "high" && !focused`, and publishes it here so the toast's own focusable parts leave
// the tab order with it. Base UI clears `aria-hidden` the moment the viewport takes focus (F6), so
// the toast becomes tabbable exactly when it becomes visible to assistive technology.
const ToastHiddenFromAtContext = React.createContext(false);

// OVL-15: true inside a `ToastPositioner`. An anchored toast is placed by the positioner, so the
// root must not also emit the corner stack's absolute placement and transform — they would fight.
// Reading it from context rather than asking the caller for a prop means an anchored composition
// cannot be built wrong: there is no magic className to remember.
const ToastAnchoredContext = React.createContext(false);

/**
 * OVL-15: where the stack pins itself. Names are LOGICAL on the inline axis (`start`/`end` rather
 * than left/right), so an RTL document mirrors the stack without a second position vocabulary.
 */
type ToastPosition =
  | "top-start"
  | "top-center"
  | "top-end"
  | "bottom-start"
  | "bottom-center"
  | "bottom-end";

/**
 * OVL-15: the viewport recipe. `--toast-dir` is the stack's growth sign, read by every vertical
 * term in `toastVariants`: `-1` pins the stack to the bottom (toasts behind peek ABOVE the
 * frontmost), `1` pins it to the top. The mobile layout is upstream's — full width inside a 16px
 * gutter — and the inline corner only applies from `sm` up.
 *
 * OVL-15: a bottom stack rises by `--upload-panel-inset`, which `UploadPanel` publishes on the
 * document root while it is on screen, so a toast never covers the upload panel (`0px` without one).
 * It also rises by `--toaster-offset-bottom` (default `0px`): an app with a sticky footer sets it
 * on `:root` (e.g. `--toaster-offset-bottom: 4.5rem`) while the footer is mounted. And by
 * `--toast-clear`, which `useClearOfSheet` measures, over an open sheet's buttons.
 *
 * OVL-15: `z-60` puts the stack one band above the single `z-50` overlay band, so a toast fired
 * while a Dialog is open is visible instead of behind its scrim. Nothing else leaves `z-50`.
 */
const toastViewportVariants = cva(
  "pointer-events-none fixed inset-x-4 z-60 mx-auto w-auto max-w-sm transition-none outline-none sm:mx-0 sm:w-full",
  {
    variants: {
      position: {
        "top-start": "top-4 [--toast-dir:1] sm:start-4 sm:end-auto",
        "top-center": "top-4 [--toast-dir:1] sm:inset-x-0 sm:mx-auto",
        "top-end": "top-4 [--toast-dir:1] sm:end-4 sm:start-auto",
        "bottom-start":
          "bottom-[calc(var(--spacing)*4+var(--upload-panel-inset,0px)+var(--toaster-offset-bottom,0px)+var(--toast-clear,0px))] [--toast-dir:-1] sm:start-4 sm:end-auto",
        "bottom-center":
          "bottom-[calc(var(--spacing)*4+var(--upload-panel-inset,0px)+var(--toaster-offset-bottom,0px)+var(--toast-clear,0px))] [--toast-dir:-1] sm:inset-x-0 sm:mx-auto",
        "bottom-end":
          "bottom-[calc(var(--spacing)*4+var(--upload-panel-inset,0px)+var(--toaster-offset-bottom,0px)+var(--toast-clear,0px))] [--toast-dir:-1] sm:end-4 sm:start-auto",
      },
    },
    defaultVariants: { position: "bottom-end" },
  },
);

/**
 * The toast surface and its stacking behaviour. Base UI publishes `--toast-index`,
 * `--toast-offset-y`, `--toast-height`/`--toast-frontmost-height` and the two swipe-movement vars;
 * the transforms below are the collapsed stack (each toast behind scaled down and peeking by
 * `--peek`), the expanded stack (`data-expanded`, when the viewport is hovered or focused), and the
 * swipe/dismiss exits.
 *
 * OVL-15: every vertical term is multiplied by `--toast-dir` so one expression serves a top- and a
 * bottom-pinned stack. The fallback `-1` keeps a hand-composed root that is not inside one of our
 * viewports behaving exactly as upstream's did.
 */
/**
 * OVL-15: the classes that make a toast part of the CORNER STACK — absolute placement inside the
 * viewport, the published stacking vars, the collapsed/expanded transforms, the enter/exit travel
 * and the pointer-bridging gap. An ANCHORED toast is not in that stack: it is placed by
 * `ToastPositioner`, so emitting any of this would fight the positioner's own transform. Hence a
 * variant rather than a base, and `anchor: "none"` simply does not emit it.
 */
const TOAST_STACK = [
  "absolute end-0 z-[calc(1000-var(--toast-index))] will-change-transform",
  "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-swipe-movement-y)+var(--toast-dir,-1)*(var(--toast-offset-y)+var(--toast-index)*var(--gap)))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
  "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+var(--toast-dir,-1)*(var(--toast-index)*var(--peek)+var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_var(--duration-layout)_var(--motion-ease-enter),opacity_var(--duration-layout)_var(--motion-ease-enter),height_var(--duration-quick)_var(--motion-ease-standard)] [--tw-duration:var(--duration-layout)] data-ending-style:duration-quick-exit data-ending-style:ease-exit",
  "after:absolute after:start-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
  "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
  "data-limited:opacity-0 data-starting-style:opacity-[var(--motion-travel,1)] data-ending-style:not-data-limited:opacity-[var(--motion-travel,1)] data-starting-style:[transform:translateY(calc(var(--toast-dir,-1)*-150%*var(--motion-travel,1)))]",
  "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(calc(var(--toast-dir,-1)*-150%*var(--motion-travel,1)))]",
  "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%*var(--motion-travel,1)))]",
  "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%*var(--motion-travel,1)))_translateY(var(--offset-y))]",
  "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%*var(--motion-travel,1)))_translateY(var(--offset-y))]",
  "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%*var(--motion-travel,1)))]",
  "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%*var(--motion-travel,1)))]",
  "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%*var(--motion-travel,1)))_translateY(var(--offset-y))]",
  "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%*var(--motion-travel,1)))_translateY(var(--offset-y))]",
  "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%*var(--motion-travel,1)))]",
];

const toastVariants = cva(
  "group/toast pointer-events-auto w-full rounded-card border border-popover-border surface-popup bg-popover text-popover-foreground shadow-toast select-none",
  {
    variants: {
      // Which edge the stack grows from — sets `origin` so the collapsed scale reads right, and
      // moves the pointer-bridging `::after` to the side the next toast is on. `none` is an
      // anchored toast: no stack, no transform, nothing for the positioner to fight.
      anchor: {
        top: [...TOAST_STACK, "top-0 origin-top after:bottom-full"].join(" "),
        bottom: [...TOAST_STACK, "bottom-0 origin-bottom after:top-full"].join(
          " ",
        ),
        // The anchored root is the arrow's containing block, so its offsets count from the edge.
        none: "relative",
      },
    },
    defaultVariants: { anchor: "bottom" },
  },
);

/**
 * OVL-15: the custom body a toast carries in `data.render`. Passing one keeps the toast a real
 * toast — stacking, swipe-to-dismiss, `Escape` and the viewport's live region all still apply —
 * instead of opting out of them.
 */
type ToastData = {
  render?: (toast: ToastPrimitive.Root.ToastObject) => React.ReactNode;
  /**
   * Up to two actions, drawn after the text with the type's normal icon — "View" and "Move", say.
   * Each closes the toast when clicked (the action is taken) unless `keepOpen` is set. Takes the
   * place of `actionProps`, which stays the one-action form.
   */
  actions?:
    readonly [ToastActionItem] | readonly [ToastActionItem, ToastActionItem];
  /** Keep the toast up after its action runs. By default the action closes it: the action is taken. */
  keepOpen?: boolean;
  /**
   * Draws in place of the type's glyph, on the first line: an agent's face on an `agent` toast.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Work under way, drawn as a ring in place of the glyph that fills from `value` of `max`. The
   * title carries the count in words ("Filling 3 of 14"); `ProgressToast` writes both. With an
   * action (Stop) the toast has no close button: Stop is how it ends.
   * @default undefined
   */
  progress?: { value: number; max: number };
};

/** One button of a toast's `data.actions`. */
type ToastActionItem = {
  /** The button's text, and its accessible name. */
  label: React.ReactNode;
  /** Runs when the button is pressed; the toast then closes unless `data.keepOpen`. */
  onClick: () => void;
  /**
   * API-29: which action this is, so it keeps its button as its place changes and a different
   * action gets a new one. A string label is its own id; give one when the label is not a string.
   * @default the label, when it is a string
   */
  id?: string;
  /**
   * OVL-28: the key that takes the action ("Z"), shown in the button's tooltip; the caller binds
   * the key itself.
   * @default undefined
   */
  shortcut?: string;
};

// OVL-17: the manager of the `ToastProvider` mounted above, if any. A `Toaster` given the same
// manager reuses that provider rather than mounting a second one, so `toast()` and
// `useToastManager()` write to the one store the viewport renders.
const ToastProviderScope = React.createContext<
  ToastPrimitive.Provider.Props["toastManager"] | null
>(null);

function ToastProvider({ children, ...props }: ToastPrimitive.Provider.Props) {
  return (
    <ToastPrimitive.Provider {...props}>
      <ToastProviderScope.Provider value={props.toastManager ?? null}>
        {children}
      </ToastProviderScope.Provider>
    </ToastPrimitive.Provider>
  );
}

function ToastPortal({ children, ...props }: ToastPrimitive.Portal.Props) {
  const themeScope = useInternalThemeScope();

  return (
    <ToastPrimitive.Portal data-slot="toast-portal" {...props}>
      <div className={cn("contents", themeScope)}>{children}</div>
    </ToastPrimitive.Portal>
  );
}

/** A sheet, a dialog, a confirmation: what holds buttons over the page. A popover's come and go. */
const SHEET =
  '[role="dialog"]:not([data-slot="popover-content"]),[role="alertdialog"]:not([data-slot="toast"])';
const ACTION_BAR = '[data-action-bar][data-active="true"]';
const SHEET_FOOTER = '[data-slot="drawer-footer"],[data-slot$="dialog-footer"]';

/**
 * OVL-15: a bottom stack never covers an open sheet's buttons. Where the front toast would land on
 * the sheet on top it stands 8px above that sheet, or, with no room there, 8px above its footer.
 * With no sheet in its way it stands 8px above the bar for selected rows (`ActionBar`).
 * Measured while a toast is up, again as sheets and bars come, go and change size.
 */
function useClearOfSheet(showing: boolean) {
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  React.useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!showing || !viewport || viewport.dataset.position?.startsWith("top"))
      return;
    const gap = 8;
    let frame = 0;
    let gone = false;
    let clear = 0;
    const lift = (to: number) => {
      if (to === clear) return;
      clear = to;
      if (to) viewport.style.setProperty("--toast-clear", `${to}px`);
      else viewport.style.removeProperty("--toast-clear");
    };
    const place = () => {
      if (gone) return;
      const toasts = viewport.querySelectorAll<HTMLElement>(
        '[data-slot="toast"]',
      );
      const sheet = [...document.querySelectorAll<HTMLElement>(SHEET)]
        .filter(
          (el) =>
            el.offsetHeight > 0 &&
            !viewport.contains(el) &&
            !el.hasAttribute("data-ending-style"),
        )
        .at(-1);
      if (!toasts[0]) return lift(0);
      const stand = viewport.getBoundingClientRect();
      // Where the stack ends with nothing in its way.
      const floor = stand.bottom + clear;
      const overBar = () => {
        const bar = document.querySelector<HTMLElement>(ACTION_BAR);
        if (!bar?.offsetHeight) return 0;
        sizes.observe(bar);
        const box = bar.getBoundingClientRect();
        if (box.right <= stand.left || box.left >= stand.right) return 0;
        // Where it comes to rest: it slides in from under the window.
        const top =
          window.innerHeight -
          parseFloat(getComputedStyle(bar).bottom) -
          bar.offsetHeight;
        return Math.max(0, Math.round(floor - top + gap));
      };
      if (!sheet) return lift(overBar());
      sizes.observe(sheet);
      // Where `VirtualKeyboardProvider` writes how far the phone's keyboard lifts the drawer.
      const drawer = sheet.closest<HTMLElement>(
        '[data-slot="drawer-viewport"]',
      );
      const keys =
        parseFloat(
          drawer?.style.getPropertyValue("--drawer-keyboard-inset") ?? "",
        ) || 0;
      if (drawer) keyboard.observe(drawer, { attributeFilter: ["style"] });
      const box = sheet.getBoundingClientRect();
      // A sheet on its way in from the bottom is measured where it comes to rest (`offsetTop` knows no
      // transform), and any sheet again once it has.
      const moves = sheet
        .getAnimations()
        .filter((motion) => motion.playState === "running");
      if (moves.length)
        Promise.allSettled(moves.map((motion) => motion.finished)).then(soon);
      const arriving =
        moves.length || sheet.hasAttribute("data-starting-style");
      const foot = window.innerHeight - sheet.offsetTop - sheet.offsetHeight;
      const slide = arriving && foot < 32 ? box.top - sheet.offsetTop : 0;
      const top = box.top - slide;
      // The front toast, and the edges of the ones peeking out behind it.
      const height = toasts[0].offsetHeight + (toasts.length > 1 ? 24 : 0);
      if (
        box.right <= stand.left ||
        box.left >= stand.right ||
        top >= floor ||
        // Over the keyboard there is no room under the sheet.
        box.bottom + keys - slide <= floor - height
      )
        return lift(0);
      const footer = [...sheet.querySelectorAll(SHEET_FOOTER)].at(-1);
      const edge =
        top - gap - height >= gap
          ? top
          : footer && footer.getBoundingClientRect().top - slide;
      lift(edge ? Math.max(0, Math.round(floor - edge + gap)) : 0);
    };
    const soon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    // The stack's own motion moves no sheet.
    const onSettle = (event: Event) => {
      if (!viewport.contains(event.target as Node)) soon();
    };
    const sizes = new ResizeObserver(soon);
    const sheets = new MutationObserver(soon);
    const keyboard = new MutationObserver(soon);
    sheets.observe(document.body, {
      subtree: true,
      childList: true,
      attributeFilter: [
        "data-open",
        "data-starting-style",
        "data-ending-style",
        "data-active",
        "hidden",
      ],
    });
    document.addEventListener("transitionend", onSettle);
    window.addEventListener("resize", soon);
    place();
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sheets.disconnect();
      keyboard.disconnect();
      document.removeEventListener("transitionend", onSettle);
      window.removeEventListener("resize", soon);
      viewport.style.removeProperty("--toast-clear");
    };
  }, [showing]);
  return viewportRef;
}

function ToastViewport({
  className,
  position,
  ref,
  ...props
}: ToastPrimitive.Viewport.Props & VariantProps<typeof toastViewportVariants>) {
  const { toasts } = ToastPrimitive.useToastManager();
  const clearRef = useClearOfSheet(toasts.length > 0);
  const viewportRef = React.useMemo(
    () => mergeRefs<HTMLDivElement>(clearRef, ref),
    [clearRef, ref],
  );
  return (
    <ToastPrimitive.Viewport
      ref={viewportRef}
      data-slot="toast-viewport"
      data-position={position ?? "bottom-end"}
      className={cn(toastViewportVariants({ position }), className)}
      {...props}
    />
  );
}

/**
 * OVL-15: `ToastPositioner` — the anchored-toast wrapper. Base UI can position a toast against an
 * element instead of stacking it in the corner; pass `positionerProps` on the `add()` call and
 * compose the toast inside one of these. It shares the viewport's `z-60` band.
 */
function ToastPositioner({
  className,
  ...props
}: ToastPrimitive.Positioner.Props) {
  return (
    <ToastAnchoredContext.Provider value={true}>
      <ToastPrimitive.Positioner
        data-slot="toast-positioner"
        collisionPadding={FLOATING.collisionPadding}
        className={cn("z-60", className)}
        {...props}
      />
    </ToastAnchoredContext.Provider>
  );
}

/**
 * OVL-15: the anchored toast's pointer, drawn as part of the surface it grows from. Base UI's part
 * only positions; the shape is ours, Base UI's documented one: a 10×6 window clipping a square
 * turned 45° in the toast's own fill and hairline, so the edge continues around the tip. The
 * window's last 1px row lies over the toast's 1px edge, which the fill covers, leaving a 5px tip
 * past the outer edge. It is drawn for the `bottom` side and rotated per `data-side`; `popover`
 * is the raised fill, since `surface-popup` on the root has already set it.
 */
function ToastArrow({ className, ...props }: ToastPrimitive.Arrow.Props) {
  return (
    <ToastPrimitive.Arrow
      data-slot="toast-arrow"
      className={cn(
        "pointer-events-none block h-1.5 w-2.5 overflow-clip data-[side=bottom]:-top-1.5 data-[side=left]:-right-2 data-[side=left]:rotate-90 data-[side=right]:-left-2 data-[side=right]:-rotate-90 data-[side=top]:-bottom-1.5 data-[side=top]:rotate-180",
        "before:absolute before:bottom-0 before:left-1/2 before:size-[calc(6px*sqrt(2))] before:-translate-x-1/2 before:translate-y-1/2 before:rotate-45 before:border before:border-popover-border before:bg-popover before:content-['']",
        className,
      )}
      {...props}
    />
  );
}

function Toast({
  className,
  render,
  anchor,
  ...props
}: ToastPrimitive.Root.Props & VariantProps<typeof toastVariants>) {
  // OVL-15: inside a positioner the default is `none`, not the corner stack. An explicit `anchor`
  // still wins, so a caller can compose a stacked toast inside a positioner if they really mean to.
  const anchored = React.useContext(ToastAnchoredContext);
  const resolvedAnchor = anchor ?? (anchored ? ("none" as const) : undefined);

  return (
    <ToastPrimitive.Root
      data-slot="toast"
      // MOT-5: a stacked toast fades in and out at its own duration under reduced motion.
      data-reduced-motion={resolvedAnchor === "none" ? undefined : "fade"}
      // A11Y-9: `tabIndex` follows `aria-hidden` — see `ToastHiddenFromAtContext`.
      render={
        render ??
        (({ children, ...elementProps }) => {
          const hiddenFromAt =
            elementProps["aria-hidden"] === true ||
            elementProps["aria-hidden"] === "true";
          return (
            <div {...elementProps} tabIndex={hiddenFromAt ? -1 : 0}>
              <ToastHiddenFromAtContext.Provider value={hiddenFromAt}>
                {children}
              </ToastHiddenFromAtContext.Provider>
            </div>
          );
        })
      }
      className={cn(toastVariants({ anchor: resolvedAnchor }), className)}
      {...props}
    />
  );
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "flex h-full flex-wrap items-start gap-2.5 overflow-hidden px-4 py-3 transition-opacity duration-state ease-enter data-behind:opacity-0 data-expanded:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("text-sm font-medium tabular-nums", className)}
      {...props}
    />
  );
}

function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      // COL-23: Base UI renders `Toast.Title` as `null` when a toast has no title, so a
      // description-only toast's ONLY line is this one — its primary message. `first:` gives it the
      // default ink exactly then; a description that follows a title stays the secondary ink.
      className={cn(
        "text-sm text-muted-foreground tabular-nums first:font-medium first:text-popover-foreground",
        className,
      )}
      {...props}
    />
  );
}

/**
 * API-29: a toast's action is a small `secondary` button whose face fills its whole 28px box
 * (`bg-clip-border`), so its edge lines up with the text above it. On touch its area reaches 6px
 * to the end: halfway to the close, which reaches 6px back, so a tap beside it never closes.
 */
const TOAST_ACTION = "shrink-0 bg-clip-border pointer-coarse:after:-end-1.5";

function ToastAction({
  className,
  render = <Button variant="secondary" size="sm" />,
  ...props
}: ToastPrimitive.Action.Props) {
  const hiddenFromAt = React.useContext(ToastHiddenFromAtContext);

  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      // A11Y-9: out of the tab order while the toast around it is `aria-hidden`.
      tabIndex={hiddenFromAt ? -1 : 0}
      className={cn(TOAST_ACTION, className)}
      {...props}
    />
  );
}

function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-sm" />,
  ...props
}: ToastPrimitive.Close.Props) {
  const hiddenFromAt = React.useContext(ToastHiddenFromAtContext);

  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      // A11Y-9: out of the tab order while the toast around it is `aria-hidden`.
      tabIndex={hiddenFromAt ? -1 : 0}
      className={cn(
        "relative -my-1 -me-1.5 shrink-0 bg-clip-border text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children ?? (
        <XIcon className="size-3.75" strokeWidth={1.75} aria-hidden="true" />
      )}
    </ToastPrimitive.Close>
  );
}

function ToastIcon({
  type,
  override,
}: {
  type: string | undefined;
  override?: React.ReactNode;
}) {
  let icon: React.ReactNode = override ?? null;

  if (!icon && type === "success") {
    icon = (
      <CircleCheckIcon
        strokeWidth={1.75}
        className="text-check"
        aria-hidden="true"
      />
    );
  }

  if (!icon && type === "info") {
    icon = (
      <InfoIcon
        strokeWidth={1.75}
        className="text-info-text"
        aria-hidden="true"
      />
    );
  }

  if (!icon && type === "warning") {
    icon = (
      <TriangleAlertIcon
        strokeWidth={1.75}
        className="text-warning-text"
        aria-hidden="true"
      />
    );
  }

  if (!icon && type === "error") {
    icon = (
      <OctagonXIcon
        strokeWidth={1.75}
        className="text-destructive-text"
        aria-hidden="true"
      />
    );
  }

  if (!icon && type === "agent") {
    // The one presence mark (COL-32, R14): a small dot, never a tinted glyph.
    icon = (
      <span
        data-slot="toast-presence"
        className="size-2 rounded-full bg-presence"
        aria-hidden="true"
      />
    );
  }

  if (!icon && type === "loading") {
    icon = (
      <LoaderIcon
        strokeWidth={1.75}
        className="animate-spin"
        aria-hidden="true"
      />
    );
  }

  // L28: every toast shows its glyph; one with no type is the neutral notice.
  if (!icon && (type === undefined || type === "" || type === "default")) {
    icon = (
      <InfoIcon
        strokeWidth={1.75}
        className="text-muted-foreground"
        aria-hidden="true"
      />
    );
  }

  if (!icon) {
    return null;
  }

  return (
    <span
      data-slot="toast-icon"
      // A box at least 16 wide, so the text starts in the same place after a dot (`agent`) too.
      className="flex h-5 min-w-4 shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  );
}

/**
 * API-29: `data.progress` as a 16px ring in the glyph's place: the track in `strength-track` (the
 * system's track ink, one step over `border`, so it holds in dark), the done part
 * in the body ink, moving on `state` as the count rises. The title says the count, so the ring is
 * hidden from assistive technology.
 */
function ToastProgressRing({ value, max }: { value: number; max: number }) {
  const done = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <span
      data-slot="toast-icon"
      className="flex h-5 shrink-0 items-center"
      aria-hidden="true"
    >
      <svg
        data-slot="toast-progress"
        viewBox="0 0 16 16"
        className="size-4 -rotate-90"
        fill="none"
        strokeWidth={2}
      >
        <circle cx="8" cy="8" r="6" className="stroke-strength-track" />
        {/* Nothing done yet: the track alone, not a dot from the round end. */}
        {done > 0 && (
          <circle
            cx="8"
            cy="8"
            r="6"
            pathLength={100}
            strokeLinecap="round"
            strokeDasharray={`${done * 100} 100`}
            className="stroke-current transition-[stroke-dasharray] duration-state ease-standard"
          />
        )}
      </svg>
    </span>
  );
}

/**
 * OVL-15: the buttons of `data.actions`, in order, each closing its toast once taken. API-29: the
 * first is `secondary`, a second one `ghost` in the muted ink, both `sm`.
 */
function ToastActionButtons({
  actions,
  onTaken,
}: {
  actions: NonNullable<ToastData["actions"]>;
  onTaken: () => void;
}) {
  const hiddenFromAt = React.useContext(ToastHiddenFromAtContext);
  return actions.map((action, index) => {
    // Its own identity: when Stop becomes Undo it is a new button, so a press begun on one can
    // never end on the other.
    // Keyed by its id (or string label), not its place, so it keeps its button when it moves. With
    // neither, or one that repeats, it falls back to its place.
    const idOf = (item: ToastActionItem) =>
      item.id ?? (typeof item.label === "string" ? item.label : null);
    const id = idOf(action);
    const repeated =
      id !== null && actions.findIndex((other) => idOf(other) === id) !== index;
    const key = id !== null && !repeated ? `id:${id}` : `at:${index}`;
    const button = (
      <Button
        variant={index ? "ghost" : "secondary"}
        size="sm"
        data-slot="toast-action"
        // A11Y-9: out of the tab order while the toast around it is `aria-hidden`.
        tabIndex={hiddenFromAt ? -1 : 0}
        aria-keyshortcuts={action.shortcut}
        // The second is the quieter choice: muted until the pointer is on it.
        className={cn(TOAST_ACTION, index && "text-muted-foreground")}
        onClick={() => {
          action.onClick();
          onTaken();
        }}
      >
        {action.label}
      </Button>
    );
    // OVL-28: a key that takes the action shows where the action is, in its tooltip.
    return action.shortcut ? (
      <Tooltip key={key}>
        <TooltipTrigger render={button} />
        <TooltipContent shortcut={action.shortcut}>
          {action.label}
        </TooltipContent>
      </Tooltip>
    ) : (
      <React.Fragment key={key}>{button}</React.Fragment>
    );
  });
}

/** Options for {@link UndoToast}. */
interface UndoToastOptions {
  /** What was done, in a few words ("Marked done"). */
  title: React.ReactNode;
  /** One more line under the title. @default undefined */
  description?: React.ReactNode;
  /** Puts it back. The toast closes once it is called. */
  onUndo: () => void;
  /**
   * The key that undoes it ("Z"), shown in Undo's tooltip; without one, no key shows. The caller
   * binds the key.
   * @default undefined
   */
  shortcut?: string;
}

/**
 * OVL-28: the toast for an action that applied at once and can be undone — the title, one Undo
 * button, and `UNDO_MS` (ten seconds) before it closes by itself. Undo calls `onUndo` once and
 * closes the toast.
 *
 * @example
 * toast.add(UndoToast({ title: "Marked done", onUndo: restore, shortcut: "Z" }));
 */
function UndoToast({
  title,
  description,
  onUndo,
  shortcut,
}: UndoToastOptions): Parameters<typeof toast.add>[0] {
  // Once only: the closing toast stays pressable while it leaves.
  let undone = false;
  const undo = () => {
    if (undone) return;
    undone = true;
    onUndo();
  };
  return {
    title,
    description,
    timeout: UNDO_MS,
    data: { actions: [{ label: "Undo", onClick: undo, shortcut }] },
  };
}

/** Options for {@link ProgressToast}. */
interface ProgressToastOptions {
  /** What is under way, as a verb ("Filling"). The count follows it: "Filling 3 of 14". */
  label: string;
  /** How many are done. */
  value: number;
  /** How many there are in all. */
  max: number;
  /** Stops the work. Without it the toast keeps its close button. @default undefined */
  onStop?: () => void;
}

/**
 * API-29: the toast for work under way: a ring that fills, the count in the title ("Filling 3 of
 * 14") and Stop beside it. It stays until it is updated or closed (`timeout: 0`); call
 * `toast.update(id, ProgressToast(…))` as the count rises, then update it to the result.
 *
 * @example
 * const id = toast.add(ProgressToast({ label: "Filling", value: 0, max: 14, onStop: stop }));
 * toast.update(id, ProgressToast({ label: "Filling", value: 3, max: 14, onStop: stop }));
 */
function ProgressToast({
  label,
  value,
  max,
  onStop,
}: ProgressToastOptions): Parameters<typeof toast.add>[0] {
  return {
    title: `${label} ${value} of ${max}`,
    timeout: 0,
    data: {
      progress: { value, max },
      actions: onStop ? [{ label: "Stop", onClick: onStop }] : undefined,
    },
  };
}

/**
 * API-29, BRD-12: the default body. The row is 48 high (60 with a second line), 16 in and 8 at the
 * end, its parts 12 apart; the glyph, the one action and the close each sit in a box as high as
 * the first two lines, so they are centred on one or two lines. Longer text (measured: over two
 * lines) pads 12 and puts all three on the centre of the first line, beside the title. The row keeps
 * its own height (`h-auto`), so while a stack opens and its toasts change height nothing in it moves.
 */
function ToastBody({
  toastItem,
  data,
  onTaken,
}: {
  toastItem: ToastPrimitive.Root.ToastObject;
  data: ToastData | undefined;
  onTaken: () => void;
}) {
  const textRef = React.useRef<HTMLDivElement | null>(null);
  const rowRef = React.useRef<HTMLDivElement | null>(null);
  // An action that changes or goes takes focus with it; hand it on to the action that now stands
  // there (or the close), so it never falls out of the toast.
  const focusedRef = React.useRef<HTMLElement | null>(null);
  React.useLayoutEffect(() => {
    const lost = focusedRef.current;
    if (!lost || lost.isConnected) return;
    focusedRef.current = null;
    const row = rowRef.current;
    if (
      !row ||
      (document.activeElement && document.activeElement !== document.body)
    )
      return;
    row
      .querySelector<HTMLElement>(
        '[data-slot="toast-action"], [data-slot="toast-close"]',
      )
      ?.focus();
  });
  const actionsRef = React.useRef<HTMLDivElement | null>(null);
  const [tall, setTall] = React.useState(false);
  const [squeezed, setSqueezed] = React.useState(false);
  React.useLayoutEffect(() => {
    const text = textRef.current;
    const actions = actionsRef.current;
    if (!text || !actions) return;
    const measure = () => {
      // Two lines of `text-sm` are 40px; a third makes it tall.
      const height = text.offsetHeight;
      setTall(height > 44);
      // API-29: one action goes under the text, as two do, when it would squeeze the text beside it
      // into more than two lines while being wider than two thirds of it (a long label at a narrow
      // width). A short one (Undo, Try again) stays in the row. Judged by the width the text has
      // in the row, worked out from the other layout when the action is under, so it never flips.
      const buttons = actions.querySelectorAll<HTMLElement>(
        '[data-slot="toast-action"]',
      );
      if (buttons.length !== 1) return setSqueezed(false);
      const action = buttons[0]!.offsetWidth;
      const width = text.offsetWidth;
      const under = actions.dataset.layout === "below";
      const inRow = under ? width - action - 12 : width;
      const heightInRow = under
        ? (height * width) / Math.max(inRow, 1)
        : height;
      setSqueezed(heightInRow > 44 && action * 3 > inRow * 2);
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(text);
    sizes.observe(actions);
    return () => sizes.disconnect();
  }, []);
  const box = "flex max-h-10 items-center group-data-tall/toast-row:max-h-5";
  const below = data?.actions?.length === 2 || squeezed;
  return (
    <ToastContent
      ref={rowRef}
      onFocus={(event) => {
        focusedRef.current = event.target as HTMLElement;
      }}
      data-tall={tall ? "" : undefined}
      className="group/toast-row h-auto min-h-12 items-stretch gap-x-3 gap-y-2.5 py-2.5 ps-4 pe-2 data-tall:py-3"
    >
      <span className={box}>
        {data?.progress ? (
          <ToastProgressRing {...data.progress} />
        ) : (
          <ToastIcon type={toastItem.type} override={data?.icon} />
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        {/* Measured, not the column around it: that one stretches with the toast in a stack. */}
        <div ref={textRef}>
          <ToastTitle />
          <ToastDescription />
        </div>
      </div>
      {/* API-29: one action stands in the row, before the close; two (or one that would squeeze
          the text) go under the text, still before the close in the reading and tab order. */}
      {/* One container in both layouts, so an action that stays keeps its button and focus. */}
      <div
        ref={actionsRef}
        data-slot="toast-actions"
        data-layout={below ? "below" : "row"}
        className={
          below
            ? "order-last flex basis-full items-center gap-1.5 ps-7 pb-0.5 group-data-tall/toast-row:pb-0"
            : cn(box, "empty:hidden")
        }
      >
        {data?.actions?.length ? (
          <ToastActionButtons actions={data.actions} onTaken={onTaken} />
        ) : (
          <ToastAction onClick={onTaken} />
        )}
      </div>
      {data?.progress && (data.actions?.length || toastItem.actionProps) ? (
        // Work under way ends with Stop, not with a close: a little air at the end instead.
        <span className="w-1 shrink-0" aria-hidden="true" />
      ) : (
        <span className={box}>
          <ToastClose className="my-0 me-0 after:-start-1.5 pointer-coarse:after:-start-1.5" />
        </span>
      )}
    </ToastContent>
  );
}

function ToastList({
  anchor,
  swipeDirection,
}: VariantProps<typeof toastVariants> &
  Pick<ToastPrimitive.Root.Props, "swipeDirection">) {
  const { toasts, close } = ToastPrimitive.useToastManager();

  // API-29: work under way (a progress or loading toast, or one with no timeout) is never hidden
  // past `limit`. Base UI marks it `limited` (invisible and inert) like any older toast, and counts
  // the hidden toasts in front of it when it places the stack, which would leave its Stop out of
  // reach or off the screen. So it stays, and stands where it would if the hidden ones weren't
  // there: its index and offset count only the toasts that show.
  const isPersistent = (item: (typeof toasts)[number]) =>
    item.timeout === 0 ||
    item.type === "loading" ||
    Boolean((item.data as ToastData | undefined)?.progress);
  let shown = 0;
  let above = 0;
  const places = toasts.map((item) => {
    const ending = item.transitionStatus === "ending";
    const hidden = Boolean(item.limited) && !isPersistent(item) && !ending;
    const place = { index: shown, offset: above };
    if (!hidden) {
      above += item.height ?? 0;
      if (!ending) shown += 1;
    }
    return place;
  });

  return toasts.map((toastItem, position) => {
    // OVL-15: a toast carrying `data.render` owns its own body; everything around it — the surface,
    // the stack, the swipe and the live region — is unchanged.
    const data = toastItem.data as ToastData | undefined;
    const custom = data?.render;
    // The action is taken, so its toast goes; `data.keepOpen` opts out.
    const taken = () => {
      if (!data?.keepOpen) close(toastItem.id);
    };

    const kept = isPersistent(toastItem) && Boolean(toastItem.limited);
    return (
      <Toast
        key={toastItem.id}
        toast={kept ? { ...toastItem, limited: false } : toastItem}
        style={
          kept
            ? ({
                "--toast-index": places[position]!.index,
                "--toast-offset-y": `${places[position]!.offset}px`,
              } as React.CSSProperties)
            : undefined
        }
        anchor={anchor}
        swipeDirection={swipeDirection}
      >
        {custom ? (
          <ToastContent>{custom(toastItem)}</ToastContent>
        ) : (
          <ToastBody toastItem={toastItem} data={data} onTaken={taken} />
        )}
      </Toast>
    );
  });
}

function Toaster({
  children,
  toastManager = toast,
  position = "bottom-end",
  swipeDirection,
  ...props
}: ToastPrimitive.Provider.Props & {
  /**
   * OVL-15: which corner the stack pins to. Inline names are logical, so `bottom-end` is
   * bottom-right in an LTR document and bottom-left in an RTL one.
   * @default 'bottom-end'
   */
  position?: ToastPosition;
  /**
   * Direction(s) a toast can be swiped to dismiss. Defaults to the stack's own block direction
   * plus both inline directions, so a toast always swipes away from the edge it entered from.
   */
  swipeDirection?: ToastPrimitive.Root.Props["swipeDirection"];
}) {
  const anchor = position.startsWith("top") ? "top" : "bottom";
  const swipe: ToastPrimitive.Root.Props["swipeDirection"] =
    swipeDirection ??
    (anchor === "top" ? ["up", "left", "right"] : ["down", "left", "right"]);
  const providerManager = React.useContext(ToastProviderScope);

  const viewport = (
    <ToastPortal>
      <ToastViewport position={position}>
        <ToastList anchor={anchor} swipeDirection={swipe} />
      </ToastViewport>
    </ToastPortal>
  );
  // OVL-17: under a provider on the same manager (VegaStackProvider mounts one with the module
  // `toast` manager) the Toaster renders only its viewport, into that provider's one store, and
  // the provider's `limit`/`timeout` apply. A Toaster on another manager brings its own provider.
  if (providerManager === toastManager) {
    return (
      <>
        {children}
        {viewport}
      </>
    );
  }
  return (
    <ToastProvider toastManager={toastManager} {...props}>
      {children}
      {viewport}
    </ToastProvider>
  );
}

const createToastManager = ToastPrimitive.createToastManager;
const useToastManager = ToastPrimitive.useToastManager;

export {
  Toaster,
  Toast,
  ToastAction,
  ToastArrow,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastPositioner,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  ProgressToast,
  UndoToast,
  createToastManager,
  toast,
  useToastManager,
  type ToastActionItem,
  type ToastData,
  type ToastPosition,
  type ProgressToastOptions,
  type UndoToastOptions,
};
