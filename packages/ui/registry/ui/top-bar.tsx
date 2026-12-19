// @vegastack top-bar@0.182.0 sha256-SWKoFTRMh4zFaClSntX7DqBCkKYTVFh5Wi7V7ws5tq4=

import * as React from "react";
import { cn } from "@vegastack/design";
import { ChevronLeft, ChevronRight, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";

export {
  TopBarSearch,
  type TopBarSearchAsk,
  type TopBarSearchProps,
} from "@/components/ui/top-bar-client";

/* ---
WHY THIS SHAPE — one bar over the whole app (Layout v2, D1).

A 44px bar runs the full width of the window above the rail, the column and the page, on every
page: the app's own controls in three slots — leading (the column toggle), centre (the desktop
app's back and forward, the app's History, and the one "Search or ask anything…" box with its Ask
chip: ⌘K, ⌘J) and trailing ("? Help", `TopBarHelp`). The workspace and the account are the
rail's two ends (LAY-26). The centre slot is centred on the window, whatever the two sides hold.
The bar sits on the window's canvas (`--shell-canvas`), with the rail, above the page's card.

In the desktop app it is the window's title row: with `data-desktop-titlebar="macos"|"windows"` on
`<html>` the bar drags the window, its controls stay clickable, and its ends clear the window's own
buttons (`--shell-titlebar-mac-inset` before the leading slot, `--shell-titlebar-win-inset` after
the trailing one; the desktop app writes the real widths from its `titleBarGeometry`, 0 in full
screen). In a browser the leading slot's first control sits on the rail's centre line, so the bar
and the rail share one axis. On a phone (under 40rem of shell) the bar is hidden: the page's own
top row takes over. It renders on the server; only the search box, which prints the platform's
shortcuts, is a client leaf.
--- */

/** Props accepted by `TopBar`. */
export type TopBarProps = React.ComponentProps<"header">;

/**
 * `TopBar` — the app's 44px top bar: `TopBarLeading`, `TopBarCenter` and
 * `TopBarTrailing`. Pass it to `Shell` as `globalBar`; it is the desktop app's title row.
 *
 * @example
 * <TopBar>
 *   <TopBarLeading><ShellColumnToggle /></TopBarLeading>
 *   <TopBarCenter>
 *     <TopBarHistory history={history} /><RecentButton />
 *     <TopBarSearch label="Search or ask anything…" onClick={openSearch} ask={{ label: "Ask William", onClick: openAsk }} />
 *   </TopBarCenter>
 *   <TopBarTrailing><HelpMenu trigger={<TopBarHelp />} … /></TopBarTrailing>
 * </TopBar>
 */
export function TopBar({ className, ...props }: TopBarProps) {
  return (
    <header
      data-slot="top-bar"
      data-shell-region="global-bar"
      tabIndex={-1}
      className={cn(
        // Equal side columns and no padding of its own, so the centre slot is the window's centre.
        // The top bar is the app's frame, not page content: everything in it is a capsule
        // (`capsule-scope` re-points control, segment and icon), its icon buttons circles (BRD-12).
        "capsule-scope @container/global-bar grid h-(--shell-globalbar-height) min-w-0 flex-none grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 bg-shell-canvas text-sidebar-foreground outline-none @max-[40rem]/shell:hidden",
        // The desktop title row drags the window; everything you can press stays pressable.
        "in-data-desktop-titlebar:[-webkit-app-region:drag] in-data-desktop-titlebar:[&_:is(button,a,input,[role=button],[role=combobox])]:[-webkit-app-region:no-drag]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `TopBarLeading` — the bar's start: the column toggle, back and forward, the workspace
 * switcher.
 *
 * @example
 * <TopBarLeading><ShellColumnToggle /><WorkspaceSwitcher /></TopBarLeading>
 */
export function TopBarLeading({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="top-bar-leading"
      className={cn(
        "flex min-w-0 items-center justify-start gap-0.5",
        // In a browser the first control (28px) sits on the rail's centre line: half the rail,
        // less its 1px edge, less half the control. In the desktop app the traffic lights win.
        "ps-[calc(var(--shell-rail-width)/2-0.875rem)]",
        // The window's buttons stay on their physical edge in either direction: the traffic lights
        // on the left (the leading slot's side in LTR), Windows' captions on the right.
        "in-data-[desktop-titlebar=macos]:ltr:ps-[max(var(--shell-titlebar-mac-inset),calc(var(--shell-rail-width)/2-0.875rem))]",
        "in-data-[desktop-titlebar=windows]:rtl:ps-[max(calc(var(--shell-titlebar-win-inset)+0.5rem),calc(var(--shell-rail-width)/2-0.875rem))]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `TopBarCenter` — the bar's middle, centred on the window as one group: the desktop app's
 * ‹ ›, the app's History, then the search (or search-or-ask) box.
 *
 * @example
 * <TopBarCenter><RecentButton /><TopBarSearch onClick={openSearch} /></TopBarCenter>
 */
export function TopBarCenter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="top-bar-center"
      className={cn(
        "flex min-w-0 items-center justify-center gap-1",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `TopBarTrailing` — the bar's end: "? Help".
 *
 * @example
 * <TopBarTrailing><HelpMenu trigger={<TopBarHelp dot={unread ? "new updates" : undefined} />} … /></TopBarTrailing>
 */
export function TopBarTrailing({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="top-bar-trailing"
      className={cn(
        "flex min-w-0 items-center justify-end gap-1 pe-2",
        // The Windows caption buttons sit over the bar's end.
        "in-data-[desktop-titlebar=windows]:ltr:pe-[calc(var(--shell-titlebar-win-inset)+0.5rem)]",
        "in-data-[desktop-titlebar=macos]:rtl:pe-[max(var(--shell-titlebar-mac-inset),0.5rem)]",
        className,
      )}
      {...props}
    />
  );
}

/** Back and forward: the desktop app's history (browsers have their own). */
export interface TopBarHistoryState {
  canGoBack: boolean;
  canGoForward: boolean;
  back: () => void;
  forward: () => void;
}

/** Props accepted by `TopBarHistory`. */
export interface TopBarHistoryProps extends React.ComponentProps<"div"> {
  /** Where the window can go, and how to go there. */
  history: TopBarHistoryState;
}

/**
 * `TopBarHistory` — ‹ › in the leading slot. Render it in the desktop app only; a browser has
 * its own back and forward.
 *
 * @example
 * {history ? <TopBarHistory history={history} /> : null}
 */
export function TopBarHistory({
  history,
  className,
  ...props
}: TopBarHistoryProps) {
  return (
    <div
      data-slot="top-bar-history"
      // A narrow bar keeps its room for the workspace: ‹ › leave (the window keeps ⌘[ and ⌘]).
      className={cn(
        "flex flex-none items-center gap-0.5 @max-3xl/global-bar:hidden",
        className,
      )}
      {...props}
    >
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Back"
        disabled={!history.canGoBack}
        onClick={history.back}
      >
        <ChevronLeft aria-hidden="true" className="rtl:-scale-x-100" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Forward"
        disabled={!history.canGoForward}
        onClick={history.forward}
      >
        <ChevronRight aria-hidden="true" className="rtl:-scale-x-100" />
      </Button>
    </div>
  );
}

/** Props accepted by `TopBarHelp`. */
export interface TopBarHelpProps extends Omit<
  React.ComponentProps<typeof Button>,
  "variant" | "size"
> {
  /**
   * Something new the person hasn't seen (What's new, a tip): a brand-blue dot on the icon, and
   * these words read after the label ("new updates").
   * @default undefined
   */
  dot?: string;
  /** The words in the pill. @default 'Help' */
  label?: string;
}

/**
 * `TopBarHelp` — "? Help" in the trailing slot (LAY-26): a ghost pill with the help icon and
 * its label, with the brand-blue dot while there is something new. Pass it as a `HelpMenu`'s
 * trigger.
 *
 * @example
 * <HelpMenu trigger={<TopBarHelp dot={unread ? "new updates" : undefined} />} … />
 */
export function TopBarHelp({
  dot,
  label = "Help",
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: TopBarHelpProps) {
  return (
    <Button
      data-slot="top-bar-help"
      variant="ghost"
      size="sm"
      aria-label={ariaLabel ?? (dot ? `${label} (${dot})` : undefined)}
      className={cn(
        "gap-1.5 rounded-capsule ps-2 pe-3 text-sm font-medium [&_svg:not([class*='size-'])]:size-4.5",
        className,
      )}
      {...props}
    >
      <span className="relative grid place-items-center">
        <CircleHelp aria-hidden="true" />
        {dot ? (
          <span
            data-slot="top-bar-help-dot"
            aria-hidden="true"
            className="absolute -end-0.5 -top-0.5 size-2 rounded-capsule bg-info shadow-[0_0_0_2px_var(--shell-canvas)]"
          />
        ) : null}
      </span>
      <span className="@max-3xl/global-bar:sr-only">{label}</span>
      {children}
    </Button>
  );
}
