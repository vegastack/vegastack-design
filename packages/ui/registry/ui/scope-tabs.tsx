// @vegastack scope-tabs@0.224.0 sha256-Rx1BRH0ApoBDReip9CELbeKUOt7Pn7FDtGjXiDfQZOQ=

"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { Check, ChevronDown, Ellipsis, Lock, Plus } from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DropdownMenuAtPoint,
  type DropdownMenuPoint,
} from "@/components/ui/dropdown-menu-form";
import { ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { AppLink } from "@/components/ui/link-provider";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  tabsIndicatorVariants,
  tabsListVariants,
  tabsTriggerVariants,
} from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { useMediaQuery } from "@/components/ui/use-media-query";
import {
  TabsFoldContext,
  TabsNeedContext,
  useOverflow,
} from "@/components/ui/use-overflow";

/* ---
`ScopeTabs` is the one switcher (API-50, DS-2.29): a list page's scope ("Mine · Created · Shared ·
All"), a record's own tabs ("Overview · Tasks · Files") and a table's saved views. The phone
draws the same control with the same props (`AppScopeTabs`).

It takes one list of items and has two modes. `mode="links"` (the default when every item has an
`href`) is navigation: a named `nav` of links, the current one marked `aria-current="page"`, rendered
through `linkRender` (your router's `Link`; nothing here imports a framework); a clicked tab shows as
current at once while its page loads. `mode="state"` is a Base UI tab list, controlled through
`value`/`onValueChange` or uncontrolled through `defaultValue`, with optional `TabsContent` panels as
children.

The current tab sits on a soft filled tile (no track); the others are plain muted text; counts are
muted tabular figures. When the row does not fit the room it is given (measured, never clipped and
never scrolled) it folds into one menu: the current tab and ▾. `overflow="none"` never folds;
`overflow="rest"` keeps the tabs that fit, the current one always among them, and puts only the rest
into a menu (+2).

`actionsIn="tab"` keeps the row to its tabs: the open tab holds its own menu. Pressing it again (or
↓, or a right click) opens it, and its icon turns into ▾ under the pointer. A `+` that would make
the tabs fold goes into that menu first; folded, the views, the open one's actions and the kinds
are one menu.

`onReorder` lets tabs be dragged into another place in their section (Alt+Shift+←/→ from the
keyboard); a line shows where the tab lands.

Saved views: `locked` draws a lock, `changed` a dot (both read to screen readers); `section` starts
a labelled group after a divider ("Mine"); `onCreate` adds a `+` (a menu when `createKinds` has more
than one kind); `getItemActions` gives the current item a ⋯ menu. Folded, the `+` and the ⋯ become
one ⋯ menu so the folded trigger keeps room for the name. Leave `onCreate` or `getItemActions` out
for a reader who may not create or manage: the control never shows an action it was not handed.
--- */

/** One tab. */
export interface ScopeTabsItem {
  /** Stable id — the tab's value in state mode, and how `value` names the current tab in link mode. */
  value: string;
  /** The tab's text: sentence case, a noun or a short phrase ("My tasks"). */
  label: string;
  /**
   * A muted tabular count after the label (`null` or omitted: none). Counts only what needs a look.
   * @default undefined
   */
  count?: number | null;
  /**
   * The page this tab opens (link mode).
   * @default undefined
   */
  href?: string;
  /**
   * A 16px icon before the label — only when every tab has one.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Other paths that show this tab as current in link mode (a nested page).
   * @default undefined
   */
  also?: readonly string[];
  /**
   * The tab's accessible name when its label and count don't say enough ("Tasks, 3 open tasks").
   * @default the label, when the tab has an icon
   */
  "aria-label"?: string;
  /**
   * The tab can't be picked (state mode).
   * @default false
   */
  disabled?: boolean;
  /**
   * A saved view only its owners may change: a lock after the name.
   * @default false
   */
  locked?: boolean;
  /**
   * The view's filters, sort or display differ from what is saved: a dot after the name.
   * @default false
   */
  changed?: boolean;
  /**
   * The group this tab opens, when it differs from the tab before it: a divider and this label
   * come first ("Mine" before a reader's own views). Folded, the menu groups the same way.
   * @default undefined
   */
  section?: string;
}

/** A kind the `+` menu offers ("Grid", "Board"), under `labels.create` ("New view"). */
export interface ScopeTabsCreateKind<K extends string = string> {
  /** What `onCreate` receives. */
  value: K;
  /** The menu item's text. */
  label: string;
  /**
   * A 16px icon before the text.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * A quiet line under the text: what this kind is for, when its name can't say it.
   * @default undefined
   */
  description?: string;
  /**
   * A divider before it: a kind apart from the ones above.
   * @default false
   */
  apart?: boolean;
}

/** The words `ScopeTabs` shows besides the tabs. */
export interface ScopeTabsLabels {
  /** The `+` button's name. */
  create: string;
  /** The ⋯ button's name, given the current tab's label. */
  actions: (label: string) => string;
  /** The name of the menu that holds the tabs without room, given how many they are. */
  rest: (count: number) => string;
  /** Read after a locked tab's label. */
  locked: string;
  /** Read after a changed tab's label. */
  changed: string;
  /** Said when a tab has moved, given its label, its new place and how many it moves among. */
  moved: (label: string, place: number, of: number) => string;
}

const DEFAULT_LABELS: ScopeTabsLabels = {
  create: "New view",
  actions: (label) => `${label} options`,
  rest: (count) => `+${count} more`,
  locked: "locked",
  changed: "changed",
  moved: (label, place, of) => `${label} moved, ${place} of ${of}`,
};

/** Props accepted by `ScopeTabs`. */
export interface ScopeTabsProps<K extends string = string> {
  /** The tabs, in order. */
  items: readonly ScopeTabsItem[];
  /**
   * `links`: each tab is a page (`href`). `state`: the tabs switch in place.
   * @default "links" when every item has an `href`, else "state"
   */
  mode?: "links" | "state";
  /**
   * `menu`: fold into one menu when the row does not fit the room it is given. `rest` (state mode):
   * the tabs that fit stay, the current one always among them, and the rest fold into a menu (+2).
   * `none`: never fold. In a `ListToolbar`'s views: `rest`, and on a phone one menu with the `+`
   * in it.
   * @default "menu"
   */
  overflow?: "menu" | "rest" | "none";
  /**
   * The current tab's `value`. State mode: controlled. Link mode: names the current tab when
   * `currentHref` is not given.
   * @default undefined
   */
  value?: string;
  /**
   * The first tab shown, uncontrolled (state mode).
   * @default the first item's value
   */
  defaultValue?: string;
  /**
   * Called with the `value` of the tab picked (state mode).
   * @default undefined
   */
  onValueChange?: (value: string) => void;
  /**
   * Link mode: the router's pathname; the item whose `href` (or an `also` path) equals it is current.
   * Wins over `value`.
   * @default undefined
   */
  currentHref?: string | null;
  /**
   * Link mode: the element each tab renders as — your router's link (`<Link href="" scroll={false} />`).
   * Its own classes and `onClick` survive.
   * @default the provider's link, else <a />
   */
  linkRender?: React.ReactElement;
  /**
   * The row's accessible name ("Scope", "Project tabs", "Views").
   * @default "Scope"
   */
  label?: string;
  /**
   * Formats a count.
   * @default (n) => n.toLocaleString("en")
   */
  formatCount?: (count: number) => string;
  /**
   * Offer a `+` after the tabs: called with the kind picked. Omit it when the reader can't create.
   * @default undefined
   */
  onCreate?: (kind: K) => void;
  /**
   * The kinds the `+` offers. One kind (or none given): the `+` is a button; several: a menu.
   * @default one kind, `"new"`, named by `labels.create`
   */
  createKinds?: readonly ScopeTabsCreateKind<K>[];
  /**
   * The current tab's menu items (`DropdownMenuItem`s: rename, duplicate, delete…), shown in a ⋯
   * after the tabs, and in the folded ⋯ too. Return `null` for none (a reader who may not manage).
   * @default undefined
   */
  getItemActions?: (item: ScopeTabsItem) => React.ReactNode;
  /**
   * Where the current tab's actions open from (state mode). `button`: a ⋯ after the tabs. `tab`: the
   * current tab itself, pressed again.
   * @default "button"
   */
  actionsIn?: "button" | "tab";
  /**
   * A tab moved (state mode): its `value` and its new index among the tabs of its section, by
   * dragging it or with Alt+Shift+←/→. Omit it when the reader can't change the order.
   * @default undefined
   */
  onReorder?: (value: string, to: number) => void;
  /**
   * Whether this tab can be moved, when `onReorder` is set.
   * @default every tab
   */
  canReorder?: (item: ScopeTabsItem) => boolean;
  /**
   * The control's words.
   * @default English
   */
  labels?: Partial<ScopeTabsLabels>;
  /**
   * State mode only: `TabsContent` panels, rendered after the row inside the same `Tabs` root.
   * @default undefined
   */
  children?: React.ReactNode;
  /**
   * `capsule`: each tab a pill, the current one a soft fill (the Search page's scope, a hero's
   * switcher). `default`: the list switcher — a soft 8px tile under the current tab, no track.
   * `line`: underlined tabs on a hairline — a settings page's sub-pages (Fields · Statuses ·
   * General), the secondary level under a page's own tabs. `track`: a segmented control — small
   * tabs on a soft 28px track, the current one a raised thumb: tabs inside a panel or a column (the
   * Inbox's For you · Updates) and a switch between views.
   * `pill`: 35px tiles for the head of a floating list (Open · Resolved over a page's comments), the
   * count in the word's own ink.
   * @default "default"
   */
  variant?: "default" | "capsule" | "line" | "track" | "pill";
  /**
   * Extra classes on the root.
   * @default undefined
   */
  className?: string;
}

