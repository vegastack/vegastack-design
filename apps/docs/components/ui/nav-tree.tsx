// @vegastack nav-tree@0.205.10 sha256-xLKGQz2C92JkgbBxdvgWiJQv8RbBUMV8gbD+lzc4xdI=

"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "@vegastack/design";
import { ChevronRight } from "lucide-react";

/* ---
WHY THIS SHAPE — one tree for every column (Layout v2, D9).

Every module column (Home, Spaces, Library, Settings, Tasks…) lists its places the same way:
sections with a title, items left-aligned with that title, and children indented by one step of
the spacing scale (12px). There is no chevron gutter at the start of a row: a parent's fold
control sits at its END, so a parent and its siblings keep their labels on one line. The small
indent alone shows what belongs to what: no thread lines (operator, 17-11-2026: keep the
indentation close, without the lines).

Two levels at most (operator, 18-11-2026, rule N3): a first-level row has its 16px icon; a child is
text only, one step in, so the component never draws an icon below the first level; its one
exception is a 14px `mark` (a project's progress ring in the Spaces tree, decision 92). A third level
is a design error: it still renders, but warns in development.

Rows are 32px, and 44px (`size="touch"`, or by themselves in a shell narrower than 40rem, where
the column is a phone sheet). The height is one variable (`--nav-tree-row`). A label is never cut
short: one that does not fit the column's width wraps to a second line (two at most) and the row
grows, with its icon, count and controls held on the first line.

Stable (L34): nothing reorders under the person's eyes. While the pointer is over a section or
keyboard focus is inside it, and it is on screen, its rows keep the order they had: new rows join at the
end (so the hovered row never moves), and the new order lands once the pointer leaves, focus leaves
or the list scrolls out of view. Pinned rows lead their list in the order given and never move.
A parent's fold state can live in the app's store (`foldStore` + `foldKey`), so it survives
navigation, and a parent holding the current row opens; the current row scrolls into view
(nearest edge, never smooth).

Keyboard (on top of Tab, which reaches every row): ↑ ↓ move between visible rows, Home and End
jump to the ends, → opens a folded parent or moves into it, ← folds an open parent or moves to
its parent. Enter follows the row's link or presses its button.
--- */

// Bundlers replace `process.env.NODE_ENV` at build time; declared here so consumers without
// @types/node still type-check the dev-only warning below.
declare const process: { env: { NODE_ENV?: string } };

type NavTreeSize = "default" | "touch" | "drawer";

const DepthContext = React.createContext(0);

/** Whether the enclosing section is holding its order (pointer or focus inside, on screen). */
const HeldContext = React.createContext(false);

/**
 * Where parents' fold state lives across navigation: `read` returns a stored open state (or
 * `undefined` for none), `write` stores one. Keys are the items' `foldKey`s.
 */
export interface NavTreeFoldStore {
  read: (key: string) => boolean | undefined;
  write: (key: string, open: boolean) => void;
}

const FoldStoreContext = React.createContext<NavTreeFoldStore | null>(null);

/**
 * `navTreeStorage` — a `NavTreeFoldStore` kept in `localStorage` under one key (a JSON map of
 * `foldKey` → open), for a column whose fold state should outlive the page.
 *
 * @example <NavTree foldStore={navTreeStorage("vs:nav:spaces")}>…</NavTree>
 */
