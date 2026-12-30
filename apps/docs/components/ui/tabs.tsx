// @vegastack tabs@0.226.0 sha256-fR+luVOTSwxf1s1/f+HbqVkhcKd/qYQgBzMA3IkBt30=

"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, mergeRefs } from "@vegastack/design";

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className,
      )}
      {...props}
    />
  );
}

/**
 * DS-2.29: the one tab look, for every tab bar on the web and the phone. Plain words; the current
 * tab on a soft neutral pill that hugs its words, a count inside the same pill in quieter ink. No
 * track, no underline, no border, and no width set aside for a number: each tab is as wide as
 * what it holds. The pill glides to the tab picked (`motion-indicator`; none under reduced
 * motion). A binary setting choice (Light · Dark) is not a tab bar: it is `ToggleGroup`.
 * `variant="line"` is upstream's underline, kept for parity; no VegaStack tab bar uses it.
 */
const tabsListVariants = cva(
  "group/tabs-list relative inline-flex w-fit items-center justify-start text-muted-foreground group-not-data-vertical/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col group-data-vertical/tabs:items-stretch",
  {
    variants: {
      variant: {
        // Before the pill is measured (or in a list drawn from the recipe without one) the current
        // tab wears the fill itself, so the first picture already shows it.
        default:
          "gap-1 [&:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:bg-foreground/7 dark:[&:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:bg-foreground/10",
        // R9: an underline list keeps its full-width 1px baseline; the active line rides on it.
        line: "gap-1 border-border bg-transparent p-[3px] group-not-data-vertical/tabs:w-full group-not-data-vertical/tabs:border-b group-data-vertical/tabs:border-e [&:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:after:opacity-100 not-data-vertical:[&>*]:after:bottom-[-4px]",
      },
      size: {
        default: "",
        sm: "group-not-data-vertical/tabs:h-7",
      },
      overflow: {
        visible: "",
        scroll:
          "relative not-data-vertical:max-w-full not-data-vertical:min-w-0 not-data-vertical:scroll-fade-x not-data-vertical:scrollbar-none not-data-vertical:overflow-x-auto not-data-vertical:overflow-y-hidden not-data-vertical:overscroll-x-contain not-data-vertical:[--scroll-fade-reveal:min(100%,--spacing(4))]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      overflow: "visible",
    },
  },
);

/**
 * MOT-16: the one sliding pill. Base UI's `Tabs.Indicator` measures the active tab and writes
 * `--active-tab-left|top|width|height` (px, from the list's padding box, scroll included); the
 * pill translates and resizes onto it with `motion-indicator` (`state` on `enter`), so it hugs
 * whatever the tab holds: a longer name, or a count that arrives later, widens it. `line` draws
 * the 2px underline (an inline-end bar in a vertical list).
 * `left-0` is physical on purpose: the measured offset is physical, so RTL needs no mirror.
 */
const tabsIndicatorVariants = cva(
  "pointer-events-none absolute motion-indicator",
  {
    variants: {
      variant: {
        default:
          "top-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-capsule bg-foreground/7 data-[orientation=vertical]:rounded-item dark:bg-foreground/10",
        line: "bg-foreground data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:left-0 data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-(--active-tab-width) data-[orientation=horizontal]:translate-x-(--active-tab-left) data-[orientation=vertical]:end-0 data-[orientation=vertical]:top-0 data-[orientation=vertical]:h-(--active-tab-height) data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:translate-y-(--active-tab-top)",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

/**
 * `TabsIndicator` — the sliding pill of a tab list. `TabsList` renders it for you; render it
 * yourself only inside a custom `TabsPrimitive.List`. It positions itself before hydration, so a
 * server-rendered list never shows a tab without its pill.
 *
 * @example
 * <TabsPrimitive.List className={tabsListVariants()}>
 *   <TabsIndicator />
 *   <TabsTrigger value="a">A</TabsTrigger>
 * </TabsPrimitive.List>
 */
function TabsIndicator({
  className,
  variant = "default",
  ...props
}: TabsPrimitive.Indicator.Props & VariantProps<typeof tabsIndicatorVariants>) {
  return (
    <TabsPrimitive.Indicator
      data-slot="tabs-indicator"
      data-variant={variant}
      renderBeforeHydration
      className={cn(tabsIndicatorVariants({ variant }), className)}
      {...props}
    />
  );
}

/**
 * Keep the active trigger inside a scrolling list's visible box: on mount, and whenever the
 * selection changes — a click, a keyboard commit or a controlled `value` from outside. Only the
 * list's own `scrollLeft` moves, never the page (`scrollIntoView` would scroll every ancestor).
 */
function useActiveTabInView(list: HTMLElement | null) {
  React.useEffect(() => {
    if (!list) return;
    const reveal = () => {
      const active = list.querySelector<HTMLElement>(
        '[role="tab"][aria-selected="true"]',
      );
      if (!active) return;
      const box = list.getBoundingClientRect();
      const tab = active.getBoundingClientRect();
      if (tab.left < box.left) list.scrollLeft += tab.left - box.left;
      else if (tab.right > box.right) list.scrollLeft += tab.right - box.right;
    };
    reveal();
    const observer = new MutationObserver(reveal);
    observer.observe(list, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-selected"],
    });
    return () => observer.disconnect();
  }, [list]);
}

function TabsList({
  className,
  variant = "default",
  size = "default",
  overflow,
  ref,
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  // A list scrolls by default (L17): wider than its column, it scrolls inside itself with an edge
  // fade instead of running past the edge.
  const resolvedOverflow = overflow ?? "scroll";
  const [list, setList] = React.useState<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(setList, ref), [ref]);
  useActiveTabInView(resolvedOverflow === "scroll" ? list : null);
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      data-size={size}
      data-overflow={resolvedOverflow}
      ref={mergedRef}
      className={cn(
        tabsListVariants({ variant, size, overflow: resolvedOverflow }),
        className,
      )}
      {...props}
    >
      <TabsIndicator variant={variant} />
      {children}
    </TabsPrimitive.List>
  );
}

const tabsTriggerVariants = cva([
  "relative inline-flex h-full flex-none items-center justify-center gap-1.5 rounded-capsule group-data-vertical/tabs:rounded-item border border-transparent px-3 text-sm font-normal whitespace-nowrap text-muted-foreground transition-colors duration-quick ease-standard group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start not-data-active:state-layer hover:text-foreground disabled:opacity-50 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  // The current tab: ink and medium weight on the pill. Its words keep their width in either
  // weight (`TabsLabel`), so picking a tab never nudges the ones beside it.
  "data-active:font-medium data-active:text-foreground",
  // Upstream's underline (`line`): square tabs over the baseline, the fallback line under the current.
  "group-data-[variant=line]/tabs-list:h-[calc(100%-1px)] group-data-[variant=line]/tabs-list:rounded-segment after:absolute after:bg-foreground after:opacity-0 group-not-data-vertical/tabs:after:inset-x-0 group-not-data-vertical/tabs:after:bottom-[-5px] group-not-data-vertical/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-end-1 group-data-vertical/tabs:after:w-0.5",
  "group-data-[size=sm]/tabs-list:px-2.5 group-data-[size=sm]/tabs-list:text-small group-data-[size=sm]/tabs-list:[&_svg:not([class*='size-'])]:size-3.5",
  // A11Y-24: on a coarse pointer a horizontal tab's hit area reaches 44px tall (an invisible
  // `before:` box), never wider, so neighbouring tabs never overlap. Only where the list does not
  // scroll: a scrolling list clips its overflow, and a vertical list's neighbours sit above and
  // below.
  "group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:absolute group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:-inset-x-px group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:top-1/2 group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:-translate-y-1/2 group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:h-11 group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:content-['']",
]);

/**
 * A tab's words, as wide as the current tab's medium weight makes them whichever weight they wear,
 * so picking a tab never nudges the ones beside it. An empty, hidden twin (`aria-hidden`, zero
 * height) draws the words in medium from `data-text` and holds the width; being hidden from the
 * accessibility tree and holding no text, it is never read aloud or counted in the tab's text.
 * `TabsTrigger` wraps a plain string in it; use it for the words when a tab holds more (an icon, a
 * count). `children` replaces the drawn words (a truncating span, say); `text` is what they say.
 */
function TabsLabel({
  text,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <span
      data-slot="tabs-label"
      className={cn("inline-flex min-w-0 flex-col", className)}
      {...props}
    >
      {children ?? text}
      <span
        aria-hidden
        data-text={text}
        className="invisible h-0 overflow-hidden font-medium whitespace-nowrap select-none after:content-[attr(data-text)]"
      />
    </span>
  );
}

function TabsTrigger({
  className,
  children,
  ...props
}: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(tabsTriggerVariants(), className)}
      {...props}
    >
      {typeof children === "string" ? (
        <TabsLabel text={children} />
      ) : (
        children
      )}
    </TabsPrimitive.Tab>
  );
}

/**
 * FOC-1: the panel is a tab stop (Base UI's `tabindex="0"`, for the APG reason), so it takes the
 * focus tint when the keyboard lands on it. A pointer press on the panel's own empty space also
 * focuses it, and in Chromium the next key press — ⌘ or Shift alone is enough — flips that focus
 * to `:focus-visible`, which tinted the WHOLE panel (a drawer body turning grey after a ⌘-click).
 * A pointer-focused panel is marked `data-pointer-focus` and takes no tint; the mark clears when
 * focus moves into the panel's content or leaves the panel, so the next keyboard arrival tints it
 * again.
 */
/** LAY-34 (DS-2.31): the body stacks in a column, 16px apart unless `gap` says otherwise. */
const BODY_GAP = {
  0: "gap-0",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
} as const;

function TabsContent({
  className,
  gap = 4,
  onPointerDown,
  onFocus,
  onBlur,
  ...props
}: TabsPrimitive.Panel.Props & {
  /** The space between the children, in spacing steps. @default 4 */
  gap?: keyof typeof BODY_GAP;
}) {
  // Set by a press and read by the focus it causes (pointerdown → mousedown → focus, one task).
  const pressed = React.useRef(false);
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "flex flex-1 flex-col text-sm data-pointer-focus:bg-none",
        BODY_GAP[gap] ?? BODY_GAP[4],
        className,
      )}
      onPointerDown={(event) => {
        pressed.current = true;
        setTimeout(() => {
          pressed.current = false;
        });
        // Already focused (from the keyboard): a press on it is pointer focus from now on.
        if (document.activeElement === event.currentTarget)
          event.currentTarget.setAttribute("data-pointer-focus", "");
        onPointerDown?.(event);
      }}
      onFocus={(event) => {
        if (event.target === event.currentTarget && pressed.current)
          event.currentTarget.setAttribute("data-pointer-focus", "");
        else event.currentTarget.removeAttribute("data-pointer-focus");
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (
          event.target === event.currentTarget ||
          !event.currentTarget.contains(event.relatedTarget as Node | null)
        )
          event.currentTarget.removeAttribute("data-pointer-focus");
        onBlur?.(event);
      }}
      {...props}
    />
  );
}

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  TabsIndicator,
  TabsLabel,
  tabsListVariants,
  tabsTriggerVariants,
  tabsIndicatorVariants,
};