/**
 * The switcher's look, laid on the shared tab list from here (the `tabs` primitive keeps its own
 * variants): no track, a soft tile under the current tab. `tabs-trigger` is a link tab,
 * `scope-tabs-tab` a state tab.
 */
const LOOK = {
  default: [
    "[&_[data-slot=tabs-list]]:h-7 [&_[data-slot=tabs-list]]:gap-0.5 [&_[data-slot=tabs-list]]:bg-transparent [&_[data-slot=tabs-list]]:p-0",
    // The tile stands from the first picture on; only its slide waits for the measuring.
    "[&_[data-slot=tabs-list]:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:bg-foreground/7 [&_[data-slot=tabs-list]:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:shadow-none dark:[&_[data-slot=tabs-list]:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:bg-foreground/10",
    "[&_[data-slot=tabs-indicator]]:rounded-segment [&_[data-slot=tabs-indicator]]:bg-foreground/7 [&_[data-slot=tabs-indicator]]:shadow-none dark:[&_[data-slot=tabs-indicator]]:bg-foreground/10",
    "[&_[data-slot=tabs-trigger]]:rounded-segment [&_[data-slot=tabs-trigger]]:px-2.5 [&_[data-slot=tabs-trigger]]:text-small [&_[data-slot=tabs-trigger]]:text-muted-foreground [&_[data-slot=tabs-trigger][data-active]]:text-foreground",
    "[&_[data-slot=scope-tabs-tab]]:rounded-segment [&_[data-slot=scope-tabs-tab]]:px-2.5 [&_[data-slot=scope-tabs-tab]]:text-small [&_[data-slot=scope-tabs-tab]]:text-muted-foreground [&_[data-slot=scope-tabs-tab][data-active]]:text-foreground",
  ].join(" "),
  capsule: [
    "[&_[data-slot=tabs-list]]:h-8 [&_[data-slot=tabs-list]]:gap-1 [&_[data-slot=tabs-list]]:rounded-capsule [&_[data-slot=tabs-list]]:bg-transparent [&_[data-slot=tabs-list]]:p-0",
    // The tile stands from the first picture on; only its slide waits for the measuring.
    "[&_[data-slot=tabs-list]:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:bg-foreground/7 [&_[data-slot=tabs-list]:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:shadow-none dark:[&_[data-slot=tabs-list]:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:bg-foreground/10",
    "[&_[data-slot=tabs-indicator]]:rounded-capsule [&_[data-slot=tabs-indicator]]:bg-foreground/7 [&_[data-slot=tabs-indicator]]:shadow-none dark:[&_[data-slot=tabs-indicator]]:bg-foreground/10",
    "[&_[data-slot=tabs-trigger]]:rounded-capsule [&_[data-slot=tabs-trigger]]:px-3.5 [&_[data-slot=tabs-trigger][data-active]]:font-medium",
    "[&_[data-slot=scope-tabs-tab]]:rounded-capsule [&_[data-slot=scope-tabs-tab]]:px-3.5 [&_[data-slot=scope-tabs-tab][data-active]]:font-medium",
  ].join(" "),
  // The capsule's quiet twin for a floating list's head: a 35px tile, the count in the word's ink.
  pill: [
    "[&_[data-slot=tabs-list]]:h-8.75 [&_[data-slot=tabs-list]]:gap-1 [&_[data-slot=tabs-list]]:bg-transparent [&_[data-slot=tabs-list]]:p-0",
    "corner-scope [--corner-outer:var(--corner-composer-inner)]",
    "[&_[data-slot=tabs-list]:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:bg-muted [&_[data-slot=tabs-list]:not(:has(>[data-slot=tabs-indicator]:not([hidden])))>[data-active]]:shadow-none",
    "[&_[data-slot=tabs-indicator]]:rounded-segment [&_[data-slot=tabs-indicator]]:bg-muted [&_[data-slot=tabs-indicator]]:shadow-none",
    "[&_[data-slot=tabs-trigger]]:rounded-segment [&_[data-slot=tabs-trigger]]:px-3 [&_[data-slot=tabs-trigger]]:text-small [&_[data-slot=tabs-trigger]]:text-muted-foreground [&_[data-slot=tabs-trigger][data-active]]:text-foreground",
    "[&_[data-slot=scope-tabs-tab]]:rounded-segment [&_[data-slot=scope-tabs-tab]]:px-3 [&_[data-slot=scope-tabs-tab]]:text-small [&_[data-slot=scope-tabs-tab]]:text-muted-foreground [&_[data-slot=scope-tabs-tab][data-active]]:text-foreground",
    "[&_[data-slot=scope-tabs-count]]:font-medium [&_[data-slot=scope-tabs-count]]:text-current",
  ].join(" "),
  // The `tabs` primitive's small segmented track and raised thumb: its own corners, small type.
  track: [
    "[&_[data-slot=tabs-list]]:h-7 [&_[data-slot=tabs-list]]:gap-0",
    "[&_[data-slot=tabs-trigger]]:px-2.5 [&_[data-slot=tabs-trigger]]:text-small [&_[data-slot=tabs-trigger]]:font-normal [&_[data-slot=tabs-trigger]]:text-muted-foreground [&_[data-slot=tabs-trigger][data-active]]:font-medium [&_[data-slot=tabs-trigger][data-active]]:text-foreground",
    "[&_[data-slot=scope-tabs-tab]]:px-2.5 [&_[data-slot=scope-tabs-tab]]:text-small [&_[data-slot=scope-tabs-tab]]:font-normal [&_[data-slot=scope-tabs-tab]]:text-muted-foreground [&_[data-slot=scope-tabs-tab][data-active]]:font-medium [&_[data-slot=scope-tabs-tab][data-active]]:text-foreground",
  ].join(" "),
  // The `tabs` primitive's own line look: underlined, on a full-width hairline.
  line: "[&_[data-slot=tabs-trigger]]:px-3 [&_[data-slot=scope-tabs-tab]]:px-3",
} as const;

const defaultFormat = (n: number) => n.toLocaleString("en");

