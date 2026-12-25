// @vegastack item@0.203.0 sha256-Am4SfXystBVijn92IAPNHwb4hypuaRAiMC7nTfC8kZI=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, mergeRefs } from "@vegastack/design";

import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { TruncationFocusProvider } from "@/components/ui/truncated-text";

/**
 * A11Y-7 — a context-licensed role. `ItemGroup` is `role="list"`, and `role="list"` admits only
 * `listitem` children: a bare `Item` inside one is a CRITICAL `aria-required-children` violation
 * (measured by axe on every `ItemGroup` composition in this repository). An `Item` outside a group
 * is a plain row and must NOT claim `listitem`, which is why the role is granted by context rather
 * than hard-coded on the part.
 */
const ItemGroupContext = React.createContext(false);

/** DS-2.29: the size a group gives its rows (`ItemGroup size`); an `Item`'s own `size` wins. */
const ItemGroupSizeContext = React.createContext<
  "default" | "sm" | "xs" | undefined
>(undefined);

function ItemGroup({
  className,
  children,
  ref,
  variant = "default",
  size,
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * The size of the rows inside (an `Item`'s own `size` wins). `xs` (DS-2.29):
   * a short list of plain entries in a sheet, a dialog or a popover — 14px text, muted details and
   * small actions at the end of each line, rows flush with the container and 4px apart.
   * @default undefined (each row's own size)
   */
  size?: "default" | "sm" | "xs";
  /**
   * `flush` (API-37, LAY-20): rows bled 8px into the enclosing card's padding (`-mx-2`, each row
   * `px-2`), so a row's text lines up with the card's own content while its hover fill stops 8px
   * short of the card's hairline; a 1px gap keeps adjacent fills apart — a list of rows inside a card.
   * @default "default"
   */
  variant?: "default" | "flush";
}) {
  const groupRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(
    () => mergeRefs<HTMLDivElement>(groupRef, ref),
    [ref],
  );
  const named =
    props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;

  // API-20: an `ItemGroupLabel` rendered IMMEDIATELY before the group names it. The two are
  // siblings with no shared owner to carry a context, so the group reads its previous sibling
  // after mount; a caller's own `aria-label`/`aria-labelledby` always wins, and is the way to
  // name the list in server-rendered HTML before hydration.
  React.useEffect(() => {
    const node = groupRef.current;
    if (!node || named) return;
    const label = node.previousElementSibling;
    if (label?.getAttribute("data-slot") !== "item-group-label" || !label.id) {
      return;
    }
    node.setAttribute("aria-labelledby", label.id);
    return () => node.removeAttribute("aria-labelledby");
  });

  return (
    <div
      ref={mergedRef}
      role="list"
      data-slot="item-group"
      data-variant={variant}
      data-size={size}
      className={cn(
        "group/item-group flex flex-col",
        variant === "flush"
          ? "-mx-2 w-auto gap-px"
          : size === "xs"
            ? "w-full min-w-0 gap-1 [&_[data-slot=item]]:px-0 [&_[data-slot=item]]:py-0.5"
            : "w-full gap-4 has-data-[size=sm]:gap-2.5 has-data-[size=xs]:gap-2",
        className,
      )}
      {...props}
    >
      <ItemGroupContext.Provider value={true}>
        <ItemGroupSizeContext.Provider value={size}>
          {children}
        </ItemGroupSizeContext.Provider>
      </ItemGroupContext.Provider>
    </div>
  );
}

function ItemSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      // A11Y-7, same rule from the other side: a `role="separator"` between two rows is not a
      // `listitem`, so inside `ItemGroup` it is the second thing axe rejects. The rule it draws is
      // decorative — the rows are already announced as list items — so it is hidden by default and
      // a caller who needs a semantic boundary passes `aria-hidden={false}`.
      aria-hidden="true"
      className={cn("my-2", className)}
      {...props}
    />
  );
}

