// @vegastack route-tabs@0.186.0 sha256-sA4J2red8EaTv65BpqjgpCt8YZew+bQqaNdwD/O38YQ=

"use client";

import * as React from "react";
import { AppLink } from "@/components/ui/link-provider";
import { cn, mergeRefs } from "@vegastack/design";

import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  tabsIndicatorVariants,
  tabsListVariants,
  tabsTriggerVariants,
} from "@/components/ui/tabs";
import { useOverflow } from "@/components/ui/use-overflow";

/* ---
`RouteTabs` are Tabs whose panels are pages: a named `nav` of links drawn as the
default segmented tabs (or, `variant="line"`, underlined — the secondary strip under a page's own tabs),
one URL per tab. Put them in the segment's layout so a switch swaps
only the page below them.

The router stays the app's. The current tab comes from `currentHref` (the pathname),
links render through `linkRender` (your router's `Link`), and nothing here imports a
framework. A clicked tab shows as current at once (marked `data-pending`, with no bar or line of
its own) until `currentHref` moves, so a slow page never leaves the previous tab looking chosen;
the previous page dims through `RouteTabsPanel` (wrap both in `RouteTabsProvider`, or pass
`pending` yourself).
--- */

/**
 * MOT-16: where the current link sits in the strip, as the `--active-tab-*` variables Base UI's
 * `Tabs.Indicator` writes, so a route strip's indicator slides exactly as `TabsList`'s does.
 * Measured from the strip's padding box (scroll included) on every change of the current tab, of
 * the tabs, and of the strip's or the link's size. `null` until measured: the recipe's fallback
 * then draws the current tab on its own.
 */