/** A tab's name, cut with an ellipsis past 12rem; the full name in a tooltip only while it is cut. */
function useCutName(name: string) {
  const [node, setNode] = React.useState<HTMLSpanElement | null>(null);
  const cut = useOverflow(node, { deps: [name] });
  return { cut, nameRef: setNode };
}

/** The inside of a tab, a folded trigger or a menu row: icon, name, marks, count. */
/**
 * A menu's nodes, fragments opened, split into the destructive items (`variant="destructive"`)
 * and the rest. A divider left at either end of the rest goes: the caller draws its own.
 */
function splitDestructive(node: React.ReactNode): {
  rest: React.ReactNode[];
  destructive: React.ReactNode[];
} {
  const flat: React.ReactNode[] = [];
  // `toArray` keys every node; a fragment's own key prefixes its children's, so none collide.
  const open = (n: React.ReactNode, prefix: string) =>
    React.Children.toArray(n).forEach((child) => {
      if (!React.isValidElement(child)) return void flat.push(child);
      const key = `${prefix}${String(child.key)}`;
      if (child.type === React.Fragment)
        open((child.props as { children?: React.ReactNode }).children, key);
      else flat.push(React.cloneElement(child, { key }));
    });
  open(node, "");
  const destructive: React.ReactNode[] = [];
  const rest: React.ReactNode[] = [];
  for (const child of flat) {
    if (
      React.isValidElement(child) &&
      (child.props as { variant?: string }).variant === "destructive"
    )
      destructive.push(child);
    else rest.push(child);
  }
  const isDivider = (n: React.ReactNode) =>
    React.isValidElement(n) && n.type === DropdownMenuSeparator;
  // A divider never ends the rest or doubles up once the destructive items left.
  const tidy = rest.filter(
    (n, i) => !(isDivider(n) && (i === 0 || isDivider(rest[i - 1]))),
  );
  while (tidy.length > 0 && isDivider(tidy[tidy.length - 1])) tidy.pop();
  return { rest: tidy, destructive };
}

function ScopeTabsLabel({
  item,
  formatCount,
  labels,
  nameRef,
  wrap = false,
  menu = false,
}: {
  item: ScopeTabsItem;
  formatCount: (count: number) => string;
  labels: ScopeTabsLabels;
  nameRef?: React.Ref<HTMLSpanElement>;
  /** Wrap a long name instead of cutting it (the folded menu). */
  wrap?: boolean;
  /** This tab opens a menu when pressed: ▾ takes its icon's place under the pointer. */
  menu?: boolean;
}) {
  return (
    <>
      {menu && item.icon ? (
        <span
          data-slot="scope-tabs-menu-icon"
          className="relative flex size-4 items-center justify-center"
        >
          <span className="flex transition-opacity duration-instant ease-standard group-hover/view-tab:opacity-0 group-focus-visible/view-tab:opacity-0 group-aria-expanded/view-tab:opacity-0">
            {item.icon}
          </span>
          <ChevronDown
            aria-hidden
            className="absolute opacity-0 transition-opacity duration-instant ease-standard group-hover/view-tab:opacity-100 group-focus-visible/view-tab:opacity-100 group-aria-expanded/view-tab:opacity-100"
          />
        </span>
      ) : wrap && item.icon ? (
        // The folded menu's rows: a box that states its size keeps the icon 16px under a finger,
        // as Filter's and View options' rows (a touch row's own glyph is 20px).
        <span className="flex size-4 shrink-0 items-center justify-center">
          {item.icon}
        </span>
      ) : (
        item.icon
      )}
      <span
        ref={nameRef}
        data-slot="scope-tabs-name"
        className={wrap ? "min-w-0 wrap-anywhere" : "max-w-48 min-w-0 truncate"}
      >
        {item.label}
      </span>
      {item.changed ? (
        <>
          <span
            aria-hidden
            data-slot="scope-tabs-changed"
            className="size-1.5 shrink-0 rounded-full bg-ink"
          />
          <span className="sr-only">, {labels.changed}</span>
        </>
      ) : null}
      {item.locked ? (
        <>
          <Lock
            aria-hidden
            data-slot="scope-tabs-lock"
            className="size-3 text-muted-foreground"
          />
          <span className="sr-only">, {labels.locked}</span>
        </>
      ) : null}
      {item.count == null ? null : (
        <span
          data-slot="scope-tabs-count"
          className="font-normal text-muted-foreground tabular-nums"
        >
          {formatCount(item.count)}
        </span>
      )}
    </>
  );
}

/** A tab, or a section's start, without room: out of flow and sight, its width still measured. */
const NO_ROOM_CLASS = "pointer-events-none invisible absolute start-0 top-0";

/** The divider and label before a tab that opens a new section. */
function SectionStart({
  label,
  measured = false,
  noRoom = false,
}: {
  label: string;
  /** One box, for `overflow="rest"` to measure. */
  measured?: boolean;
  noRoom?: boolean;
}) {
  const start = (
    <>
      <span
        aria-hidden
        data-slot="scope-tabs-divider"
        className="mx-1 h-4 w-px shrink-0 self-center bg-border"
      />
      <span
        aria-hidden
        data-slot="scope-tabs-section"
        className="shrink-0 self-center px-1 text-xs text-muted-foreground"
      >
        {label}
      </span>
    </>
  );
  return measured ? (
    <span
      data-section={label}
      className={cn("flex w-max shrink-0", noRoom && NO_ROOM_CLASS)}
    >
      {start}
    </span>
  ) : (
    start
  );
}

/** Whether the item at `index` opens a section (its `section` differs from the tab before it). */
function opensSection(items: readonly ScopeTabsItem[], index: number) {
  const section = items[index]?.section;
  return section !== undefined && section !== items[index - 1]?.section;
}

/** Merge the tab's props into the caller's link element (default `<a>`), keeping its `onClick`. */
function linkElement(
  linkRender: React.ReactElement | undefined,
  props: Record<string, unknown> & {
    className: string;
    onClick: React.MouseEventHandler<HTMLElement>;
  },
): React.ReactElement {
  const template = (linkRender ?? <AppLink />) as React.ReactElement<{
    className?: string;
    onClick?: React.MouseEventHandler<HTMLElement>;
  }>;
  const own = template.props.onClick;
  // No children: the tab (or menu item) that renders through it supplies its own.
  return React.cloneElement(template, {
    ...props,
    className: cn(props.className, template.props.className),
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      own?.(event);
      props.onClick(event);
    },
  } as object);
}

