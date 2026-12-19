// @vegastack dropdown-menu@0.176.0 sha256-VcItUYlOKf7inTs9xXeJUyyUC1zwcyJqgI2OY9eNVyI=

"use client";

import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { cn, FLOATING } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import { ChevronRightIcon, CheckIcon } from "lucide-react";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { ShortcutKeys } from "@/components/ui/shortcut-keys";

import {
  ItemDescriptionContext,
  useItemDescriptionId,
} from "@/components/ui/item";

function DropdownMenu({ ...props }: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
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
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > &
  Pick<MenuPrimitive.Portal.Props, "container">) {
  const themeScope = useInternalThemeScope();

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
          className={cn(
            "relative z-50 max-h-(--available-height) w-max max-w-(--available-width) min-w-[max(--spacing(32),var(--anchor-width))] origin-(--transform-origin) flex flex-col overflow-hidden rounded-card bg-popover p-1.25 text-popover-foreground shadow-md border border-popover-border surface-popup data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit outline-none data-[side=bottom]:slide-in-from-top-1 data-[side=inline-end]:slide-in-from-start-1 data-[side=inline-start]:slide-in-from-end-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98",
            className,
          )}
          {...props}
        >
          <div
            data-slot="dropdown-menu-scroller"
            className="relative min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain scroll-fade-y scroll-py-6"
          >
            {children}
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
        "px-2 py-1 text-xs font-medium text-muted-foreground data-inset:ps-7",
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
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <MenuPrimitive.Item
        data-slot="dropdown-menu-item"
        aria-describedby={description.id || undefined}
        data-inset={inset}
        data-variant={variant}
        className={cn(
          "group/dropdown-menu-item relative flex min-w-0 items-center gap-1.5 rounded-item px-2 py-1 text-sm outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground not-data-[variant=destructive]:focus:**:[&:not([data-icon-tone],[data-icon-tone]_*)]:text-accent-foreground data-inset:ps-7 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive-text dark:data-[variant=destructive]:focus:bg-destructive/20 data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg:not([data-icon-tone])]:text-destructive [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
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
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "flex min-w-0 items-center gap-1.5 rounded-item px-2 py-1 text-sm outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground not-data-[variant=destructive]:focus:**:[&:not([data-icon-tone],[data-icon-tone]_*)]:text-accent-foreground data-inset:ps-7 data-popup-open:bg-state-selected data-popup-open:text-accent-foreground data-open:bg-state-selected data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="rtl:rotate-180 ms-auto" />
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
        "w-max min-w-[96px] rounded-card bg-popover p-1.25 text-popover-foreground shadow-lg border border-popover-border surface-popup data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98",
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

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean;
}) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <MenuPrimitive.CheckboxItem
        data-slot="dropdown-menu-checkbox-item"
        aria-describedby={description.id || undefined}
        data-inset={inset}
        className={cn(
          "relative flex min-w-0 items-center gap-1.5 rounded-item py-1 pe-8 ps-2 text-sm outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground focus:**:[&:not([data-icon-tone],[data-icon-tone]_*)]:text-accent-foreground data-inset:ps-7 data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
          className,
        )}
        checked={checked}
        {...props}
      >
        <span
          className="pointer-events-none absolute end-2 top-1.5 flex items-center justify-center"
          data-slot="dropdown-menu-checkbox-item-indicator"
        >
          <MenuPrimitive.CheckboxItemIndicator>
            <CheckIcon />
          </MenuPrimitive.CheckboxItemIndicator>
        </span>
        {children}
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

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean;
}) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <MenuPrimitive.RadioItem
        data-slot="dropdown-menu-radio-item"
        aria-describedby={description.id || undefined}
        data-inset={inset}
        className={cn(
          "relative flex min-w-0 items-center gap-1.5 rounded-item py-1 pe-8 ps-2 text-sm outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground focus:**:[&:not([data-icon-tone],[data-icon-tone]_*)]:text-accent-foreground data-inset:ps-7 data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
          className,
        )}
        {...props}
      >
        <span
          className="pointer-events-none absolute end-2 top-1.5 flex items-center justify-center"
          data-slot="dropdown-menu-radio-item-indicator"
        >
          <MenuPrimitive.RadioItemIndicator>
            <CheckIcon />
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
  const glyphs =
    typeof children === "string"
      ? children.includes("+")
        ? children.split("+")
        : Array.from(children)
      : null;
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ms-auto flex shrink-0 items-center text-xs text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground",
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
