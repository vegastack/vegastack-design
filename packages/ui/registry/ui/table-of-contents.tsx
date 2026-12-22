// @vegastack table-of-contents@0.186.0 sha256-VKB7GllGsSDEuLV8zPx9ec0OpOmKQyoNUmh84cV4Bcw=

"use client";

import * as React from "react";
import { ListTree } from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useRovingFocus } from "@/components/ui/use-roving-focus";
import { usePrefersReducedMotion } from "@/components/ui/use-media-query";

/* ---
`TableOfContents` — the "On this page" outline for a long document, adapted from the page outline
the reference platform ships (an activation-line scroll spy and a rail of ticks that opens into a
labelled panel), rebuilt on this system's parts:

- The spy is NOT an IntersectionObserver. On every scroll (rAF-throttled, passive, captured on
  `window` so a nested scroller counts too) the active heading is the LAST one whose top is at or
  above an activation line `min(180px, 28% of the viewport)` below the scroll container's top edge;
  when the container is scrolled to its bottom the last heading is forced active, which is what
  makes a short closing section ever light up. It is exported as `useActiveHeading` for hosts that
  draw their own outline.
- The rail is a column of short dashes (a button naming the outline) that opens a floating panel
  of the headings on hover, keyboard focus or a tap, over the page and never beside it — so it
  takes no room and moves nothing. Its motion is plain `transition-*` utilities, which the global
  reduced-motion reset in base.css neutralises — no animation engine. The panel fades in whole,
  so no border ever changes colour (FOC-14).
- The keyboard model is `useRovingFocus`: the list is one tab stop, ↑/↓/Home/End move, Enter or Space
  navigates. Items are real `<a href="#id">` links, so copy-link and middle-click keep working; a
  plain click is intercepted and handed to `onNavigate`.
--- */

/** One heading in the outline — the same shape as `TextEdit`'s `TextEditOutlineItem`. */
export interface TableOfContentsItem {
  /** The heading element's `id` — `TextEdit` (`onOutlineChange`) and `MarkdownView` (`headingIds`) set it. */
  id: string;
  /** The heading level, `1` for `#`/`h1`. Indentation is relative to the shallowest level shown. */
  level: number;
  /** The heading's text. */
  text: string;
  /**
   * The heading's block id (`TextEdit`'s `blockId`, `MarkdownView`'s `anchorId`): the scroll spy
   * finds the heading by its `data-blockid` or `data-anchor-id` when no element has `id` — a shared
   * document's editor names its headings by block only.
   */
  blockId?: string;
}

/** The two looks: an always-labelled list, or a rail of dashes that opens into the list. */
export type TableOfContentsVariant = "list" | "rail";

/** The edge a rail sits on, and its open panel is anchored to. */
export type TableOfContentsSide = "start" | "end";

/** Options for `useActiveHeading`. */
export interface UseActiveHeadingOptions {
  /**
   * The element that scrolls the headings. Omit it to use the first heading's nearest scrolling
   * ancestor (an app shell's `main`, say), or the window when nothing between it and the page
   * scrolls.
   * @default undefined (the nearest scroller)
   */
  container?: React.RefObject<HTMLElement | null>;
  /**
   * The activation line, in px below the top edge of the container's visible box. A heading at or
   * above the line has been reached. Set it to your sticky header's height plus a little.
   * @default Math.min(180, 28% of the container's visible height)
   */
  offset?: number;
  /**
   * Each id's block id, by id: a heading no element carries the id of is found by its
   * `data-blockid` or `data-anchor-id` instead.
   * @default undefined
   */
  blockIds?: ReadonlyMap<string, string>;
}

/** The activation line's cap, in px, and its share of the viewport — the reference's values. */
const ACTIVATION_MAX = 180;
const ACTIVATION_RATIO = 0.28;
/**
 * How long a pointer rests on the rail before it opens, and the grace it has off the rail and
 * panel before the panel closes (a diagonal path to a far heading crosses the page briefly).
 */
const RAIL_OPEN_DELAY = 200;
const RAIL_CLOSE_DELAY = 300;
const ID_SEPARATOR = "\u0000";

