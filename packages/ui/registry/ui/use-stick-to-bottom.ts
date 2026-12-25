// @vegastack use-stick-to-bottom@0.201.0 sha256-vfk7ybTjz2b7TPKBeCcVqtO89ZuA1EYjGCpsPzsyOME=

"use client";

import * as React from "react";

import { usePrefersReducedMotion } from "@/components/ui/use-media-query";

/* ---
WHY THIS HOOK EXISTS — the chat thread's follow-the-newest behaviour, owned in one place.

`MessageScroller`'s engine (`@shadcn/react` 0.3.1, the latest) has its own `autoScroll`, but it
lets go of the bottom on the reader's INTENT rather than on a scroll: any wheel, touch-move or
scrolling key (Space, arrows, PageDown — also bubbling from a button inside a message) switches it
to "free scrolling" even when nothing moved because the view was already at the bottom, and only a
later scroll by the reader switches it back. A reader who nudges the wheel while an answer streams
loses the follow for the rest of the answer. It also never scrolls on a send while the reader is
scrolled up. The engine is upstream's (no patch may change its behaviour), so the follow lives
here and the engine keeps what it does well: the first position and the Jump to latest button.

MECHANISM — the stick-to-bottom pattern:
- A pinned view follows its end. A ResizeObserver on the content (and the viewport) sees streamed
  tokens, an activity block opening, an image loading, a reconnect re-rendering the thread; the
  window's own resize, a phone's keyboard, is the one change neither box may show. Either way
  `atBottom` is read again.
- Any move UP lets go, however slow: a scroll whose `scrollTop` went down while not at the bottom,
  or an upward wheel / touch drag (caught before its scroll lands, so a resize in the same frame
  cannot pull the reader back). A content shrink clamps `scrollTop` down but leaves the view at the
  bottom, so it stays pinned. Only a move DOWN that comes within `threshold` of the bottom, Jump to
  latest, or content that shrank until its end is on screen pins it again: a finger dragging up
  through the last few pixels is still leaving.
- `scroller: "page"` slides to the new end over a few frames, so a line that arrives doesn't jerk the
  ones being read; more than a few lines at once, or reduced motion, goes there in one step. In a
  `MessageScroller` it is always one step, before paint: the engine's button watches every pixel.
- `follow` re-pins and scrolls: pass the id of the reader's newest message, and a send always shows
  it, wherever they had scrolled.
- The reader opening something (a press on a control with `aria-expanded` or `aria-controls` inside
  the content: Show more, an activity block) never moves the view: the growth that follows is
  theirs, so the view stays where they are reading and only lets go if it is no longer at the bottom.
- A card that asks (`data-keeps-place`: `RequestCard`, `ThreadRequestCard`, `QuestionCard`) never
  moves away from the pointer. Once the pointer moves onto it, or a finger presses it, the view
  follows the card's foot and not its end, so the press lands on the button it was aimed at; when the
  pointer has left, the view goes back to its end. The keyboard needs none of it: a key goes to the
  button that has focus, wherever that has moved.
- `scroller: "page"` follows the page instead of a pane: the nearest scrolling ancestor of the
  content (the app shell's content region, or the document) is the viewport, so a full-page chat
  scrolls like a document with the composer pinned under it. `atBottom` then drives the page's own
  Jump to latest button, since the engine's button only watches its own viewport.
--- */

/** Options accepted by `useStickToBottom`. */
export interface UseStickToBottomOptions {
  /**
   * A value that changes when the reader acts and must see the newest line — the id of their
   * newest message. Each change pins the view and scrolls it to the bottom.
   * @default undefined
   */
  follow?: unknown;
  /**
   * How close to the bottom, in pixels, still counts as at the bottom. Keep it equal to the
   * scroller's edge threshold, so the Jump to latest button shows exactly when the view lets go.
   * @default 8
   */
  threshold?: number;
  /**
   * What scrolls: `"viewport"`, the element passed to `attachViewport` (a `MessageScroller` pane);
   * `"page"`, the nearest scrolling ancestor of the element passed to `attachContent` — the page
   * itself — with no `MessageScroller` engine around the thread.
   * @default "viewport"
   */
  scroller?: "viewport" | "page";
}

/** What `useStickToBottom` returns. */
export interface UseStickToBottomResult<
  Viewport extends HTMLElement,
  Content extends HTMLElement,