export function navTreeStorage(storageKey: string): NavTreeFoldStore {
  const load = (): Record<string, boolean> => {
    try {
      const raw = globalThis.localStorage?.getItem(storageKey);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  };
  return {
    read: (key) => load()[key],
    write: (key, open) => {
      try {
        globalThis.localStorage?.setItem(
          storageKey,
          JSON.stringify({ ...load(), [key]: open }),
        );
      } catch {
        // Storage full or blocked: the fold still works for this visit.
      }
    },
  };
}

type Keyed = React.ReactElement<{ pinned?: boolean }>;

/**
 * The children in the order to show: pinned rows first (in the order given), then the rest —
 * while `held`, in the order they had when the hold began, with new rows added at the end.
 */
function useStableOrder(
  children: React.ReactNode,
  held: boolean,
): React.ReactNode[] {
  const items = React.Children.toArray(children);
  const keyOf = (child: React.ReactNode) =>
    React.isValidElement(child) ? String(child.key) : "";
  const incoming = items.map(keyOf);
  const [frozen, setFrozen] = React.useState<string[] | null>(null);
  // Derived state, set during render (React's "storing information from previous renders").
  if (held && frozen === null) setFrozen(incoming);
  if (!held && frozen !== null) setFrozen(null);
  const pinned = (child: React.ReactNode) =>
    React.isValidElement(child) && Boolean((child as Keyed).props.pinned);
  const lead = items.filter(pinned);
  const rest = items.filter((child) => !pinned(child));
  if (!held || frozen === null) return [...lead, ...rest];
  const byKey = new Map(rest.map((child) => [keyOf(child), child]));
  const before = new Set(frozen);
  const kept = frozen.filter((key) => byKey.has(key));
  const added = rest.map(keyOf).filter((key) => !before.has(key));
  return [...lead, ...[...kept, ...added].map((key) => byKey.get(key)!)];
}

const ROW = '[data-slot="nav-tree-item"]';

/** The most a scroller's edge fade covers, in px (`--scroll-fade-size`'s ceiling). */
const SCROLL_FADE = 32;

/** Rows not inside a folded parent, in order. */
function visibleRows(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(ROW)).filter(
    (row) => !row.closest("[hidden]"),
  );
}

/** A row the keyboard can land on: not a disabled button or link. */
function enabled(row: HTMLElement): boolean {
  return !row.matches(":disabled, [aria-disabled='true']");
}

/** The first enabled row from `from`, stepping by `step` (the current row itself never counts). */
function step(rows: HTMLElement[], from: number, by: 1 | -1) {
  for (let i = from + by; i >= 0 && i < rows.length; i += by)
    if (enabled(rows[i]!)) return rows[i];
  return undefined;
}

/**
 * While the action shows over a label's end, the label fades out before it (`--nav-tree-fade` is how
 * much of the label the action covers). A mask, so it reads on any row fill.
 */
const FADE =
  "[--nav-tree-mask:linear-gradient(to_left,transparent_var(--nav-tree-fade),black_calc(var(--nav-tree-fade)+--spacing(6)))] rtl:[--nav-tree-mask:linear-gradient(to_right,transparent_var(--nav-tree-fade),black_calc(var(--nav-tree-fade)+--spacing(6)))] pointer-fine:group-focus-within/nav-tree-row:[mask-image:var(--nav-tree-mask)] pointer-fine:group-hover/nav-tree-row:[mask-image:var(--nav-tree-mask)] pointer-fine:group-has-data-popup-open/nav-tree-row:[mask-image:var(--nav-tree-mask)]";

function rowOf(el: Element | null): HTMLElement | null {
  const li = el?.closest<HTMLElement>('[data-slot="nav-tree-row"]');
  return li?.querySelector<HTMLElement>(`:scope > div > ${ROW}`) ?? null;
}

/** Props accepted by `NavTree`. */
export interface NavTreeProps extends React.ComponentProps<"div"> {
  /**
   * Row height: `default` is 32px (44px inside a shell narrower than 40rem, where the column is a
   * phone sheet); `touch` is always 44px, for a list in a phone sheet of its own; `drawer` is a
   * phone's navigation drawer: 52px rows with 16px text, 44px for the ones nested under them.
   * @default 'default'
   */
  size?: NavTreeSize;
  /**
   * Where parents keep their fold state across navigation (`navTreeStorage(key)`, or the app's
   * own store); a parent opts in with a `foldKey`. @default undefined
   */
  foldStore?: NavTreeFoldStore;
}

/**
 * `NavTree` — a column's navigation: `NavTreeSection`s of `NavTreeItem`s, with the arrow keys
 * moving between rows and folding parents. Put it inside the shell's `ShellColumn` (the
 * navigation landmark) or any `nav`.
 *
 * @example
 * <NavTree>
 *   <NavTreeSection label="Views">
 *     <NavTreeItem icon={<ListChecks />} label="My tasks" count={12} href="/tasks" active />
 *   </NavTreeSection>
 * </NavTree>
 */
