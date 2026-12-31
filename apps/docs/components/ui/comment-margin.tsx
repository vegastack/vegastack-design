// @vegastack comment-margin@0.235.0 sha256-m6X47Wxt+V2JAjeJV7gMt9u4ulsJAVirHPSW/2+q+xY=

"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn, FLOATING } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";

/* ------------------------------------------------------------------------------------------------
 * CommentMargin — comment cards beside the text they are about (Google Docs style)
 * ----------------------------------------------------------------------------------------------*/

/** One card in the margin: where it wants to sit, and what it shows. */
export interface CommentMarginItem {
  /** Stable id — the annotation / thread id. */
  id: string;
  /**
   * The desired top edge in px, in the margin's own coordinates — `TextEdit`'s
   * `onAnnotationsLayout` `top` when the margin's top lines up with the editor root's. `null`
   * (orphaned) is not rendered: list those threads elsewhere.
   */
  top: number | null;
  /** The card — a `CommentThread`, usually. */
  node: React.ReactNode;
}

/** Props for `CommentMargin`. */
export interface CommentMarginProps {
  /** The cards, each with its desired top. */
  items: readonly CommentMarginItem[];
  /**
   * The space kept between two cards, in px.
   * @default 12
   */
  gap?: number;
  /**
   * The active card sits level with its text: earlier cards move up to make room for it.
   * @default null
   */
  activeId?: string | null;
  /**
   * Show each card's quote (`CommentThread`'s quoted words). `false` hides it — a card beside its
   * own highlight need not repeat it (the discussion rail and the sheet keep it) — and drops a
   * header left empty without it, so the card starts at its first comment.
   * @default true
   */
  quote?: boolean;
  /** Classes for the margin column. @default undefined */
  className?: string;
}

/**
 * The tops the cards take: in order of their desired tops, each as high as it wants but never
 * over the one before it. With an active card, that card takes exactly its desired top, the
 * cards before it move up out of its way and the ones after it follow it down.
 */
export function layoutCommentMargin(
  items: readonly { id: string; top: number; height: number }[],
  gap: number,
  activeId: string | null,
): Map<string, number> {
  const sorted = [...items].sort((a, b) => a.top - b.top);
  const tops = sorted.map((item) => item.top);
  for (let i = 1; i < sorted.length; i++)
    tops[i] = Math.max(tops[i]!, tops[i - 1]! + sorted[i - 1]!.height + gap);
  const active = sorted.findIndex((item) => item.id === activeId);
  if (active !== -1 && tops[active]! !== sorted[active]!.top) {
    tops[active] = sorted[active]!.top;
    for (let i = active - 1; i >= 0; i--)
      tops[i] = Math.min(tops[i]!, tops[i + 1]! - gap - sorted[i]!.height);
    for (let i = active + 1; i < sorted.length; i++)
      tops[i] = Math.max(
        sorted[i]!.top,
        tops[i - 1]! + sorted[i - 1]!.height + gap,
      );
  }
  return new Map(sorted.map((item, index) => [item.id, tops[index]!]));
}

/**
 * `CommentMargin` — a column of comment cards laid beside the text they are about: each card sits
 * level with its highlight, pushed down just enough not to overlap the card above; the active
 * card sits exactly level with its text and the cards above it move up (Google Docs behaviour).
 * Heights are measured live, so a card that grows (a reply box opening) re-flows the rest.
 * Cards whose `top` is `null` (their text is gone) are not rendered. `quote={false}` hides each
 * card's quote, which sits right beside the highlight it repeats.
 *
 * @example
 * <CommentMargin activeId={activeId}
 *   items={layout.map((l) => ({ id: l.id, top: l.top, node: <CommentThread … /> }))} />
 */