const itemVariants = cva(
  "group/item flex w-full flex-wrap items-center border text-sm transition-colors duration-instant ease-standard [a]:transition-colors [a]:state-layer group-data-[variant=flush]/item-group:rounded-item",
  {
    variants: {
      variant: {
        default: "rounded-item border-transparent",
        outline: "rounded-block border-border",
        muted: "rounded-item border-transparent bg-muted/50",
      },
      size: {
        default:
          "gap-2.5 px-3 py-2.5 group-data-[variant=flush]/item-group:px-2",
        sm: "gap-2.5 px-3 py-2.5 group-data-[variant=flush]/item-group:px-2",
        xs: "gap-2 px-2.5 py-2 group-data-[variant=flush]/item-group:px-2 in-data-[slot=dropdown-menu-content]:p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Item({
  className,
  variant = "default",
  size: sizeProp,
  render,
  children,
  highlighted = false,
  media,
  ...props
}: useRender.ComponentProps<"div"> &
  VariantProps<typeof itemVariants> & {
    highlighted?: boolean;
    /**
     * API-65: the row's leading mark (`IconTile`, `FileTile`, `Logo`, an avatar), sized from the
     * row: 40px, 32px at `sm`, 28px at `xs`.
     */
    media?: React.ReactNode;
  }) {
  const inGroup = React.useContext(ItemGroupContext);
  const groupSize = React.useContext(ItemGroupSizeContext);
  const size = sizeProp ?? groupSize ?? "default";
  // A11Y-7 (amended): a row rendered as anything but a `div` — a link, a button — owns a role
  // of its own, and `listitem` would overwrite it. Such a row keeps its role and the `listitem`
  // moves to a wrapper instead. Its truncated cells (`TruncatedText`, `RelativeTime`) are not
  // tab stops of their own: the row is the one control, and a focusable cell nested inside a
  // link or button is an interactive-in-interactive violation.
  const control =
    render !== undefined &&
    !(React.isValidElement(render) && render.type === "div");

  const row = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        role: inGroup && !control ? "listitem" : undefined,
        ...({ "data-highlighted": highlighted ? "" : undefined } as object),
        className: cn(
          itemVariants({ variant, size }),
          // API-29: the "just changed" flash — the selected wash, eased in; clear the flag after a
          // moment to return the row to rest.
          highlighted && "bg-state-selected duration-layout",
          className,
        ),
        children: control ? (
          <TruncationFocusProvider focusable={false}>
            {media ? <ItemMedia variant="mark">{media}</ItemMedia> : null}
            {children}
          </TruncationFocusProvider>
        ) : (
          <>
            {media ? <ItemMedia variant="mark">{media}</ItemMedia> : null}
            {children}
          </>
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "item",
      variant,
      size,
    },
  });

  if (!inGroup || !control) return row;
  return (
    <div role="listitem" data-slot="item-listitem">
      {row}
    </div>
  );
}

// Beside a title and a description: an icon is centred on the title's line, a tile, a picture or a
// face on the title and the description's first line (44px, 38px at `xs`), so a third line leaves it
// at the top.
const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-2 group-has-data-[slot=item-description]/item:self-start [&_svg]:pointer-events-none [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground",
  {
    variants: {
      variant: {
        default:
          "bg-transparent group-has-data-[slot=item-description]/item:not-has-[>svg]:h-11 group-has-data-[slot=item-description]/item:has-[>svg]:translate-y-0.5 group-has-data-[slot=item-description]/item:group-data-[size=xs]/item:not-has-[>svg]:h-9.5",
        icon: "group-has-data-[slot=item-description]/item:translate-y-0.5 [&_svg:not([class*='size-'])]:size-4",
        image:
          "size-10 overflow-hidden rounded-tile group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:group-data-[size=sm]/item:translate-y-1.5 group-has-data-[slot=item-description]/item:group-data-[size=xs]/item:translate-y-1.75 group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-6 [&_img]:size-full [&_img]:object-cover",
        // API-65: one of the system's marks (IconTile, FileTile, Logo, an avatar), sized from the row.
        mark: "size-10 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:group-data-[size=sm]/item:translate-y-1.5 group-has-data-[slot=item-description]/item:group-data-[size=xs]/item:translate-y-1.25 group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-7 *:size-full",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    />
  );
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        // LAY-34 (DS-2.31): `min-w-0`, so a long title truncates inside the row instead of pushing it.
        "flex min-w-0 flex-1 flex-col gap-1 group-data-[size=xs]/item:gap-0 [&+[data-slot=item-content]]:flex-none",
        className,
      )}
      {...props}
    />
  );
}

/**
 * LAY-34 (DS-2.31): a row's title takes one line, or two with `lines={2}`, and ends in an
 * ellipsis; the app never restates `truncate` or `wrap-anywhere`. Text alone clamps as a block; a
 * title holding elements (an icon, a badge) stays a row of them and clips at the row's end.
 */