export function NavTree({
  size = "default",
  foldStore,
  className,
  onKeyDown,
  ...props
}: NavTreeProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || event.metaKey) return;
    const root = event.currentTarget;
    const target = event.target as HTMLElement;
    // Keys typed into a field inside the tree (a rename box) are the field's.
    if (target.matches("input, textarea, select, [contenteditable='true']"))
      return;
    const current = rowOf(target);
    if (!current) return;
    const rows = visibleRows(root);
    const at = rows.indexOf(current);
    const rtl = getComputedStyle(root).direction === "rtl";
    const into = rtl ? "ArrowLeft" : "ArrowRight";
    const out = rtl ? "ArrowRight" : "ArrowLeft";
    const li = current.closest<HTMLElement>('[data-slot="nav-tree-row"]')!;
    const fold = li.querySelector<HTMLElement>(
      ':scope > div > [data-slot="nav-tree-fold"]',
    );
    const open = fold?.getAttribute("aria-expanded") === "true";
    let next: HTMLElement | null | undefined;
    if (event.key === "ArrowDown") next = step(rows, at, 1);
    else if (event.key === "ArrowUp") next = step(rows, at, -1);
    else if (event.key === "Home") next = step(rows, -1, 1);
    else if (event.key === "End") next = step(rows, rows.length, -1);
    else if (event.key === into && fold) {
      if (!open) fold.click();
      else
        next = Array.from(
          li.querySelectorAll<HTMLElement>(
            `:scope > [data-slot="nav-tree-group"] > li > div > ${ROW}`,
          ),
        ).find(enabled);
    } else if (event.key === out) {
      if (fold && open) fold.click();
      else next = rowOf(li.parentElement);
    } else return;
    event.preventDefault();
    next?.focus();
  };
  return (
    <FoldStoreContext value={foldStore ?? null}>
      <div
        data-slot="nav-tree"
        data-size={size}
        className={cn("group/nav-tree flex flex-col gap-1", className)}
        onKeyDown={handleKeyDown}
        {...props}
      />
    </FoldStoreContext>
  );
}

/** Props accepted by `NavTreeSection`. */
export interface NavTreeSectionProps extends Omit<
  React.ComponentProps<"section">,
  "title"
> {
  /** The section's title, above its items, left-aligned with them. @default undefined */
  label?: React.ReactNode;
  /** An action beside the title (a + button). @default undefined */
  action?: React.ReactNode;
  /**
   * Hold the rows' order while the pointer or focus is inside and the list is on screen; the new
   * order lands when they leave (L34). Give each item a stable `key`. @default true
   */
  stable?: boolean;
}

/**
 * `NavTreeSection` — a titled group of items. Without a `label` it is a plain list (the column's
 * first group of views).
 *
 * @example
 * <NavTreeSection label="Spaces" action={<Button size="icon-xs" variant="ghost" aria-label="New space"><Plus /></Button>}>…</NavTreeSection>
 */
export function NavTreeSection({
  label,
  action,
  stable = true,
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: NavTreeSectionProps) {
  const id = React.useId();
  const ref = React.useRef<HTMLElement>(null);
  const [pointer, setPointer] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [onScreen, setOnScreen] = React.useState(true);
  React.useEffect(() => {
    const el = ref.current;
    if (!stable || !el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry?.isIntersecting ?? true),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [stable]);
  const held = stable && (pointer || focused) && onScreen;
  const rows = useStableOrder(children, held);
  return (
    <section
      ref={ref}
      data-slot="nav-tree-section"
      data-held={held ? "" : undefined}
      aria-labelledby={label ? id : undefined}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== "touch") setPointer(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setPointer(false);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        // Keyboard focus holds the order; focus a click leaves behind does not, or a list
        // would wait for a click elsewhere before taking its new order.
        setFocused(event.target.matches(":focus-visible"));
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setFocused(false);
      }}
      className={cn(
        // The row height lives here, so a section works inside a NavTree or on its own. A section
        // with no label adds no gap of its own: its rows follow the section above one pixel apart.
        "flex flex-col",
        !label && "not-first:-mt-0.75",
        "[--nav-tree-row:--spacing(8)] group-data-[size=touch]/nav-tree:[--nav-tree-row:--spacing(11)] not-group-data-[size=drawer]/nav-tree:@max-[40rem]/shell:[--nav-tree-row:--spacing(11)] group-data-[size=drawer]/nav-tree:[--nav-tree-row:--spacing(13)] group-data-[size=drawer]/nav-tree:[&_[data-slot=nav-tree-group]]:[--nav-tree-row:--spacing(11)]",
        className,
      )}
      {...props}
    >
      {label ? (
        <div className="flex h-9 items-center justify-between gap-2 ps-2 pe-1 pt-2">
          <h3
            id={id}
            className="min-w-0 truncate text-xs font-medium text-muted-foreground"
          >
            {label}
          </h3>
          {action}
        </div>
      ) : null}
      <ul role="list" className="flex flex-col gap-px">
        <HeldContext value={held}>{rows}</HeldContext>
      </ul>
    </section>
  );
}