/** The closest ancestor that scrolls vertically and has something to scroll; `null` for the page. */
function nearestScroller(element: HTMLElement): HTMLElement | null {
  const page = document.scrollingElement ?? document.documentElement;
  for (
    let parent = element.parentElement;
    parent && parent !== page && parent !== document.body;
    parent = parent.parentElement
  ) {
    if (
      /(auto|scroll|overlay)/.test(getComputedStyle(parent).overflowY) &&
      parent.scrollHeight - parent.clientHeight > 1
    )
      return parent;
  }
  return null;
}

/** The heading element for `id`: by `id`, else by its block id. */
function headingElement(
  id: string,
  blockIds: ReadonlyMap<string, string> | undefined,
): HTMLElement | null {
  const byId = document.getElementById(id);
  if (byId) return byId;
  const block = blockIds?.get(id);
  if (!block) return null;
  const value = CSS.escape(block);
  return document.querySelector<HTMLElement>(
    `[data-blockid="${value}"],[data-anchor-id="${value}"]`,
  );
}

/** The heading `ids` has reached, per the activation-line rule — `null` when none is in the DOM. */
function computeActiveHeading(
  ids: readonly string[],
  container: HTMLElement | null,
  offset: number | undefined,
  blockIds?: ReadonlyMap<string, string>,
): string | null {
  const headings = ids
    .map((id) => {
      const element = headingElement(id, blockIds);
      return element ? { id, element } : null;
    })
    .filter(
      (heading): heading is { id: string; element: HTMLElement } =>
        heading !== null && heading.element.getClientRects().length > 0,
    );
  const last = headings[headings.length - 1];
  if (!last) return null;

  const own = container ?? nearestScroller(headings[0]!.element);
  const scroller = own ?? document.scrollingElement ?? document.documentElement;
  const viewportTop = own ? own.getBoundingClientRect().top : 0;
  const viewportHeight = own ? own.clientHeight : window.innerHeight;
  // "At the bottom" allows 2px of rounding, so only a scroller with more than that to scroll is
  // scrollable here: one that overflows by 2px reads as at its bottom at its top, and marked its
  // last heading as the one being read before anything was scrolled.
  const scrollable = scroller.scrollHeight - scroller.clientHeight > 2;
  const atBottom =
    Math.ceil(scroller.scrollTop + scroller.clientHeight) >=
    scroller.scrollHeight - 2;
  if (scrollable && atBottom) return last.id;

  const line =
    viewportTop +
    (offset ?? Math.min(ACTIVATION_MAX, viewportHeight * ACTIVATION_RATIO));
  let active = headings[0]!.id;
  for (const heading of headings) {
    if (heading.element.getBoundingClientRect().top <= line)
      active = heading.id;
  }
  return active;
}

/**
 * `useActiveHeading` — the scroll spy `TableOfContents` runs, for hosts that draw their own
 * outline. Returns the id of the LAST heading whose top is at or above the activation line
 * (`offset`, by default `min(180px, 28%)` of the container's visible height below its top edge),
 * the first heading before any is reached, and the last heading once the container is scrolled to
 * its bottom. Headings are found with `document.getElementById` (or by `blockIds`); the container defaults to the
 * first heading's nearest scrolling ancestor, else the window. Scroll is listened to on `window`
 * in the capture phase, so a nested scroller counts, and throttled to one read per frame;
 * it re-reads when `ids` change and on resize.
 *
 * @example
 * const activeId = useActiveHeading(outline.map((item) => item.id), { container: scrollerRef });
 */