function ItemTitle({
  className,
  lines = 1,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** How many lines the title may take before its ellipsis. @default 1 */
  lines?: 1 | 2;
}) {
  const text = typeof children === "string" || typeof children === "number";
  return (
    <div
      data-slot="item-title"
      data-lines={lines}
      className={cn(
        "flex w-fit max-w-full min-w-0 items-center gap-2 text-sm leading-snug font-medium underline-offset-4",
        text
          ? lines === 2
            ? "line-clamp-2 wrap-anywhere"
            : "block truncate"
          : "overflow-hidden",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * API-19 — a row that owns an accessible description (a command option, a menu item, a select
 * option) provides a register function here; an `ItemDescription` inside it reports its `id`,
 * and the row points `aria-describedby` at it, so the second line is read as a description
 * rather than appended to the row's name: the registered description is `aria-hidden`, which
 * keeps it out of the name computed from the row's content while `aria-describedby` still reads
 * it. Outside such a row the context is `null` and the description renders exactly as upstream's.
 */
const ItemDescriptionContext = React.createContext<
  ((id: string | undefined) => void) | null
>(null);

/**
 * API-19 — the row half of `ItemDescriptionContext`. Pass the caller's own `aria-describedby`,
 * provide `register` as the context value and set `aria-describedby={id || undefined}` on the
 * row; `id` is `""` until a description registers. A caller's own `aria-describedby` wins, and
 * `register` is then `null`, so the description stays in the row's name as upstream renders it
 * rather than being hidden with nothing pointing at it.
 */
function useItemDescriptionId(own?: string): {
  id: string;
  register: ((id?: string) => void) | null;
} {
  const [id, setId] = React.useState("");
  const register = React.useCallback((next?: string) => setId(next ?? ""), []);
  return { id, register: own ? null : register };
}

function ItemDescription({
  className,
  id: idProp,
  ...props
}: React.ComponentProps<"p">) {
  const register = React.useContext(ItemDescriptionContext);
  const autoId = React.useId();
  const id = idProp ?? autoId;

  React.useEffect(() => {
    if (!register) return;
    register(id);
    return () => register(undefined);
  }, [register, id]);

  return (
    <p
      id={register ? id : idProp}
      aria-hidden={register ? true : undefined}
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-start text-sm leading-normal font-normal text-muted-foreground group-data-[size=xs]/item:text-xs [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary-text accented:[&>a]:text-link accented:[&>a:hover]:text-link-hover",
        className,
      )}
      {...props}
    />
  );
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn(
        // LAY-27 (polish micro-craft 3): a row of several lines holds its trailing parts on the
        // first line, centred in a 20px box, the same rule as the leading media.
        "flex items-center gap-2 group-has-data-[slot=item-description]/item:h-5 group-has-data-[slot=item-description]/item:self-start",
        className,
      )}
      {...props}
    />
  );
}

/** How long a touch holds still on a row before its ⋯ menu opens (the platforms' long press). */
const LONG_PRESS_MS = 500;
/** How far (px) a held touch may drift and still count as a press, not a scroll. */
const LONG_PRESS_SLOP = 10;
/** The compatibility mouse events a touch's release can send after a long press. */
const SWALLOWED = ["mousedown", "mouseup", "click"] as const;
/**
 * A row's own controls: a long press that starts on one is that control's, not the row's. A
 * control that is the row itself (a full-size trigger over it) says so with `data-row-trigger`.
 */
const ROW_CONTROLS =
  'button, input, select, textarea, label, summary, [role="button"], [role="checkbox"], [role="switch"], [role="radio"], [role="slider"], [role="menuitem"], [contenteditable="true"], [contenteditable=""]';

/**
 * API-66, no audience lost: a touch's long press on the row (and the `contextmenu` a touch sends,
 * Android's long press) opens the row's ⋯ menu, whatever the host. The row is the nearest
 * `group/item`, the same element the swap's CSS reads. A press that moves is a scroll; a press on
 * one of the row's own controls is that control's; the mouse events the release still sends are
 * swallowed, so the menu stays open and the row's link isn't followed. A host that runs its own
 * long press marks the row (or any element around the box) `data-long-press` (Inbox).
 */
function useRowLongPress(
  box: React.RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  React.useEffect(() => {
    const row =
      box.current?.parentElement?.closest<HTMLElement>(".group\\/item");
    if (!enabled || !row) return;
    const trigger = () =>
      box.current?.querySelector<HTMLElement>(
        '[data-slot="item-trailing-action"] :is(button, [role="button"])',
      ) ?? null;
    let press: {
      timer: ReturnType<typeof setTimeout>;
      x: number;
      y: number;
    } | null = null;
    let touch = false;
    let fired = false;
    let unswallow: (() => void) | null = null;
    const cancel = () => {
      if (press) clearTimeout(press.timer);
      press = null;
    };
    const ours = (target: EventTarget | null) => {
      if (box.current?.closest("[data-long-press]")) return false;
      const control =
        target instanceof Element ? target.closest(ROW_CONTROLS) : null;
      return (
        !control ||
        control.matches("[data-row-trigger]") ||
        control.contains(row) ||
        !row.contains(control)
      );
    };
    const fire = () => {
      cancel();
      const button = trigger();
      if (!button || button.matches(':disabled, [aria-disabled="true"]'))
        return;
      fired = true;
      // A pointer-like click (`detail` 1, before the swallow is up), so the menu opens as a press
      // opens it, with no row highlighted as a keyboard open would.
      button.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }),
      );
      // The release's compatibility mousedown and click would land outside the menu and close it,
      // or follow the row's link: the window's capture phase takes them first. Only a pointer's
      // (`detail` > 0); a keyboard's or assistive technology's click is never swallowed. The
      // gesture ends at its click or at the next touch.
      const swallow = (event: MouseEvent) => {
        if (event.detail === 0) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.type === "click") done();
      };
      const done = () => {
        fired = false;
        for (const type of SWALLOWED)
          window.removeEventListener(type, swallow, { capture: true });
        window.removeEventListener("pointerdown", done, { capture: true });
        unswallow = null;
      };
      unswallow?.();
      for (const type of SWALLOWED)
        window.addEventListener(type, swallow, { capture: true });
      window.addEventListener("pointerdown", done, { capture: true });
      unswallow = done;
    };
    const onPointerDown = (event: PointerEvent) => {
      touch = event.pointerType === "touch";
      cancel();
      if (!touch || !event.isPrimary || !ours(event.target)) return;
      press = {
        timer: setTimeout(fire, LONG_PRESS_MS),
        x: event.clientX,
        y: event.clientY,
      };
    };
    const onPointerMove = (event: PointerEvent) => {
      if (
        press &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) >
          LONG_PRESS_SLOP
      )
        cancel();
    };
    const onContextMenu = (event: MouseEvent) => {
      if (!touch || !ours(event.target)) return;
      event.preventDefault();
      if (!fired) fire();
    };
    // iOS's link callout and text selection would answer the same press.
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const style = row.style as CSSStyleDeclaration & {
      webkitTouchCallout?: string;
    };
    const before = [style.webkitTouchCallout, style.userSelect] as const;
    if (coarse) {
      style.webkitTouchCallout = "none";
      style.userSelect = "none";
    }
    row.addEventListener("pointerdown", onPointerDown);
    row.addEventListener("pointermove", onPointerMove);
    row.addEventListener("pointerup", cancel);
    row.addEventListener("pointercancel", cancel);
    row.addEventListener("contextmenu", onContextMenu);
    return () => {
      cancel();
      unswallow?.();
      row.removeEventListener("pointerdown", onPointerDown);
      row.removeEventListener("pointermove", onPointerMove);
      row.removeEventListener("pointerup", cancel);
      row.removeEventListener("pointercancel", cancel);
      row.removeEventListener("contextmenu", onContextMenu);
      if (coarse) {
        style.webkitTouchCallout = before[0] ?? "";
        style.userSelect = before[1];
      }
    };
  }, [box, enabled]);
}

