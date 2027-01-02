// @vegastack drawer@0.249.0 sha256-o39EJHECqqnxxogKLj25qXlK3EESLvUOzc2cttWa2Eo=

"use client";

import * as React from "react";
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { cn, mergeRefs } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import {
  HELD_CLOSE,
  firstFocusTarget,
  useModalInert,
} from "@/components/ui/use-modal-inert";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { useScrollTabStop } from "@/components/ui/use-overflow";

import { Button } from "@/components/ui/button";
import type { ConfirmOptions } from "@/components/ui/confirm-dialog";
import { SectionHeader } from "@/components/ui/section-header";
import { CheckIcon, ChevronLeft, XIcon } from "lucide-react";

type DrawerContextProps = {
  flush: boolean;
  hasSnapPoints: boolean;
  modal: DrawerPrimitive.Root.Props["modal"];
  /** A side drawer (`left`/`right`), in either form: the side layout of OVL-33. */
  panel: boolean;
  /**
   * A bottom drawer on a phone, whether a side drawer's phone form or `down` itself. It is the phone
   * app's sheet: a short grab handle, × at the start on a `--sheet-control` circle (its one Cancel),
   * the title centred, a green ✓ at the end for a footer's Save or Done, a footer of stacked capsules
   * (OVL-33).
   */
  phone: boolean;
  showSwipeHandle: boolean;
  swipeDirection: NonNullable<DrawerPrimitive.Root.Props["swipeDirection"]>;
  /** The host never said `dirty`: a pull that starts on a form's content must not close it. */
  unguarded: boolean;
};

/**
 * The unsaved-changes question, loaded only by a drawer with something to lose: every page has a
 * drawer in its frame, and few ever ask. A load that fails is not kept: the next ask tries again.
 * (A bundler that loads its own chunks fetches again; a browser keeps a failed native `import()` until
 * the page reloads.)
 */
let questionLoad: Promise<
  typeof import("@/components/ui/confirm-dialog").ConfirmDialog
> | null = null;
function loadQuestion() {
  questionLoad ??= import("@/components/ui/confirm-dialog").then(
    (module) => module.ConfirmDialog,
    (error: unknown) => {
      questionLoad = null;
      throw error;
    },
  );
  return questionLoad;
}

/** What a form holds an answer in: a drawer with one of these is a form. */
const ANSWERS =
  'input:not([type="hidden"]), textarea, select, [contenteditable="true"], [role="textbox"], [role="combobox"], [role="checkbox"], [role="switch"], [role="radio"], [role="slider"], [aria-pressed]';

/** On a phone: a footer button is a full-width capsule, 52px high, less than doubling with the text. */
const PHONE_ACTION =
  "[&>:is(button,a)]:h-auto [&>:is(button,a)]:min-h-[calc(2rem+20px)] [&>:is(button,a)]:rounded-capsule [&>:is(button,a)]:px-4 [&>:is(button,a)]:py-1.5 [&>:is(button,a)]:text-base [&>:is(button,a)]:font-semibold [&>:is(button,a)]:whitespace-normal";
/** …and the way out sits in quiet grey, whatever quiet variant it was given for the desktop row. */
const PHONE_WAY_OUT =
  "*:data-[slot=drawer-close]:not-data-[variant=default]:not-data-[variant=destructive]:border-transparent *:data-[slot=drawer-close]:not-data-[variant=default]:not-data-[variant=destructive]:bg-secondary *:data-[slot=drawer-close]:not-data-[variant=default]:not-data-[variant=destructive]:text-secondary-foreground *:data-[slot=drawer-close]:not-data-[variant=default]:not-data-[variant=destructive]:shadow-none";

/**
 * …and where the sheet shows its ×, a quiet "Cancel" or "Close" goes while another button stands in
 * the footer: the × is the one way out. Alone, or drawn as the footer's action, it stays.
 */
const PHONE_ONE_WAY_OUT =
  "[&:has(:is(button,a[data-slot=button]):not([data-way-out]))_[data-way-out]:not([data-variant=default],[data-variant=destructive])]:hidden";
/** The words that say no more than the ×. "Not now", "Skip" and "Done" do, so they stay. */
const WAY_OUT_WORDS = ["Cancel", "Close"];

/**
 * …and where the sheet shows its ×, a footer primary that says "Save" or "Done" goes too: the ✓ at
 * the header's end stands in for it, pressing it, so its `onClick`, a form's submit, `disabled` and
 * `loading` hold. "Create", "Add", "Export" say more, so they stay in the footer.
 */
const DONE_WORDS = ["Save", "Done"];
/** What the footer's Save or Done is now, for the ✓ that stands in for it. */
interface Done {
  /** The footer's own button, which the ✓ presses. */
  element: HTMLElement;
  label: string;
  disabled: boolean;
  pending: boolean;
  /** It held the focus as it went: the ✓ takes it. */
  focused: boolean;
  press: () => void;
}
type FollowDone = (done: Done | null) => void;
/** Set by a phone's sheet with a ×, and read by its footer. */
const DrawerDoneContext = React.createContext<FollowDone | null>(null);
/** Which of the footer's buttons is its Save or Done: a plain button, or a close that says Done. */
const DONE_BUTTON =
  ':scope > :is(button,a):is([data-slot="button"],[data-slot="drawer-close"])[data-variant="default"]';

/** The footer's full-width buttons (a quiet Cancel or Close is hidden while the × stands in for it). */
const FOOTER_BUTTON = ":scope > :is(button,a)";

/**
 * A phone sheet's header, as the phone app's (`SheetHeader`): a `--sheet-bar` (56px) bar whose
 * circles are `--sheet-control` (44px) and stand 12px in from the sheet's sides, centred on the bar
 * and so on the title's first line. The whole circle is the touch, at least 44px (counted from inside
 * its 1px border). Changing a size is that one token.
 */
const SHEET_CONTROL =
  "size-(--sheet-control) rounded-full after:absolute after:content-[''] after:inset-[calc(min(0px,(var(--sheet-control)-2.75rem)/2)-1px)] pointer-coarse:after:inset-[calc(min(0px,(var(--sheet-control)-2.75rem)/2)-1px)]";
/** The phone's glass circle and capsule (`surface-chrome`, R2) for the ×, the ‹ and a quiet action. */
const SHEET_GLASS = "surface-chrome chrome-float text-glass-ink";
/** Where a circle stands: 12px in, and as far from the bar's top as from its foot. */
const SHEET_SPOT = "top-[calc((var(--sheet-bar)-var(--sheet-control))/2)]";

