// @vegastack tabs@0.188.0 sha256-VzlIsHQcotL+B2a7u5SBnSM+Ad8RDb1eEHr7imgZH1Y=

"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useOverflow } from "@/components/ui/use-overflow";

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

const tabsListVariants = cva(
  "group/tabs-list relative inline-flex w-fit items-center justify-center rounded-control group-data-vertical/tabs:rounded-card text-muted-foreground group-not-data-vertical/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        // R9: the segmented track stays visible on every tone (`state-tile` steps from canvas,
        // surface and raised by the gated minimum); the sliding thumb rides on it.
        default:
          "bg-state-tile p-0.5 group-data-vertical/tabs:p-1.5 [&:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:bg-background [&:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:shadow-sm dark:[&:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:bg-input/30",
        // R9: an underline list keeps its full-width 1px baseline; the active line rides on it.
        line: "gap-1 border-border bg-transparent p-[3px] group-not-data-vertical/tabs:w-full group-not-data-vertical/tabs:justify-start group-not-data-vertical/tabs:border-b group-data-vertical/tabs:border-e [&:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:after:opacity-100",
      },
      size: {
        default: "",
        sm: "group-not-data-vertical/tabs:h-7",
      },
      overflow: {
        visible: "",
        menu: "",
        scroll:
          "relative not-data-vertical:max-w-full not-data-vertical:min-w-0 not-data-vertical:scroll-fade-x not-data-vertical:justify-start not-data-vertical:scrollbar-none not-data-vertical:overflow-x-auto not-data-vertical:overflow-y-hidden not-data-vertical:overscroll-x-contain not-data-vertical:[--scroll-fade-reveal:min(100%,--spacing(4))] not-data-vertical:[&>*]:after:bottom-[-4px]",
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
 * MOT-16: the one sliding indicator. Base UI's `Tabs.Indicator` measures the active tab and writes
 * `--active-tab-left|top|width|height` (px, from the list's padding box, scroll included); the
 * indicator translates and resizes onto it with `motion-indicator` (`state` on `enter`). `default`
 * draws the segmented fill, `line` the 2px underline (an inline-end bar in a vertical list).
 * `left-0` is physical on purpose: the measured offset is physical, so RTL needs no mirror.
 */
const tabsIndicatorVariants = cva(
  "pointer-events-none absolute motion-indicator",
  {
    variants: {
      variant: {
        default:
          "top-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-segment bg-background shadow-sm data-[orientation=vertical]:rounded-item dark:bg-input/30",
        line: "bg-foreground data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:left-0 data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-(--active-tab-width) data-[orientation=horizontal]:translate-x-(--active-tab-left) data-[orientation=vertical]:end-0 data-[orientation=vertical]:top-0 data-[orientation=vertical]:h-(--active-tab-height) data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:translate-y-(--active-tab-top)",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

/**
 * `TabsIndicator` — the sliding active fill (or line) of a tab list. `TabsList` renders it for
 * you; render it yourself only inside a custom `TabsPrimitive.List`. It positions itself before
 * hydration, so a server-rendered list never shows a tab without its fill.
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
  // Both variants scroll by default (L17): a segmented list wider than its column used to run
  // past the edge with no cue; now it scrolls inside its own track with an edge fade.
  const resolvedOverflow = overflow ?? "scroll";
  const [list, setList] = React.useState<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(setList, ref), [ref]);
  useActiveTabInView(resolvedOverflow === "scroll" ? list : null);
  if (resolvedOverflow === "menu")
    return (
      <TabsFoldList
        className={className}
        variant={variant}
        size={size}
        ref={ref}
        {...props}
      >
        {children}
      </TabsFoldList>
    );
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

/** The tab triggers among a list's children, fragments included, in order. */
function flattenTabs(
  children: React.ReactNode,
): React.ReactElement<TabsPrimitive.Tab.Props>[] {
  const out: React.ReactElement<TabsPrimitive.Tab.Props>[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === React.Fragment) {
      out.push(
        ...flattenTabs(
          (child.props as { children?: React.ReactNode }).children,
        ),
      );
      return;
    }
    if ((child.props as { value?: unknown }).value !== undefined)
      out.push(child as React.ReactElement<TabsPrimitive.Tab.Props>);
  });
  return out;
}

/**
 * @deprecated `overflow="menu"` — a page's scope or view row is `ScopeTabs`, the one switcher, which
 * folds the same way (DS-2.29); this mode stays until R2.
 *
 * LAY-14 `overflow="menu"` (widened MK 2026-10-29, list-toolbar T4): the list folds into one
 * dropdown when it does not fit the room it is given — measured by `useOverflow`, not set by a
 * breakpoint. Folded, the list stays mounted out of flow and hidden (so it is still measured and
 * Base UI still owns the value), and the dropdown's trigger shows the active tab; picking an item
 * activates that tab.
 */
function TabsFoldList({
  className,
  variant,
  size,
  ref,
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  const { rootRef, contentRef, folded } = useOverflow<
    HTMLDivElement,
    HTMLDivElement
  >({ fold: true });
  const [list, setList] = React.useState<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(
    () => mergeRefs(setList, contentRef, ref),
    [contentRef, ref],
  );
  // The triggers, read from the children: a menu item per tab, labelled as the tab is.
  const tabs = flattenTabs(children);
  // Which tab is selected, read back from the list (Base UI owns the value).
  const [selected, setSelected] = React.useState(0);
  React.useEffect(() => {
    if (!list) return;
    const read = () => {
      const all = Array.from(list.querySelectorAll('[role="tab"]'));
      const index = all.findIndex(
        (tab) => tab.getAttribute("aria-selected") === "true",
      );
      setSelected(index < 0 ? 0 : index);
    };
    read();
    const observer = new MutationObserver(read);
    // Tabs added, removed or reordered re-read the selection too.
    observer.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-selected"],
    });
    return () => observer.disconnect();
  }, [list]);
  const active = tabs[selected];
  return (
    <div
      ref={rootRef}
      data-slot="tabs-fold"
      data-folded={folded ? "" : undefined}
      // Folded, the measuring list is wider than the room: clipped sideways so it never widens
      // the page.
      className={cn(
        "relative flex w-full min-w-0 items-center",
        folded && "overflow-x-clip",
      )}
    >
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={variant}
        data-size={size}
        data-overflow="visible"
        data-fold-content=""
        aria-hidden={folded || undefined}
        ref={mergedRef}
        className={cn(
          tabsListVariants({ variant, size, overflow: "menu" }),
          folded &&
            "pointer-events-none invisible absolute start-0 top-0 max-w-none",
          className,
        )}
        {...props}
      >
        <TabsIndicator variant={variant} />
        {children}
      </TabsPrimitive.List>
      {folded ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size={size === "sm" ? "sm" : "default"}
                data-slot="tabs-fold-trigger"
                data-fold-trigger=""
                aria-label={
                  props["aria-label"]
                    ? `${props["aria-label"]}: ${list?.querySelectorAll('[role="tab"]')[selected]?.textContent ?? ""}`
                    : undefined
                }
                className="h-8 max-w-full min-w-0 gap-1 px-2 text-sm font-medium [&_svg:not([class*='size-'])]:size-4"
              >
                <span className="flex min-w-0 items-center gap-1.5 overflow-hidden [&>svg]:shrink-0">
                  {active?.props.children as React.ReactNode}
                </span>
                <ChevronDown aria-hidden className="text-muted-foreground" />
              </Button>
            }
          />
          <DropdownMenuContent align="start" className="min-w-48">
            <DropdownMenuRadioGroup
              value={String(selected)}
              onValueChange={(value) => {
                const tab =
                  list?.querySelectorAll<HTMLElement>('[role="tab"]')[
                    Number(value)
                  ];
                tab?.click();
              }}
            >
              {tabs.map((tab, index) => (
                <DropdownMenuRadioItem
                  key={String(tab.props.value)}
                  value={String(index)}
                  disabled={tab.props.disabled}
                >
                  {tab.props.children as React.ReactNode}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}

const tabsTriggerVariants = cva([
  "relative inline-flex h-full group-data-[variant=line]/tabs-list:h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-segment group-data-vertical/tabs:rounded-item border border-transparent px-2 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-colors duration-quick ease-standard group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start not-data-active:state-layer hover:text-foreground disabled:opacity-50 has-data-[icon=inline-end]:pe-1 has-data-[icon=inline-start]:ps-1 aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  // BRD-14 (R9): line tabs stand at the start, as wide as their words, over the full-width baseline.
  "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:group-not-data-vertical/tabs:flex-none",
  "data-active:text-foreground dark:data-active:text-foreground",
  "group-data-[size=sm]/tabs-list:px-2 group-data-[size=sm]/tabs-list:[&_svg:not([class*='size-'])]:size-3.5",
  // A11Y-24: on a coarse pointer a horizontal tab's hit area reaches 44px tall (an invisible
  // `before:` box; `after:` is the no-indicator fallback line), never wider, so neighbouring tabs never
  // overlap. Only where the list does not scroll: a scrolling list clips its overflow, and a
  // vertical list's neighbours sit above and below.
  "group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:absolute group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:-inset-x-px group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:top-1/2 group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:-translate-y-1/2 group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:h-11 group-data-[overflow=visible]/tabs-list:group-not-data-vertical/tabs:pointer-coarse:before:content-['']",
  // MOT-16: the sliding `TabsIndicator` draws the active fill or line. This `after:` line is only
  // the fallback a list shows while it has no visible indicator (before hydration, or a list drawn
  // from the recipe without one); it never fades.
  "after:absolute after:bg-foreground after:opacity-0 group-not-data-vertical/tabs:after:inset-x-0 group-not-data-vertical/tabs:after:bottom-[-5px] group-not-data-vertical/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-end-1 group-data-vertical/tabs:after:w-0.5",
]);

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(tabsTriggerVariants(), className)}
      {...props}
    />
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
  tabsListVariants,
  tabsTriggerVariants,
  tabsIndicatorVariants,
};