/**
 * API-66: a row's trailing fact (a time, a count) and its ⋯ share one box. At rest the fact shows;
 * on hover, focus within the row or while the ⋯ menu is open the ⋯ takes its place, so no gutter
 * is ever kept for it. On touch the fact stays at rest (the design's phone rows) and a long press
 * on the row opens the ⋯ menu, which the ⋯ anchors in the fact's place; the ⋯ stays in the
 * accessibility tree and shows on keyboard focus, so no audience loses the row's actions. Without
 * `swap` the fact and the action sit side by side.
 */
function ItemTrailing({
  swap = false,
  action,
  className,
  children,
  ref,
  ...props
}: React.ComponentProps<"div"> & {
  /** The fact and the ⋯ share one box (API-66). */
  swap?: boolean;
  /** The row's ⋯ (a menu trigger). */
  action?: React.ReactNode;
}) {
  const box = React.useRef<HTMLDivElement>(null);
  const boxRef = React.useMemo(
    () => mergeRefs<HTMLDivElement>(box, ref),
    [ref],
  );
  const swapped = swap && !!action;
  useRowLongPress(box, swapped);
  if (!swapped)
    return (
      <div
        ref={ref}
        data-slot="item-trailing"
        className={cn(
          "flex shrink-0 items-center gap-2 text-xs text-muted-foreground tabular-nums group-has-data-[slot=item-description]/item:h-5 group-has-data-[slot=item-description]/item:self-start",
          className,
        )}
        {...props}
      >
        {children}
        {action}
      </div>
    );
  return (
    <div
      ref={boxRef}
      data-slot="item-trailing"
      data-swap=""
      className={cn(
        "grid shrink-0 place-items-center text-xs text-muted-foreground tabular-nums *:col-start-1 *:row-start-1 group-has-data-[slot=item-description]/item:self-start",
        className,
      )}
      {...props}
    >
      <span
        data-slot="item-trailing-fact"
        className="transition-opacity duration-instant pointer-fine:group-hover/item:opacity-0 pointer-fine:group-focus-within/item:opacity-0 group-has-data-popup-open/item:opacity-0 pointer-coarse:group-has-focus-visible/item:opacity-0"
      >
        {children}
      </span>
      {/* On touch the ⋯ takes no taps at rest (a tap on the fact opens the row); a long press, a
          keyboard or a screen reader reaches it. */}
      <span
        data-slot="item-trailing-action"
        className="flex opacity-0 transition-opacity duration-instant pointer-coarse:pointer-events-none pointer-fine:group-hover/item:opacity-100 pointer-fine:group-focus-within/item:opacity-100 group-has-data-popup-open/item:opacity-100 pointer-coarse:group-has-focus-visible/item:opacity-100"
      >
        {action}
      </span>
    </div>
  );
}