/** A plain left click: the only click that starts a navigation here. */
function plainClick(event: React.MouseEvent<HTMLElement>) {
  return !(
    event.defaultPrevented ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

/**
 * MOT-16: where the current link sits in the strip, as the `--active-tab-*` variables Base UI's
 * `Tabs.Indicator` writes, so the link strip's tile slides exactly as the state list's does.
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
      setBox({
        "--active-tab-left": `${rect.left - outer.left + list.scrollLeft - list.clientLeft}px`,
        "--active-tab-top": `${rect.top - outer.top + list.scrollTop - list.clientTop}px`,
        "--active-tab-width": `${active.offsetWidth}px`,
        "--active-tab-height": `${active.offsetHeight}px`,
      } as React.CSSProperties);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    for (const child of Array.from(list.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [strip, key]);
  return box;
}

/**
 * Link mode's current tab: the clicked one at once (until `currentHref` moves), else the one whose
 * `href` or `also` path matches. A click counts only until the page moves, so returning to the page
 * it left never revives it.
 */
function useLinkCurrent(
  items: readonly ScopeTabsItem[],
  currentHref: string | null,
) {
  const [clicked, setClicked] = React.useState<{
    from: string | null;
    href: string;
  } | null>(null);
  if (clicked && clicked.from !== currentHref) setClicked(null);
  const pending = clicked && clicked.from === currentHref ? clicked.href : null;
  const matched =
    items.find(
      (item) =>
        currentHref !== null &&
        (item.href === currentHref || item.also?.includes(currentHref)),
    )?.href ?? null;
  const current = pending ?? matched;
  const request = (href: string) =>
    // Back to the page already shown: nothing will load, so nothing is pending.
    setClicked(href === matched ? null : { from: currentHref, href });
  return { current, pending, request };
}

const NO_REST: readonly string[] = [];

/**
 * Whether a row that folds will surely fold on a phone, from the length of its names: what the
 * server's markup goes by, so a phone shows the folded row from its first picture on.
 */
function foldsOnPhone(items: readonly ScopeTabsItem[], small: boolean) {
  const [letter, around] = small ? [6.5, 22] : [7, 30];
  const width = items.reduce(
    (sum, { label, icon, count }) =>
      sum +
      Math.min(label.length * letter, 192) +
      around +
      (icon ? 22 : 0) +
      (count === undefined ? 0 : 14),
    0,
  );
  // A 390px phone's room beside the page's gutters.
  return width > 358;
}

/**
 * `overflow="rest"`: the values of the tabs without room, measured before the page is painted
 * (`null` until then). The row's first tabs stay as long as they fit beside the menu that holds the rest; the current tab
 * stays wherever it is, and only when it stands alone may its name be cut.
 */
function useRestTabs(
  strip: React.RefObject<HTMLDivElement | null>,
  items: readonly ScopeTabsItem[],
  current: string | undefined,
  on: boolean,
  key: string,
) {
  const [rest, setRest] = React.useState<readonly string[] | null>(null);
  const latest = React.useRef(items);
  const reportNeed = React.useContext(TabsNeedContext);
  const report = React.useRef(reportNeed);
  React.useLayoutEffect(() => {
    latest.current = items;
    report.current = reportNeed;
  });
  React.useLayoutEffect(() => {
    const list = strip.current;
    const root = list?.parentElement;
    if (!on || !list || !root) return setRest(NO_REST);
    const tabs = [...list.querySelectorAll<HTMLElement>("[data-rest-tab]")];
    const measure = () => {
      const all = latest.current;
      // The current tab gives way beside the menu: what counts is its whole width, else the row
      // fits without the menu, no longer fits, and so on for good.
      const whole = new Map(
        tabs.map((tab) => {
          const { flexShrink } = tab.style;
          tab.style.flexShrink = "0";
          const { width } = tab.getBoundingClientRect();
          tab.style.flexShrink = flexShrink;
          return [tab as Element, width];
        }),
      );
      const width = (el: Element | null | undefined) =>
        el ? (whole.get(el) ?? el.getBoundingClientRect().width) : 0;
      const gapOf = (el: Element) =>
        Number.parseFloat(getComputedStyle(el).columnGap) || 0;
      const gap = gapOf(list);
      const rowGap = gapOf(root);
      const rem = Number.parseFloat(
        getComputedStyle(root.ownerDocument.documentElement).fontSize,
      );
      const more =
        rowGap +
        (width(root.querySelector("[data-slot=scope-tabs-rest]")) ||
          2.25 * rem);
      let room = root.clientWidth + 0.5;
      for (const button of root.querySelectorAll(
        ":scope > [data-fold-reserve]",
      ))
        room -= width(button) + rowGap;
      const need = (shown: readonly ScopeTabsItem[]) =>
        shown.reduce((sum, item, index) => {
          const section = opensSection(shown, index)
            ? width(
                list.querySelector(
                  `[data-section="${CSS.escape(item.section as string)}"]`,
                ),
              ) + gap
            : 0;
          return sum + width(tabs[all.indexOf(item)]) + gap + section;
        }, -gap);
      // What every tab in place needs, with the buttons after them: a host may make that room.
      report.current?.(Math.ceil(need(all) + root.clientWidth + 0.5 - room));
      let kept = all;
      for (let first = all.length - 1; first >= 0; first--) {
        if (need(kept) + (kept.length < all.length ? more : 0) <= room) break;
        kept = all.filter(
          (item, index) => index < first || item.value === current,
        );
      }
      const next = all
        .filter((item) => !kept.includes(item))
        .map((item) => item.value);
      setRest((now) =>
        now?.length === next.length && now.every((v, i) => v === next[i])
          ? now
          : next,
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    // Before the paint that shows the new room: a toolbar that folds a tool after this row's first
    // measurement never shows the tabs that had room without it.
    const observer = new ResizeObserver(() => flushSync(measure));
    for (const el of [root, ...tabs]) observer.observe(el);
    return () => observer.disconnect();
  }, [strip, current, on, key]);
  return rest;
}

/** A tab whose full name shows in a tooltip while the name is cut; the tab stays the one stop. */
function CutTab({
  item,
  render,
  formatCount,
  labels,
  menu,
}: {
  item: ScopeTabsItem;
  render: React.ReactElement;
  formatCount: (count: number) => string;
  labels: ScopeTabsLabels;
  menu?: boolean;
}) {
  const { cut, nameRef } = useCutName(item.label);
  return (
    <Tooltip disabled={!cut}>
      <TooltipTrigger render={render} data-truncated={cut ? "" : undefined}>
        <ScopeTabsLabel
          item={item}
          formatCount={formatCount}
          labels={labels}
          nameRef={nameRef}
          menu={menu}
        />
      </TooltipTrigger>
      <TooltipContent className="max-w-xs break-words">
        {item.label}
      </TooltipContent>
    </Tooltip>
  );
}

/** The places a tab may take: the run of movable tabs around it, in its section's order. */
function reorderRun(
  items: readonly ScopeTabsItem[],
  item: ScopeTabsItem,
  movable: (item: ScopeTabsItem) => boolean,
) {
  const peers = items.filter((other) => other.section === item.section);
  const at = peers.indexOf(item);
  let first = at;
  let last = at;
  while (first > 0 && movable(peers[first - 1]!)) first -= 1;
  while (last < peers.length - 1 && movable(peers[last + 1]!)) last += 1;
  return { peers, at, first, last };
}

/** How far a press travels before it is a drag, not a click. */
const DRAG_START = 5;

/**
 * Dragging a tab along its section: where the line stands (`line`, in the strip's pixels) and the
 * place it lands on release. A drag swallows the click that ends it; Escape drops it.
 */
function useTabDrag(
  strip: React.RefObject<HTMLDivElement | null>,
  items: readonly ScopeTabsItem[],
  onReorder: ((value: string, to: number) => void) | undefined,
  movable: (item: ScopeTabsItem) => boolean,
) {
  const [drag, setDrag] = React.useState<{
    value: string;
    line: number;
  } | null>(null);
  const stop = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => stop.current?.(), []);
  const start = (item: ScopeTabsItem, event: React.PointerEvent) => {
    const root = strip.current;
    if (
      !onReorder ||
      !root ||
      event.button !== 0 ||
      // Ctrl+click opens the system's menu on a Mac, which keeps the release.
      event.ctrlKey ||
      event.pointerType === "touch"
    )
      return;
    stop.current?.();
    const from = event.clientX;
    const { peers, at, first, last } = reorderRun(items, item, movable);
    const tabs = [
      ...root.querySelectorAll<HTMLElement>("[data-slot=scope-tabs-tab]"),
    ];
    // Only the tabs in sight are passed (`overflow="rest"` keeps the others out of the row).
    const seen = peers.filter(
      (peer) => !tabs[items.indexOf(peer)]!.hasAttribute("data-no-room"),
    );
    const boxes = seen.map((peer) =>
      tabs[items.indexOf(peer)]!.getBoundingClientRect(),
    );
    const left = root.getBoundingClientRect().left;
    const rtl = getComputedStyle(root).direction === "rtl";
    let gap: number | null = null;
    let dropped = false;
    // The click that follows a drag's release belongs to the drag.
    const swallowClick = () => {
      const swallow = (click: MouseEvent) => {
        click.stopPropagation();
        click.preventDefault();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() =>
        window.removeEventListener("click", swallow, { capture: true }),
      );
    };
    const move = (next: PointerEvent) => {
      if (next.buttons === 0) return stop.current?.();
      if (dropped) return;
      if (gap === null && Math.abs(next.clientX - from) < DRAG_START) return;
      next.preventDefault();
      // The gap under the pointer: before the first tab whose middle it hasn't passed.
      const found = boxes.findIndex((box) =>
        rtl
          ? next.clientX > box.left + box.width / 2
          : next.clientX < box.left + box.width / 2,
      );
      const place =
        found < 0
          ? peers.indexOf(seen[seen.length - 1]!) + 1
          : peers.indexOf(seen[found]!);
      gap = Math.min(last + 1, Math.max(first, place));
      const after = seen.findIndex((peer) => peers.indexOf(peer) >= gap!);
      const box = boxes[after < 0 ? boxes.length - 1 : after]!;
      const edge = after >= 0 === rtl ? box.right + 1 : box.left - 1;
      setDrag({ value: item.value, line: edge - left });
    };
    const end = () => {
      stop.current?.();
      if (gap === null) return;
      swallowClick();
      if (dropped) return;
      // Out of its own place first: a gap after it is one less.
      const to = gap > at ? gap - 1 : gap;
      if (to !== at) onReorder(item.value, to);
    };
    const key = (next: KeyboardEvent) => {
      if (next.key !== "Escape" || gap === null) return;
      next.stopPropagation();
      // Dropped where it was: the button is still down, and its release is still the drag's.
      dropped = true;
      setDrag(null);
    };
    const cancel = () => stop.current?.();
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key, true);
    stop.current = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key, true);
      stop.current = null;
      setDrag(null);
    };
  };
  return { drag, start };
}