export function CommentMargin({
  items,
  gap = 12,
  activeId = null,
  quote = true,
  className,
}: CommentMarginProps) {
  const [heights, setHeights] = React.useState<Record<string, number>>({});
  const nodes = React.useRef(new Map<string, HTMLElement>());
  const observer = React.useRef<ResizeObserver | null>(null);

  const measure = React.useCallback(() => {
    setHeights((previous) => {
      let changed = false;
      const next: Record<string, number> = {};
      for (const [id, node] of nodes.current) {
        next[id] = node.offsetHeight;
        if (previous[id] !== next[id]) changed = true;
      }
      if (Object.keys(previous).length !== Object.keys(next).length)
        changed = true;
      return changed ? next : previous;
    });
  }, []);

  React.useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    observer.current = new ResizeObserver(measure);
    for (const node of nodes.current.values()) observer.current.observe(node);
    return () => observer.current?.disconnect();
  }, [measure]);

  const register = React.useCallback(
    (id: string) => (node: HTMLDivElement | null) => {
      const previous = nodes.current.get(id);
      if (previous && previous !== node) observer.current?.unobserve(previous);
      if (node) {
        nodes.current.set(id, node);
        observer.current?.observe(node);
      } else nodes.current.delete(id);
    },
    [],
  );

  // Measure before paint whenever the set of cards changes.
  const ids = items
    .filter((item) => item.top !== null)
    .map((item) => item.id)
    .join("|");
  React.useLayoutEffect(measure, [ids, measure]);

  const placed = items.filter(
    (item): item is CommentMarginItem & { top: number } => item.top !== null,
  );
  const tops = layoutCommentMargin(
    placed.map((item) => ({
      id: item.id,
      top: item.top,
      height: heights[item.id] ?? 0,
    })),
    gap,
    activeId,
  );
  const bottom = placed.reduce(
    (max, item) =>
      Math.max(max, (tops.get(item.id) ?? 0) + (heights[item.id] ?? 0)),
    0,
  );

  return (
    <div
      data-slot="comment-margin"
      data-quote={quote ? undefined : "hidden"}
      className={cn(
        "relative min-w-0",
        // No quote beside the highlight it repeats; a thread header with nothing else to show
        // (no resolve or reopen control, no resolved line) goes with it.
        !quote &&
          "[&_[data-slot=comment-thread-quote]]:hidden [&_[data-slot=comment-thread-header]:not(:has([data-slot=comment-thread-resolved],button:not([data-slot=comment-thread-quote])))]:hidden",
        className,
      )}
      style={{ minHeight: bottom }}
    >
      {placed.map((item) => (
        <div
          key={item.id}
          ref={register(item.id)}
          data-slot="comment-margin-item"
          data-active={item.id === activeId ? "" : undefined}
          className="absolute inset-x-0 transition-[top] duration-quick ease-standard"
          style={{ top: tops.get(item.id) ?? item.top }}
        >
          {item.node}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * CommentPopover — the same thread beside a highlight, on screens too narrow for a margin
 * ----------------------------------------------------------------------------------------------*/

/**
 * Where a `CommentPopover` anchors, in viewport coordinates: a box, or a function read every time
 * it positions — for a spot that moves with the page (a moment on a media scrubber).
 */
export type CommentPopoverAnchor = DOMRect | (() => DOMRect);

/** Props for `CommentPopover`. */
export interface CommentPopoverProps {
  /**
   * The highlight's box in viewport coordinates (or a function returning it, read live) — the
   * popover anchors to it. `null` closes it.
   */
  anchorRect: CommentPopoverAnchor | null;
  /** Whether it shows. */
  open: boolean;
  /**
   * Called when it opens or closes (Escape, a click outside), with Base UI's change details: their
   * `reason` (`escape-key`, `outside-press`, …) and `cancel()`, which keeps it open — a host whose
   * anchor takes presses of its own (a media scrubber) keeps it open for those.
   */
  onOpenChange: (
    open: boolean,
    details: PopoverPrimitive.Root.ChangeEventDetails,
  ) => void;
  /** The content — a `CommentThread`, usually. */
  children: React.ReactNode;
  /**
   * Which side of the anchor it opens on: below a highlight in text, above a media scrubber, or
   * beside the text (`inline-end`, `inline-start`). Beside, it starts on the anchor's line and moves
   * up only as far as the window needs, so it never lies over the words; without room on either
   * side it opens below them. Take the text column's edges and the words' top and height as its `anchorRect`.
   * @default "bottom"
   */
  side?: "top" | "bottom" | "inline-end" | "inline-start";
  /**
   * `panel`: a card one keeps open while reading: 364px, 20px corners and a wide, soft shadow. It is
   * a column no taller than the window: under a `CommentPopoverHeader`, a `CommentThread
   * variant="panel"` scrolls its comments and keeps its reply box in sight.
   * @default "default"
   */
  variant?: "default" | "panel";
  /** The space between it and the anchor, in px. @default 6, or 12 with `arrow` */
  sideOffset?: number;
  /**
   * A 14px caret on the side facing the anchor, pointing at it, in the popover's own surface: for
   * a moment on a media scrubber, where the popover stands over the pins (CMT-6 v3).
   * @default false
   */
  arrow?: boolean;
  /** How it lines up with the anchor. @default "start" */
  align?: "start" | "center" | "end";
  /**
   * Where its portal goes. Pass the fullscreen element while one holds the anchor (a fullscreen
   * player paints only its own subtree).
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Its accessible name. @default "Comment" */
  label?: string;
  /**
   * The element the anchor sits in (a media player), so the popover follows it when one of its
   * scroll containers scrolls or it resizes, not only when the window does.
   * @default undefined
   */
  anchorElement?: Element | null;
  /** Classes for the popup. @default undefined */
  className?: string;
}

/**
 * `CommentPopover` — a comment thread in a popover anchored to its highlight, for widths where no
 * margin fits beside the text — or to a moment on a media scrubber (`side="top"`, `align="center"`):
 * a composer or a thread about that moment, right where it is. On touch-sized screens use a bottom `Drawer` instead. It draws
 * the floating surface every popover has, so a `CommentThread` in it gives up its own border, fill
 * and shadow; a `CommentComposer` keeps its border, its focus cue, and the popup draws none. Closing
 * may drop `anchorRect` and `children` with `open`: it keeps the last of each for its exit.
 *
 * @example
 * <CommentPopover open={!!active} onOpenChange={(open) => !open && setActive(null)}
 *   anchorRect={activeRect}>
 *   <CommentThread thread={activeThread} onReply={reply} />
 * </CommentPopover>
 */
export function CommentPopover({
  anchorRect,
  open,
  onOpenChange,
  children,
  side = "bottom",
  align = "start",
  variant = "default",
  arrow = false,
  sideOffset = arrow ? 12 : 6,
  container,
  label = "Comment",
  anchorElement,
  className,
}: CommentPopoverProps) {
  const themeScope = useInternalThemeScope();
  const live = open && anchorRect !== null;
  // A host may drop the rect and the content in the same render as `open`, but the popup stays for
  // its exit: it keeps the last of each, so it leaves where it was, whole, not as an empty box at
  // the viewport's corner.
  const rectRef = React.useRef(anchorRect);
  if (anchorRect) rectRef.current = anchorRect;
  const contentRef = React.useRef(children);
  if (live) contentRef.current = children;
  const anchor = React.useMemo(
    () => ({
      getBoundingClientRect: () => {
        const at = rectRef.current;
        return typeof at === "function"
          ? at()
          : (at ?? new DOMRect(0, 0, 0, 0));
      },
      contextElement: anchorElement ?? undefined,
    }),
    [anchorElement],
  );
  return (
    <PopoverPrimitive.Root
      open={live}
      onOpenChange={(next, details) => onOpenChange(next, details)}
    >
      <PopoverPrimitive.Portal container={container ?? undefined}>
        <PopoverPrimitive.Positioner
          anchor={anchor}
          side={side}
          align={align}
          sideOffset={sideOffset}
          // Beside the words: up along them as needed, never across.
          collisionAvoidance={
            side === "inline-end" || side === "inline-start"
              ? { side: "flip", align: "shift", fallbackAxisSide: "end" }
              : undefined
          }
          collisionPadding={FLOATING.collisionPadding}
          className={cn("isolate z-50", themeScope)}
        >
          <PopoverPrimitive.Popup
            data-slot="comment-popover"
            aria-label={label}
            className={cn(
              "z-50 w-80 max-w-[calc(100vw-1rem)] origin-(--transform-origin) outline-hidden data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98",
              // `PopoverContent`'s surface: a thread's card in the margin is see-through on purpose.
              "rounded-card border border-popover-border surface-popup bg-popover text-popover-foreground shadow-md",
              variant === "panel" &&
                "flex max-h-(--available-height) w-91 flex-col overflow-hidden rounded-bubble shadow-panel",
              // The caret stands outside the popup's edge: a panel clips an inner column instead.
              arrow && variant === "panel" && "overflow-visible",
              // One border, one fill, one shadow: the surface is the popup's, not the card's too.
              "[&_:is([data-slot=comment-thread],[data-slot=comment-thread-skeleton])]:border-0 [&_[data-slot=comment-thread]]:bg-transparent [&_[data-slot=comment-thread][data-active]]:shadow-none",
              // A composer alone: its box is its own border, and text entry's focus cue, so the
              // popup yields. Beside a thread the popup keeps it: the thread has no edge of its own.
              "[&:has([data-slot=comment-box][data-layout=card]):not(:has([data-slot=comment-thread]))]:border-0",
              // What sits around that box (a reply line, an error, a hint, the count) has no border
              // to sit in, so it keeps off the popup's edge.
              "[&_[data-slot=comment-composer]>:not([data-slot=comment-box])]:px-3 [&_[data-slot=comment-composer]>:first-child:not([data-slot=comment-box])]:pt-2 [&_[data-slot=comment-composer]>:last-child:not([data-slot=comment-box])]:pb-2 [&_[data-slot=comment-box-counter]]:pe-3 [&_[data-slot=comment-composer]>[data-slot=comment-box]:last-child_[data-slot=comment-box-counter]]:pb-2",
              className,
            )}
          >
            {arrow ? (
              <PopoverPrimitive.Arrow
                data-slot="comment-popover-arrow"
                className={cn(
                  // A square turned 45°, its centre on the popup's edge: the outer half is the
                  // caret, its two outer edges carrying on the popup's border. First in the popup,
                  // so what the popup holds paints over its inner half.
                  "pointer-events-none size-3.5 rotate-45 border-popover-border bg-popover",
                  "data-[side=top]:-bottom-1.75 data-[side=top]:border-r data-[side=top]:border-b",
                  "data-[side=bottom]:-top-1.75 data-[side=bottom]:border-t data-[side=bottom]:border-l",
                  // Beside the words: the side the anchor is on, mirrored in RTL.
                  "ltr:data-[side=inline-end]:-left-1.75 ltr:data-[side=inline-end]:border-b ltr:data-[side=inline-end]:border-l rtl:data-[side=inline-start]:-left-1.75 rtl:data-[side=inline-start]:border-b rtl:data-[side=inline-start]:border-l",
                  "ltr:data-[side=inline-start]:-right-1.75 ltr:data-[side=inline-start]:border-t ltr:data-[side=inline-start]:border-r rtl:data-[side=inline-end]:-right-1.75 rtl:data-[side=inline-end]:border-t rtl:data-[side=inline-end]:border-r",
                )}
              />
            ) : null}
            {arrow && variant === "panel" ? (
              <div
                data-slot="comment-popover-body"
                className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-bubble"
              >
                {contentRef.current}
              </div>
            ) : (
              contentRef.current
            )}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

/** Props for `CommentPopoverHeader`. */
export type CommentPopoverHeaderProps = React.ComponentPropsWithRef<"div">;

/**
 * `CommentPopoverHeader` — the 48px head of a `CommentPopover variant="panel"`: a quiet line ("3 of 4")
 * at the start and its icon buttons (`Button variant="ghost" size="icon"`) at the end, in the page's ink.
 *
 * @example
 * <CommentPopoverHeader>
 *   <span>3 of 4</span>
 *   <div><Button variant="ghost" size="icon" aria-label="Next comment"><ChevronDown /></Button></div>
 * </CommentPopoverHeader>
 */
export function CommentPopoverHeader({
  className,
  ...props
}: CommentPopoverHeaderProps) {
  return (
    <div
      data-slot="comment-popover-header"
      className={cn(
        "flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border ps-4 pe-2 text-small text-muted-foreground tabular-nums",
        "[&>:last-child:not(:first-child)]:flex [&>:last-child:not(:first-child)]:shrink-0 [&&&_[data-slot=button]_svg]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}
