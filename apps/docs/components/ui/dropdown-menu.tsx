// @vegastack dropdown-menu@0.235.0 sha256-tkrWmxzKiU37pKUxzb5CQ5b75QP0WEfSs6N/v6OOP5w=

"use client";

import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { cn, FLOATING } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import { ChevronRightIcon, CheckIcon } from "lucide-react";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Spinner } from "@/components/ui/spinner";
import { ShortcutKeys } from "@/components/ui/shortcut-keys";

import {
  ItemDescriptionContext,
  useItemDescriptionId,
} from "@/components/ui/item";

/**
 * The menu's row density, from `DropdownMenu` to every popup and row under it (sub-menus too).
 * `compact` is the one-column picker of a composer or a card (a model, an effort, a scope): rows
 * at 32px with a wider gap, the ✓ of a radio or checkbox row in `check` (COL-25), and number keys
 * that pick: a row with `aria-keyshortcuts="1"` is chosen by pressing 1 while its menu is open.
 * `comfortable` is the roomier menu of an action that opens over text (an AI edit's choices): rows
 * at 34px, 10px inside, a wide soft shadow.
 */
type DropdownMenuDensity = "default" | "compact" | "comfortable";
const DropdownMenuDensityContext =
  React.createContext<DropdownMenuDensity>("default");

/**
 * `DropdownMenu` — a menu of actions or choices on a trigger. `density="compact"` is the tight
 * one-column picker of a composer or a card (absorbs `ChatMenu`, DS-2.29).
 *
 * @example
 * <DropdownMenu density="compact">
 *   <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>Opus 5.5</DropdownMenuTrigger>
 *   <DropdownMenuContent side="top">
 *     <DropdownMenuRadioGroup value={model} onValueChange={setModel}>
 *       <DropdownMenuRadioItem value="opus" aria-keyshortcuts="1">Opus 5.5</DropdownMenuRadioItem>
 *     </DropdownMenuRadioGroup>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 */
function DropdownMenu({
  density = "default",
  ...props
}: MenuPrimitive.Root.Props & {
  /** Row density for every popup under it. @default "default" */
  density?: DropdownMenuDensity;
}) {
  return (
    <DropdownMenuDensityContext.Provider value={density}>
      <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
    </DropdownMenuDensityContext.Provider>
  );
}

/** Compact: a key a row names in `aria-keyshortcuts` picks it, among this popup's own rows. */
function pickByShortcutKey(event: React.KeyboardEvent<HTMLElement>) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key.length !== 1 || event.key === " ") return;
  // A sub-menu is portaled; its keys bubble here through React and are its own to handle.
  if (!event.currentTarget.contains(event.target as Node)) return;
  const rows = event.currentTarget.querySelectorAll<HTMLElement>(
    "[aria-keyshortcuts]",
  );
  const row = Array.from(rows).find(
    (el) =>
      el.getAttribute("aria-keyshortcuts") === event.key &&
      !el.hasAttribute("data-disabled"),
  );
  if (!row) return;
  event.preventDefault();
  row.click();
}