/**
 * Keeps keyboard focus through a fold: a focused tab hands it to the folded menu's trigger as the
 * row folds, and the trigger hands it back to the current tab as the row unfolds. The same where only
 * the tabs without room go (`rest`): to the menu that has them, and back once it is gone. A fold in
 * CSS alone (a toolbar's views below `sm`) counts as a fold. Focus that went elsewhere stays there.
 */
function useFoldFocus(
  strip: React.RefObject<HTMLDivElement | null>,
  folded: boolean,
  rest: string,
) {
  // The last control in the row that had focus: an inert or removed one loses focus without a
  // `focusin` anywhere else.
  const last = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    const root = strip.current?.parentElement;
    if (!root) return;
    const onIn = (event: FocusEvent) => {
      last.current = event.target as HTMLElement;
    };
    const onOut = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const moved = event.relatedTarget as Node | null;
      if (moved && root.contains(moved)) return;
      // Decided after the commit that may have caused it: a control the fold hid or removed (its
      // blur can fire while it is still attached) keeps its claim; leaving for the page drops it.
      queueMicrotask(() => {
        if (last.current !== target) return;
        if (
          target.isConnected &&
          !target.closest("[inert]") &&
          // A tab a window's fold hid in CSS (below `sm`) loses its focus without leaving.
          target.checkVisibility?.({ visibilityProperty: true }) !== false
        )
          last.current = null;
      });
    };
    root.addEventListener("focusin", onIn);
    root.addEventListener("focusout", onOut);
    return () => {
      root.removeEventListener("focusin", onIn);
      root.removeEventListener("focusout", onOut);
    };
  }, [strip]);
  const first = React.useRef(true);
  React.useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const row = strip.current;
    const root = row?.parentElement;
    const was = last.current;
    if (!row || !root || !was) return;
    const active = document.activeElement;
    // Still on the control the fold hid or took away, or dropped to the page.
    if (active && active !== document.body && active !== was) return;
    const target = folded
      ? // A tab, or a control beside the strip the fold hid ("+n", a phone's `+`).
        row.contains(was) ||
        (root.contains(was) &&
          !was.hasAttribute("data-fold-trigger") &&
          was.checkVisibility?.({ visibilityProperty: true }) === false)
        ? root.querySelector<HTMLElement>("[data-fold-trigger]")
        : null
      : was.hasAttribute("data-no-room")
        ? root.querySelector<HTMLElement>("[data-slot=scope-tabs-rest]")
        : was.hasAttribute("data-fold-trigger") ||
            (was.matches("[data-slot=scope-tabs-rest]") && !was.isConnected)
          ? (row.querySelector<HTMLElement>(
              '[aria-current="page"], [role="tab"][aria-selected="true"]',
            ) ??
            row.querySelector<HTMLElement>(
              "a[href], [role=tab]:not([disabled])",
            ))
          : null;
    if (!target) return;
    // The row it lands in may still be settling out of its hidden state: try for a few frames,
    // while nothing else has taken focus.
    let tries = 0;
    const land = () => {
      const now = document.activeElement;
      if (now && now !== document.body && now !== was) return;
      target.focus();
      if (document.activeElement !== target && ++tries < 10)
        requestAnimationFrame(land);
    };
    land();
  }, [folded, rest, strip]);
}

/**
 * `ScopeTabs` — the one switcher: a list page's scope, a record's tabs and a table's saved views.
 * Links when every item has an `href` (or `mode="links"`), else in-place state. A soft tile under
 * the current tab, tabular counts, a fold into one menu when the row does not fit, and optional
 * create and per-view actions.
 *
 * @example
 * // State: the list below re-filters in place
 * <ScopeTabs
 *   value={scope}
 *   onValueChange={setScope}
 *   items={[
 *     { value: "mine", label: "Mine", count: 11 },
 *     { value: "created", label: "Created", count: 5 },
 *     { value: "all", label: "All" },
 *   ]}
 * />
 *
 * @example
 * // Links: each tab is a page
 * <ScopeTabs
 *   label="Project tabs"
 *   currentHref={pathname}
 *   linkRender={<Link href="" scroll={false} />}
 *   items={[
 *     { value: "overview", label: "Overview", href: "/p/12" },
 *     { value: "tasks", label: "Tasks", href: "/p/12/tasks", count: 4 },
 *   ]}
 * />
 *
 * @example
 * // Saved views: create and manage only when the reader may
 * <ScopeTabs
 *   label="Views"
 *   value={view}
 *   onValueChange={setView}
 *   items={views.map((v) => ({ value: v.id, label: v.name, locked: v.locked, changed: v.dirty, section: v.mine ? "Mine" : undefined }))}
 *   onCreate={canCreate ? newView : undefined}
 *   createKinds={[{ value: "grid", label: "Grid" }, { value: "board", label: "Board" }]}
 *   getItemActions={(item) => (canManage ? <DropdownMenuItem>Rename</DropdownMenuItem> : null)}
 * />
 */
