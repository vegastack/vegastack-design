// @vegastack dropdown-menu-form@0.223.1 sha256-uoUtCVHEiWY2zh03YA9kyFHT60fTFTdPZOt5KIGkRBs=

"use client";

import * as React from "react";
import { cn, mergeRefs } from "@vegastack/design";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

/* ---
The parts a menu needs to hold a small form — a settings flyout that opens from a column header, a
"+" or a context click. They compose `DropdownMenu`, `Input` and `Switch` and patch none of them:

- `DropdownMenuSwitchItem` — a row that switches, the whole row being the item.
- `DropdownMenuAtPoint` — a menu that opens beside a point, where no trigger exists.
- `DropdownMenuInput` and `stopMenuTyping` — typing in a field inside a menu without the menu's
  arrow-key and type-ahead handling taking the keys.
- `DropdownMenuIdentity` — who or what the menu is about, at its top: an avatar or logo, a name and
  a quieter line (an account menu's person and email). It gives the menu its 224px minimum width.
- `DropdownMenuNote` — a quiet centred line at the foot of a menu (a credit, a version).
--- */

/** Where a menu opens: viewport pixels. */
export interface DropdownMenuPoint {
  x: number;
  y: number;
}

/**
 * Typing inside a menu must not reach its arrow-key and type-ahead handling: the key stops here,
 * except Escape (closes the menu) and Tab (moves on). Put it in the `onKeyDown` of a text field,
 * a textarea or a number field inside a `DropdownMenuContent`.
 *
 * @param passArrows - also let ArrowUp and ArrowDown through, so the keyboard can leave a
 * field that is the menu's first row for the rest of it.
 */
export function stopMenuTyping(
  event: React.KeyboardEvent,
  passArrows = false,
): void {
  if (event.key === "Escape" || event.key === "Tab") return;
  if (passArrows && (event.key === "ArrowDown" || event.key === "ArrowUp"))
    return;
  event.stopPropagation();
}

/**
 * A pointer over a row takes the focus from the menu's field, and leaving the row gives it to the
 * popup, where typing goes nowhere: the field that had it (any text field of this popup) gets it
 * back. Rows reached with the keyboard keep the menu's own way.
 */
function useFieldKeepsFocus(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const popup = ref.current?.closest<HTMLElement>(
      '[data-slot="dropdown-menu-scroller"]',
    )?.parentElement;
    if (!popup) return;
    const isField = (el: Element | null): el is HTMLElement =>
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      (el instanceof HTMLElement && el.isContentEditable);
    let field: HTMLElement | null = null;
    let byKey = false;
    let frame = 0;
    if (
      popup.contains(document.activeElement) &&
      isField(document.activeElement)
    )
      field = document.activeElement;
    const onKey = () => {
      byKey = true;
    };
    const onPointer = () => {
      byKey = false;
    };
    const onFocus = (event: FocusEvent) => {
      const to = event.target as Element;
      if (isField(to)) field = to;
      else if (to !== popup) field = byKey ? null : field;
      else if (field) {
        // A frame later: the pointer may only be on its way to the next row. While a sub-menu is
        // open it waits for that to close, as long as the popup keeps the focus.
        const giveBack = () => {
          if (document.activeElement !== popup) return;
          if (popup.querySelector("[data-popup-open]"))
            frame = requestAnimationFrame(giveBack);
          else if (field?.isConnected) field.focus({ preventScroll: true });
        };
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(giveBack);
      }
    };
    popup.addEventListener("keydown", onKey, true);
    popup.addEventListener("pointermove", onPointer, true);
    popup.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      popup.removeEventListener("keydown", onKey, true);
      popup.removeEventListener("pointermove", onPointer, true);
      popup.removeEventListener("focusin", onFocus);
    };
  }, [ref]);
}