function DropdownMenuPortal({
  children,
  ...props
}: MenuPrimitive.Portal.Props) {
  const themeScope = useInternalThemeScope();

  return (
    <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props}>
      <div className={cn("contents", themeScope)}>{children}</div>
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  container,
  children,
  onKeyDown,
  loading = false,
  loadingLabel = "Loading…",
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > &
  Pick<MenuPrimitive.Portal.Props, "container"> & {
    /**
     * The rows are still being fetched: a `loadingLabel` line stands under what is there, so the
     * menu never opens as an empty strip.
     * @default false
     */
    loading?: boolean;
    /** @default "Loading…" */
    loadingLabel?: React.ReactNode;
  }) {
  const themeScope = useInternalThemeScope();
  const density = React.useContext(DropdownMenuDensityContext);
  const compact = density === "compact";
  // Whether the menu's own field (a search, a "New …" input) has the focus: the preferred row's
  // wash shows only then. Kept as state so no style rule has to ask the scroller what it holds.
  const [fieldFocused, setFieldFocused] = React.useState(false);
  const isField = (target: EventTarget | null) =>
    target instanceof HTMLElement &&
    (target.matches("input, textarea") || target.isContentEditable);

  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Positioner
        collisionPadding={FLOATING.collisionPadding}
        className={cn("isolate z-50 outline-none", themeScope)}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          data-density={compact ? "compact" : undefined}
          className={cn(
            "relative z-50 max-h-(--available-height) w-max max-w-(--available-width) min-w-[max(--spacing(32),var(--anchor-width))] origin-(--transform-origin) flex flex-col overflow-hidden rounded-card bg-popover p-1.25 text-popover-foreground shadow-md border border-popover-border surface-popup data-open:duration-instant data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit outline-none data-[side=bottom]:slide-in-from-top-1 data-[side=inline-end]:slide-in-from-start-1 data-[side=inline-start]:slide-in-from-end-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98 data-closed:fill-mode-forwards",
            compact && "min-w-56",
            // 10px inside and the wide soft shadow of a menu over text.
            density === "comfortable" && "p-2.5 shadow-xl",
            className,
          )}
          aria-busy={loading || undefined}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (compact && !event.defaultPrevented) pickByShortcutKey(event);
          }}
          {...props}
        >
          <div
            data-slot="dropdown-menu-scroller"
            data-field-focus={fieldFocused ? "" : undefined}
            onFocus={(event) => {
              if (isField(event.target)) setFieldFocused(true);
            }}
            onBlur={(event) => {
              if (isField(event.target)) setFieldFocused(false);
            }}
            // Across the menu's inset, which it gives back inside: a separator's line reaches the
            // menu's edges instead of being clipped 5px short of them.
            className="relative -mx-1.25 min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain px-1.25 scroll-fade-y scroll-py-6"
          >
            {children}
            {loading ? (
              <div
                data-slot="dropdown-menu-loading"
                className="flex items-center gap-1.5 px-2 py-1 text-sm text-muted-foreground pointer-coarse:min-h-11 pointer-coarse:px-3"
              >
                <Spinner />
                {loadingLabel}
              </div>
            ) : null}
          </div>
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-2 py-1 text-xs font-medium text-muted-foreground data-inset:ps-7.5 pointer-coarse:px-3 pointer-coarse:text-small pointer-coarse:data-inset:ps-11",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  preferred,
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: "default" | "destructive";
  /**
   * The row Enter takes while the menu's own text field has the focus: a quiet wash, shown only
   * then. A look only: the field's `onKeyDown` takes the row, and a
   * `DropdownMenuShortcut` in it says "Enter". @default undefined
   */
  preferred?: boolean;
}) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  const density = React.useContext(DropdownMenuDensityContext);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <MenuPrimitive.Item
        data-slot="dropdown-menu-item"
        aria-describedby={description.id || undefined}
        data-inset={inset}
        data-variant={variant}
        data-preferred={preferred || undefined}
        className={cn(
          "group/dropdown-menu-item relative flex min-w-0 items-center gap-1.5 rounded-item px-2 py-1 text-sm pointer-coarse:touch-row pointer-coarse:px-3 pointer-coarse:[&>svg.lucide-plus:first-child]:-ms-0.75 pointer-coarse:data-inset:ps-11 outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground not-data-[variant=destructive]:focus:**:[&:not([data-icon-tone],[data-icon-tone]_*)]:text-accent-foreground data-inset:ps-7.5 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive-text dark:data-[variant=destructive]:focus:bg-destructive/20 data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg:not([data-icon-tone])]:text-destructive [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
          density === "compact" && "min-h-8 gap-3",
          density === "comfortable" && "min-h-8.5 gap-2",
          // Only while the menu's field has the focus: a hovered row takes it, and leaving that row
          // gives it to the popup, where Enter does nothing. An open sub-menu has a wash of its own.
          preferred && "in-data-field-focus:bg-state-hover",
          className,
        )}
        {...props}
      />
    </ItemDescriptionContext.Provider>
  );
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean;
}) {
  const density = React.useContext(DropdownMenuDensityContext);
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "flex min-w-0 items-center gap-1.5 rounded-item px-2 py-1 text-sm pointer-coarse:touch-row pointer-coarse:px-3 pointer-coarse:data-inset:ps-11 outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground not-data-[variant=destructive]:focus:**:[&:not([data-icon-tone],[data-icon-tone]_*)]:text-accent-foreground data-inset:ps-7.5 data-popup-open:bg-state-selected data-popup-open:text-accent-foreground data-open:bg-state-selected data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
        density === "compact" && "min-h-8 gap-3",
        density === "comfortable" && "min-h-8.5 gap-2",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="rtl:rotate-180 ms-auto size-4" />
    </MenuPrimitive.SubmenuTrigger>
  );
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -3,
  side = "inline-end",
  sideOffset = 0,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn(
        "w-max min-w-[96px] rounded-card bg-popover p-1.25 text-popover-foreground shadow-lg border border-popover-border surface-popup data-open:duration-instant data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98",
        className,
      )}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