/** Props accepted by `NavTreeItem`. */
export interface NavTreeItemProps extends Omit<
  React.ComponentProps<"a">,
  "children"
> {
  /** The item's name. */
  label: React.ReactNode;
  /** Its icon, 16px. First-level rows only: a child row never draws one (rule N3). @default undefined */
  icon?: React.ReactNode;
  /** A count at the end, muted and tabular; a number (or digits) over 99 shows "99+". Zero or empty shows nothing. @default undefined */
  count?: number | string;
  /**
   * A state at the row's end in the count's place: an unread dot, a working spinner. The ⋯
   * `action` takes its place on hover and focus, as it does the count's.
   * @default undefined
   */
  trail?: React.ReactNode;
  /**
   * A second-level row's small mark (14px), before its label: a project's `ProjectRing` in the
   * Spaces tree (decision 92). First-level rows use `icon`.
   * @default undefined
   */
  mark?: React.ReactNode;
  /** Whether this is the current place. @default false */
  active?: boolean;
  /**
   * The same place listed again (Favourites, Recent): while active it keeps the neutral selected
   * fill and ink, so one row of the column wears the accent.
   * @default false
   */
  quiet?: boolean;
  /** An action shown on hover, focus and while its menu is open, in the count's place (a ⋯ menu); the label fades out before it. @default undefined */
  action?: React.ReactNode;
  /** Child items: the item becomes a parent that folds, its children one step in under it. @default undefined */
  children?: React.ReactNode;
  /** Whether a parent starts open (uncontrolled). @default true when `active`, else false */
  defaultOpen?: boolean;
  /** Whether a parent is open (controlled). @default undefined */
  open?: boolean;
  /** Called when a parent opens or folds. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /**
   * The key a parent's fold state is kept under in the tree's `foldStore`, so it survives
   * navigation. @default undefined
   */
  foldKey?: string;
  /** A pinned row leads its list and never moves when the rest reorders. @default false */
  pinned?: boolean;
  /** The app's own link or button element (`<Link href="/tasks" />`); its props win. @default undefined */
  render?: React.ReactElement;
}

type ElementProps = Record<string, unknown> & {
  className?: string;
  children?: React.ReactNode;
};

function rowElement(
  render: React.ReactElement | undefined,
  href: string | undefined,
): React.ReactElement {
  if (render) return render;
  if (href) return <a href={href} />;
  return <ButtonPrimitive />;
}

function hasCount(count: number | string | undefined): boolean {
  return count !== undefined && count !== "" && count !== 0;
}

/** A count as the row shows it: numbers cap at "99+" (rule N6). */
function countText(count: number | string): string | number {
  const n =
    typeof count === "number"
      ? count
      : /^\d+$/.test(count)
        ? Number(count)
        : NaN;
  return n > 99 ? "99+" : count;
}

/**
 * `NavTreeItem` — one row: icon, name and count, on an inset rounded fill. With children it is a
 * parent: its fold control sits at the row's end (never before the label), and its children are
 * indented one 12px step under it. A parent with no link of its own folds on a click.
 *
 * @example
 * <NavTreeItem icon={<Hexagon />} label="General" defaultOpen>
 *   <NavTreeItem label="Launch plan" href="/spaces/general/launch" />
 * </NavTreeItem>
 */