/** What a browser sends to the element under a pointer; at rest it sends them too, moved by zero. */
const HOVER_EVENTS = [
  "pointerover",
  "pointerenter",
  "pointermove",
  "mouseover",
  "mouseenter",
  "mousemove",
  // React reads an element entered from the `mouseout` of the one left.
  "mouseout",
] as const;

/**
 * A menu opened by a press opens under the pointer that pressed: the row it lands on would take the
 * focus from the menu's field, or open its sub-menu, with nobody pointing at it. Until the pointer
 * really moves, the menu hears nothing of it.
 */
function useRowsWaitForPointer(ref: React.RefObject<HTMLElement | null>) {
  React.useLayoutEffect(() => {
    const popup = ref.current?.closest<HTMLElement>(
      '[data-slot="dropdown-menu-scroller"]',
    )?.parentElement;
    if (!popup) return;
    const stop = () => {
      for (const type of HOVER_EVENTS)
        window.removeEventListener(type, onHover, true);
      window.removeEventListener("pointerdown", onPress, true);
    };
    // On the window, before any other listener.
    const onHover = (event: MouseEvent) => {
      const moved = event.movementX !== 0 || event.movementY !== 0;
      const entered =
        event.type === "mouseout" ? event.relatedTarget : event.target;
      if (moved) stop();
      else if (popup.contains(entered as Node | null))
        event.stopImmediatePropagation();
    };
    // Pressed where it rests: that is pointing at it. A row with a sub-menu opens on hover alone.
    const onPress = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (event.pointerType === "touch" || !popup.contains(target)) return;
      stop();
      target?.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    };
    for (const type of HOVER_EVENTS)
      window.addEventListener(type, onHover, true);
    window.addEventListener("pointerdown", onPress, true);
    return stop;
  }, [ref]);
}

/** Props accepted by `DropdownMenuInput`. */
export interface DropdownMenuInputProps extends React.ComponentProps<
  typeof Input
> {
  /**
   * Let ArrowUp and ArrowDown reach the menu, so the keyboard moves on to the rows around the
   * field (a name field at the top of a settings menu).
   * @default false
   */
  passArrows?: boolean;
  /**
   * Why the value was refused (an autosave the host turned down — a name too long or taken), in
   * the host's words: shown under the field, which turns `aria-invalid` and is described by it.
   * Clear it when the value changes or saves.
   * @default undefined
   */
  error?: React.ReactNode;
  /**
   * A control at the field's end, inside its border (a dictation mic): it keeps its own keys.
   * @default undefined
   */
  trailing?: React.ReactNode;
  /**
   * `accent`: the field of an AI action, 38px high with a purple border (50px with 16px text on a
   * coarse pointer, as in a phone's sheet).
   * @default "default"
   */
  tone?: "default" | "accent";
}

/**
 * `DropdownMenuInput` — an `Input` for use inside a menu (whose popup is then a `role="dialog"`,
 * with the rows in a `role="menu"` of their own): its keys stay its own (typing,
 * arrows, Home and End), apart from Escape and Tab, and with `passArrows` the vertical arrows.
 * An `error` shows under it. When a pointer passes over the rows and leaves them, the field that
 * had the focus gets it back. `trailing` puts a control at its end; `tone="accent"` is the purple
 * field of an AI action ("Describe the change", with its mic).
 *
 * @example
 * <DropdownMenuInput passArrows aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} error={nameError} />
 */
