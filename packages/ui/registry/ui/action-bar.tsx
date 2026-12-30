// @vegastack action-bar@0.231.8 sha256-k9GxK/WfS7KTTXOcfcBBYGPg8aG9FwI4160SdpSAv5I=

"use client";

import * as React from "react";
import { Toolbar } from "@base-ui/react/toolbar";
import { cn } from "@vegastack/design";
import { EllipsisIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMediaQuery } from "@/components/ui/use-media-query";

/* ---
`ActionBar` exists because three different jobs kept asking for the same object — a
floating contextual bar with a status region on one side and actions on the other:
bulk selection ("5 selected · Tag · Archive"), unsaved changes
("Unsaved changes · Discard · Save"), and batch progress ("Importing 340 of 1,000 ·
Cancel"). Naming it for one caller (`bulk-bar`) would have guaranteed a near-duplicate,
so bulk selection is its most common recipe, not its identity.

It must NOT own selection: `DataList`/grids already own `selectedIds`, and this bar only
consumes a count through the `status` slot. It also deliberately keeps results
persistent — the CRM pattern it serves retains failed rows as selection after a bulk
action, so the outcome summary lives in the bar's own `status`, not in a toast that
discards state the user is still holding.

Positioning: viewport-centred by default (auto margins — never `left: 50%`, which
mis-centres against a sidebar). Pass `containerRef` to centre over a measured container
instead: the bar tracks that element's box via ResizeObserver and positions off a
unitless CSS custom property (`--action-bar-x`, consumed as `calc(var(--action-bar-x) *
1px)`), so inline style stays custom-properties-only.

Docking: the bar sits 16px above the bottom edge, plus `--dock-inset-bottom` when something else
docks there — `GlobalAudioPlayer` sets it on the `Shell` root while it is open — so the bar
floats over the player instead of on it.

Stacking: `z-10` — the bar floats over page content and is correctly covered by any dialog
opened from one of its actions, which upstream puts at `z-50`. It stays flat: separation is
`bg-background` plus the one hairline, not a shadow.
--- */

/** A secondary action of an `ActionBar` — a button on a wide screen, a ⋯ menu item on a phone. */
export interface ActionBarSecondaryAction {
  /** A stable key (defaults to the label when it is a string). */
  key?: string;
  /** The action's label. */
  label: React.ReactNode;
  /** A leading icon. */
  icon?: React.ReactNode;
  /** Called when the action is chosen. */
  onClick?: () => void;
  /** Paint it as a destructive action. */
  destructive?: boolean;
  /** Disable the action. */
  disabled?: boolean;
}

/** Props accepted by `ActionBar`. */
export interface ActionBarProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Whether the bar is shown. It stays mounted while hidden (translated below
   * the viewport edge, `data-active="false"`), so the enter/exit transition is
   * pure CSS and the live region survives.
   * @default true
   */
  open?: boolean;
  /**
   * The status region — a count ("5 selected"), a state ("Unsaved changes"),
   * or progress ("Importing 340 of 1,000…"). Rendered before the actions.

   * @default undefined
   */
  status?: React.ReactNode;
  /**
   * Text announced politely when it changes. Defaults to `status` when that is
   * a plain string; pass explicitly when `status` is composite markup.

   * @default undefined
   */
  announcement?: string;
  /**
   * Dim and inert the actions while a bulk operation is in flight
   * (`aria-busy` + non-interactive), keeping the status region readable.
   * @default false
   */
  pending?: boolean;
  /**
   * Centre the bar over this element instead of the viewport — measured via
   * `getBoundingClientRect`, kept live through ResizeObserver plus window
   * resize/scroll, so a content area beside a sidebar gets a truly centred
   * bar. (A container that moves without any resize or scroll event — a
   * transition-driven layout shift — re-measures on the next of either.)

   * @default undefined
   */
  containerRef?: React.RefObject<HTMLElement | null>;
  /**
   * Secondary actions, after the `children` (the primary ones). From `sm` up they are buttons in
   * the bar; below `sm` (a phone) they fold into a ⋯ menu, so the primary actions stay visible and
   * the bar never scrolls sideways.
   * @default undefined
   */
  secondaryActions?: readonly ActionBarSecondaryAction[];
  /**
   * The ⋯ menu trigger's accessible name.
   * @default "More actions"
   */
  moreLabel?: string;
  /**
   * Controls that close the set, after `secondaryActions` — a separator and a Clear button. They
   * join the toolbar's arrow-key order (compose {@link ActionBarButton} and
   * {@link ActionBarSeparator}) and never fold into the ⋯ menu.
   * @default undefined
   */
  end?: React.ReactNode;
  /**
   * Accessible name for the toolbar.
   * @default "Actions"
   */
  "aria-label"?: string;
  /**
   * The actions. Compose {@link ActionBarButton} and {@link ActionBarSeparator}: Base UI's toolbar
   * builds its single tab stop from the items that register with it, so a bare `<Button>` renders
   * but keeps its own tab stop and the arrow keys skip it.
   *
   * @default undefined
   */
  children?: React.ReactNode;
}