export function ScopeTabs<K extends string = string>({
  items,
  mode: modeProp,
  overflow: overflowProp,
  value,
  defaultValue,
  onValueChange,
  currentHref,
  linkRender,
  label = "Scope",
  formatCount = defaultFormat,
  onCreate,
  createKinds,
  getItemActions,
  actionsIn = "button",
  onReorder,
  canReorder,
  labels: labelOverrides,
  children,
  variant = "default",
  className,
}: ScopeTabsProps<K>) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  // A toolbar's views keep what fits ("+2"); on a phone they are one menu with the `+` in it.
  const hostFold = React.useContext(TabsFoldContext);
  const overflow = overflowProp ?? hostFold ?? "menu";
  const mode =
    modeProp ??
    (items.length > 0 && items.every((item) => item.href) ? "links" : "state");
  const links = mode === "links";
  /** A toolbar's views on a phone (CSS, so the server's HTML already has it): one filled menu. */
  const phoneMenu =
    hostFold === "rest" && (overflowProp == null || overflowProp === "rest");

  // State mode's value: controlled, or held here so the folded menu can pick too.
  const [own, setOwn] = React.useState(defaultValue ?? items[0]?.value);
  const stateValue = value ?? own;
  const pick = (next: string) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };

  // Link mode's current tab.
  const linkHref =
    currentHref ??
    items.find((item) => item.value === value)?.href ??
    items[0]?.href ??
    null;
  const link = useLinkCurrent(items, links ? linkHref : null);

  const currentItem =
    (links
      ? items.find((item) => item.href === link.current)
      : items.find((item) => item.value === stateValue)) ?? null;
  const actions =
    currentItem && getItemActions ? getItemActions(currentItem) : null;
  const hasActions = actions != null && actions !== false;
  const inTab = actionsIn === "tab" && !links;

  const keepsRest = overflow === "rest";
  const layoutKey = items
    .map((item) => `${item.value}:${item.label}:${item.count ?? ""}`)
    .join("|");
  const fold = useOverflow<HTMLElement, HTMLDivElement>({
    fold: true,
    disabled: overflow === "none" || keepsRest,
    hysteresis: onCreate || hasActions ? 0 : undefined,
    reserve: (root) => {
      // `actionsIn="tab"`: the `+` gives way before the tabs do.
      if (inTab && currentItem) return 0;
      let trailing = 0;
      for (const button of root.querySelectorAll<HTMLElement>(
        ":scope > [data-fold-reserve]",
      ))
        // A merged ⋯ (folded) stands for both buttons, so the room to unfold stays the same.
        trailing +=
          (button.getBoundingClientRect().width + 4) *
          (button.hasAttribute("data-merged") ? 2 : 1);
      return trailing;
    },
    deps: [layoutKey, onCreate != null, hasActions],
  });
  const folded = fold.folded;
  /** Not measured yet: a phone gets the folded row, a wider page the tabs. */
  const foldedOnPhone =
    phoneMenu ||
    (!fold.measured &&
      foldsOnPhone(items, variant === "default" || variant === "track"));
  const strip = React.useRef<HTMLDivElement>(null);
  const restTabs = useRestTabs(
    strip,
    items,
    currentItem?.value,
    keepsRest,
    `${layoutKey}|${onCreate != null}|${hasActions}`,
  );
  const rest = restTabs ?? NO_REST;
  const shown =
    rest.length > 0
      ? items.filter((item) => !rest.includes(item.value))
      : items;
  // `actionsIn="tab"`: the `+` stands beside the tabs only where all of them keep their place.
  const beside = useOverflow<HTMLElement, HTMLDivElement>({
    fold: true,
    disabled: !inTab || !onCreate,
    hysteresis: 0,
    // The icon button (28px at the browser's own text size) and the gap before it.
    reserve: (root) =>
      Number.parseFloat(
        getComputedStyle(root.ownerDocument.documentElement).fontSize,
      ) * 2,
    deps: [layoutKey],
  });
  // With no tab current there is no menu to hold it: the `+` stays where it is. Views that only
  // overflow into "+n" keep it too (restStates-more-views-bar): the rest is measured with its room.
  const createInTab =
    inTab &&
    onCreate != null &&
    currentItem != null &&
    (folded || beside.folded);

  const stripRef = React.useMemo(
    () => mergeRefs<HTMLDivElement>(strip, fold.contentRef, beside.contentRef),
    [fold.contentRef, beside.contentRef],
  );
  const rowRef = React.useMemo(
    () => mergeRefs<HTMLElement>(fold.rootRef, beside.rootRef),
    [fold.rootRef, beside.rootRef],
  );
  // A toolbar's views fold into its menu below `sm` in CSS alone: the focus follows that fold too.
  const phoneWindow = useMediaQuery("phone");
  useFoldFocus(strip, folded || (foldedOnPhone && phoneWindow), rest.join("|"));
  const indicatorBox = useCurrentLinkBox(
    strip,
    links ? `${link.current ?? ""}|${layoutKey}` : "",
  );

  const kinds: readonly ScopeTabsCreateKind<K>[] =
    createKinds && createKinds.length > 0
      ? createKinds
      : [{ value: "new" as K, label: labels.create }];
  const createItems = onCreate
    ? kinds.map((kind) => (
        <React.Fragment key={kind.value}>
          {kind.apart ? <DropdownMenuSeparator /> : null}
          <DropdownMenuItem onClick={() => onCreate(kind.value)}>
            {/* A lone kind is "New view" itself: its +, where the views' icons stand and as large
                (16px in a box that states its size). */}
            {(kind.icon ??
              (kinds.length === 1 ? <Plus aria-hidden /> : null)) != null ? (
              <span className="flex size-4 shrink-0 items-center justify-center">
                {kind.icon ?? <Plus aria-hidden />}
              </span>
            ) : null}
            {kind.description ? (
              <ItemContent>
                <ItemTitle>{kind.label}</ItemTitle>
                <ItemDescription>{kind.description}</ItemDescription>
              </ItemContent>
            ) : (
              kind.label
            )}
          </DropdownMenuItem>
        </React.Fragment>
      ))
    : null;
  // Under the name of what they make, so a kind is one word: "Grid", "Board".
  const createGroup = createItems ? (
    <DropdownMenuGroup>
      {kinds.length > 1 ? (
        <DropdownMenuLabel>{labels.create}</DropdownMenuLabel>
      ) : null}
      {createItems}
    </DropdownMenuGroup>
  ) : null;
  // Folded, the `+` and the ⋯ become one ⋯ (the item's actions, then the kinds).
  const merged = !inTab && folded && createItems != null && hasActions;
  const single = kinds.length === 1 ? kinds[0] : undefined;

  const createControl =
    onCreate && !merged && !createInTab ? (
      single ? (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={single.label}
          data-slot="scope-tabs-create"
          data-fold-reserve=""
          // On a phone in a toolbar the + is "New view" in the views menu.
          className={phoneMenu ? "max-sm:hidden" : undefined}
          onClick={() => onCreate(single.value)}
        >
          <Plus />
        </Button>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.create}
                data-slot="scope-tabs-create"
                data-fold-reserve=""
                className={phoneMenu ? "max-sm:hidden" : undefined}
              >
                <Plus />
              </Button>
            }
          />
          <DropdownMenuContent align="start">{createGroup}</DropdownMenuContent>
        </DropdownMenu>
      )
    ) : null;

  const actionsMenu =
    hasActions && currentItem && !inTab ? (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.actions(currentItem.label)}
              data-slot="scope-tabs-actions"
              data-fold-reserve=""
              data-merged={merged ? "" : undefined}
            >
              <Ellipsis />
            </Button>
          }
        />
        <DropdownMenuContent align="start">
          {actions}
          {merged ? (
            <>
              <DropdownMenuSeparator />
              {createGroup}
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null;

  // The open tab's own menu (`actionsIn="tab"`).
  const tabMenu =
    inTab && currentItem && (hasActions || createInTab) ? (
      <>
        {hasActions ? actions : null}
        {hasActions && createInTab ? <DropdownMenuSeparator /> : null}
        {createInTab ? createGroup : null}
      </>
    ) : null;
  const [menuAt, setMenuAt] = React.useState<DropdownMenuPoint | null>(null);
  const openTab = () =>
    strip.current?.querySelector<HTMLElement>(
      '[role="tab"][aria-selected="true"]',
    ) ?? null;
  const openTabMenu = () => {
    const box = openTab()?.getBoundingClientRect();
    if (!box) return;
    const rtl = getComputedStyle(strip.current!).direction === "rtl";
    setMenuAt({ x: rtl ? box.right : box.left, y: box.bottom });
  };
  // The row folded, or the menu's content went: a menu closed that way stays closed.
  const menuGone = folded || tabMenu == null;
  if (menuGone && menuAt) setMenuAt(null);
  const closeTabMenu = () => {
    setMenuAt(null);
    // Back to the tab, unless what was chosen took the focus (a dialog).
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const now = document.activeElement;
        if (
          !now ||
          now === document.body ||
          now.matches("[data-slot=dropdown-menu-point]")
        )
          openTab()?.focus({ preventScroll: true });
      }),
    );
  };
  const { announce, Announcer } = useAnnouncer();
  const movable = (item: ScopeTabsItem) =>
    onReorder != null && (canReorder?.(item) ?? true);
  const { drag, start: startDrag } = useTabDrag(
    strip,
    items,
    onReorder,
    movable,
  );
  /** Alt+Shift+←/→: one place along the tab's section. */
  const moveByKey = (item: ScopeTabsItem, event: React.KeyboardEvent) => {
    if (!event.altKey || !event.shiftKey) return false;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return false;
    if (!movable(item)) return false;
    event.preventDefault();
    event.stopPropagation();
    const { peers, at, first, last } = reorderRun(items, item, movable);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const to = at + ((event.key === "ArrowRight") !== rtl ? 1 : -1);
    if (to < first || to > last) return true;
    onReorder?.(item.value, to);
    announce(labels.moved(item.label, to + 1, peers.length));
    return true;
  };
  // A press counts only on a tab that was open before it: the press that opens a view shows it.
  const pressed = React.useRef<string | undefined>(undefined);
  const tabMenuProps = (item: ScopeTabsItem, current: boolean) =>
    !inTab
      ? {
          onPointerDown: (event: React.PointerEvent) => {
            if (movable(item)) startDrag(item, event);
          },
          onKeyDownCapture: (event: React.KeyboardEvent) => {
            moveByKey(item, event);
          },
        }
      : {
          onPointerDown: (event: React.PointerEvent) => {
            pressed.current = stateValue;
            if (movable(item)) startDrag(item, event);
          },
          onKeyDownCapture: (event: React.KeyboardEvent) => {
            moveByKey(item, event);
          },
          onClick: (event: React.MouseEvent) => {
            // `detail` 0: Enter or Space, which has no press before it.
            const was = event.detail === 0 ? stateValue : pressed.current;
            if (current && tabMenu && was === item.value) openTabMenu();
          },
          onKeyDown: (event: React.KeyboardEvent) => {
            if (event.key !== "ArrowDown" || !current || !tabMenu) return;
            event.preventDefault();
            openTabMenu();
          },
          onContextMenu: (event: React.MouseEvent) => {
            if (!current || !tabMenu) return;
            event.preventDefault();
            openTabMenu();
          },
          ...(current &&
            tabMenu && {
              "aria-haspopup": "menu" as const,
              "aria-expanded": menuAt !== null,
            }),
        };

  /** The folded menu's rows, grouped by section like the row. */
  const foldRows = (
    row: (item: ScopeTabsItem) => React.ReactNode,
    of: readonly ScopeTabsItem[] = items,
  ) => {
    const groups: { section?: string; items: ScopeTabsItem[] }[] = [];
    of.forEach((item, index) => {
      if (index === 0 || opensSection(of, index))
        groups.push({ section: item.section, items: [] });
      groups[groups.length - 1]!.items.push(item);
    });
    return groups.map((group, index) => (
      <React.Fragment key={`${group.section ?? ""}-${index}`}>
        {index > 0 ? <DropdownMenuSeparator /> : null}
        <DropdownMenuGroup>
          {group.section ? (
            <DropdownMenuLabel>{group.section}</DropdownMenuLabel>
          ) : null}
          {group.items.map(row)}
        </DropdownMenuGroup>
      </React.Fragment>
    ));
  };

  const radioRow = (item: ScopeTabsItem) => (
    <DropdownMenuRadioItem
      key={item.value}
      value={item.value}
      disabled={item.disabled}
    >
      {/* Its words where a touch row's words stand (12px after the icon), so they line up with
          "New view" under them. */}
      <span className="flex min-w-0 items-center gap-1.5 pointer-coarse:gap-3">
        <ScopeTabsLabel
          item={item}
          formatCount={formatCount}
          labels={labels}
          wrap
        />
      </span>
    </DropdownMenuRadioItem>
  );

  /** A menu row that is a real link: modifier and middle clicks, the context menu and the router
   * all behave as on a tab; the current one is ticked. */
  const linkRow = (item: ScopeTabsItem) => (
    <DropdownMenuItem
      key={item.value}
      render={linkElement(linkRender, {
        href: item.href,
        "aria-current": item.href === link.current ? "page" : undefined,
        "aria-label": item["aria-label"],
        className: "",
        onClick: (event) => {
          if (plainClick(event) && item.href !== link.current)
            link.request(item.href as string);
        },
      })}
    >
      <span className="flex min-w-0 flex-1 items-center gap-1.5 pointer-coarse:gap-3">
        <ScopeTabsLabel
          item={item}
          formatCount={formatCount}
          labels={labels}
          wrap
        />
      </span>
      {item.href === link.current ? (
        <Check aria-hidden className="text-muted-foreground" />
      ) : null}
    </DropdownMenuItem>
  );

  // `overflow="rest"`: the tabs without room.
  const restMenu =
    rest.length > 0 ? (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size={
                variant === "capsule" || variant === "pill" ? "default" : "sm"
              }
              data-slot="scope-tabs-rest"
              aria-label={labels.rest(rest.length)}
              className={cn(
                "shrink-0 font-normal text-muted-foreground tabular-nums",
                phoneMenu && "max-sm:hidden",
                variant === "capsule"
                  ? "h-8 rounded-capsule px-3.5 text-sm"
                  : variant === "pill"
                    ? "h-8.75 rounded-segment px-3 text-small"
                    : "h-7 rounded-segment px-2.5 text-small",
              )}
            >
              +{formatCount(rest.length)}
            </Button>
          }
        />
        <DropdownMenuContent align="start">
          {links ? (
            foldRows(
              linkRow,
              items.filter((item) => rest.includes(item.value)),
            )
          ) : (
            <DropdownMenuRadioGroup
              value={stateValue}
              onValueChange={(next) => pick(String(next))}
            >
              {foldRows(
                radioRow,
                items.filter((item) => rest.includes(item.value)),
              )}
            </DropdownMenuRadioGroup>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null;

  const foldMenu =
    folded || foldedOnPhone ? (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              data-slot="scope-tabs-fold-trigger"
              data-fold-trigger=""
              aria-label={
                currentItem
                  ? `${label}: ${currentItem["aria-label"] ?? currentItem.label}`
                  : label
              }
              className={cn(
                // It gives way before the ⋯ beside it, whatever the name's length.
                "max-w-full min-w-0 shrink gap-1.5 font-medium",
                foldedOnPhone && !folded && "sm:hidden",
                variant === "capsule"
                  ? "h-8 rounded-capsule px-3.5 text-sm"
                  : phoneMenu
                    ? // A phone toolbar's views: the current one, filled, at a button's 36px, its
                      // icon in ink (more specific than the ghost button's grey).
                      "h-9 rounded-control bg-state-tile ps-3 pe-2 text-sm [&_span_svg:not([class*='text-']):not([data-icon-tone])]:text-foreground"
                    : variant === "pill"
                      ? "h-8.75 rounded-segment px-3 text-small"
                      : "h-7 rounded-segment px-2.5 text-small",
              )}
            >
              {currentItem ? (
                <span className="flex min-w-0 items-center gap-1.5 overflow-hidden [&>svg]:shrink-0">
                  <ScopeTabsLabel
                    item={currentItem}
                    formatCount={formatCount}
                    labels={labels}
                  />
                </span>
              ) : (
                // None current (a page under the nav that isn't one of its tabs): the row's name.
                <span className="min-w-0 truncate">{label}</span>
              )}
              <ChevronDown aria-hidden className="text-muted-foreground" />
            </Button>
          }
        />
        <DropdownMenuContent
          align="start"
          // views390: one icon size in the menu — the view's actions' glyphs at the views' 16px,
          // plain, checkbox and radio rows alike, so every label stands on one line (said with two
          // :not()s to outrank the touch row's own 20px).
          className={
            phoneMenu
              ? "pointer-coarse:[&_:is([data-slot=dropdown-menu-item],[data-slot=dropdown-menu-checkbox-item],[data-slot=dropdown-menu-radio-item])>svg:not([class*='size-']):not([class*='size-'])]:size-4 pointer-coarse:[&_[data-slot=dropdown-menu-sub-trigger]>svg:first-child:not([class*='size-'])]:size-4"
              : undefined
          }
        >
          {links ? (
            foldRows(linkRow)
          ) : (
            <DropdownMenuRadioGroup
              value={stateValue}
              onValueChange={(next) => pick(String(next))}
            >
              {foldRows(radioRow)}
            </DropdownMenuRadioGroup>
          )}
          {phoneMenu && tabMenu ? (
            // views390: a destructive action ("Delete view") comes last, after New view.
            (() => {
              const { rest: kept, destructive } = splitDestructive(tabMenu);
              return (
                <>
                  {kept.length > 0 ? (
                    <>
                      <DropdownMenuSeparator />
                      {kept}
                    </>
                  ) : null}
                  {createGroup && !createInTab && !merged ? (
                    <>
                      <DropdownMenuSeparator />
                      {createGroup}
                    </>
                  ) : null}
                  {destructive.length > 0 ? (
                    <>
                      <DropdownMenuSeparator />
                      {destructive}
                    </>
                  ) : null}
                </>
              );
            })()
          ) : (
            <>
              {tabMenu ? (
                <>
                  <DropdownMenuSeparator />
                  {tabMenu}
                </>
              ) : null}
              {phoneMenu && createGroup && !createInTab && !merged ? (
                <>
                  <DropdownMenuSeparator />
                  {createGroup}
                </>
              ) : null}
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null;

  const restStrip = cn(
    keepsRest && "min-w-0 justify-start",
    // Not measured yet: the tabs that don't fit beside the menu stand on a line that is cut off, so
    // none shows that then leaves.
    keepsRest &&
      restTabs === null &&
      "max-w-[calc(100%-2.25rem)] flex-wrap content-start overflow-clip",
    // Alone, the current tab's name is cut where the room ends.
    rest.length > 0 && "[&>[data-active]]:min-w-0 [&>[data-active]]:shrink",
  );
  // Folded, the measured row stays mounted out of flow, hidden and inert.
  const hiddenRow = folded
    ? "pointer-events-none invisible absolute start-0 top-0 max-w-none"
    : foldedOnPhone
      ? "max-sm:pointer-events-none max-sm:invisible max-sm:absolute max-sm:start-0 max-sm:top-0 max-sm:max-w-none"
      : undefined;
  const listVariant = variant === "line" ? "line" : "default";
  const rowClass = cn(
    "relative flex w-full min-w-0 items-center gap-1",
    folded && "overflow-x-clip",
    foldedOnPhone && "max-sm:overflow-x-clip",
    LOOK[variant],
  );

  if (links) {
    return (
      <nav
        ref={rowRef}
        aria-label={label}
        aria-busy={link.pending ? true : undefined}
        data-slot="scope-tabs"
        data-scope-tabs="link"
        data-variant={variant}
        data-pending={link.pending ? "" : undefined}
        data-folded={folded ? "" : undefined}
        className={cn("group/tabs", rowClass, className)}
      >
        <div
          ref={stripRef}
          data-slot="tabs-list"
          data-orientation="horizontal"
          data-variant={listVariant}
          data-overflow="visible"
          data-fold-content=""
          aria-hidden={folded || undefined}
          inert={folded || undefined}
          className={cn(
            tabsListVariants({ variant: listVariant, overflow: "visible" }),
            hiddenRow,
            restStrip,
          )}
        >
          <span
            aria-hidden
            data-slot="tabs-indicator"
            data-variant={listVariant}
            data-orientation="horizontal"
            hidden={indicatorBox === null}
            style={indicatorBox ?? undefined}
            className={tabsIndicatorVariants({ variant: listVariant })}
          />
          {items.map((item, index) => {
            const isCurrent = item.href === link.current;
            const noRoom = rest.includes(item.value);
            return (
              <React.Fragment key={item.value}>
                {opensSection(items, index) ||
                opensSection(shown, shown.indexOf(item)) ? (
                  <SectionStart
                    label={item.section as string}
                    measured={keepsRest}
                    noRoom={!opensSection(shown, shown.indexOf(item))}
                  />
                ) : null}
                <CutTab
                  item={item}
                  formatCount={formatCount}
                  labels={labels}
                  render={linkElement(linkRender, {
                    href: item.href,
                    "aria-current": isCurrent ? "page" : undefined,
                    "aria-label":
                      item["aria-label"] ??
                      (item.icon ? item.label : undefined),
                    "data-active": isCurrent ? "" : undefined,
                    "data-pending": item.href === link.pending ? "" : undefined,
                    "data-slot": "tabs-trigger",
                    "data-rest-tab": "",
                    // Without room it stays for the measure, out of sight, the reading order and
                    // the Tab key: the "+n" menu has it.
                    "data-no-room": noRoom ? "" : undefined,
                    "aria-hidden": noRoom || undefined,
                    tabIndex: noRoom ? -1 : undefined,
                    className: cn(
                      tabsTriggerVariants(),
                      "flex-none",
                      noRoom && cn(NO_ROOM_CLASS, "w-max"),
                    ),
                    onClick: (event) => {
                      if (plainClick(event) && !isCurrent)
                        link.request(item.href as string);
                    },
                  })}
                />
              </React.Fragment>
            );
          })}
        </div>
        {foldMenu}
        {restMenu}
        {createControl}
        {actionsMenu}
      </nav>
    );
  }

  return (
    <Tabs
      data-scope-tabs="state"
      data-variant={variant}
      value={stateValue}
      onValueChange={(next) => pick(String(next))}
      className={cn("w-full min-w-0", className)}
    >
      <div
        ref={rowRef}
        data-slot="scope-tabs"
        data-folded={folded ? "" : undefined}
        className={rowClass}
      >
        <TabsList
          ref={stripRef}
          variant={listVariant}
          overflow="visible"
          aria-label={label}
          data-fold-content=""
          aria-hidden={folded || undefined}
          inert={folded || undefined}
          className={cn(hiddenRow, restStrip)}
        >
          {items.map((item, index) => (
            <React.Fragment key={item.value}>
              {opensSection(items, index) ||
              opensSection(shown, shown.indexOf(item)) ? (
                <SectionStart
                  label={item.section as string}
                  measured={keepsRest}
                  noRoom={!opensSection(shown, shown.indexOf(item))}
                />
              ) : null}
              <CutTab
                item={item}
                formatCount={formatCount}
                labels={labels}
                menu={item.value === stateValue && tabMenu != null}
                render={
                  <TabsTrigger
                    {...tabMenuProps(item, item.value === stateValue)}
                    value={item.value}
                    // Disabled without room too, so the arrow keys pass it.
                    disabled={item.disabled || rest.includes(item.value)}
                    aria-label={
                      item["aria-label"] ?? (item.icon ? item.label : undefined)
                    }
                    data-slot="scope-tabs-tab"
                    data-rest-tab=""
                    data-no-room={rest.includes(item.value) ? "" : undefined}
                    data-dragging={drag?.value === item.value ? "" : undefined}
                    className={cn(
                      "flex-none data-dragging:opacity-50",
                      inTab && "group/view-tab",
                      rest.includes(item.value) && cn(NO_ROOM_CLASS, "w-max"),
                    )}
                  />
                }
              />
            </React.Fragment>
          ))}
          {drag ? (
            <span
              aria-hidden
              data-slot="scope-tabs-drop-line"
              className="pointer-events-none absolute inset-y-0.5 w-0.5 -translate-x-1/2 rounded-capsule bg-info"
              style={{ left: drag.line }}
            />
          ) : null}
        </TabsList>
        {onReorder ? <Announcer /> : null}
        {foldMenu}
        {restMenu}
        {createControl}
        {actionsMenu}
        {inTab && !folded ? (
          <DropdownMenuAtPoint
            point={tabMenu ? menuAt : null}
            onClose={closeTabMenu}
            aria-label={
              currentItem ? labels.actions(currentItem.label) : undefined
            }
          >
            {tabMenu}
          </DropdownMenuAtPoint>
        ) : null}
      </div>
      {children}
    </Tabs>
  );
}