function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className,
      )}
      {...props}
    />
  );
}

function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className,
      )}
      {...props}
    />
  );
}

/**
 * API-20 — the heading that names the `ItemGroup` rendered immediately after it (default `h3`;
 * pass `render` for another level).
 */
function ItemGroupLabel({
  className,
  render,
  id: idProp,
  ...props
}: useRender.ComponentProps<"h3">) {
  const autoId = React.useId();

  return useRender({
    defaultTagName: "h3",
    props: mergeProps<"h3">(
      {
        id: idProp ?? autoId,
        className: cn("text-xs font-medium text-muted-foreground", className),
      },
      props,
    ),
    render,
    state: {
      slot: "item-group-label",
    },
  });
}

/**
 * `ItemSkeleton` — a row's placeholder at the row's own size (API-67, DS-2.31): the row's lead when
 * it has one (a tile, a circle, or the 16px status glyph), a title bar, an optional description bar and an optional trailing fact, hidden
 * from assistive technology. Name the loading region around it.
 *
 * @example
 * <ItemGroup aria-busy>{[0, 1, 2].map((i) => <ItemSkeleton key={i} media description />)}</ItemGroup>
 */
function ItemSkeleton({
  size = "default",
  media = false,
  description = false,
  trailing = false,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** The row's size, as `Item`'s. @default "default" */
  size?: "default" | "sm" | "xs";
  /**
   * The row's lead: `true` or `tile` a tile at the row's media size, `circle` a face or ring at that
   * size, `glyph` the 16px status circle of a task or thread row (the design's loading rows).
   * @default false
   */
  media?: boolean | "tile" | "circle" | "glyph";
  /** Draws a description bar under the title. @default false */
  description?: boolean;
  /** Draws a trailing fact (a time, a count). @default false */
  trailing?: boolean;
}) {
  // A11Y-7: inside an `ItemGroup` (a list) the placeholder is a list item, as a row is.
  const inGroup = React.useContext(ItemGroupContext);
  return (
    <div
      aria-hidden
      role={inGroup ? "listitem" : undefined}
      data-slot="item-skeleton"
      data-size={size}
      className={cn(itemVariants({ size }), "border-transparent", className)}
      {...props}
    >
      {media ? (
        <Skeleton
          data-media={media === true ? "tile" : media}
          className={cn(
            "shrink-0",
            media === "glyph"
              ? "size-4 rounded-full"
              : [
                  media === "circle" ? "rounded-full" : "rounded-tile",
                  size === "xs"
                    ? "size-7"
                    : size === "sm"
                      ? "size-8"
                      : "size-10",
                ],
          )}
        />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-3.5 w-[62%]" />
        {description && size !== "xs" ? (
          <Skeleton className="h-3 w-[44%]" />
        ) : null}
      </div>
      {trailing ? <Skeleton className="h-3 w-8 shrink-0" /> : null}
    </div>
  );
}

export {
  ItemSkeleton,
  ItemTrailing,
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemGroupLabel,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
  ItemDescriptionContext,
  useItemDescriptionId,
};