/** On a phone: the header's icon actions are glass circles of the ×'s size and glyph. */
const PHONE_HEADER_ICON =
  "[&_[data-variant][aria-label]:has(svg)_svg]:size-5.5 [&_[data-variant][aria-label]:has(svg):not([data-variant=default],[data-variant=destructive])_svg:not([data-icon-tone])]:text-glass-ink [&_[data-variant][aria-label]:has(svg)]:size-(--sheet-control) [&_[data-variant][aria-label]:has(svg)]:rounded-full [&_[data-variant][aria-label]:has(svg):not([data-variant=default],[data-variant=destructive])]:surface-chrome [&_[data-variant][aria-label]:has(svg):not([data-variant=default],[data-variant=destructive])]:chrome-float [&_[data-variant][aria-label]:has(svg):not([data-variant=default],[data-variant=destructive])]:text-glass-ink";
/** …and an action in words a glass capsule as tall, its words 16px. */
const PHONE_HEADER_WORDS =
  "[&_[data-variant]:not([aria-label]:has(svg))]:h-(--sheet-control) [&_[data-variant]:not([aria-label]:has(svg))]:rounded-capsule [&_[data-variant]:not([aria-label]:has(svg))]:px-4 [&_[data-variant]:not([aria-label]:has(svg))]:text-base [&_[data-variant]:not([aria-label]:has(svg))]:font-medium [&_[data-variant]:not([aria-label]:has(svg)):not([data-variant=default],[data-variant=destructive])]:surface-chrome [&_[data-variant]:not([aria-label]:has(svg)):not([data-variant=default],[data-variant=destructive])]:chrome-float [&_[data-variant]:not([aria-label]:has(svg)):not([data-variant=default],[data-variant=destructive])]:text-glass-ink [&_[data-variant]:not([aria-label]:has(svg)):is([data-variant=link],[data-variant=inline])]:no-underline";

/** The footer's way out, which the × of a phone's sheet stands in for: what it does, and whether it can. */
interface WayOut {
  press: (event: Parameters<PressHandler>[0]) => void;
  disabled: boolean;
}
type PressHandler = NonNullable<DrawerPrimitive.Close.Props["onClick"]>;
type FollowWayOut = (wayOut: WayOut | null) => void;
/** Set by a phone's sheet with a ×, and passed on by its footer to the closes in it. */
const DrawerDismissContext = React.createContext<FollowWayOut | null>(null);
const DrawerWayOutContext = React.createContext<FollowWayOut | null>(null);

/** …and a face written before the title stands beside it and its line, the pair centred as one. */
const PHONE_FACE =
  "has-[>:is([data-slot=avatar],[data-slot=agent-face])]:gap-x-3 has-[>:is([data-slot=avatar],[data-slot=agent-face])]:text-start has-[>:is([data-slot=avatar],[data-slot=agent-face])]:[--title:auto_var(--name)] [&>:is([data-slot=avatar],[data-slot=agent-face])]:row-span-2 [&>:is([data-slot=avatar],[data-slot=agent-face])]:self-center [&>:is([data-slot=avatar],[data-slot=agent-face])~:not([data-slot=drawer-action])]:col-start-3 [&>:is([data-slot=avatar],[data-slot=agent-face])~:not([data-slot=drawer-action])]:truncate @min-[17rem]/drawer:[&>:is([data-slot=avatar],[data-slot=agent-face])~[data-slot=drawer-action]]:col-start-4";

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

/** The words of the question a `dirty` drawer asks before it closes. */
type DrawerDiscard = Partial<
  Pick<ConfirmOptions, "title" | "description" | "confirmLabel" | "cancelLabel">
>;

/**
 * `Drawer` — the root, and the one overlay for forms and record editing. A `left` or `right` drawer
 * is a side drawer (OVL-33): inset 12px off the frame, sized by `DrawerContent`'s `size`, a sticky
 * header with a close ×, its own scrolling `DrawerBody` and a sticky footer; below 640px it becomes
 * a bottom drawer with a grab handle. The form is chosen when it opens and held until it closes, so
 * resizing never closes it or resets it.
 *
 * Pass `dirty` while there are unsaved changes: Escape, a press outside, a swipe, the × and any
 * `DrawerClose` then ask "Discard changes?" first, and `onOpenChange` hears only a real close.
 * Closing it yourself (`open={false}` after a save) never asks, so make Cancel a `DrawerClose`.
 * A form that never says `dirty` closes on a swipe only from its handle or its header: a pull that
 * starts on its fields scrolls them, or does nothing.
 *
 * @example
 * <Drawer swipeDirection="right" open={open} onOpenChange={setOpen} dirty={dirty}>
 *   <DrawerTrigger render={<Button variant="outline" />}>Log activity</DrawerTrigger>
 *   <DrawerContent size="md">
 *     <DrawerHeader><DrawerTitle>Log activity</DrawerTitle></DrawerHeader>
 *     <DrawerBody>…fields…</DrawerBody>
 *     <DrawerFooter>
 *       <DrawerClose render={<Button variant="secondary" />}>Cancel</DrawerClose>
 *       <Button onClick={save}>Log</Button>
 *     </DrawerFooter>
 *   </DrawerContent>
 * </Drawer>
 */