function useCurrentLinkBox(
  strip: React.RefObject<HTMLDivElement | null>,
  key: string,
): React.CSSProperties | null {
  const [box, setBox] = React.useState<React.CSSProperties | null>(null);
  React.useLayoutEffect(() => {
    const list = strip.current;
    if (!list) return;
    const measure = () => {
      const active = list.querySelector<HTMLElement>(
        ':scope > [data-slot="tabs-trigger"][data-active]',
      );
      if (!active || active.offsetWidth === 0) return setBox(null);
      const outer = list.getBoundingClientRect();
      const rect = active.getBoundingClientRect();
      const left = rect.left - outer.left + list.scrollLeft - list.clientLeft;
      const top = rect.top - outer.top + list.scrollTop - list.clientTop;
      setBox({
        "--active-tab-left": `${left}px`,
        "--active-tab-top": `${top}px`,
        "--active-tab-width": `${active.offsetWidth}px`,
        "--active-tab-height": `${active.offsetHeight}px`,
      } as React.CSSProperties);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    for (const child of Array.from(list.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [strip, key]);
  return box;
}

/** The words a node reads as: its text, with icons (elements without text) contributing nothing. */
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("").trim();
  if (React.isValidElement<{ children?: React.ReactNode }>(node))
    return textOf(node.props.children).trim();
  return "";
}

/** One tab: a page and how its link reads. */
export interface RouteTab {
  /** The page this tab opens. */
  href: string;
  /** The tab's text. */
  label: React.ReactNode;
  /**
   * A muted `tabular-nums` count after the label (`null` or omitted: none).
   * @default undefined
   */
  count?: number | null;
  /**
   * The link's accessible name when the visible text is not enough ("Tasks, 3 open").
   * @default undefined
   */
  "aria-label"?: string;
  /**
   * Other paths that show this tab as current (a record's dialog route, a nested page).
   * @default undefined
   */
  also?: readonly string[];
}

/** Props accepted by `RouteTabs`. */
export interface RouteTabsProps extends Omit<
  React.ComponentPropsWithRef<"nav">,
  "children"
> {
  /** The nav landmark's accessible name ("Connections"). */
  label: string;
  /** The tabs, in order. */
  tabs: readonly RouteTab[];
  /**
   * The page being shown — the router's pathname. The tab whose `href` (or one of whose `also`
   * paths) equals it is current.
   * @default undefined
   */
  currentHref?: string | null;
  /**
   * The tab whose page is loading. Omitted, the tabs track it themselves: a click marks its tab
   * until `currentHref` changes. Pass it (with `onPendingHrefChange`) to drive it from the router.
   * @default undefined
   */
  pendingHref?: string | null;
  /**
   * Fired when a tab starts loading (its `href`) and when loading ends or is cancelled (`null`).
   * With `pendingHref` controlled it carries the click's request — pass it back as `pendingHref`,
   * and clear it yourself once the router lands.
   * @default undefined
   */
  onPendingHrefChange?: (href: string | null) => void;
  /**
   * The element each tab renders as — your router's link (`<Link scroll={false} />`). The tab's
   * `href`, classes, `aria-current`, data attributes and children are merged into it; its own
   * `onClick` still runs.
   * @default <a />
   */
  linkRender?: React.ReactElement;
  /**
   * `scroll` lets a long strip scroll sideways, keeping the current tab in view; `visible` never
   * clips; `menu` folds the strip into one dropdown (the current tab and ▾) when it does not fit
   * the room it is given, measured — the settings sub-pages at a phone width, a list's scope tabs.
   * @default "visible"
   */
  overflow?: "scroll" | "visible" | "menu";
  /**
   * `default` draws the segmented tabs; `line` draws underlined tabs on a transparent strip — the
   * secondary level when a page's own tabs already sit above (a record's Settings tab and its
   * sub-pages), so the two strips never read as one row repeated.
   * @default "default"
   */
  variant?: "default" | "line";
  /**
   * Formats a tab's count.
   * @default (n) => n.toLocaleString("en")
   */
  formatCount?: (count: number) => string;
}

type PendingStore = {
  pendingHref: string | null;
  setPendingHref: (href: string | null) => void;
};

const RouteTabsPendingContext = React.createContext<PendingStore | null>(null);

/** Props accepted by `RouteTabsProvider`. */
export interface RouteTabsProviderProps {
  /** The tabs and the panel they switch, anywhere below. */
  children: React.ReactNode;
}

/**
 * `RouteTabsProvider` — shares the loading tab between `RouteTabs` and `RouteTabsPanel` when they
 * sit apart (the tabs in a header, the page below). Optional: without it, pass `pending` to the
 * panel yourself.
 *
 * @example
 * <RouteTabsProvider>
 *   <RouteTabs label="Connections" tabs={tabs} currentHref={pathname} />
 *   <RouteTabsPanel>{children}</RouteTabsPanel>
 * </RouteTabsProvider>
 */
export function RouteTabsProvider({ children }: RouteTabsProviderProps) {
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);
  const value = React.useMemo(
    () => ({ pendingHref, setPendingHref }),
    [pendingHref],
  );
  return (
    <RouteTabsPendingContext.Provider value={value}>
      {children}
    </RouteTabsPendingContext.Provider>
  );
}

/** Merge the tab's props into the caller's link element (default `<a>`), keeping its `onClick`. */
function linkElement(
  linkRender: React.ReactElement | undefined,
  props: Record<string, unknown> & {
    className: string;
    onClick: React.MouseEventHandler<HTMLElement>;
  },
  children: React.ReactNode,
): React.ReactElement {
  const template = (linkRender ?? <AppLink />) as React.ReactElement<{
    className?: string;
    onClick?: React.MouseEventHandler<HTMLElement>;
  }>;
  const own = template.props.onClick;
  const merged = {
    ...props,
    className: cn(props.className, template.props.className),
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      own?.(event);
      props.onClick(event);
    },
  } as object;
  // No children given (a menu item renders its own): keep the slot open for the renderer.
  return children === undefined
    ? React.cloneElement(template, merged)
    : React.cloneElement(template, merged, children);
}

/**
 * @deprecated Use `<ScopeTabs mode="links" …>`, the one switcher (DS-2.29); `RouteTabs` becomes
 * internal to it and retires in R2.
 *
 * `RouteTabs` — page tabs: a named `nav` of links drawn as the default segmented tabs (or underlined,
 * `variant="line"`, for a second level under a page's own tabs), the current one marked
 * `aria-current="page"`. A clicked tab is current at once — nothing flashes under it — until
 * the page arrives (`currentHref` changes); with `overflow="scroll"` the strip scrolls sideways and
 * keeps the current tab in view, counts arriving late included.
 *
 * @example
 * <RouteTabs
 *   label="Connections"
 *   currentHref={pathname}
 *   linkRender={<Link href="" scroll={false} />}
 *   tabs={[
 *     { href: "/connections", label: "Your connections" },
 *     { href: "/connections/everyone", label: "Everyone", count: 12 },
 *     { href: "/connections/activity", label: "Activity", also: ["/connections/activity/42"] },
 *   ]}
 * />
 */
export function RouteTabs({
  label,
  tabs,
  currentHref = null,
  pendingHref: pendingProp,
  onPendingHrefChange,
  linkRender,
  overflow = "visible",
  variant = "default",
  formatCount = (n) => n.toLocaleString("en"),
  className,
  ref,
  ...props
}: RouteTabsProps) {
  const store = React.useContext(RouteTabsPendingContext);
  const [clicked, setClicked] = React.useState<{
    from: string | null;
    href: string;
  } | null>(null);
  // A click counts only until the page moves (the navigation landed, was replaced, or Back ran):
  // then it is spent, so returning to the page it left never revives it.
  if (clicked && clicked.from !== currentHref) setClicked(null);
  const tracked = clicked && clicked.from === currentHref ? clicked.href : null;
  const pending = pendingProp === undefined ? tracked : pendingProp;
  const matched =
    tabs.find(
      (t) =>
        currentHref !== null &&
        (t.href === currentHref || t.also?.includes(currentHref)),
    )?.href ?? null;
  const current = pending ?? matched;

  // Report loading start and end, to the caller and to a provider's panel.
  const report = React.useRef({ onPendingHrefChange, store });
  React.useEffect(() => {
    report.current = { onPendingHrefChange, store };
  });
  const controlled = pendingProp !== undefined;
  // The provider's panel mirrors the effective pending tab. Uncontrolled, the caller hears each
  // start and end here; controlled, it hears the requests from the click itself (below), because
  // the effective value only moves once the caller passes it back.
  const reported = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (reported.current === pending) return;
    reported.current = pending;
    if (!controlled) report.current.onPendingHrefChange?.(pending);
    report.current.store?.setPendingHref(pending);
  }, [pending, controlled]);
  const request = (href: string | null) => {
    if (controlled) onPendingHrefChange?.(href);
    else setClicked(href === null ? null : { from: currentHref, href });
  };

  const strip = React.useRef<HTMLDivElement>(null);
  const fold = useOverflow<HTMLElement, HTMLDivElement>({
    fold: true,
    disabled: overflow !== "menu",
    deps: [tabs.map((t) => `${t.href}:${t.count ?? ""}`).join("|")],
  });
  const folded = fold.folded;
  // The menu is the fallback. The strip itself never scrolls in this mode,
  // so it keeps the visible list's expanded touch targets (A11Y-24).
  const stripOverflow = overflow === "menu" ? "visible" : overflow;
  const stripRef = React.useMemo(
    () => mergeRefs(strip, fold.contentRef),
    [fold.contentRef],
  );
  const navRef = React.useMemo(
    () => mergeRefs<HTMLElement>(fold.rootRef, ref),
    [fold.rootRef, ref],
  );
  // None current (a page under the nav that isn't one of its tabs, a space's Settings): the folded
  // menu says the row's name, never a tab that isn't open.
  const currentTab = tabs.find((t) => t.href === current) ?? null;
  const indicatorBox = useCurrentLinkBox(
    strip,
    `${current ?? ""}|${tabs.map((t) => `${t.href}:${t.count ?? ""}`).join("|")}`,
  );
  // Counts arrive after the first paint and widen the tabs: keep the current one in view then too.
  const layoutKey = tabs.map((t) => `${t.href}:${t.count ?? ""}`).join("|");
  React.useEffect(() => {
    const box = strip.current;
    const active = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !active) return;
    const outer = box.getBoundingClientRect();
    const tab = active.getBoundingClientRect();
    if (tab.left < outer.left) box.scrollLeft += tab.left - outer.left;
    else if (tab.right > outer.right) box.scrollLeft += tab.right - outer.right;
  }, [current, layoutKey]);

  return (
    <nav
      aria-label={label}
      aria-busy={pending ? true : undefined}
      data-slot="route-tabs"
      data-orientation="horizontal"
      data-pending={pending ? "" : undefined}
      data-folded={folded ? "" : undefined}
      ref={navRef}
      className={cn(
        "group/tabs flex min-w-0",
        overflow === "menu" && "relative w-full items-center",
        folded && "overflow-x-clip",
        className,
      )}
      {...props}
    >
      <div
        ref={stripRef}
        data-slot="tabs-list"
        data-orientation="horizontal"
        data-variant={variant}
        data-overflow={stripOverflow}
        data-fold-content={overflow === "menu" ? "" : undefined}
        aria-hidden={folded || undefined}
        className={cn(
          tabsListVariants({
            variant,
            overflow: stripOverflow,
          }),
          folded &&
            "pointer-events-none invisible absolute start-0 top-0 max-w-none",
        )}
      >
        <span
          aria-hidden
          data-slot="tabs-indicator"
          data-variant={variant}
          data-orientation="horizontal"
          hidden={indicatorBox === null}
          style={indicatorBox ?? undefined}
          className={tabsIndicatorVariants({ variant })}
        />
        {tabs.map((tab) => {
          const isCurrent = tab.href === current;
          const isPending = tab.href === pending;
          return (
            <React.Fragment key={tab.href}>
              {linkElement(
                linkRender,
                {
                  href: tab.href,
                  "aria-current": isCurrent ? "page" : undefined,
                  "aria-label": tab["aria-label"],
                  "data-active": isCurrent ? "" : undefined,
                  "data-pending": isPending ? "" : undefined,
                  "data-slot": "tabs-trigger",
                  className: tabsTriggerVariants(),
                  onClick: (event) => {
                    if (
                      event.defaultPrevented ||
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey ||
                      event.button !== 0 ||
                      tab.href === current
                    )
                      return;
                    // Back to the page already shown: nothing will load, so nothing is pending.
                    request(tab.href === matched ? null : tab.href);
                  },
                },
                <>
                  {tab.label}
                  {tab.count === null || tab.count === undefined ? null : (
                    <span className="text-muted-foreground tabular-nums">
                      {formatCount(tab.count)}
                    </span>
                  )}
                </>,
              )}
            </React.Fragment>
          );
        })}
      </div>
      {folded && tabs.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                data-slot="route-tabs-fold-trigger"
                data-fold-trigger=""
                aria-label={
                  currentTab
                    ? `${label}: ${currentTab["aria-label"] ?? textOf(currentTab.label)}`
                    : label
                }
                className="h-8 max-w-full min-w-0 gap-1 px-2 text-sm font-medium"
              >
                <span className="min-w-0 truncate">
                  {currentTab ? currentTab.label : label}
                </span>
                {currentTab?.count == null ? null : (
                  <span className="text-muted-foreground tabular-nums">
                    {formatCount(currentTab.count)}
                  </span>
                )}
                <ChevronDown aria-hidden className="text-muted-foreground" />
              </Button>
            }
          />
          <DropdownMenuContent align="start" className="min-w-48">
            {tabs.map((tab) => (
              <DropdownMenuItem
                key={tab.href}
                // A real link: modifier and middle clicks, the context menu and the router all
                // behave as on a tab.
                render={linkElement(
                  linkRender,
                  {
                    href: tab.href,
                    "aria-current": tab.href === current ? "page" : undefined,
                    "aria-label": tab["aria-label"],
                    className: "",
                    onClick: (event) => {
                      if (
                        event.defaultPrevented ||
                        event.metaKey ||
                        event.ctrlKey ||
                        event.shiftKey ||
                        event.altKey ||
                        event.button !== 0 ||
                        tab.href === current
                      )
                        return;
                      request(tab.href === matched ? null : tab.href);
                    },
                  },
                  undefined,
                )}
              >
                <span className="min-w-0 flex-1 truncate">{tab.label}</span>
                {tab.count == null ? null : (
                  <span className="text-muted-foreground tabular-nums">
                    {formatCount(tab.count)}
                  </span>
                )}
                {tab.href === current ? (
                  <Check aria-hidden className="text-muted-foreground" />
                ) : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </nav>
  );
}

/** Props accepted by `RouteTabsPanel`. */
export interface RouteTabsPanelProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * The page is being replaced: it dims and is marked busy. Omitted, it follows the nearest
   * `RouteTabsProvider`.
   * @default undefined
   */
  pending?: boolean;
}

/**
 * `RouteTabsPanel` — the page below `RouteTabs`. While another tab's page loads it dims and is
 * marked `aria-busy` and `data-pending`, so the old page never reads as the new one.
 *
 * @example
 * <RouteTabsPanel pending={pendingHref !== null}>{children}</RouteTabsPanel>
 */
export function RouteTabsPanel({
  pending,
  className,
  ...props
}: RouteTabsPanelProps) {
  const store = React.useContext(RouteTabsPendingContext);
  const busy = pending ?? (store ? store.pendingHref !== null : false);
  return (
    <div
      data-slot="route-tabs-panel"
      data-pending={busy ? "" : undefined}
      aria-busy={busy ? true : undefined}
      className={cn(
        "transition-opacity duration-quick ease-standard data-pending:opacity-60",
        className,
      )}
      {...props}
    />
  );
}