/** `Switch`'s look in a row that is itself the control. */
function MenuSwitch() {
  return (
    <span
      aria-hidden
      data-slot="dropdown-menu-checkbox-item-switch"
      className={cn(
        "ms-auto inline-flex h-4.5 w-8 shrink-0 items-center rounded-full border border-control-boundary bg-control-boundary bg-clip-padding transition-colors duration-instant ease-standard dark:bg-transparent",
        "group-data-checked/checkbox-item:border-transparent group-data-checked/checkbox-item:bg-primary dark:group-data-checked/checkbox-item:bg-primary",
      )}
    >
      <span
        className={cn(
          "block size-4 rounded-full bg-background transition-transform duration-instant ease-standard dark:bg-muted-foreground",
          "group-data-checked/checkbox-item:translate-x-3.5 rtl:group-data-checked/checkbox-item:-translate-x-3.5 dark:group-data-checked/checkbox-item:bg-primary-foreground",
        )}
      />
    </span>
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  indicator = "check",
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean;
  /**
   * What shows that it is on: a ✓, or a switch that shows both states (one setting among actions).
   * @default "check"
   */
  indicator?: "check" | "switch";
}) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  const density = React.useContext(DropdownMenuDensityContext);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <MenuPrimitive.CheckboxItem
        data-slot="dropdown-menu-checkbox-item"
        aria-describedby={description.id || undefined}
        data-inset={inset}
        className={cn(
          "relative flex min-w-0 items-center gap-1.5 rounded-item py-1 pe-8 ps-2 text-sm pointer-coarse:touch-row pointer-coarse:ps-3 pointer-coarse:pe-10 pointer-coarse:data-inset:ps-11 outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground focus:**:[&:not([data-icon-tone],[data-icon-tone]_*)]:text-accent-foreground data-inset:ps-7.5 data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
          density === "compact" && "min-h-8 gap-3",
          density === "comfortable" && "min-h-8.5 gap-2",
          indicator === "switch" &&
            // Its icon is as quiet as the others', also one whose own name holds "text-" (`WrapText`).
            "group/checkbox-item pe-2 pointer-coarse:pe-3 not-focus:[&>svg:not([data-icon-tone])]:text-muted-foreground",
          className,
        )}
        checked={checked}
        {...props}
      >
        {indicator === "switch" ? (
          <>
            {children}
            <MenuSwitch />
          </>
        ) : null}
        {indicator === "switch" ? null : (
          <span
            className={cn(
              "pointer-events-none absolute end-2 top-1.5 flex items-center justify-center pointer-coarse:inset-y-0 pointer-coarse:end-3",
              // Compact rows are 32px: the ✓ stays centred.
              density === "compact" && "top-2",
            )}
            data-slot="dropdown-menu-checkbox-item-indicator"
          >
            <MenuPrimitive.CheckboxItemIndicator>
              {density === "compact" ? (
                <CheckIcon
                  data-icon-tone=""
                  strokeWidth={1.5}
                  className="size-4 text-check"
                />
              ) : (
                <CheckIcon className="size-4" />
              )}
            </MenuPrimitive.CheckboxItemIndicator>
          </span>
        )}
        {indicator === "switch" ? null : children}
      </MenuPrimitive.CheckboxItem>
    </ItemDescriptionContext.Provider>
  );
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return (
    <MenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  );
}