export function NavTreeItem({
  label,
  icon,
  count,
  trail,
  mark,
  active = false,
  quiet = false,
  action,
  children,
  defaultOpen,
  open: openProp,
  onOpenChange,
  foldKey,
  pinned = false,
  render,
  href,
  className,
  onClick,
  ...props
}: NavTreeItemProps) {
  const depth = React.useContext(DepthContext);
  const held = React.useContext(HeldContext);
  const foldStore = React.useContext(FoldStoreContext);
  const liRef = React.useRef<HTMLLIElement>(null);
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && depth > 1)
      console.warn(
        "NavTreeItem: a column has two levels at most; flatten this third-level row.",
      );
  }, [depth]);
  const groupId = React.useId();
  const parent = React.Children.count(children) > 0;
  // A parent holding the current row opens, so the current place is never hidden in a fold.
  const holdsActive = React.Children.toArray(children).some(
    (child) =>
      React.isValidElement<{ active?: boolean }>(child) && child.props.active,
  );
  const [openState, setOpenState] = React.useState(
    defaultOpen ?? (active || holdsActive),
  );
  // The stored fold state, read after mount (the server has no store); a store beats the default.
  React.useLayoutEffect(() => {
    if (!foldStore || !foldKey || openProp !== undefined) return;
    const stored = foldStore.read(foldKey);
    if (stored !== undefined) setOpenState(stored);
  }, [foldStore, foldKey, openProp]);
  const [heldActive, setHeldActive] = React.useState(holdsActive);
  if (heldActive !== holdsActive) {
    setHeldActive(holdsActive);
    if (holdsActive && openProp === undefined) setOpenState(true);
  }
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next);
    if (foldStore && foldKey) foldStore.write(foldKey, next);
    onOpenChange?.(next);
  };
  const rows = useStableOrder(children, held);
  // The current row is always in view in the tree's own scroller, clear of the scroll fade at its
  // edges (32px at most, `scroll-area-fade-y`): the nearest edge, instantly. Only
  // that box moves, never the page around it (`scrollIntoView` moves every box up to the page).
  React.useEffect(() => {
    // A quiet row is the same place listed again (Recent): the main row is the one to show.
    if (!active || quiet) return;
    const row = liRef.current?.querySelector<HTMLElement>(
      `:scope > div > ${ROW}`,
    );
    let box = row?.parentElement;
    while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY))
      box = box.parentElement;
    if (!row || !box || box === document.scrollingElement) return;
    const at = row.getBoundingClientRect();
    const view = box.getBoundingClientRect();
    const top = view.top + SCROLL_FADE;
    const bottom = view.bottom - SCROLL_FADE;
    if (at.top < top) box.scrollTop -= top - at.top;
    else if (at.bottom > bottom) box.scrollTop += at.bottom - bottom;
  }, [active, quiet]);
  const own = (render?.props ?? {}) as ElementProps;
  // A parent that goes nowhere folds on a click.
  const folds =
    parent && !render && !href && !onClick && !own.onClick && !own.href;
  const shown = hasCount(count);
  const element = rowElement(render, href);
  const row = React.cloneElement(element, {
    ...props,
    ...own,
    "data-slot": "nav-tree-item",
    "data-active": active ? "" : undefined,
    "data-quiet": quiet ? "" : undefined,
    "data-depth": depth,
    "aria-current": active ? "page" : undefined,
    ...(folds
      ? {
          "aria-expanded": open,
          "aria-controls": groupId,
          "data-disclosure": "",
          onClick: () => setOpen(!open),
        }
      : { onClick: onClick ?? own.onClick }),
    className: cn(
      // A label is never cut short (micro-craft 16): a long one, or a column dragged narrow, wraps
      // to a second line and the row grows. The icon, the count and the row's controls keep to
      // the first line, centred in its 20px box.
      "state-layer relative flex min-h-(--nav-tree-row) w-full min-w-0 items-start gap-2 rounded-item px-2 py-[calc((var(--nav-tree-row)_-_--spacing(5))/2)] text-start leading-5 text-sm group-data-[size=drawer]/nav-tree:text-base/5 text-foreground no-underline outline-none data-active:bg-nav-selected data-active:font-medium data-active:text-nav-selected-foreground [&_svg:not([class*='size-'])]:size-4 [&>[data-slot=nav-tree-icon]>svg:not([data-state=working],[data-icon-tone])]:text-muted-foreground data-active:[&>[data-slot=nav-tree-icon]>svg:not([data-state=working],[data-icon-tone])]:text-nav-selected-icon",
      quiet &&
        "data-active:bg-state-selected data-active:text-foreground data-active:[&>[data-slot=nav-tree-icon]>svg:not([data-state=working],[data-icon-tone])]:text-muted-foreground",
      parent && "pe-8",
      // On touch the action always shows at the row's end: the label keeps clear of it.
      action && (parent ? "pointer-coarse:pe-14" : "pointer-coarse:pe-8"),
      // Lit while the pointer is on its action and while the action's menu is open.
      action &&
        !active &&
        "group-hover/nav-tree-row:not-focus-visible:not-active:not-disabled:not-aria-disabled:layer-hover group-has-data-popup-open/nav-tree-row:not-focus-visible:not-active:not-disabled:not-aria-disabled:layer-hover",
      className,
      own.className,
    ),
    children: (
      <>
        {depth === 0 && icon ? (
          // Any mark, wrapped or bare, sits in the middle of the label's first line.
          <span
            data-slot="nav-tree-icon"
            className="flex h-5 flex-none items-center empty:hidden [&>*]:flex-none"
          >
            {icon}
          </span>
        ) : null}
        {depth > 0 && mark ? (
          <span
            data-slot="nav-tree-mark"
            aria-hidden="true"
            className="mt-0.75 flex size-3.5 flex-none items-center justify-center"
          >
            {mark}
          </span>
        ) : null}
        <span
          data-slot="nav-tree-label"
          className={cn(
            "line-clamp-2 min-w-0 flex-1 wrap-break-word",
            action && FADE,
            action &&
              (shown || trail
                ? "[--nav-tree-fade:--spacing(2)]"
                : "[--nav-tree-fade:--spacing(5)]"),
          )}
        >
          {label}
        </span>
        {shown ? (
          <span
            data-slot="nav-tree-count"
            className={cn(
              "flex-none text-xs leading-5 font-normal text-muted-foreground tabular-nums",
              action &&
                "group-focus-within/nav-tree-row:invisible group-hover/nav-tree-row:invisible group-has-data-popup-open/nav-tree-row:invisible pointer-coarse:invisible",
            )}
          >
            {countText(count!)}
          </span>
        ) : trail ? (
          <span
            data-slot="nav-tree-trail"
            className={cn(
              "flex h-5 flex-none items-center text-muted-foreground",
              action &&
                "group-focus-within/nav-tree-row:invisible group-hover/nav-tree-row:invisible group-has-data-popup-open/nav-tree-row:invisible pointer-coarse:invisible",
            )}
          >
            {trail}
          </span>
        ) : null}
      </>
    ),
  } as ElementProps);

  return (
    <li
      ref={liRef}
      data-slot="nav-tree-row"
      data-parent={parent ? "" : undefined}
      data-pinned={pinned ? "" : undefined}
      className="relative"
    >
      <div className="group/nav-tree-row relative flex items-center">
        {row}
        {action ? (
          <span
            data-slot="nav-tree-action"
            className={cn(
              // Shown on hover, focus and while its menu is open; always on touch, where there is no
              // hover. Faded, never `display: none`: an open or closing menu is anchored to it.
              "absolute top-[calc(var(--nav-tree-row)/2)] z-10 flex -translate-y-1/2 items-center opacity-0 group-focus-within/nav-tree-row:opacity-100 group-hover/nav-tree-row:opacity-100 group-has-data-popup-open/nav-tree-row:opacity-100 pointer-coarse:opacity-100",
              parent ? "end-7" : "end-1",
            )}
          >
            {action}
          </span>
        ) : null}
        {parent ? (
          <ButtonPrimitive
            data-slot="nav-tree-fold"
            data-disclosure=""
            aria-label={`Show or hide ${typeof label === "string" ? label : "items"}`}
            aria-expanded={open}
            aria-controls={groupId}
            tabIndex={-1}
            onClick={() => setOpen(!open)}
            className="absolute end-1 top-[calc(var(--nav-tree-row)/2)] grid size-6 -translate-y-1/2 place-items-center rounded-icon text-muted-foreground outline-none state-layer after:absolute after:inset-0 after:-inset-y-1 after:-end-1 pointer-coarse:after:-inset-y-2.5 pointer-coarse:after:-end-2.5"
          >
            <ChevronRight
              aria-hidden="true"
              className={cn(
                "size-3.5 transition-transform duration-state rtl:-scale-x-100",
                // Mirrored in RTL, so it turns the other way to point down.
                open && "rotate-90 rtl:-rotate-90",
              )}
            />
          </ButtonPrimitive>
        ) : null}
      </div>
      {parent ? (
        <ul
          id={groupId}
          role="list"
          data-slot="nav-tree-group"
          hidden={!open}
          className="ms-3 flex flex-col gap-px pt-px"
        >
          <DepthContext value={depth + 1}>{rows}</DepthContext>
        </ul>
      ) : null}
    </li>
  );
}
