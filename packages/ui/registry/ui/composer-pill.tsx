// @vegastack composer-pill@0.208.1 sha256-vIAdWvXfptwbgnvbOvrvMPAneOXkzrzxqCgMNUlmCjI=

"use client";

import * as React from "react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";

/* ---
A composer folded to one pill over a page that is there to be read: "Ask Donna", centred at the
page's foot. A press opens the box in its place, with the caret in it; left empty, the box folds back.
The pill goes as the page is read down and is back on the way up, at the top and at the end.
--- */

/** Read this far down in one go, the pill steps aside; this far up, it is back. In pixels. */
const DOWN = 24;
const UP = 12;
/** A scroller lower than this share of the window is a list in the page, not the page. */
const PAGE_SHARE = 0.4;

/** What a composer's own box says: at rest it is empty and nothing in it is in use. */
const BOX = '[data-slot="composer-box"]';
const FIELD = "[contenteditable=true], textarea";
/** Words or files are in the box: its own, quoted ones, or chips the page put in it. */
const FILLED =
  '[data-slot="composer-quote"],[data-slot="composer-attachments"]';
const isFilled = (composer: Element) =>
  composer.hasAttribute("data-filled") || !!composer.querySelector(FILLED);
/** The open box's clip: past its edges, so its shadow shows (as its class below says it). */
const OPEN_CLIP = "inset(-2rem -2rem -2rem -2rem round 2rem)";

/** Props accepted by `ComposerPill`. */
export interface ComposerPillProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** What the pill says: a verb and whom it goes to ("Ask Donna"). */
  label: string;
  /**
   * A 16px icon before the words.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * The box it opens: a `Composer`, or a plain field in its place while its code loads. Left out
   * until the page is ready, the pill stands alone.
   * @default undefined
   */
  children?: React.ReactNode;
  /**
   * Start open: the box was asked for before it was here.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * The box opened or folded back.
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
}

/**
 * `ComposerPill` — a `Composer` folded to one pill, for a page people read. Give it the width the
 * open box has; closed, only the pill takes clicks. A press, the caret, or words or files in the box
 * open it; a line in it (`ComposerNotice`) doesn't, and shows once it is open. Whether it can fold the
 * box says itself (`data-rest`), so words, a file, a menu or a recording keep it open.
 *
 * @example
 * <ComposerPill label="Ask Donna" icon={<WandSparkles aria-hidden />}>
 *   <Composer onSubmit={ask}>…</Composer>
 * </ComposerPill>
 */