/**
 * `DropdownMenuRadioItem` — one value of a group. Choosing it closes the menu, by mouse or key. In a menu with
 * several settings a person sets one after another, give each `closeOnClick={false}`.
 *
 * @example
 * <DropdownMenuRadioItem value="edit">Can edit</DropdownMenuRadioItem>
 */
function DropdownMenuRadioItem({
  className,
  children,
  inset,
  closeOnClick = true,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean;
  /** Whether choosing it closes the menu. @default true */
  closeOnClick?: boolean;
}) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  const density = React.useContext(DropdownMenuDensityContext);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <MenuPrimitive.RadioItem
        data-slot="dropdown-menu-radio-item"
        aria-describedby={description.id || undefined}
        data-inset={inset}
        className={cn(
          "relative flex min-w-0 items-center gap-1.5 rounded-item py-1 pe-8 ps-2 text-sm pointer-coarse:touch-row pointer-coarse:ps-3 pointer-coarse:pe-10 pointer-coarse:data-inset:ps-11 outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground focus:**:[&:not([data-icon-tone],[data-icon-tone]_*)]:text-accent-foreground data-inset:ps-7.5 data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
          density === "compact" && "min-h-8 gap-3",
          density === "comfortable" && "min-h-8.5 gap-2",
          className,
        )}
        closeOnClick={closeOnClick}
        {...props}
      >
        <span
          className={cn(
            "pointer-events-none absolute end-2 top-1.5 flex items-center justify-center pointer-coarse:inset-y-0 pointer-coarse:end-3",
            // Compact rows are 32px: the ✓ stays centred.
            density === "compact" && "top-2",
          )}
          data-slot="dropdown-menu-radio-item-indicator"
        >
          <MenuPrimitive.RadioItemIndicator>
            {density === "compact" ? (
              <CheckIcon
                data-icon-tone=""
                strokeWidth={1.5}
                className="size-4 text-check"
              />
            ) : (
              <CheckIcon className="size-4" />
            )}
          </MenuPrimitive.RadioItemIndicator>
        </span>
        {children}
      </MenuPrimitive.RadioItem>
    </ItemDescriptionContext.Provider>
  );
}

function DropdownMenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1.5 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

/** Named keys that are one cap ("Esc"), as `Kbd` writes them. */
const NAMED_KEY =
  /^(?:esc|escape|tab|enter|return|space|del|delete|backspace|home|end|f\d{1,2})$/i;

/**
 * A shortcut string as its caps: "Ctrl+K" by its pluses, "⌘⇧K" glyph by glyph, "Esc" as one. Plain
 * words ("Soon", "2 left") are not keys: they stay text.
 */
function shortcutKeys(text: string): string[] | null {
  if (text.length > 1 && text.includes("+")) return text.split("+");
  if (NAMED_KEY.test(text)) return [text];
  const glyphs = Array.from(text);
  return glyphs.length === 1 || /[^\p{L}\p{N}\p{P}\s]/u.test(text)
    ? glyphs
    : null;
}

/**
 * OVL-24: the item's keyboard shortcut as `Kbd` chips, the same hint the tooltip draws. Pass
 * `keys` (a binding such as `"mod+k"`, shown in the reader's platform glyphs through
 * `ShortcutKeys`), or the glyphs as text (`"⌘P"`, `"Ctrl+P"`): one chip per key.
 */
function DropdownMenuShortcut({
  className,
  keys,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  /** A registered binding (`"mod+k"`), drawn in the reader's platform glyphs. @default undefined */
  keys?: string | readonly string[];
}) {
  const glyphs = typeof children === "string" ? shortcutKeys(children) : null;
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        // A finger has no keys: the shortcut column goes on touch (TBH-7).
        "ms-auto flex shrink-0 items-center text-xs text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground pointer-coarse:hidden",
        className,
      )}
      {...props}
    >
      {keys !== undefined ? (
        <ShortcutKeys keys={keys} />
      ) : glyphs ? (
        <KbdGroup>
          {glyphs.map((glyph, index) => (
            <Kbd key={index}>{glyph}</Kbd>
          ))}
        </KbdGroup>
      ) : (
        children
      )}
    </span>
  );
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