export function DropdownMenuInput({
  passArrows = false,
  onKeyDown,
  error,
  trailing,
  tone = "default",
  ref,
  className,
  ...props
}: DropdownMenuInputProps) {
  const fieldRef = React.useRef<HTMLInputElement | null>(null);
  const inputRef = React.useMemo(() => mergeRefs(fieldRef, ref), [ref]);
  useFieldKeepsFocus(fieldRef);
  useRowsWaitForPointer(fieldRef);
  const errorId = React.useId();
  const hasError = error != null && error !== false && error !== "";
  const describedBy =
    [props["aria-describedby"], hasError ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;
  const field = (
    <Input
      ref={inputRef}
      data-slot="dropdown-menu-input"
      data-tone={tone === "accent" ? "accent" : undefined}
      onKeyDown={(event) => {
        stopMenuTyping(event, passArrows);
        onKeyDown?.(event);
      }}
      {...props}
      aria-invalid={hasError ? true : props["aria-invalid"]}
      aria-describedby={describedBy}
      // As wide as a row's fill, its text on the rows' own left line.
      className={cn(
        "px-1.75",
        tone === "accent" &&
          // One purple edge at rest, under the pointer and with the caret: the field's own steps
          // take the accent's ink.
          "h-9.5 px-2.75 not-aria-invalid:border-tag-purple-text in-[[data-slot=dropdown-menu-input-group]]:mb-0 mb-1.5 [--input-hover:var(--tag-purple-text)] [--input-focus:var(--tag-purple-text)] pointer-coarse:h-12.5 pointer-coarse:px-3.5 pointer-coarse:text-base",
        trailing != null && "pe-10 pointer-coarse:pe-12",
        className,
      )}
    />
  );
  // A fragment, so the error coming and going never remounts the field (focus and caret stay).
  return (
    <>
      {trailing != null ? (
        <div
          data-slot="dropdown-menu-input-group"
          // The accent field stands 6px over the rows under it.
          className={cn("relative w-full", tone === "accent" && "mb-1.5")}
        >
          {field}
          <span
            data-slot="dropdown-menu-input-trailing"
            // Its keys are its own, never the menu's typeahead.
            onKeyDown={(event) => event.stopPropagation()}
            className="absolute inset-y-0 end-1 flex items-center pointer-coarse:end-2"
          >
            {trailing}
          </span>
        </div>
      ) : (
        field
      )}
      {hasError ? (
        <p
          id={errorId}
          role="alert"
          data-slot="dropdown-menu-input-error"
          className="px-2 pt-1 text-xs text-destructive-text"
        >
          {error}
        </p>
      ) : null}
    </>
  );
}

/** Props accepted by `DropdownMenuSwitchItem`. */
export interface DropdownMenuSwitchItemProps extends Omit<
  React.ComponentProps<typeof DropdownMenuCheckboxItem>,
  "children" | "label"
> {
  /** The row's name. */
  label: React.ReactNode;
  /**
   * A muted line under the name.
   * @default undefined
   */
  hint?: React.ReactNode;
}

/**
 * `DropdownMenuSwitchItem` — a menu row that switches: the whole row is the checkbox item (a
 * click anywhere on it toggles, and it keeps a menu item's focus and keys), and the `Switch`
 * only draws its state. An optional `hint` sits under the label.
 *
 * @example
 * <DropdownMenuSwitchItem label="Required" hint="A row can't be saved without it." checked={required} onCheckedChange={setRequired} />
 */
export function DropdownMenuSwitchItem({
  label,
  hint,
  checked,
  className,
  ...props
}: DropdownMenuSwitchItemProps) {
  return (
    <DropdownMenuCheckboxItem
      data-slot="dropdown-menu-switch-item"
      checked={checked}
      className={cn(
        "items-start pe-2 pointer-coarse:items-center pointer-coarse:pe-3 [&_[data-slot=dropdown-menu-checkbox-item-indicator]]:hidden",
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span>{label}</span>
        {hint ? (
          <span className="text-xs text-muted-foreground">{hint}</span>
        ) : null}
      </span>
      {/* Inert: the row is the control, so the switch is neither focusable nor read. */}
      <span
        inert
        aria-hidden
        className="mt-0.5 flex shrink-0 pointer-coarse:mt-0"
      >
        <Switch size="sm" checked={checked} className="pointer-events-none" />
      </span>
    </DropdownMenuCheckboxItem>
  );
}

/** Props accepted by `DropdownMenuAtPoint`: a `role="dialog"` needs its `aria-label`. */
export type DropdownMenuAtPointProps = DropdownMenuAtPointBaseProps &
  (
    | { role?: "menu"; "aria-label"?: string }
    | { role: "dialog"; "aria-label": string }
  );

interface DropdownMenuAtPointBaseProps {
  /** Where the menu opens, or `null` while it is closed. */
  point: DropdownMenuPoint | null;
  /** The menu asked to close (Escape, a press outside, a choice). */
  onClose: () => void;
  /** The menu's content: items, or a form. */
  children: React.ReactNode;
  /**
   * Which edge of the point the menu lines up with.
   * @default "start"
   */
  align?: "start" | "center" | "end";
  /**
   * `"dialog"` for a menu that holds a field: a `menu` may hold rows alone, so its rows then stand
   * in elements of their own with `role="menu"` and a name. Name the dialog with `aria-label`.
   * @default "menu"
   */
  role?: "menu" | "dialog";
  /**
   * The popup's name. The point it opens at has none to give.
   * @default undefined
   */
  "aria-label"?: string;
  /**
   * What gets the focus when the menu closes: the point it opened at can't hold it.
   * @default undefined
   */
  finalFocus?: React.ComponentProps<typeof DropdownMenuContent>["finalFocus"];
  /**
   * The content's extra classes.
   * @default undefined
   */
  className?: string;
}

/**
 * Put a `position: fixed` element at a point of the viewport. Inside a drawer, or any box with a
 * transform, `fixed` measures from that box (and its scale), so the element is asked where two places
 * land and moved to the one that lands on the point.
 */
function standAt(node: HTMLElement | null, point: DropdownMenuPoint) {
  if (!node) return;
  const move = (x: number, y: number) => {
    node.style.setProperty("--anchor-x", `${x}px`);
    node.style.setProperty("--anchor-y", `${y}px`);
    return node.getBoundingClientRect();
  };
  const box = move(point.x, point.y);
  if (box.left === point.x && box.top === point.y) return;
  const step = 100;
  const next = move(point.x + step, point.y + step);
  const to = (at: number, first: number, second: number) =>
    second === first ? at : at + ((at - first) * step) / (second - first);
  move(to(point.x, box.left, next.left), to(point.y, box.top, next.top));
}

/**
 * `DropdownMenuAtPoint` — a menu that opens beside a point in the viewport, for a request that
 * has no trigger to hang from: a "+" at the end of a header, an item in another menu, a context
 * click. The point is where it opens; it stays there while the menu closes. It is a point of the
 * viewport wherever the menu is rendered, inside a drawer or a dialog too.
 *
 * @example
 * <DropdownMenuAtPoint point={point} onClose={() => setPoint(null)}>
 *   <DropdownMenuItem>Insert left</DropdownMenuItem>
 * </DropdownMenuAtPoint>
 */
export function DropdownMenuAtPoint({
  point,
  onClose,
  children,
  align = "start",
  role = "menu",
  "aria-label": ariaLabel,
  finalFocus,
  className,
}: DropdownMenuAtPointProps) {
  // The last point stays while the menu animates out, so it does not slide to the corner.
  const last = React.useRef<DropdownMenuPoint>({ x: 0, y: 0 });
  if (point) last.current = point;
  const { x, y } = last.current;
  // Its items stay with it too: a host that drops them with the point would close an empty box.
  const shown = React.useRef(children);
  if (point) shown.current = children;
  return (
    <DropdownMenu
      open={point !== null}
      onOpenChange={(open) => (open ? undefined : onClose())}
    >
      {/* It jumps, never transitions: reduced motion gives every element a 0.01ms transition, and the
          menu would be placed where the point still was. */}
      <DropdownMenuTrigger
        nativeButton={false}
        render={<span />}
        aria-hidden
        tabIndex={-1}
        data-slot="dropdown-menu-point"
        // A ref, not an effect: it runs before the menu, which comes after it, is placed.
        ref={(node: HTMLElement | null) => standAt(node, { x, y })}
        className="pointer-events-none fixed top-(--anchor-y) left-(--anchor-x) size-0 transition-none"
        style={
          {
            "--anchor-x": `${x}px`,
            "--anchor-y": `${y}px`,
          } as React.CSSProperties
        }
      />
      <DropdownMenuContent
        align={align}
        className={className}
        finalFocus={finalFocus}
        role={role}
        // Base UI names a menu by its trigger, which is an empty point here.
        {...(ariaLabel !== undefined && {
          "aria-label": ariaLabel,
          "aria-labelledby": undefined,
        })}
      >
        {point ? children : shown.current}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Props accepted by `DropdownMenuIdentity`. */
export interface DropdownMenuIdentityProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> {
  /** The avatar or logo. @default undefined */
  media?: React.ReactNode;
  /** The name — truncated, with its full text as a tooltip when it is a string. */
  title: React.ReactNode;
  /** A quieter line under the name (an email, a role). @default undefined */
  description?: React.ReactNode;
}

/**
 * `DropdownMenuIdentity` — the header row of a menu about one person or thing: `media`, then the
 * `title` over a quieter `description`, both truncated, read as plain text (not an item). Put it
 * first in the menu; it sets the menu's minimum width (224px) so names have room.
 *
 * @example
 * <DropdownMenuIdentity media={<Avatar />} title="Neha Kapoor" description="neha@example.com" />
 */
export function DropdownMenuIdentity({
  media,
  title,
  description,
  className,
  ...props
}: DropdownMenuIdentityProps) {
  return (
    // A `group` is one of the children a `menu` may hold; plain text there is not.
    <div
      role="group"
      data-slot="dropdown-menu-identity"
      className={cn(
        "flex min-w-52 items-center gap-2 px-1.5 py-1 text-sm text-foreground pointer-coarse:px-3",
        className,
      )}
      {...props}
    >
      {media}
      <span className="grid min-w-0 flex-1 text-start leading-tight">
        <span
          title={typeof title === "string" ? title : undefined}
          className="truncate font-medium"
        >
          {title}
        </span>
        {description != null ? (
          <span
            title={typeof description === "string" ? description : undefined}
            className="truncate text-xs text-muted-foreground"
          >
            {description}
          </span>
        ) : null}
      </span>
    </div>
  );
}

/** Props accepted by `DropdownMenuNote`. */
export interface DropdownMenuNoteProps extends React.ComponentProps<"div"> {
  /**
   * A link at the end of the line ("VegaStack" in a credit): a muted, unstyled link that is a
   * `menuitem`, the only interactive child a menu may hold. Opens in a new tab.
   * @default undefined
   */
  link?: { href: string; label: string };
}

/**
 * `DropdownMenuNote` — a quiet, centred line at the foot of a menu: a credit or a version. Its
 * text is not an item; an optional `link` ends it.
 *
 * @example
 * <DropdownMenuNote link={{ href: "https://vegastack.com", label: "VegaStack" }}>
 *   Designed and developed by
 * </DropdownMenuNote>
 */
export function DropdownMenuNote({
  link,
  className,
  children,
  ...props
}: DropdownMenuNoteProps) {
  return (
    // A `group`, which a `menu` may hold (bare text or a plain link may not).
    <div
      role="group"
      data-slot="dropdown-menu-note"
      className={cn(
        "px-1.5 py-1 text-center text-xs leading-snug text-muted-foreground",
        className,
      )}
      {...props}
    >
      {children}
      {link ? (
        <>
          {" "}
          <a
            role="menuitem"
            href={link.href}
            target="_blank"
            rel="noopener"
            data-slot="dropdown-menu-note-link"
            className="text-muted-foreground no-underline hover:text-foreground"
          >
            {link.label}
          </a>
        </>
      ) : null}
    </div>
  );
}