export function useActiveHeading(
  ids: readonly string[],
  { container, offset, blockIds }: UseActiveHeadingOptions = {},
): string | null {
  const [active, setActive] = React.useState<string | null>(null);
  // One string, so a new array with the same ids does not restart the listeners.
  const key = ids.join(ID_SEPARATOR);

  React.useEffect(() => {
    const list = key ? key.split(ID_SEPARATOR) : [];
    if (list.length === 0) {
      setActive(null);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const next = computeActiveHeading(
        list,
        container?.current ?? null,
        offset,
        blockIds,
      );
      setActive((current) => (current === next ? current : next));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    // Headings can land a frame after their outline (an editor mounting its document).
    schedule();
    window.addEventListener("scroll", schedule, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, [key, container, offset, blockIds]);

  return active;
}

/** Props for `TableOfContents`. */
export interface TableOfContentsProps extends Omit<
  React.ComponentPropsWithRef<"nav">,
  "children"
> {
  /** The headings, in document order — `TextEdit`'s `onOutlineChange` items as they come. */
  items: readonly TableOfContentsItem[];
  /**
   * Called when an item is chosen — a click, or Enter/Space on the focused item. Scroll there
   * yourself (`handle.scrollToHeading(id)`). When omitted, the heading `document.getElementById(id)`
   * is scrolled to the top of its scroller — smoothly, or instantly under reduced motion; give it a
   * `scroll-margin-top` to clear a sticky header. Modified clicks (new tab, copy link) are left to
   * the browser.
   * @default undefined
   */
  onNavigate?: (id: string) => void;
  /**
   * The active heading, controlled. Omit it and the built-in scroll spy decides; `null` marks
   * none.
   * @default undefined
   */
  activeId?: string | null;
  /**
   * Called with the heading the scroll spy has reached, whenever that changes — pair it with
   * `activeId` to control the active item.
   * @default undefined
   */
  onActiveIdChange?: (id: string | null) => void;
  /**
   * The element that scrolls the headings, for the scroll spy. Omit it to use the first heading's
   * nearest scrolling ancestor, or the window when the page itself scrolls.
   * @default undefined (the nearest scroller)
   */
  scrollContainer?: React.RefObject<HTMLElement | null>;
  /**
   * `list` is an always-labelled, indented list. `rail` is a slim column of short dashes, one per
   * heading (shorter by level, the reached one in the foreground ink and thicker) that opens a
   * floating panel of the headings on hover, keyboard focus or a tap; Escape closes it.
   * @default "list"
   */
  variant?: TableOfContentsVariant;
  /**
   * A rail only: the edge it sits on, which its panel opens from — `end` for a rail at the page's
   * inline-end edge (`DocumentLayoutContents`), `start` for one before the text.
   * @default "start"
   */
  side?: TableOfContentsSide;
  /**
   * Stick to the top of the scroller, at `--table-of-contents-top` (zero by default; set it through
   * `className`, e.g. `[--table-of-contents-top:--spacing(14)]` for a 56px header), and scroll
   * within `100dvh` minus that offset.
   * @default true
   */
  sticky?: boolean;
  /**
   * The shallowest heading level shown.
   * @default 1
   */
  minLevel?: number;
  /**
   * The deepest heading level shown.
   * @default 3
   */
  maxLevel?: number;
  /**
   * The navigation's accessible name and its visible title (the list's heading, the rail's open
   * panel, the sheet's title).
   * @default "On this page"
   */
  label?: string;
  /**
   * Show the outline in a `Sheet` (side left) opened by this element instead of inline — for
   * narrow screens. Choosing an item closes the sheet, then calls `onNavigate`. `variant` and
   * `sticky` do not apply; `ref` and `className` reach the list's `nav` inside the sheet.
   * @default undefined
   */
  trigger?: React.ReactElement;
  /**
   * Show the outline in the `Sheet`, opened and closed by the host — for an "On this page" item in
   * a menu, with no trigger of its own. Pair it with `onOpenChange`.
   * @default undefined
   */
  open?: boolean;
  /**
   * Called when the sheet opens or closes (`trigger` or `open`).
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
}

// The offset is declared here, at zero, so an unset one is a decision rather than a dropped
// declaration; a host's `className` spelling of the same property wins through `cn`.
const STICKY =
  "sticky top-(--table-of-contents-top) self-start [--table-of-contents-top:--spacing(0)]";
const STICKY_MAX_HEIGHT = "max-h-[calc(100dvh-var(--table-of-contents-top))]";

/**
 * `TableOfContents` — the "On this page" outline of a long document: links to its headings, the
 * one the reader has reached marked (`aria-current="location"`, a bar or a thicker tick, and
 * weight — never colour alone). A `list`, a `rail` of dashes that opens a floating panel on hover,
 * focus or a tap, or — with `trigger` or `open` — a left `Sheet` for narrow screens. Renders
 * nothing when no heading is in range.
 *
 * Wide and narrow are two instances the host shows by breakpoint: the rail in
 * `DocumentLayoutContents` (hidden below its M tier), the sheet from a menu item below it.
 *
 * @example
 * <TableOfContents
 *   variant="rail"
 *   side="end"
 *   items={outline}
 *   onNavigate={(id) => handle.current?.scrollToHeading(id)}
 * />
 */
export function TableOfContents({
  items,
  minLevel = 1,
  maxLevel = 3,
  trigger,
  open,
  onOpenChange,
  label = "On this page",
  onNavigate,
  ...props
}: TableOfContentsProps) {
  const shown = React.useMemo(
    () =>
      items.filter((item) => item.level >= minLevel && item.level <= maxLevel),
    [items, minLevel, maxLevel],
  );
  const reducedMotion = usePrefersReducedMotion();
  const navigate = React.useCallback(
    (id: string) => {
      if (onNavigate) {
        onNavigate(id);
        return;
      }
      document.getElementById(id)?.scrollIntoView({
        block: "start",
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [onNavigate, reducedMotion],
  );

  if (shown.length === 0) return null;
  if (trigger || open !== undefined)
    return (
      <TableOfContentsSheet
        {...props}
        items={shown}
        label={label}
        trigger={trigger}
        open={open}
        onOpenChange={onOpenChange}
        navigate={navigate}
      />
    );
  return (
    <TableOfContentsNav
      {...props}
      items={shown}
      label={label}
      navigate={navigate}
    />
  );
}

interface TableOfContentsNavProps extends Omit<
  TableOfContentsProps,
  | "trigger"
  | "open"
  | "onOpenChange"
  | "minLevel"
  | "maxLevel"
  | "onNavigate"
  | "label"
> {
  label: string;
  navigate: (id: string) => void;
  /** The sheet names the list with its own title. */
  showTitle?: boolean;
}

function TableOfContentsNav({
  items,
  navigate,
  activeId: activeIdProp,
  onActiveIdChange,
  scrollContainer,
  variant = "list",
  side = "start",
  sticky = true,
  label,
  showTitle = true,
  className,
  ...props
}: TableOfContentsNavProps) {
  const titleId = React.useId();
  const panelId = React.useId();
  const listRef = React.useRef<HTMLOListElement>(null);
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const rail = variant === "rail";

  const ids = React.useMemo(() => items.map((item) => item.id), [items]);
  // One string, so new items with the same block ids keep the spy's listeners.
  const blockKey = items
    .map((item) => `${item.id}\u0000${item.blockId ?? ""}`)
    .join("\u0001");
  const blockIds = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of blockKey.split("\u0001")) {
      const [id, block] = entry.split("\u0000");
      if (id && block) map.set(id, block);
    }
    return map.size > 0 ? map : undefined;
  }, [blockKey]);
  const spied = useActiveHeading(ids, {
    container: scrollContainer,
    blockIds,
  });
  const reported = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (spied === reported.current) return;
    reported.current = spied;
    onActiveIdChange?.(spied);
  }, [spied, onActiveIdChange]);
  const activeId = activeIdProp !== undefined ? activeIdProp : spied;
  const activeIndex = items.findIndex((item) => item.id === activeId);

  const listNav = useRovingFocus({
    orientation: "both",
    count: items.length,
    defaultActiveIndex: Math.max(activeIndex, 0),
  });
  const { setActiveIndex } = listNav;
  // Tabbing in lands on the active heading: keep the roving stop on it while focus is elsewhere.
  React.useEffect(() => {
    if (activeIndex < 0) return;
    if (listRef.current?.contains(document.activeElement)) return;
    setActiveIndex(activeIndex);
  }, [activeIndex, setActiveIndex]);

  // Keep the active item in view when the outline itself scrolls — without scrolling the page.
  React.useEffect(() => {
    const scroller = rail
      ? scrollerRef.current
      : listRef.current?.parentElement;
    const link = listRef.current?.querySelector<HTMLElement>(
      '[data-slot="table-of-contents-link"][data-active]',
    );
    if (!scroller || !link || scroller.scrollHeight <= scroller.clientHeight)
      return;
    const box = scroller.getBoundingClientRect();
    const target = link.getBoundingClientRect();
    if (target.top < box.top) scroller.scrollTop -= box.top - target.top;
    else if (target.bottom > box.bottom)
      scroller.scrollTop += target.bottom - box.bottom;
  }, [activeId, rail]);

  const [expanded, setExpanded] = React.useState(false);
  const navRef = React.useRef<HTMLElement | null>(null);
  const { ref: refProp, ...navProps } = props;
  const navRefs = React.useMemo(
    () => mergeRefs<HTMLElement>(navRef, refProp),
    [refProp],
  );
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  // Escape hands focus back to the trigger; that focus must not open the panel again.
  const quiet = React.useRef(false);
  const openTimer = React.useRef<number | null>(null);
  const closeTimer = React.useRef<number | null>(null);
  const clearTimers = React.useCallback(() => {
    for (const timer of [openTimer, closeTimer]) {
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);
  React.useEffect(() => clearTimers, [clearTimers]);
  const later = (
    timer: React.RefObject<number | null>,
    delay: number,
    next: boolean,
  ) => {
    clearTimers();
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setExpanded(next);
    }, delay);
  };
  const keyboardFocusWithin = (element: HTMLElement) => {
    const focused = element.ownerDocument.activeElement;
    if (!focused || !element.contains(focused)) return false;
    try {
      return focused.matches(":focus-visible");
    } catch {
      return true;
    }
  };
  const close = React.useCallback(() => {
    clearTimers();
    setExpanded(false);
  }, [clearTimers]);
  // A tap opened it (no hover to leave): a press anywhere else closes it.
  React.useEffect(() => {
    if (!rail || !expanded) return;
    const onDown = (event: PointerEvent) => {
      if (navRef.current?.contains(event.target as Node)) return;
      close();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [rail, expanded, close]);

  const choose = (id: string) => {
    if (rail) {
      // The panel turns inert as it closes: focus inside it goes back to the rail, not the page.
      if (navRef.current?.contains(document.activeElement)) {
        quiet.current = true;
        triggerRef.current?.focus({ preventScroll: true });
      }
      close();
    }
    navigate(id);
  };
  const focusActive = () => {
    requestAnimationFrame(() => {
      const links = listRef.current?.querySelectorAll<HTMLElement>(
        '[data-slot="table-of-contents-link"]',
      );
      links?.[Math.max(activeIndex, 0)]?.focus();
    });
  };

  const depthBase = Math.min(...items.map((item) => item.level));
  const list = (
    <ol
      ref={listRef}
      data-slot="table-of-contents-list"
      onKeyDown={listNav.handleKeyDown}
      className={cn("flex flex-col", !rail && "border-s border-border")}
    >
      {items.map((item, index) => {
        const active = item.id === activeId;
        const depth = item.level - depthBase;
        return (
          <li
            key={item.id}
            data-slot="table-of-contents-item"
            data-level={item.level}
            data-active={active ? "" : undefined}
            style={
              { "--table-of-contents-depth": depth } as React.CSSProperties
            }
          >
            <a
              href={`#${item.id}`}
              {...listNav.getItemProps(index)}
              data-slot="table-of-contents-link"
              data-active={active ? "" : undefined}
              aria-current={active ? "location" : undefined}
              onClick={(event) => {
                if (
                  event.defaultPrevented ||
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                choose(item.id);
              }}
              onKeyDown={(event) => {
                if (event.key !== " ") return;
                event.preventDefault();
                choose(item.id);
              }}
              className={rail ? PANEL_LINK : LIST_LINK}
            >
              <span
                data-slot="table-of-contents-label"
                // Two lines before it is cut: most headings then say what they say.
                className="line-clamp-2 min-w-0 wrap-break-word"
              >
                {item.text}
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );

  const title = showTitle ? (
    <p
      id={titleId}
      data-slot="table-of-contents-title"
      className={cn(
        "flex min-w-0 items-center gap-2 text-xs font-medium text-muted-foreground",
        rail ? "h-7 px-2" : "pb-1",
      )}
    >
      <ListTree aria-hidden className="size-3.5 shrink-0" />
      <span className="min-w-0 truncate">{label}</span>
    </p>
  ) : null;
  const naming = showTitle
    ? { "aria-labelledby": titleId }
    : { "aria-label": label };

  if (!rail)
    return (
      <nav
        {...naming}
        data-slot="table-of-contents"
        data-variant="list"
        className={cn(
          "flex min-w-0 flex-col gap-2",
          sticky && [
            STICKY,
            STICKY_MAX_HEIGHT,
            // `sticky` names the scroller's position (BRD-SCR); `relative` here would replace it.
            "sticky overflow-y-auto overscroll-contain",
          ],
          className,
        )}
        {...props}
      >
        {title}
        {list}
      </nav>
    );

  return (
    <nav
      ref={navRefs}
      aria-label={label}
      data-slot="table-of-contents"
      data-variant="rail"
      data-side={side}
      data-expanded={expanded ? "" : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        if (expanded) clearTimers();
        else later(openTimer, RAIL_OPEN_DELAY, true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "touch") return;
        // Focus inside (a click or a key opened it): it stays open until focus leaves, Escape
        // or a press elsewhere, so a focused link never turns inert under the caret.
        if (event.currentTarget.contains(document.activeElement)) return;
        later(closeTimer, RAIL_CLOSE_DELAY, false);
      }}
      onFocus={(event) => {
        if (quiet.current) {
          quiet.current = false;
          return;
        }
        if (!keyboardFocusWithin(event.currentTarget)) return;
        clearTimers();
        setExpanded(true);
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null))
          return;
        quiet.current = false;
        later(closeTimer, RAIL_CLOSE_DELAY, false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !expanded) return;
        event.stopPropagation();
        close();
        quiet.current = true;
        triggerRef.current?.focus();
      }}
      className={cn(
        // `z-20`: the open panel is an overlay, so it paints over the page's own positioned
        // content (the title, the editor), never under it.
        "group/table-of-contents relative z-20 flex w-6 shrink-0 flex-col",
        side === "end" ? "items-end" : "items-start",
        sticky && STICKY,
        className,
      )}
      {...navProps}
    >
      <Button
        variant="ghost"
        size="icon"
        ref={triggerRef}
        type="button"
        data-slot="table-of-contents-trigger"
        aria-label={label}
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => {
          clearTimers();
          setExpanded(true);
          focusActive();
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          clearTimers();
          setExpanded(true);
          focusActive();
        }}
        className={cn(
          RAIL_TRIGGER,
          side === "end" ? "items-end" : "items-start",
          sticky && STICKY_MAX_HEIGHT,
        )}
      >
        {items.map((item) => {
          const depth = item.level - depthBase;
          const active = item.id === activeId;
          return (
            <span
              key={item.id}
              aria-hidden
              data-slot="table-of-contents-tick"
              data-active={active ? "" : undefined}
              className="flex h-2.5 shrink-0 items-center"
            >
              <span
                className={cn(
                  "rounded-full transition-colors",
                  active
                    ? "h-[3px] bg-foreground"
                    : "h-0.5 bg-muted-foreground/35 group-hover/table-of-contents:bg-muted-foreground/60",
                  depth === 0 ? "w-4" : depth === 1 ? "w-3" : "w-2",
                )}
              />
            </span>
          );
        })}
      </Button>
      {/* The panel's frame: it starts at the rail's edge and pads the 4px gap, so a pointer on its
          way from the rail to the panel never leaves the outline (the hover bridge). */}
      <div
        data-slot="table-of-contents-panel-frame"
        className={cn(
          "pointer-events-none absolute top-0 group-data-expanded/table-of-contents:pointer-events-auto",
          side === "end" ? "end-full pe-1" : "start-full ps-1",
        )}
      >
        <div
          id={panelId}
          ref={scrollerRef}
          data-slot="table-of-contents-panel"
          inert={!expanded}
          className={cn(
            RAIL_PANEL,
            // Beside the rail, never over it: the rail and its focus cue stay in view.
            side === "end"
              ? "origin-top-right rtl:origin-top-left"
              : "origin-top-left rtl:origin-top-right",
            sticky
              ? "max-h-[min(32rem,calc(100dvh-var(--table-of-contents-top)-2rem))]"
              : "max-h-[min(32rem,calc(100dvh-8rem))]",
          )}
        >
          {title}
          {list}
        </div>
      </div>
    </nav>
  );
}

// A row is 28px tall in the list and the rail's panel and at least 24px wide, so the link itself
// is the ≥24px target (WCAG 2.5.8) with room around it, and needs no invisible hit area.
const LIST_LINK =
  "group/table-of-contents-link relative -ms-px flex min-h-7 items-center rounded-item py-1 ps-[calc(--spacing(3)+var(--table-of-contents-depth,0)*--spacing(3))] pe-2 text-sm text-muted-foreground transition-colors before:absolute before:inset-y-1 before:start-0 before:w-0.5 before:rounded-full before:bg-foreground before:opacity-0 before:content-[''] hover:text-foreground data-active:font-medium data-active:text-foreground data-active:before:opacity-100";
const PANEL_LINK =
  "relative flex min-h-7 items-center rounded-item py-1 ps-[calc(--spacing(2)+var(--table-of-contents-depth,0)*--spacing(3))] pe-2 text-sm text-muted-foreground transition-colors state-layer hover:text-foreground focus-visible:text-foreground data-active:font-medium data-active:text-foreground before:absolute before:inset-y-1.5 before:start-0.5 before:w-0.5 before:rounded-full before:bg-foreground before:opacity-0 before:content-[''] data-active:before:opacity-100";
// The rail: a column of 10px rows, each holding one dash — 18 headings are 180px tall. A ghost
// `Button` reshaped into the column (base.css paints its focus cue); on touch its hit area
// reaches 44px wide.
const RAIL_TRIGGER =
  "h-auto w-6 flex-col justify-start gap-0 overflow-hidden rounded-item px-1 py-1.5 hover:not-focus-visible:bg-none active:translate-y-0 pointer-coarse:after:-inset-x-2.5 pointer-coarse:after:inset-y-0";
// The panel floats over the page beside the rail, from its top corner (its frame places it);
// closed, it is transparent and inert. Long outlines scroll inside it.
const RAIL_PANEL =
  "relative pointer-events-none flex w-64 max-w-[calc(100vw-2rem)] scale-95 flex-col gap-0.5 overflow-x-hidden overflow-y-auto overscroll-contain rounded-card border border-popover-border surface-popup bg-popover p-1.25 text-popover-foreground opacity-0 shadow-md transition-[opacity,scale] duration-quick ease-enter group-data-expanded/table-of-contents:pointer-events-auto group-data-expanded/table-of-contents:scale-100 group-data-expanded/table-of-contents:opacity-100";

interface TableOfContentsSheetProps extends Omit<
  TableOfContentsProps,
  "minLevel" | "maxLevel" | "onNavigate" | "label"
> {
  label: string;
  navigate: (id: string) => void;
}

function TableOfContentsSheet({
  trigger,
  open: openProp,
  onOpenChange,
  label,
  navigate,
  variant: _variant,
  side: _side,
  sticky: _sticky,
  ...props
}: TableOfContentsSheetProps) {
  const [openState, setOpenState] = React.useState(false);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  // Navigate once the sheet has closed: a modal sheet locks the page's scroll while it is open.
  const pending = React.useRef<string | null>(null);
  return (
    <Drawer
      swipeDirection="left"
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={(next) => {
        if (next || pending.current === null) return;
        const id = pending.current;
        pending.current = null;
        navigate(id);
      }}
    >
      {trigger ? <DrawerTrigger render={trigger} /> : null}
      <DrawerContent size="sm">
        <DrawerHeader>
          <DrawerTitle>{label}</DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="pb-4">
          <TableOfContentsNav
            {...props}
            variant="list"
            sticky={false}
            label={label}
            showTitle={false}
            navigate={(id) => {
              pending.current = id;
              setOpen(false);
            }}
          />
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