function Drawer({
  flush = false,
  modal = true,
  showSwipeHandle,
  snapPoints,
  swipeDirection = "down",
  defaultOpen = false,
  dirty,
  discard,
  narrow = "bottom",
  actionsRef,
  onOpenChange,
  children,
  ...props
}: DrawerPrimitive.Root.Props & {
  flush?: boolean;
  /** The grab handle. On by default for a bottom drawer on a phone, off elsewhere. */
  showSwipeHandle?: boolean;
  /**
   * There are unsaved changes: every way of closing it from inside (Escape, outside press, swipe,
   * the ×, a `DrawerClose`, Android's Back) asks before it closes. Pass `false` while there are
   * none: a form that leaves it out can't be closed by a swipe on its content.
   * @default undefined
   */
  dirty?: boolean;
  /**
   * The question's words, when "Discard changes?" doesn't say enough.
   * @default { title: "Discard changes?", confirmLabel: "Discard", cancelLabel: "Keep editing" }
   */
  discard?: DrawerDiscard;
  /**
   * A side drawer below 640px: `bottom` opens it from the bottom with a grab handle (a form);
   * `side` keeps it at its edge (a phone's navigation). @default "bottom"
   */
  narrow?: "bottom" | "side";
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
  const phone =
    ((panel && narrow === "bottom") || swipeDirection === "down") &&
    (open ? locked.phone : viewportPhone);
  const direction = phone ? "down" : swipeDirection;
  const handle = showSwipeHandle ?? phone;
  const contextValue = React.useMemo(
    () => ({
      flush,
      hasSnapPoints,
      modal,
      panel,
      phone,
      showSwipeHandle: handle,
      swipeDirection: direction,
      unguarded: dirty === undefined && !hasSnapPoints,
    }),
    [flush, hasSnapPoints, modal, panel, phone, handle, direction, dirty],
  );

  // The dirty guard: a close asked for from inside is held while the question is open. It drops by
  // itself once there is nothing left to lose (the save landed) or the host closed the drawer.
  const ownActionsRef = React.useRef<DrawerPrimitive.Root.Actions | null>(null);
  const actions = actionsRef ?? ownActionsRef;
  const [asking, setAsking] = React.useState(false);
  if (asking && !(open && dirty)) setAsking(false);
  const [Question, setQuestion] = React.useState<Awaited<
    ReturnType<typeof loadQuestion>
  > | null>(null);
  // What a load that fails has to say, read when it fails.
  const unasked = React.useRef<{ words: string } | null>(null);
  React.useLayoutEffect(() => {
    unasked.current =
      asking && !Question
        ? {
            words:
              typeof discard?.title === "string"
                ? discard.title
                : "Discard changes?",
          }
        : null;
  });
  // Loaded as the first change is made, so it is there by the time a close asks. If it can't load
  // (no connection), the browser asks instead: a drawer always has a way out.
  const prepare = React.useCallback(() => {
    loadQuestion().then(
      (component) => setQuestion(() => component),
      () => {
        const waiting = unasked.current;
        if (!waiting) return;
        unasked.current = null;
        setAsking(false);
        if (window.confirm(waiting.words)) actions.current?.close();
      },
    );
  }, [actions]);
  const guarded = open && dirty === true;
  React.useEffect(() => {
    if (guarded) prepare();
  }, [guarded, prepare]);
  // Android's Back: with the question open the drawer holds no close watcher (it isn't the topmost
  // layer) and a dialog never has one, so Back would leave the page. It answers "Keep editing".
  React.useEffect(() => {
    const Watcher = (
      window as { CloseWatcher?: new () => EventTarget & { destroy(): void } }
    ).CloseWatcher;
    if (!asking || !Watcher || !/android/i.test(navigator.userAgent)) return;
    const watcher = new Watcher();
    watcher.addEventListener("close", () => setAsking(false));
    return () => watcher.destroy();
  }, [asking]);
  const guard = Question ? (
    <Question
      open={asking}
      onOpenChange={setAsking}
      verb="Discard"
      title="Discard changes?"
      description="What you changed here will be lost."
      cancelLabel="Keep editing"
      {...discard}
      destructive
      onConfirm={() => actions.current?.close()}
    />
  ) : null;

  return (
    <DrawerContext.Provider value={contextValue}>
      <DrawerPrimitive.Root
        data-slot="drawer"
        modal={modal}
        snapPoints={snapPoints}
        swipeDirection={direction}
        defaultOpen={defaultOpen}
        actionsRef={actions}
        onOpenChange={(next, details) => {
          // `imperative-action` is the host's own decision, and how "Discard" closes it.
          if (!next && dirty && details.reason !== "imperative-action") {
            details.cancel();
            if (details.isCanceled) {
              setAsking(true);
              if (!Question) prepare();
              return;
            }
          }
          onOpenChange?.(next, details);
          if (!details.isCanceled) setOpenState(next);
        }}
        {...props}
      >
        {typeof children === "function" ? (
          (payload) => (
            <>
              {children(payload)}
              {guard}
            </>
          )
        ) : (
          <>
            {children}
            {guard}
          </>
        )}
      </DrawerPrimitive.Root>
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

/**
 * `DrawerClose` — closes the drawer, asking first while it is `dirty`. In the footer of a phone's
 * sheet with a ×, a quiet one that says "Cancel" or "Close" gives way to the ×, which then runs its
 * `onClick` and is off while it is.
 *
 * @example
 * <DrawerClose render={<Button variant="secondary" />} disabled={saving}>Cancel</DrawerClose>
 */
function DrawerClose({ ...props }: DrawerPrimitive.Close.Props) {
  const { children, disabled, onClick, render } = props;
  const follow = React.useContext(DrawerWayOutContext);
  const wayOut =
    follow != null &&
    typeof children === "string" &&
    WAY_OUT_WORDS.includes(children.trim());
  const drawn = React.isValidElement<{
    disabled?: boolean;
    onClick?: PressHandler;
  }>(render)
    ? render.props
    : undefined;
  React.useLayoutEffect(() => {
    if (!wayOut) return;
    follow({
      press: (event) => {
        drawn?.onClick?.(event);
        onClick?.(event);
      },
      disabled: (disabled ?? drawn?.disabled) === true,
    });
  });
  React.useLayoutEffect(
    () => (wayOut ? () => follow(null) : undefined),
    [wayOut, follow],
  );
  return (
    <DrawerPrimitive.Close
      data-slot="drawer-close"
      data-way-out={wayOut ? "" : undefined}
      {...props}
    />
  );
}

function DrawerOverlay({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props) {
  return (
    <DrawerPrimitive.Backdrop
      // OVL-23: a drawer opened from another dims the one behind it (Base UI skips it otherwise).
      forceRender
      data-slot="drawer-overlay"
      data-reduced-motion="fade"
      className={cn(
        "fixed inset-0 z-50 min-h-dvh bg-black/20 opacity-[max(var(--drawer-overlay-min-opacity,0),calc(1-var(--drawer-swipe-progress)))] transition-opacity duration-panel ease-enter data-ending-style:ease-exit select-none data-ending-style:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-panel-exit data-snap-points:[--drawer-overlay-min-opacity:0.5] data-starting-style:opacity-0 data-swiping:duration-0 dark:bg-black/50 supports-[-webkit-touch-callout:none]:absolute",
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
  const phone = React.useContext(DrawerContext)?.phone;
  return (
    <div
      data-slot="drawer-swipe-handle"
      aria-hidden="true"
      className={cn(
        "relative z-10 flex shrink-0 cursor-grab transition-opacity duration-state ease-standard group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100 group-data-[swipe-axis=x]/drawer-popup:h-full group-data-[swipe-axis=x]/drawer-popup:w-3 group-data-[swipe-axis=x]/drawer-popup:items-center group-data-[swipe-axis=y]/drawer-popup:h-3 group-data-[swipe-axis=y]/drawer-popup:w-full group-data-[swipe-axis=y]/drawer-popup:justify-center group-data-[swipe-direction=down]/drawer-popup:items-end group-data-[swipe-direction=left]/drawer-popup:order-last group-data-[swipe-direction=left]/drawer-popup:justify-start group-data-[swipe-direction=right]/drawer-popup:justify-end group-data-[swipe-direction=up]/drawer-popup:order-last group-data-[swipe-direction=up]/drawer-popup:items-start after:block after:shrink-0 after:rounded-full after:bg-drawer-handle group-data-[swipe-axis=x]/drawer-popup:after:h-24 group-data-[swipe-axis=x]/drawer-popup:after:w-1 group-data-[swipe-axis=y]/drawer-popup:after:h-1 group-data-[swipe-axis=y]/drawer-popup:after:w-24 active:cursor-grabbing",
        phone &&
          "group-data-[swipe-axis=y]/drawer-popup:after:h-1.25 group-data-[swipe-axis=y]/drawer-popup:after:w-9",
        className,
      )}
      {...props}
    />
  );
}

function DrawerContent({
  className,
  children,
  ref,
  size = "md",
  showCloseButton,
  closeLabel = "Close",
  closeDisabled = false,
  ...props
}: DrawerPrimitive.Popup.Props & {
  /**
   * A side drawer's width (OVL-33): `sm` 24rem, `md` 32rem, `lg` 40rem, `xl` 64rem (two
   * columns: a comparison, a history), never wider than the window less its inset. Top and bottom
   * drawers ignore it.
   * @default "md"
   */
  size?: "sm" | "md" | "lg" | "xl";
  /**
   * The close ×, at the header's end; on a phone at its start, on a `--sheet-control` circle. On by
   * default for a side drawer (and its phone form), off for a top or bottom drawer.
   */
  showCloseButton?: boolean;
  /** The close ×'s accessible name. @default "Close" */
  closeLabel?: string;
  /**
   * Holds the ×, as while a save runs: it looks and reads as unavailable, keeps the focus and does
   * nothing when pressed. Only the ×: Escape, a press outside and a swipe are yours to hold, in the
   * root's `onOpenChange`.
   * @default false
   */
  closeDisabled?: boolean;
}) {
  const {
    flush,
    hasSnapPoints,
    modal,
    panel,
    phone,
    showSwipeHandle,
    swipeDirection,
    unguarded,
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
  const wayOut = React.useRef<WayOut | null>(null);
  const [wayOutDisabled, setWayOutDisabled] = React.useState(false);
  const followWayOut = React.useCallback<FollowWayOut>((next) => {
    wayOut.current = next;
    setWayOutDisabled(next?.disabled ?? false);
  }, []);
  const [done, setDone] = React.useState<Done | null>(null);
  const check = React.useRef<HTMLButtonElement>(null);
  // A Save or Done that held the focus as it gave way (an `autoFocus` Done) hands it to the ✓.
  React.useEffect(() => {
    if (done?.focused) check.current?.focus();
  }, [done]);
  const followDone = React.useCallback<FollowDone>(
    (next) =>
      setDone((last) =>
        next &&
        last &&
        next.element === last.element &&
        next.label === last.label &&
        next.disabled === last.disabled &&
        next.pending === last.pending &&
        next.focused === last.focused
          ? last
          : next,
      ),
    [],
  );

  return (
    <DrawerPortal data-slot="drawer-portal">
      {modal === true && (
        <DrawerOverlay data-snap-points={hasSnapPoints ? "" : undefined} />
      )}
      <DrawerPrimitive.VirtualKeyboardProvider>
        <DrawerPrimitive.Viewport
          data-slot="drawer-viewport"
          data-modal={modal}
          className="pointer-events-none fixed inset-0 z-50 select-none data-[modal=true]:pointer-events-auto in-data-desktop-titlebar:has-data-[swipe-direction=up]:[clip-path:inset(var(--shell-globalbar-height)_0_0_0)]"
        >
          <DrawerPrimitive.Popup
            ref={mergedRef}
            // The first field or control, never the × (FOC-13), so opening it never lights that up.
            initialFocus={
              closeButton || panel
                ? () =>
                    firstFocusTarget(
                      nodeRef.current,
                      '[data-slot="drawer-dismiss"]',
                    )
                : undefined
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
              "group/drawer-popup pointer-events-auto fixed z-50 m-(--drawer-inset,0px) flex h-(--drawer-content-height) max-h-(--drawer-content-max-height,none) min-h-0 w-(--drawer-content-width,auto) transform-[translate3d(var(--translate-x,0px),var(--translate-y,0px),0)_scale(var(--stack-scale))] flex-col bg-popover text-sm wrap-break-word text-popover-foreground transition-[transform,height,opacity] duration-panel ease-spring-sheet will-change-transform outline-none select-none [interpolate-size:allow-keywords]",
              // Inset (OVL-21): floats off every viewport edge, fully rounded and bordered; `flush` is upstream's edge-to-edge sheet.
              flush
                ? "data-[swipe-direction=down]:rounded-t-overlay data-[swipe-direction=down]:border-t data-[swipe-direction=left]:rounded-e-overlay data-[swipe-direction=left]:border-e data-[swipe-direction=right]:rounded-s-overlay data-[swipe-direction=right]:border-s data-[swipe-direction=up]:rounded-b-overlay data-[swipe-direction=up]:border-b"
                : "rounded-overlay border border-popover-border shadow-lg [--drawer-bleed-background:transparent] [--drawer-inset:--spacing(2)] data-[swipe-axis=x]:[--drawer-inset:--spacing(3)]",
              // The phone app's sheet corner, round enough to sit in a phone's own.
              phone && !flush && "[--corner-overlay:2.125rem]",
              // Nested.
              "data-nested-drawer-open:overflow-hidden",
              // Bleed.
              "after:pointer-events-none after:absolute after:bg-(--drawer-bleed-background,var(--popover)) data-[swipe-axis=x]:after:inset-y-0 data-[swipe-axis=x]:after:w-(--bleed) data-[swipe-axis=y]:after:inset-x-0 data-[swipe-axis=y]:after:h-(--bleed) data-[swipe-direction=down]:after:top-full data-[swipe-direction=left]:after:end-full data-[swipe-direction=right]:after:start-full data-[swipe-direction=up]:after:bottom-full",
              // Sizing.
              "[--drawer-content-height:var(--drawer-height,auto)] data-[swipe-axis=y]:[--drawer-content-max-height:min(calc(100dvh-6rem),calc(100dvh-var(--drawer-keyboard-inset,0px)-3rem))] data-[swipe-axis=y]:data-snap-points:[--drawer-content-height:100dvh]",
              // OVL-33: a side drawer is `size` wide, never wider than the window less its inset.
              "data-[swipe-axis=x]:[--drawer-content-width:min(var(--drawer-size),calc(100vw-2*var(--drawer-inset,0px)))] data-[size=sm]:[--drawer-size:24rem] data-[size=md]:[--drawer-size:32rem] data-[size=lg]:[--drawer-size:40rem] data-[size=xl]:[--drawer-size:64rem]",
              // Stack.
              "[--bleed:3rem] [--peek:1rem] [--stack-height:var(--drawer-frontmost-height,var(--drawer-height,0px))] [--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))] [--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-scale-base:max(0,calc(1-(var(--nested-drawers)*var(--stack-step))))] [--stack-scale:clamp(0,calc(var(--stack-scale-base)+(var(--stack-step)*var(--stack-progress))),1)] [--stack-shrink:calc(1-var(--stack-scale))] [--stack-step:0.05]",
              // Transitions. A closing sheet's height never animates: Base UI pins it to the last height
              // it measured, and a sheet closed in the same frame its page grew or shrank would animate
              // to that stale height while Base UI measures the animation and pins it back, frame after
              // frame, so it never finished closing and the keys never went back to the trigger.
              "data-ending-style:transition-[transform,opacity] data-ending-style:ease-exit data-ending-style:transform-(--closed-transform) data-ending-style:opacity-[min(0.9999,var(--motion-travel,1))] data-ending-style:duration-panel-exit data-nested-drawer-swiping:duration-0 data-ending-style:data-nested-drawer-swiping:duration-panel-exit data-starting-style:transform-(--closed-transform) data-starting-style:opacity-[var(--motion-travel,1)] data-swiping:duration-0 data-ending-style:data-swiping:duration-panel-exit",
              // Axis: y.
              "data-[swipe-axis=y]:inset-x-0 data-[swipe-axis=y]:data-nested-drawer-open:h-(--stack-height)",
              // The phone keyboard (`VirtualKeyboardProvider` measures it): the drawer sits on it, so its
              // body scrolls the field being typed in into view and its footer stays in reach.
              "data-[swipe-axis=x]:bottom-(--drawer-keyboard-inset,0px) data-[swipe-direction=down]:not-data-snap-points:bottom-(--drawer-keyboard-inset,0px)",
              // Axis: x.
              "data-[swipe-axis=x]:top-0 data-[swipe-axis=x]:flex-row",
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
              data-done={phone && closeButton && done ? "" : undefined}
              // Decided as the finger lands, before the drawer reads the mark.
              onTouchStartCapture={(event) =>
                event.currentTarget.toggleAttribute(
                  "data-base-ui-swipe-ignore",
                  unguarded &&
                    !(event.target as Element).closest(
                      '[data-slot="drawer-header"]',
                    ) &&
                    event.currentTarget.querySelector(ANSWERS) !== null,
                )
              }
              className={cn(
                "relative flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain rounded-[inherit] transition-opacity duration-state ease-standard select-text group-data-[swipe-axis=y]/drawer-popup:group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100 group-data-swiping/drawer-popup:select-none",
                // `drawer` is as wide as the reader's text makes it: see `DrawerHeader`.
                phone && "@container/drawer",
                phone && !hasSnapPoints && "relative overflow-y-auto",
              )}
            >
              <DrawerDismissContext.Provider
                value={phone && closeButton ? followWayOut : null}
              >
                <DrawerDoneContext.Provider
                  value={phone && closeButton ? followDone : null}
                >
                  {/* A drawer opened from another's footer is no part of that footer. */}
                  <DrawerWayOutContext.Provider value={null}>
                    {children}
                  </DrawerWayOutContext.Provider>
                </DrawerDoneContext.Provider>
              </DrawerDismissContext.Provider>
              {phone && closeButton && done ? (
                // In a span of its own, so the × beside it in the page takes no room from its touch.
                <span className={cn("absolute end-3 flex", SHEET_SPOT)}>
                  <DrawerCheck
                    ref={check}
                    label={done.label}
                    disabled={done.disabled}
                    pending={done.pending}
                    onClick={done.press}
                  />
                </span>
              ) : null}
              {closeButton && (
                <DrawerPrimitive.Close
                  data-slot="drawer-dismiss"
                  {...(closeDisabled
                    ? HELD_CLOSE
                    : {
                        disabled: wayOutDisabled,
                        onClick: (event) => wayOut.current?.press(event),
                      })}
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className={cn(
                        "absolute",
                        // The phone app's sheet ×: a `--sheet-control` glass circle on the bar.
                        phone
                          ? cn(
                              "start-3",
                              SHEET_SPOT,
                              SHEET_CONTROL,
                              SHEET_GLASS,
                            )
                          : "end-3 top-3",
                      )}
                    />
                  }
                >
                  <XIcon
                    className={phone ? "size-5.5 text-glass-ink" : undefined}
                  />
                  <span className="sr-only">{closeLabel}</span>
                </DrawerPrimitive.Close>
              )}
            </DrawerPrimitive.Content>
          </DrawerPrimitive.Popup>
        </DrawerPrimitive.Viewport>
      </DrawerPrimitive.VirtualKeyboardProvider>
    </DrawerPortal>
  );
}

/** The least room a phone sheet's title keeps between mirrored sides before it moves over. */
const MIRRORED_TITLE_PX = 80;

function DrawerHeader({
  className,
  style,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const context = React.useContext(DrawerContext);
  const phone = context?.phone === true;
  // The room the head's end takes (its action, and the ✓ beside it), mirrored at the start, so
  // the title stays centred on the sheet and wraps rather than moving over for a wide action.
  const [endRoom, setEndRoom] = React.useState<number | null>(null);
  const own = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const header = own.current;
    if (!phone || !header || typeof ResizeObserver === "undefined") return;
    let watched: Element | null = null;
    const measure = () => {
      const action = header.querySelector<HTMLElement>(
        ':scope > [data-slot="drawer-action"]',
      );
      if (action !== watched) {
        if (watched) sizes.unobserve(watched);
        if (action) sizes.observe(action);
        watched = action;
      }
      const width = action?.getBoundingClientRect().width ?? 0;
      const taken = action
        ? Math.ceil(
            width + parseFloat(getComputedStyle(action).marginInlineEnd || "0"),
          )
        : 0;
      // Mirrored only while the title keeps a word's room (80px) between the two sides; an
      // action wider than that keeps the title moving over, as before.
      const room =
        width > 0 && header.clientWidth - 2 * taken >= MIRRORED_TITLE_PX
          ? taken
          : null;
      setEndRoom((was) => (was === room ? was : room));
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(header);
    const children = new MutationObserver(measure);
    children.observe(header, { childList: true });
    measure();
    return () => {
      sizes.disconnect();
      children.disconnect();
    };
  }, [phone]);
  return (
    <div
      ref={mergeRefs(own, ref)}
      data-slot="drawer-header"
      data-mirrored={phone && endRoom != null ? "" : undefined}
      style={
        phone && endRoom != null
          ? ({ "--end-room": `${endRoom}px`, ...style } as React.CSSProperties)
          : style
      }
      className={cn(
        "group/drawer-header title-hint",
        context?.phone
          ? cn(
              // OVL-33: the phone app's sheet header, a `--sheet-bar`: the title's first line centred
              // on it and on the sheet, moving over only for an action too wide for its side, and
              // wrapping to three lines when it is long. `--bar-top` is the room over that line. The
              // body's first line stands 8px under the bar or the title, as the phone's (its own 4px
              // and the header's).
              "relative grid shrink-0 grid-cols-[minmax(var(--start),1fr)_var(--title)_minmax(var(--end),1fr)] content-start gap-y-0.5 not-has-data-[slot=drawer-description]:gap-y-0 pt-(--bar-top) pb-1 min-h-[calc(var(--sheet-bar)+--spacing(1))] text-center [--bar-top:calc((var(--sheet-bar)-var(--text-xl--line-height))/2)] [--end:var(--start)] [--start:--spacing(4)] [--name:minmax(0,auto)] [--title:var(--name)] has-data-[slot=drawer-action]:[--end:max-content] in-data-close-button:[--start:calc(var(--sheet-control)+1.25rem)] has-data-drawer-back:[--start:calc(var(--sheet-control)+1.25rem)]",
              // Large text leaves no room beside the × or the action: the title goes under them.
              "@max-[13rem]/drawer:grid-cols-[--spacing(4)_var(--title)_--spacing(4)] @max-[13rem]/drawer:[--name:minmax(0,1fr)] in-data-close-button:@max-[13rem]/drawer:pt-(--sheet-bar) has-data-[slot=drawer-action]:@max-[17rem]/drawer:grid-cols-[--spacing(4)_var(--title)_--spacing(4)] has-data-[slot=drawer-action]:@max-[17rem]/drawer:[--name:minmax(0,1fr)] has-data-[slot=drawer-action]:@max-[17rem]/drawer:pt-(--sheet-bar)",
              "*:not-data-[slot=drawer-action]:col-start-2 *:not-data-[slot=drawer-action]:min-w-0",
              // A measured action (`--end-room`): both sides take the wider of the × and the action,
              // so the title's line is centred on the sheet and wraps when it doesn't fit.
              "@min-[17rem]/drawer:data-mirrored:grid-cols-[minmax(var(--side),1fr)_var(--title)_minmax(var(--side),1fr)] [--side:max(var(--start),var(--end-room,0px))]",
              PHONE_FACE,
              // An info mark beside the title follows its size.
              "[--title-hint-size:var(--text-xl)]",
            )
          : cn(
              "flex shrink-0 flex-col gap-0.5 p-4 pb-0 has-data-[slot=drawer-action]:grid has-data-[slot=drawer-action]:grid-cols-[minmax(0,1fr)_auto] has-data-[slot=drawer-action]:gap-x-4 in-data-close-button:not-has-data-[slot=drawer-action]:pe-12",
              // OVL-33: a side drawer's header starts at the edge and sits 12px over its body.
              context?.panel
                ? "pb-3 text-start"
                : "group-data-[swipe-axis=y]/drawer-popup:text-center md:gap-0.5 md:text-start",
            ),
        className,
      )}
      {...props}
    />
  );
}

/**
 * `DrawerAction` — the header's action at the end of the title, clear of the close ×: a ⋯ menu, a
 * "Duplicate". The drawer's one primary action stays in `DrawerFooter`.
 *
 * @example
 * <DrawerHeader>
 *   <DrawerTitle>Colour</DrawerTitle>
 *   <DrawerAction><Button variant="ghost" size="icon-sm" aria-label="More"><EllipsisIcon /></Button></DrawerAction>
 * </DrawerHeader>
 */
function DrawerAction({ className, ...props }: React.ComponentProps<"div">) {
  const phone = React.useContext(DrawerContext)?.phone;
  return (
    <div
      data-slot="drawer-action"
      className={cn(
        phone
          ? cn(
              // Beside the title's first line, across from the ×; before the ✓ where there is one.
              "col-start-3 row-span-2 row-start-1 -mt-(--bar-top) -mb-[calc(var(--sheet-bar)-var(--bar-top))] flex h-(--sheet-bar) items-center gap-2 self-start justify-self-end ps-2 pe-3 in-data-done:me-[calc(var(--sheet-control)+1.25rem)] in-data-done:pe-0 @max-[17rem]/drawer:absolute @max-[17rem]/drawer:col-auto @max-[17rem]/drawer:row-auto @max-[17rem]/drawer:end-0 @max-[17rem]/drawer:top-0 @max-[17rem]/drawer:mt-0",
              // Its controls: an icon on the ×'s circle, words a real button, never bare text.
              PHONE_HEADER_ICON,
              PHONE_HEADER_WORDS,
            )
          : "col-start-2 row-span-2 row-start-1 -my-1 flex items-center gap-1 self-start justify-self-end in-data-close-button:me-8",
        className,
      )}
      {...props}
    />
  );
}

/** LAY-34: the body stacks in a column, 16px apart unless `gap` says otherwise. */
const BODY_GAP = {
  0: "gap-0",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
} as const;

/**
 * `DrawerBody` — the scrolling middle of a drawer, between a sticky header and a sticky footer
 * (OVL-33): a column 16px apart that takes the room left over and scrolls inside, never the page
 * behind it. Each edge fades while there is more past it (`scroll-fade-y`, LAY-28 and MOT-17), and
 * a body of plain text that overflows is a tab stop, so a keyboard can scroll it (API-21).
 *
 * @example
 * <DrawerBody gap={6}>…fields…</DrawerBody>
 */
function DrawerBody({
  className,
  ref,
  tabIndex,
  gap = 4,
  ...props
}: React.ComponentProps<"div"> & {
  /** The space between the children, in spacing steps. @default 4 */
  gap?: keyof typeof BODY_GAP;
}) {
  const [node, setNode] = React.useState<HTMLDivElement | null>(null);
  const tabStop = useScrollTabStop(node);
  const phone = React.useContext(DrawerContext)?.phone;
  const mergedRef = React.useMemo(() => mergeRefs(ref, setNode), [ref]);
  return (
    <div
      ref={mergedRef}
      tabIndex={tabIndex ?? (tabStop ? 0 : undefined)}
      data-slot="drawer-body"
      className={cn(
        "relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 py-1 scroll-fade-y focus-visible:-outline-offset-2",
        // With no footer under it, the last field stands clear of the panel's edge and, on a phone,
        // of the home indicator.
        // At a phone's largest text the header and footer leave it no room: the whole drawer scrolls.
        phone &&
          "@max-[13rem]/drawer:shrink-0 @max-[13rem]/drawer:overflow-visible",
        "[&:not(:has(~[data-slot=drawer-footer]:not([data-empty])))]:pb-[calc(--spacing(4)+env(safe-area-inset-bottom))]",
        BODY_GAP[gap],
        className,
      )}
      {...props}
    />
  );
}

function DrawerFooter({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const context = React.useContext(DrawerContext);
  const dismiss = React.useContext(DrawerDismissContext);
  const follow = React.useContext(DrawerDoneContext);
  const [node, setNode] = React.useState<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(ref, setNode), [ref]);
  // The footer's Save or Done, read from the page as it is: its words, `disabled` and `loading`
  // change while the sheet is open, and the ✓ follows them.
  React.useLayoutEffect(() => {
    if (!follow || !node) return;
    let marked: HTMLElement | null = null;
    const read = () => {
      // Measured as it is shown, not as a footer an earlier read left hidden.
      node.removeAttribute("data-empty");
      const found =
        [...node.querySelectorAll<HTMLElement>(DONE_BUTTON)].find((element) =>
          DONE_WORDS.includes(element.textContent?.trim() ?? ""),
        ) ?? null;
      // One way to save: where the footer keeps a full-width button of its own ("Create", "Not
      // now"), the Save or Done stays beside it and the header draws no ✓.
      const button =
        found &&
        ![...node.querySelectorAll<HTMLElement>(FOOTER_BUTTON)].some(
          (other) => other !== found && other.getClientRects().length > 0,
        )
          ? found
          : null;
      // The ✓ giving way back to its Save (a full-width button came) hands the Save its focus.
      const restore =
        marked &&
        marked !== button &&
        document.activeElement?.getAttribute("data-slot") === "drawer-check" &&
        node
          .closest('[data-slot="drawer-popup"]')
          ?.contains(document.activeElement)
          ? marked
          : null;
      if (marked && marked !== button) marked.removeAttribute("data-gives-way");
      const focused = button?.contains(document.activeElement) ?? false;
      marked = button;
      button?.setAttribute("data-gives-way", "");
      // Nothing left to show (the × and the ✓ stand in for all of it): the footer goes too.
      node.toggleAttribute(
        "data-empty",
        button !== null &&
          [...node.children].every(
            (child) => getComputedStyle(child).display === "none",
          ),
      );
      if (!button) {
        if (restore?.isConnected) restore.focus();
        return follow(null);
      }
      follow({
        element: button,
        label: button.textContent!.trim(),
        disabled:
          button.hasAttribute("data-disabled") &&
          !button.hasAttribute("data-loading"),
        pending: button.hasAttribute("data-loading"),
        focused,
        press: () => button.click(),
      });
    };
    read();
    const watch = new MutationObserver(read);
    watch.observe(node, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      // Its words, state and look, and a line that shows or hides (an error's `<p hidden>`).
      attributeFilter: [
        "data-disabled",
        "data-loading",
        "disabled",
        "data-variant",
        "hidden",
        "class",
      ],
    });
    return () => {
      watch.disconnect();
      marked?.removeAttribute("data-gives-way");
      node.removeAttribute("data-empty");
      follow(null);
    };
  }, [follow, node]);
  return (
    <DrawerWayOutContext.Provider value={dismiss}>
      <div
        ref={mergedRef}
        data-slot="drawer-footer"
        className={cn(
          "mt-auto flex shrink-0 flex-col gap-2 p-4 pt-0",
          // OVL-33: a side drawer's footer is a right-aligned row, Cancel first and the action last
          // (OVL-31). On a phone every bottom drawer's is the phone app's (L14), stacked in source
          // order: the action last, a quiet choice above it in grey, full-width capsules clear of the
          // home indicator. The × is its Cancel, the header's ✓ its Save or Done.
          context?.phone
            ? cn(
                "flex-col flex-nowrap items-stretch gap-2.5 pt-2 pb-[calc(var(--spacing)*4+env(safe-area-inset-bottom))]",
                PHONE_ACTION,
                PHONE_WAY_OUT,
                PHONE_ONE_WAY_OUT,
                "data-empty:hidden [&_[data-gives-way]]:hidden",
              )
            : context?.panel &&
                "flex-row flex-wrap items-center justify-end pt-3",
          className,
        )}
        {...props}
      />
    </DrawerWayOutContext.Provider>
  );
}

/**
 * The words of a phone sheet's title cut to its three lines, or `null` while they fit. Chromium and
 * WebKit set a clamped title's last line from its start, not its centre, so the cut is made here and
 * the line is laid out whole: centred, with its ellipsis. The title keeps its whole words as its name.
 */
function useTitleCut(
  node: HTMLElement | null,
  text: React.ReactNode,
): string | null {
  const [cut, setCut] = React.useState<string | null>(null);
  React.useLayoutEffect(() => {
    if (!node || typeof text !== "string") return setCut(null);
    let live = true;
    const fit = () => {
      if (!live || !node.isConnected || !node.parentElement) return;
      const lines = 3 * parseFloat(getComputedStyle(node).lineHeight);
      // Measured on a copy of it as wide, unclamped, out of sight.
      const probe = node.cloneNode() as HTMLElement;
      probe.removeAttribute("id");
      probe.removeAttribute("aria-label");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = `position:absolute;visibility:hidden;inset-inline-start:0;width:${node.getBoundingClientRect().width}px;display:block;overflow:visible;-webkit-line-clamp:none`;
      node.parentElement.append(probe);
      const height = (words: string) => {
        probe.textContent = words;
        return probe.scrollHeight;
      };
      const fits = (words: string) => height(words) <= lines + 1;
      setCut(fits(text) ? null : cutToFit(text, fits, height));
      probe.remove();
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(node);
    void document.fonts?.ready.then(fit);
    return () => {
      live = false;
      watch.disconnect();
    };
  }, [node, text]);
  return cut;
}

/**
 * The most of `text`, by whole characters (a URL, a file name and CJK have no spaces), that fits
 * with "…"; back at the last space when that space is on the same last line. `null` when not even a
 * character fits, and the CSS clamp stands.
 */
function cutToFit(
  text: string,
  fits: (words: string) => boolean,
  height: (words: string) => number,
): string | null {
  const characters =
    typeof Intl.Segmenter === "function"
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(
            text,
          ),
          (part) => part.segment,
        )
      : Array.from(text);
  const head = (count: number) => characters.slice(0, count).join("");
  const end = (words: string) =>
    `${words.replace(/[\s,;:.\-–—]+$/u, "") || words}…`;
  let low = 0;
  let high = characters.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (fits(end(head(mid)))) low = mid;
    else high = mid - 1;
  }
  if (low === 0) return null;
  const whole = end(head(low));
  const space = head(low).search(/\s\S*$/u);
  if (space > 0) {
    const word = end(head(low).slice(0, space));
    if (height(word) === height(whole)) return word;
  }
  return whole;
}

function DrawerTitle({
  className,
  children,
  ref,
  ...props
}: DrawerPrimitive.Title.Props) {
  const phone = React.useContext(DrawerContext)?.phone;
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(ref, setNode), [ref]);
  const cut = useTitleCut(phone ? node : null, children);
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      ref={mergedRef}
      className={cn(
        "font-heading text-base font-medium text-foreground",
        // `justify-center`: a title with an icon beside its words is a flex row. The phone app's
        // sheet title: 20/26 semibold, centred, up to three lines.
        phone &&
          "line-clamp-3 justify-center text-xl font-semibold text-balance",
        className,
      )}
      {...props}
      // Cut, it is named by its whole words (read once, found once on the page).
      aria-label={cut === null ? props["aria-label"] : (children as string)}
    >
      {cut ?? children}
    </DrawerPrimitive.Title>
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

/** Props accepted by `DrawerSection`. */
interface DrawerSectionProps extends Omit<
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
 * `DrawerSection` — one part of a drawer's body: with a `title`, its title row is the shared
 * `SectionHeader` (title, `count`, `action` at the end) over its content, 8px apart (API-36). Space
 * a body's sections with the body's own `gap`.
 *
 * @example
 * <DrawerSection title="Open comments" action={<Button variant="ghost" size="xs">Resolve all</Button>}>
 *   <DrawerSectionDescription>No open comments.</DrawerSectionDescription>
 * </DrawerSection>
 */
function DrawerSection({
  title,
  count,
  action,
  className,
  children,
  ...props
}: DrawerSectionProps) {
  const id = React.useId();
  return (
    <section
      data-slot="drawer-section"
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
 * `DrawerSectionLabel` — a quiet group label over a list ("Earlier"): 12px medium, muted — a
 * heading for a run of rows rather than a section of its own.
 *
 * @example
 * <DrawerSectionLabel>Earlier</DrawerSectionLabel>
 */
function DrawerSectionLabel({
  className,
  ...props
}: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="drawer-section-label"
      className={cn("text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

/**
 * `DrawerSectionDescription` — a section's line of muted text: its state, an empty note.
 *
 * @example
 * <DrawerSectionDescription>No open comments.</DrawerSectionDescription>
 */
function DrawerSectionDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="drawer-section-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Drawer,
  type DrawerDiscard,
  DrawerPortal,
  DrawerOverlay,
  DrawerSwipeHandle,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerAction,
  DrawerBody,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  DrawerSection,
  type DrawerSectionProps,
  DrawerSectionLabel,
  DrawerSectionDescription,
};

/** Props accepted by `DrawerBack`. */
export interface DrawerBackProps {
  /** Goes back a page inside the sheet. */
  onBack: () => void;
  /** The button's name. @default "Back" */
  label?: string;
  /** @default undefined */
  className?: string;
  /** The button's slot, for a part that finds its own ‹ by it. @default "drawer-back" */
  "data-slot"?: string;
}

/**
 * `DrawerBack` — a phone sheet's ‹ for a page opened from another: the ×'s place, circle and ink,
 * on the title's first line. Put it first in a `DrawerHeader` whose `DrawerContent` has
 * `showCloseButton={false}`; the header keeps the title centred by itself.
 *
 * @example
 * <DrawerContent showCloseButton={false}>
 *   <DrawerHeader>
 *     <DrawerBack onBack={() => setPage("main")} />
 *     <DrawerTitle>Status</DrawerTitle>
 *   </DrawerHeader>
 * </DrawerContent>
 */
export function DrawerBack({
  onBack,
  label = "Back",
  className,
  "data-slot": slot = "drawer-back",
}: DrawerBackProps) {
  return (
    // In the ×'s column, across from the action. The header keeps its title column for
    // everything but an action, so this one is an action too.
    <div
      data-slot="drawer-action"
      data-drawer-back=""
      className={cn(
        "col-start-1 row-span-2 row-start-1 -mt-(--bar-top) -mb-[calc(var(--sheet-bar)-var(--bar-top))] flex h-(--sheet-bar) items-center self-start justify-self-start ps-3",
        className,
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        data-slot={slot}
        onClick={onBack}
        className={cn(SHEET_CONTROL, SHEET_GLASS)}
      >
        {/* The ×'s glass circle, size and ink: one weight for the head's start control on every page. */}
        {/* Mirrored in a right-to-left page, where back points the other way. */}
        <ChevronLeft
          aria-hidden
          className="size-5.5 text-glass-ink rtl:rotate-180"
        />
      </Button>
    </div>
  );
}

/** Props accepted by `DrawerCheck`. */
export interface DrawerCheckProps extends Omit<
  React.ComponentProps<typeof Button>,
  "children" | "variant" | "size" | "loading"
> {
  /** What it does, its accessible name: "Save", "Done". @default "Done" */
  label?: string;
  /** A spinner in the circle while what it started runs. @default false */
  pending?: boolean;
}

/**
 * `DrawerCheck` — a phone sheet's ✓ at the header's end: Save or Done as a green circle the size
 * of the × (`--sheet-control`), named by its words. A phone sheet's footer Save or Done becomes one
 * by itself; a head that draws its own Done (a list toolbar's page) uses it directly.
 *
 * @example
 * <DrawerCheck label="Done" onClick={close} />
 */
export function DrawerCheck({
  label = "Done",
  pending = false,
  className,
  ...props
}: DrawerCheckProps) {
  return (
    <Button
      data-slot="drawer-check"
      {...props}
      size="icon"
      aria-label={label}
      loading={pending}
      className={cn(
        // `success` under `success-foreground` is AA-gated as a fill in both themes (COL-12). While
        // it can't be pressed it is the ×'s grey glass, never a faded green.
        SHEET_CONTROL,
        "bg-success text-success-foreground hover:bg-success/90 focus-visible:bg-success/90 active:not-data-disabled:bg-success/90",
        "data-disabled:not-data-loading:surface-chrome data-disabled:not-data-loading:chrome-float data-disabled:not-data-loading:text-glass-ink-muted data-disabled:not-data-loading:opacity-100",
        className,
      )}
    >
      <CheckIcon aria-hidden className="size-5.5" />
    </Button>
  );
}
