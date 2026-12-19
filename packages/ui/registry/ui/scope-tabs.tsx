// @vegastack scope-tabs@0.178.0 sha256-0HlNLNAWbfSUcVs3RbmWtCUCr/uxsqQ0J8BYoKLOSFc=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { RouteTabs } from "@/components/ui/route-tabs";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

/* ---
`ScopeTabs` is the one segmented control for a page's scope or view tabs (API-50): "My tasks ·
Created by me · My reports" over a list (UI ground rules P4: title, then these tabs, then the toolbar), and a
record's own tabs ("Overview · Tasks · Files"). The phone draws the same control with the same props.

It takes one list of items and has two modes. Give every item an `href` and it is navigation: a named
`nav` of links (`RouteTabs` underneath), the current one marked `aria-current="page"`, links rendered
through `linkRender` (your router's `Link`; nothing here imports a framework). Leave `href` out and it
is state: a Base UI tab list (`Tabs` underneath), controlled through `value`/`onValueChange` or
uncontrolled through `defaultValue`, with optional `TabsContent` panels as children.

Both modes slide one indicator under the current tab (MOT-16 `motion-indicator`, owned by `Tabs` and
`RouteTabs`), show counts in muted tabular figures, and fold into one menu — the current tab and ▾ —
when the row does not fit the room it is given (measured, never clipped and never scrolled).
--- */

/** One scope tab. */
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
   * The page this tab opens. When every item has one, the tabs are links (link mode).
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
}

/** Props accepted by `ScopeTabs`. */
export interface ScopeTabsProps {
  /** The tabs, in order. */
  items: readonly ScopeTabsItem[];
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
   * @default the provider's link, else <a />
   */
  linkRender?: React.ReactElement;
  /**
   * The row's accessible name ("Scope", "Project tabs").
   * @default "Scope"
   */
  label?: string;
  /**
   * Formats a count.
   * @default (n) => n.toLocaleString("en")
   */
  formatCount?: (count: number) => string;
  /**
   * State mode only: `TabsContent` panels, rendered after the row inside the same `Tabs` root.
   * @default undefined
   */
  children?: React.ReactNode;
  /**
   * `capsule`: no track; each tab a pill, the current one a soft fill (the Search page's scope, a
   * hero's switcher), its corner concentric with the row. `default`: the segmented track.
   * @default "default"
   */
  variant?: "default" | "capsule";
  /**
   * Extra classes on the root.
   * @default undefined
   */
  className?: string;
}

/**
 * The capsule look, laid on the shared tab list from here (the `tabs` primitive keeps its two
 * variants): no track, pill tabs 32px tall, the sliding indicator a soft foreground fill.
 */
const CAPSULE = [
  "[&_[data-slot=tabs-list]]:h-8 [&_[data-slot=tabs-list]]:gap-1 [&_[data-slot=tabs-list]]:rounded-capsule [&_[data-slot=tabs-list]]:bg-transparent [&_[data-slot=tabs-list]]:p-0",
  "[&_[data-slot=tabs-indicator]]:rounded-capsule [&_[data-slot=tabs-indicator]]:bg-foreground/7 [&_[data-slot=tabs-indicator]]:shadow-none dark:[&_[data-slot=tabs-indicator]]:bg-foreground/10",
  "[&_[data-slot=scope-tabs-tab]]:rounded-capsule [&_[data-slot=scope-tabs-tab]]:px-3.5 [&_[data-slot=scope-tabs-tab][data-active]]:font-medium",
  "[&_[data-slot=tabs-trigger]]:rounded-capsule [&_[data-slot=tabs-trigger]]:px-3.5 [&_[data-slot=tabs-trigger][data-active]]:font-medium",
].join(" ");

const defaultFormat = (n: number) => n.toLocaleString("en");

function ScopeTabsLabel({
  item,
  formatCount,
}: {
  item: ScopeTabsItem;
  formatCount: (count: number) => string;
}) {
  return (
    <>
      {item.icon}
      <span className="min-w-0 truncate">{item.label}</span>
      {item.count == null ? null : (
        <span
          data-slot="scope-tabs-count"
          className="text-muted-foreground tabular-nums"
        >
          {formatCount(item.count)}
        </span>
      )}
    </>
  );
}

/**
 * `ScopeTabs` — the one segmented control for a list page's scope tabs and a record's tabs: links
 * when every item has an `href`, else in-place state. One sliding indicator, tabular counts, and a
 * fold into one menu when the row does not fit.
 *
 * @example
 * // State: the list below re-filters in place
 * <ScopeTabs
 *   value={scope}
 *   onValueChange={setScope}
 *   items={[
 *     { value: "mine", label: "My tasks", count: 12 },
 *     { value: "created", label: "Created by me" },
 *     { value: "reports", label: "My reports" },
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
 */
export function ScopeTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  currentHref,
  linkRender,
  label = "Scope",
  formatCount = defaultFormat,
  children,
  variant = "default",
  className,
}: ScopeTabsProps) {
  const capsule = variant === "capsule";
  const linkMode = items.length > 0 && items.every((item) => item.href);

  if (linkMode) {
    const current =
      currentHref ??
      items.find((item) => item.value === value)?.href ??
      items[0]?.href ??
      null;
    return (
      <RouteTabs
        data-scope-tabs="link"
        data-variant={variant}
        label={label}
        overflow="menu"
        currentHref={current}
        linkRender={linkRender}
        formatCount={formatCount}
        className={cn("w-full", capsule && CAPSULE, className)}
        tabs={items.map((item) => ({
          href: item.href as string,
          // RouteTabs draws the count itself; the label carries the icon.
          label: item.icon ? (
            <>
              {item.icon}
              {item.label}
            </>
          ) : (
            item.label
          ),
          count: item.count,
          also: item.also,
          "aria-label":
            item["aria-label"] ?? (item.icon ? item.label : undefined),
        }))}
      />
    );
  }

  return (
    <Tabs
      data-scope-tabs="state"
      data-variant={variant}
      value={value}
      defaultValue={
        value === undefined ? (defaultValue ?? items[0]?.value) : undefined
      }
      onValueChange={(next) => onValueChange?.(String(next))}
      className={cn("w-full min-w-0", capsule && CAPSULE, className)}
    >
      <TabsList overflow="menu" aria-label={label}>
        {items.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            aria-label={item["aria-label"]}
            data-slot="scope-tabs-tab"
            className="flex-none"
          >
            <ScopeTabsLabel item={item} formatCount={formatCount} />
          </TabsTrigger>
        ))}
      </TabsList>
      {children}
    </Tabs>
  );
}