export function ComposerPill({
  label,
  icon,
  children,
  defaultOpen = false,
  onOpenChange,
  className,
  ref,
  ...props
}: ComposerPillProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const rootRef = React.useMemo(
    () => mergeRefs<HTMLDivElement>(root, ref),
    [ref],
  );
  const box = React.useRef<HTMLDivElement>(null);
  const pill = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(defaultOpen);
  // Open and still: nothing clips the box any more, so what it floats is whole.
  const [still, setStill] = React.useState(defaultOpen);
  const [away, setAway] = React.useState(false);
  const change = React.useRef(onOpenChange);
  React.useLayoutEffect(() => {
    change.current = onOpenChange;
  });

  const is = React.useRef(defaultOpen);
  const show = React.useCallback((next: boolean) => {
    if (is.current === next) return;
    is.current = next;
    // Open and still it has no clip, and nothing folds from none: it starts from the open one.
    const el = box.current;
    if (!next && el) {
      el.style.clipPath = OPEN_CLIP;
      void el.offsetWidth;
    }
    setOpen(next);
    if (!next) setStill(false);
    change.current?.(next);
  }, []);

  // Someone asked for the box: the caret goes in it as it opens. Words that come from elsewhere open
  // it too, and leave the caret where it is.
  // Folded with Escape (which the box may answer a moment later), it goes back to the pill.
  const asked = React.useRef(defaultOpen);
  const escaped = React.useRef(-Infinity);
  React.useLayoutEffect(() => {
    if (box.current) box.current.style.clipPath = "";
    if (open && asked.current)
      box.current?.querySelector<HTMLElement>(FIELD)?.focus();
    if (!open && performance.now() - escaped.current < 1000)
      pill.current?.focus();
    asked.current = false;
    escaped.current = -Infinity;
  }, [open]);

  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    let frame = 0;
    const look = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const composer = el.querySelector(BOX);
        const field = el.querySelector<HTMLTextAreaElement>("textarea");
        // The box's code is coming in, with the caret: it says so itself in a moment.
        if (el.contains(document.activeElement)) {
          if (!composer?.hasAttribute("data-rest")) show(true);
          return;
        }
        // Closed, only words or files open it: a line ("You're offline") comes with nobody near.
        if (composer)
          show(
            is.current
              ? !composer.hasAttribute("data-rest")
              : isFilled(composer),
          );
        else show(!!field?.value);
      });
    };
    const observer = new MutationObserver(look);
    observer.observe(el, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-rest", "data-filled"],
    });
    el.addEventListener("focusout", look);
    // The box answers Escape itself (a menu, Stop, letting go of the caret): only that it was pressed
    // is noted, on the window, so nothing inside or around the box can keep it.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || !el.contains(document.activeElement)) return;
      escaped.current = event.key === "Escape" ? performance.now() : -Infinity;
      if (event.key === "Escape") look();
    };
    const onPointerDown = () => (escaped.current = -Infinity);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    look();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("focusout", look);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [show]);

  // The page's own scroller, whichever it is: the one the pill is in, or a tall one beside it (a grid
  // that fills the page). Heard on the document, as scrolls don't bubble.
  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const page = el.closest("main") ?? document.body;
    const was = new WeakMap<
      Element,
      { top: number; turn: number; down: boolean }
    >();
    const onScroll = (event: Event) => {
      const scroller =
        event.target instanceof Element
          ? event.target
          : document.scrollingElement;
      if (!scroller || el.contains(scroller)) return;
      const holds = scroller.contains(el);
      const beside =
        page.contains(scroller) &&
        scroller.clientHeight > window.innerHeight * PAGE_SHARE;
      if (!holds && !beside) return;
      const top = scroller.scrollTop;
      const last = was.get(scroller);
      if (last?.top === top) return;
      const down = !!last && top > last.top;
      // Where this way of scrolling began: a change of direction starts a new one. The first scroll
      // heard only says where the page stands: it may be the browser putting it back.
      const turn = !last ? top : down === last.down ? last.turn : last.top;
      was.set(scroller, { top, turn, down });
      const end = scroller.scrollHeight - scroller.clientHeight - top < 8;
      if (top < 8 || (holds && end) || turn - top > UP) setAway(false);
      // The keyboard's place is never hidden: with the caret on it, only a wheel or a finger that
      // scrolls the page sends it away, and the next key brings it back.
      else if (
        top - turn > DOWN &&
        (!el.contains(document.activeElement) ||
          performance.now() - turned < 250)
      )
        setAway(true);
    };
    let turned = -Infinity;
    const onTurn = () => (turned = performance.now());
    const onKeyDown = () => {
      if (el.contains(document.activeElement)) setAway(false);
    };
    const quiet = { capture: true, passive: true };
    document.addEventListener("wheel", onTurn, quiet);
    document.addEventListener("touchmove", onTurn, quiet);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("wheel", onTurn, { capture: true });
      document.removeEventListener("touchmove", onTurn, { capture: true });
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      data-slot="composer-pill"
      data-open={open ? "" : undefined}
      data-away={away && !open ? "" : undefined}
      className={cn(
        "group/composer-pill relative flex h-9 w-full min-w-0 justify-center print:hidden",
        // Closed, only the pill takes a press: what stands beside it stays usable.
        open ? "pointer-events-auto" : "pointer-events-none",
        className,
      )}
      {...props}
    >
      <div
        ref={box}
        inert={!open}
        data-slot="composer-pill-box"
        // It grows out of the pill from the same foot, and folds back into it. Not `visibility`:
        // with reduced motion it would still be hidden as it opens, and could not take the caret.
        className={cn(
          "absolute inset-x-0 bottom-0 duration-state ease-spring",
          open
            ? "transition-[clip-path,opacity] [clip-path:inset(-2rem_-2rem_-2rem_-2rem_round_2rem)]"
            : "opacity-0 transition-[clip-path,opacity] duration-state-exit ease-exit [clip-path:inset(calc(100%-2.25rem)_calc(50%-3.5rem)_0_calc(50%-3.5rem)_round_1.125rem)]",
          still && "[clip-path:none]",
        )}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && open) setStill(true);
        }}
      >
        {children}
      </div>
      <div
        data-slot="composer-pill-face"
        // Not `visibility`: hidden, it could not take the caret back in the same moment.
        inert={open}
        // Solid, so no word or number behind it shows through its own.
        className={cn(
          "pointer-events-auto rounded-capsule border border-popover-border surface-popup bg-popover text-popover-foreground shadow-floating transition-[translate,scale,opacity] duration-state ease-enter",
          open &&
            "pointer-events-none scale-105 opacity-0 duration-quick-exit ease-exit",
          away &&
            !open &&
            "pointer-events-none translate-y-3 opacity-0 duration-state-exit ease-exit",
        )}
      >
        <Button
          ref={pill}
          variant="ghost"
          size="lg"
          shape="pill"
          tabIndex={open ? -1 : undefined}
          aria-expanded={open}
          onFocus={() => setAway(false)}
          onClick={() => {
            asked.current = true;
            show(true);
          }}
        >
          {icon}
          {label}
        </Button>
      </div>
    </div>
  );
}