/**
 * `ActionBar` — a floating contextual bar: status on one side, action children
 * on the other. Bulk selection is its most common recipe (never its owner —
 * the host's list keeps `selectedIds`); unsaved-changes and batch-progress bars
 * are the same object with different words.
 *
 * It is a Base UI `Toolbar` (audit B8-11): one tab stop, arrow keys between the
 * actions, Shift+Tab out. Compose the actions as {@link ActionBarButton} and
 * {@link ActionBarSeparator} — those are what register with the roving order.
 *
 * Enter/exit is the shared docked-control pair: `motion-dock-in` (150ms,
 * `ease-emphasized`) and `motion-dock-out` (100ms, `ease-exit`), translate and
 * fade, no scale — no mount/unmount, no JS animation.
 *
 * @example
 * <ActionBar open={count > 0} status={`${count} selected`}>
 *   <ActionBarButton onClick={tag}>Tag</ActionBarButton>
 *   <ActionBarSeparator />
 *   <ActionBarButton render={<Button variant="destructive" size="sm" />}>
 *     Archive
 *   </ActionBarButton>
 * </ActionBar>
 */
export function ActionBar({
  open = true,
  status,
  announcement,
  pending = false,
  containerRef,
  secondaryActions,
  moreLabel = "More actions",
  end,
  "aria-label": ariaLabel = "Actions",
  className,
  children,
  style,
  ref,
  ...props
}: ActionBarProps) {
  // Measured horizontal centre of the container (viewport px, unitless).
  const [centerX, setCenterX] = React.useState<number | null>(null);
  // Its width too: a list beside an open panel is narrower than the window.
  const [roomX, setRoomX] = React.useState<number | null>(null);
  // Refs are not reactive — resolve the current element on every render (a
  // same-value setState is a no-op) so a container that mounts AFTER the bar
  // still gets measured.
  const [containerEl, setContainerEl] = React.useState<HTMLElement | null>(
    null,
  );
  React.useEffect(() => {
    setContainerEl(containerRef?.current ?? null);
  });

  React.useEffect(() => {
    if (!containerEl) {
      setCenterX(null);
      setRoomX(null);
      return;
    }
    const update = () => {
      const rect = containerEl.getBoundingClientRect();
      setCenterX(rect.left + rect.width / 2);
      setRoomX(rect.width);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(containerEl);
    window.addEventListener("resize", update);
    // The rect is viewport-relative while the bar is fixed — horizontal page
    // scroll shifts the container without a resize.
    window.addEventListener("scroll", update, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [containerEl]);

  // Below `sm` the secondary actions fold into the ⋯ menu.
  const narrow = useMediaQuery("(max-width: 639.98px)");
  // Docked on a phone, icon + text actions keep their words while they fit between the count and
  // ×, and go icon-only only when they don't: one or two actions keep saying what they do.
  const actionsRef = React.useRef<HTMLDivElement>(null);
  const [wordsFit, setWordsFit] = React.useState(true);
  // The width the actions took with their words, measured while they showed.
  const wordsWidth = React.useRef(0);
  // A different set of actions is measured again with its words, before it paints.
  const actionSet = `${wordsOf(children)}|${secondaryActions?.length ?? 0}`;
  React.useLayoutEffect(() => {
    wordsWidth.current = 0;
    setWordsFit(true);
  }, [actionSet, narrow]);
  React.useLayoutEffect(() => {
    const el = actionsRef.current;
    if (!narrow || !el) return;
    const check = () => {
      if (wordsFit) {
        if (el.scrollWidth > el.clientWidth + 1) {
          wordsWidth.current = el.scrollWidth;
          setWordsFit(false);
        }
      } else if (wordsWidth.current && el.clientWidth >= wordsWidth.current) {
        setWordsFit(true);
      }
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [narrow, wordsFit, actionSet]);
  const measured = centerX != null;
  const resolvedAnnouncement =
    announcement ?? (typeof status === "string" ? status : undefined);

  return (
    <Toolbar.Root
      ref={ref}
      data-slot="action-bar"
      data-active={open ? "true" : "false"}
      data-pending={pending ? "" : undefined}
      // A hidden bar must not keep focusable, activatable controls — `inert`
      // removes the subtree from the tab order and the a11y tree while the
      // element stays mounted for the CSS exit transition.
      inert={!open || undefined}
      aria-label={ariaLabel}
      // Unitless measured centre; the class consumes it as calc(var(--action-bar-x) * 1px).
      style={
        {
          ...style,
          ...(measured
            ? {
                "--action-bar-x": String(centerX),
                "--action-bar-room": String(roomX),
              }
            : null),
        } as React.CSSProperties
      }
      className={cn(
        // Never wider than the viewport (`100vw`, not the containing block), whatever it is centred on,
        // nor (below) than the list it is centred on: its actions scroll between the count and ×.
        "fixed z-10 flex w-fit max-w-[calc(100vw-var(--spacing)*8)] items-center gap-2 rounded-capsule corner-scope border border-border bg-background py-1.5 ps-4 pe-2 max-sm:ps-3",
        // Pinned to the bottom viewport edge → add the safe-area inset, and stack over whatever
        // docks below it (`GlobalAudioPlayer` sets `--dock-inset-bottom` while it is open).
        "bottom-[calc(var(--spacing)*4+env(safe-area-inset-bottom)+var(--dock-inset-bottom,0px))]",
        measured
          ? "start-[calc(var(--action-bar-x)*1px)] max-w-[min(calc(100vw-var(--spacing)*8),max(calc(var(--spacing)*72),calc(var(--action-bar-room)*1px)))] -translate-x-1/2 rtl:translate-x-1/2"
          : "inset-x-0 mx-auto",
        // A phone docks it full width (8px in from each edge) above the safe area; its actions go
        // icon-only when their words don't fit, so the count, the actions and × keep to one row.
        "max-sm:start-2 max-sm:end-2 max-sm:mx-0 max-sm:w-auto max-sm:max-w-none max-sm:translate-x-0 max-sm:rtl:translate-x-0",
        // The shared docked-control grammar (audit B8-11 / D11 amendment #7): 150ms in on
        // `ease-emphasized`, 100ms out on `ease-exit`, translate + fade and no scale. Only the
        // DISTANCE is stated here — the bar clears its own height plus the bottom gap and the
        // safe-area inset — because that is the one part of a dock that is geometry, not grammar.
        "data-[active=true]:motion-dock-in data-[active=true]:translate-y-0 data-[active=false]:motion-dock-out data-[active=false]:translate-y-[calc(100%+var(--spacing)*4+env(safe-area-inset-bottom)+var(--dock-inset-bottom,0px))]",
        className,
      )}
      {...props}
      // What a toast looks for to stand above (`toast`), whatever `data-slot` a list gives its bar.
      data-action-bar=""
    >
      <ActionBarDockedContext.Provider value={narrow && !wordsFit}>
        {status != null ? (
          <div
            data-slot="action-bar-status"
            className="flex shrink-0 items-center text-xs whitespace-nowrap text-muted-foreground"
          >
            {status}
          </div>
        ) : null}
        <Toolbar.Group
          ref={actionsRef}
          data-slot="action-bar-actions"
          aria-busy={pending || undefined}
          // `inert`, not just pointer-events: a bulk operation in flight must not
          // be re-triggerable from the keyboard either.
          inert={pending || undefined}
          className={cn(
            // On a phone the bar is capped at the screen width less its margins, and
            // `secondaryActions` fold into a ⋯ menu so the primary ones fit. The actions never
            // shrink into each other (a label under its own icon); an over-long set scrolls.
            "relative flex min-w-0 items-center gap-1 overflow-x-auto *:shrink-0 max-sm:flex-1",
            pending && "opacity-50 select-none",
          )}
        >
          {children}
          {secondaryActions?.length ? (
            narrow ? (
              <DropdownMenu>
                {/* Base UI's pattern: the toolbar item renders the menu trigger. */}
                <ActionBarButton
                  render={
                    <DropdownMenuTrigger
                      data-slot="action-bar-more"
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={moreLabel}
                        />
                      }
                    />
                  }
                >
                  <EllipsisIcon aria-hidden />
                </ActionBarButton>
                <DropdownMenuContent align="end" side="top">
                  {secondaryActions.map((action, index) => (
                    <DropdownMenuItem
                      key={action.key ?? secondaryKey(action, index)}
                      variant={action.destructive ? "destructive" : "default"}
                      disabled={action.disabled}
                      onClick={action.onClick}
                    >
                      {action.icon}
                      {action.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              secondaryActions.map((action, index) => (
                <ActionBarButton
                  key={action.key ?? secondaryKey(action, index)}
                  disabled={action.disabled}
                  onClick={action.onClick}
                  render={
                    <Button
                      variant={action.destructive ? "destructive" : "ghost"}
                      size="sm"
                    />
                  }
                >
                  {action.icon}
                  {action.label}
                </ActionBarButton>
              ))
            )
          ) : null}
        </Toolbar.Group>
        {/* Outside the scrolling actions, so a narrow bar never takes it out of reach. */}
        {end != null ? (
          <div
            data-slot="action-bar-end"
            inert={pending || undefined}
            className={cn(
              "-ms-1 flex shrink-0 items-center gap-1",
              pending && "opacity-50 select-none",
            )}
          >
            {end}
          </div>
        ) : null}
        <span
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {open ? resolvedAnnouncement : undefined}
        </span>
      </ActionBarDockedContext.Provider>
    </Toolbar.Root>
  );
}

function secondaryKey(action: ActionBarSecondaryAction, index: number) {
  return typeof action.label === "string" ? action.label : String(index);
}

/** Props accepted by `ActionBarButton`. */
export type ActionBarButtonProps = React.ComponentPropsWithRef<
  typeof Toolbar.Button
>;

/**
 * `ActionBarButton` — one action inside an {@link ActionBar}, and the reason the bar's roving
 * focus is a real promise rather than a role that lies.
 *
 * Base UI's toolbar builds its single tab stop from the items that REGISTER with it, so an action
 * has to be a `Toolbar.Button` to join the arrow-key order; a bare `<Button>` dropped into the bar
 * still renders, but stays its own tab stop and the arrows skip it. This is that registration, with
 * the bar's default action shape (a `ghost` `sm` button) already applied.
 *
 * Pass `render` to change the shape — a destructive action, an icon `Button`, a menu trigger:
 *
 * @example
 * <ActionBarButton onClick={tag}>Tag</ActionBarButton>
 * <ActionBarButton render={<Button variant="destructive" size="sm" />}>
 *   Archive
 * </ActionBarButton>
 */
export function ActionBarButton({
  render,
  children,
  ...props
}: ActionBarButtonProps) {
  const docked = React.useContext(ActionBarDockedContext);
  // Docked on a phone with no room for the words, an icon + text action shows its icon alone; the
  // text stays its name.
  const parts = React.Children.toArray(children as React.ReactNode);
  const iconOnly =
    docked &&
    parts.length > 1 &&
    React.isValidElement(parts[0]) &&
    parts.slice(1).every((part) => typeof part === "string");
  return (
    <Toolbar.Button
      data-slot="action-bar-button"
      data-icon-only={iconOnly ? "" : undefined}
      render={
        render ??
        (iconOnly ? (
          <Button variant="ghost" size="icon-sm" />
        ) : (
          <Button variant="ghost" size="sm" />
        ))
      }
      {...props}
    >
      {iconOnly ? (
        <>
          {parts[0]}
          <span className="sr-only">{parts.slice(1).join("")}</span>
        </>
      ) : (
        (children as React.ReactNode)
      )}
    </Toolbar.Button>
  );
}

/** The words of a set of actions, through fragments and elements: what their width depends on. */
function wordsOf(node: React.ReactNode): string {
  return React.Children.toArray(node)
    .map((child) =>
      typeof child === "string" || typeof child === "number"
        ? String(child)
        : React.isValidElement<{ children?: React.ReactNode }>(child)
          ? `[${wordsOf(child.props.children)}]`
          : "",
    )
    .join("");
}

/** Whether the bar is docked full-width (a phone) with no room for words: its actions go icon-only. */
const ActionBarDockedContext = React.createContext(false);

/** Props accepted by `ActionBarSeparator`. */
export type ActionBarSeparatorProps = React.ComponentPropsWithRef<
  typeof Toolbar.Separator
>;

/**
 * `ActionBarSeparator` — the hairline between two clusters of actions. `Toolbar.Separator` takes
 * the orientation perpendicular to the toolbar, so a horizontal bar gets a vertical rule without
 * being told.
 *
 * @example <ActionBarSeparator />
 */
export function ActionBarSeparator({
  className,
  ...props
}: ActionBarSeparatorProps) {
  return (
    <Toolbar.Separator
      data-slot="action-bar-separator"
      className={cn("mx-0.5 h-4 w-px shrink-0 bg-border", className)}
      {...props}
    />
  );
}