> {
  /**
   * Attach to the scrolling element (`MessageScrollerViewport`'s `ref`). Destructure the result:
   * React's compiler reads `result.attachViewport` in JSX as a ref read during render.
   */
  attachViewport: React.RefCallback<Viewport>;
  /** Attach to the element that grows with the messages (`MessageScrollerContent`'s `ref`). */
  attachContent: React.RefCallback<Content>;
  /**
   * Pin the view and scroll to the bottom — the Jump to latest button's action. `smooth` becomes
   * an instant jump under `prefers-reduced-motion`.
   */
  scrollToBottom: (options?: { behavior?: ScrollBehavior }) => void;
  /**
   * The view is within `threshold` of the bottom, or sliding there. Drives a Jump to latest button the engine does
   * not own (`scroller: "page"`); a `MessageScroller` pane's own button already knows.
   */
  atBottom: boolean;
  /**
   * The element that scrolls: the attached viewport, or in `scroller: "page"` the page's own scroller
   * (the document's scrolling element when that is what scrolls, whose scroll events fire on
   * `window`). Null until it is known, after the first commit; it can change as the window resizes.
   */
  scrollElement: HTMLElement | null;
}

/** How long an upward gesture that moved nothing waits before it counts as no release at all. */
const GESTURE_SETTLE_MS = 250;

/** How long after the reader opens something its growth is theirs, not the thread's. */
const OPEN_HOLD_MS = 600;

/** The most, in pixels, a page's view slides to follow its end; further than that it goes at once. */
const EASE_WITHIN_PX = 160;

/** How fast it slides: the share of the way left that remains after this long is 1/e. */
const EASE_MS = 70;

/** How long after the pointer left a card that asks it is still held: a tap's click comes after the finger is up. */
const LEAVE_MS = 150;

/** The nearest ancestor of `node` that scrolls vertically, or the document's scrolling element. */
function scrollParentOf(node: HTMLElement): HTMLElement {
  const page =
    (document.scrollingElement as HTMLElement | null) ??
    document.documentElement;
  for (let el = node.parentElement; el; el = el.parentElement) {
    // `<body>`'s and `<html>`'s overflow propagates to the viewport: the document scrolls.
    if (el === document.body || el === document.documentElement) return page;
    const { overflowY } = getComputedStyle(el);
    if (
      overflowY === "auto" ||
      overflowY === "scroll" ||
      overflowY === "overlay"
    )
      return el;
  }
  return page;
}

/** Within `threshold` pixels of the bottom of `element`'s scroll range. */
export function isAtScrollBottom(
  element: Pick<HTMLElement, "scrollHeight" | "scrollTop" | "clientHeight">,
  threshold = 8,
): boolean {
  return (
    element.scrollHeight - element.scrollTop - element.clientHeight <= threshold
  );
}

/**
 * `useStickToBottom` — keeps a chat thread on its newest line while the reader is there, lets go the
 * moment they scroll up, and comes back when they reach the bottom again or send (`follow`). Use it
 * with `MessageScroller` and the engine's own `autoScroll` off: the engine still places the thread
 * at its end on open and drives `MessageScrollerButton`.
 *
 * @example
 * const { attachViewport, attachContent, scrollToBottom } = useStickToBottom({
 *   follow: lastOwnMessageId,
 * });
 * <MessageScrollerProvider defaultScrollPosition="end">
 *   <MessageScroller>
 *     <MessageScrollerViewport ref={attachViewport}>
 *       <MessageScrollerContent ref={attachContent}>…</MessageScrollerContent>
 *     </MessageScrollerViewport>
 *     <MessageScrollerButton
 *       onClick={(event) => {
 *         event.preventDefault();
 *         scrollToBottom({ behavior: "smooth" });
 *       }}
 *     />
 *   </MessageScroller>
 * </MessageScrollerProvider>
 *
 * @example
 * // A full-page chat: the page scrolls, the composer is sticky at its foot.
 * const { attachContent, scrollToBottom, atBottom } = useStickToBottom({
 *   follow: lastOwnMessageId,
 *   scroller: "page",
 * });
 * <div ref={attachContent} role="log">…</div>
 * <div className="sticky bottom-0">
 *   {atBottom ? null : (
 *     <Button variant="secondary" size="icon-sm" onClick={() => scrollToBottom({ behavior: "smooth" })}>
 *       <ArrowDownIcon />
 *     </Button>
 *   )}
 *   <Composer />
 * </div>
 */
export function useStickToBottom<
  Viewport extends HTMLElement = HTMLDivElement,
  Content extends HTMLElement = HTMLDivElement,
>({
  follow,
  threshold = 8,
  scroller = "viewport",
}: UseStickToBottomOptions = {}): UseStickToBottomResult<Viewport, Content> {
  const [ownViewport, setViewport] = React.useState<Viewport | null>(null);
  const [content, setContent] = React.useState<Content | null>(null);
  // Resolved after commit, and again when the window resizes: a responsive layout can move the
  // scrolling from the shell's content region to the document.
  const [pageScroller, setPageScroller] = React.useState<HTMLElement | null>(
    null,
  );
  React.useLayoutEffect(() => {
    if (scroller !== "page" || !content) {
      setPageScroller(null);
      return;
    }
    const resolve = () => setPageScroller(scrollParentOf(content));
    resolve();
    window.addEventListener("resize", resolve);
    return () => window.removeEventListener("resize", resolve);
  }, [scroller, content]);
  const viewport: HTMLElement | null =
    scroller === "page" ? pageScroller : ownViewport;
  const pinned = React.useRef(true);
  // A send and Jump to latest go to the end, whatever card the pointer rests on.
  const letGoOfCard = React.useRef<(() => void) | null>(null);
  const [atBottom, setAtBottom] = React.useState(true);
  const reducedMotion = usePrefersReducedMotion();

  React.useEffect(() => {
    if (!viewport) return;
    // The document's scrolling element reports its scrolls on the window.
    const events: HTMLElement | Window =
      viewport === document.scrollingElement ? window : viewport;
    let easing = 0;
    // On its way to the end is at the end: the button doesn't flash while a line slides in.
    const report = () => {
      setAnchoring();
      setAtBottom(easing !== 0 || isAtScrollBottom(viewport, threshold));
    };
    const rangeOf = () => viewport.scrollHeight - viewport.clientHeight;
    let lastTop = viewport.scrollTop;
    let lastRange = rangeOf();
    // Until when a resize is the reader's own opening of something (`OPEN_HOLD_MS`).
    let heldUntil = 0;
    let touchY: number | null = null;
    // Where an upward gesture let go. If the view never moved from there (a nested scroller took
    // the wheel, a pinch), the release was only provisional and the next resize pins it again.
    let gesture: { top: number; at: number } | null = null;
    // The browser's own scroll anchoring is off while the view follows its end, and while the reader
    // opens something. It holds what stands under the growing answer in place, so it takes the view
    // to the end at once, before a slide can start (measured: 24px jumps), and it moves the view a
    // second time when something above changes height.
    const anchoring = viewport.style.overflowAnchor;
    const setAnchoring = () => {
      viewport.style.overflowAnchor =
        pinned.current || performance.now() < heldUntil ? "none" : anchoring;
    };
    const stopEasing = () => {
      cancelAnimationFrame(easing);
      easing = 0;
    };
    const toBottom = () => {
      const left = rangeOf() - viewport.scrollTop;
      if (
        scroller !== "page" ||
        reducedMotion ||
        left <= 1 ||
        left > EASE_WITHIN_PX
      ) {
        stopEasing();
        viewport.scrollTop = viewport.scrollHeight;
        return;
      }
      if (easing) return;
      let last = performance.now();
      // Kept here: a scroller rounds what it is given, and a slow slide would stall on the rounding.
      let at = viewport.scrollTop;
      const step = (now: number) => {
        easing = 0;
        // The reader moved up between two steps, by the keyboard or the scrollbar: they let go.
        if (viewport.scrollTop < at - 1 && !isAtScrollBottom(viewport, 1))
          pinned.current = false;
        if (!pinned.current) return report();
        // Moved on by something else (Jump to latest): go on from there.
        if (Math.abs(viewport.scrollTop - at) > 1) at = viewport.scrollTop;
        const rest = rangeOf() - at;
        at += rest * (1 - Math.exp(-Math.max(0, now - last) / EASE_MS));
        last = now;
        if (rest <= 1) viewport.scrollTop = viewport.scrollHeight;
        else {
          viewport.scrollTop = at;
          easing = requestAnimationFrame(step);
        }
        report();
      };
      easing = requestAnimationFrame(step);
    };
    // The card that asks the reader is on (`data-under-pointer`, which `ComposerDock` reads too), and
    // where its foot stood in the thread after the last resize: its buttons are there, so a card that
    // grows itself grows upwards.
    let held: HTMLElement | null = null;
    let foot = 0;
    let leaving: number | undefined;
    const footOf = (card: HTMLElement) =>
      card.getBoundingClientRect().bottom + viewport.scrollTop;
    const letGo = () => {
      window.clearTimeout(leaving);
      delete held?.dataset.underPointer;
      held = null;
    };
    letGoOfCard.current = letGo;
    /** Keeps the held card where it is on the screen; false when there is none. */
    const keepCard = () => {
      if (!held?.isConnected || !held.matches("[data-keeps-place]")) {
        letGo();
        return false;
      }
      stopEasing();
      viewport.scrollTop += footOf(held) - foot;
      foot = footOf(held);
      // Ours, not the reader's own move up.
      lastTop = viewport.scrollTop;
      return true;
    };
    // A pointer that moves, not one that rests where a card arrives: that reader isn't aiming at it.
    const onPointerMove = (event: Event) => {
      const card = (event.target as Element | null)?.closest?.<HTMLElement>(
        "[data-keeps-place]",
      );
      if (!card || card === held) return;
      letGo();
      // A slide on its way ends now, before the press; under a finger it stops where it is.
      if (easing && pinned.current && event.type === "pointermove")
        viewport.scrollTop = viewport.scrollHeight;
      stopEasing();
      held = card;
      held.dataset.underPointer = "";
      foot = footOf(card);
    };
    // Still on it: moving between its parts leaves one and enters the next, and so does a card that
    // grows under a pointer at rest.
    const onPointerOver = (event: Event) => {
      if (held?.contains(event.target as Node)) window.clearTimeout(leaving);
    };
    // A finger that is lifted leaves too. An open menu of the card stands outside it, and keeps it.
    const onPointerOut = () => {
      if (!held) return;
      window.clearTimeout(leaving);
      leaving = window.setTimeout(() => {
        if (held?.querySelector('[aria-haspopup][aria-expanded="true"]'))
          return onPointerOut();
        letGo();
        if (pinned.current) toBottom();
        report();
      }, LEAVE_MS);
    };
    const release = () => {
      // Only a pinned view has something to let go of; a reader already up stays where they are.
      if (!pinned.current || viewport.scrollTop <= 0) return;
      pinned.current = false;
      gesture = { top: viewport.scrollTop, at: performance.now() };
      setAnchoring();
    };
    const onScroll = () => {
      const top = viewport.scrollTop;
      if (top > lastTop && isAtScrollBottom(viewport, threshold))
        pinned.current = true;
      else if (top < lastTop && !isAtScrollBottom(viewport, 1))
        pinned.current = false;
      if (top !== lastTop) gesture = null;
      lastTop = top;
      report();
    };
    // The reader opened or closed something: what grows is theirs to read, so the view stays put.
    // Anchoring would keep a node below the opened part in place and so push the opened text up out
    // of view (measured: a Show more near the bottom moved the view ~100px a frame later).
    let unhold: number | undefined;
    const onPress = (event: Event) => {
      const target = event.target as Element | null;
      const opener = target?.closest?.("[aria-expanded],[aria-controls]");
      // A held card's menu opens over the thread: nothing in it grows.
      if (!opener || opener.matches("[data-under-pointer] [aria-haspopup]"))
        return;
      heldUntil = performance.now() + OPEN_HOLD_MS;
      stopEasing();
      setAnchoring();
      window.clearTimeout(unhold);
      unhold = window.setTimeout(() => {
        heldUntil = 0;
        setAnchoring();
      }, OPEN_HOLD_MS);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") onPress(event);
    };
    // An upward gesture lets go before its scroll lands, so a resize in between can't undo it.
    const onWheel = (event: WheelEvent) => {
      // ⌘/Ctrl-wheel is a zoom, not a scroll.
      if (event.deltaY < 0 && !event.ctrlKey && !event.metaKey) release();
    };
    const onTouchStart = (event: TouchEvent) => {
      touchY =
        event.touches.length === 1 ? (event.touches[0]?.clientY ?? null) : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y =
        event.touches.length === 1 ? event.touches[0]?.clientY : undefined;
      if (y === undefined) return;
      // A finger moving down drags the content down: the view goes up.
      if (touchY !== null && y > touchY) release();
      touchY = y;
    };
    const onResize = () => {
      const range = rangeOf();
      const shrank = range < lastRange;
      const grew = range > lastRange;
      lastRange = range;
      if (performance.now() < heldUntil) {
        // A held card is off the end already: only what opened in it lets go.
        if (!held || grew)
          pinned.current = isAtScrollBottom(viewport, threshold);
        if (held) foot = footOf(held);
        report();
        return;
      }
      if (
        !pinned.current &&
        gesture &&
        viewport.scrollTop === gesture.top &&
        performance.now() - gesture.at > GESTURE_SETTLE_MS
      ) {
        pinned.current = true;
        gesture = null;
      }
      // The end came to the reader: there is nothing below left to move down to. The browser moved
      // the view up with it and tells of that a frame later, when the thread may have grown again:
      // noted here, it isn't taken for the reader's own move.
      if (shrank && isAtScrollBottom(viewport, 1)) {
        pinned.current = true;
        lastTop = viewport.scrollTop;
      }
      if (pinned.current && !keepCard()) toBottom();
      if (held) foot = footOf(held);
      report();
    };
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(onResize);
    // A keyboard changes the window, and the room the page keeps for it a frame later.
    let resized = 0;
    const onWindow = () => {
      onResize();
      cancelAnimationFrame(resized);
      resized = requestAnimationFrame(onResize);
    };
    window.addEventListener("resize", onWindow);
    window.visualViewport?.addEventListener("resize", onWindow);
    observer?.observe(viewport);
    // What holds the messages too, padding and all: a composer that opens over the page takes its
    // room there, and the messages keep their size.
    for (
      let box: HTMLElement | null = content;
      box && box !== viewport;
      box = box.parentElement
    )
      observer?.observe(box, { box: "border-box" });
    events.addEventListener("scroll", onScroll, { passive: true });
    events.addEventListener("wheel", onWheel as EventListener, {
      passive: true,
    });
    events.addEventListener("touchstart", onTouchStart as EventListener, {
      passive: true,
    });
    events.addEventListener("touchmove", onTouchMove as EventListener, {
      passive: true,
    });
    content?.addEventListener("click", onPress, { capture: true });
    content?.addEventListener("keydown", onKey, { capture: true });
    content?.addEventListener("pointermove", onPointerMove);
    content?.addEventListener("pointerdown", onPointerMove);
    content?.addEventListener("pointerover", onPointerOver);
    content?.addEventListener("pointerout", onPointerOut);
    return () => {
      window.clearTimeout(unhold);
      letGo();
      stopEasing();
      cancelAnimationFrame(resized);
      window.removeEventListener("resize", onWindow);
      window.visualViewport?.removeEventListener("resize", onWindow);
      viewport.style.overflowAnchor = anchoring;
      observer?.disconnect();
      events.removeEventListener("scroll", onScroll);
      events.removeEventListener("wheel", onWheel as EventListener);
      events.removeEventListener("touchstart", onTouchStart as EventListener);
      events.removeEventListener("touchmove", onTouchMove as EventListener);
      content?.removeEventListener("click", onPress, { capture: true });
      content?.removeEventListener("keydown", onKey, { capture: true });
      content?.removeEventListener("pointermove", onPointerMove);
      content?.removeEventListener("pointerdown", onPointerMove);
      content?.removeEventListener("pointerover", onPointerOver);
      content?.removeEventListener("pointerout", onPointerOut);
    };
  }, [viewport, content, threshold, scroller, reducedMotion]);

  // The reader acted (sent): their newest line shows, wherever they had scrolled.
  React.useLayoutEffect(() => {
    if (!viewport) return;
    letGoOfCard.current?.();
    pinned.current = true;
    viewport.scrollTop = viewport.scrollHeight;
    setAtBottom(true);
  }, [follow, viewport]);

  const scrollToBottom = React.useCallback(
    ({ behavior = "auto" }: { behavior?: ScrollBehavior } = {}) => {
      if (!viewport) return;
      letGoOfCard.current?.();
      pinned.current = true;
      viewport.scrollTo({
        top: viewport.scrollHeight,
        behavior: reducedMotion ? "auto" : behavior,
      });
    },
    [viewport, reducedMotion],
  );

  return {
    attachViewport: setViewport,
    attachContent: setContent,
    scrollToBottom,
    atBottom,
    scrollElement: viewport,
  };
}
