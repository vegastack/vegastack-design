// @vegastack context-menu@0.234.0 sha256-cYXsIV3cobBrLDZyykTSz7oF8Ar8D/bgcGYycdGGLAI=

"use client";

import * as React from "react";
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { cn, FLOATING } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import { ChevronRightIcon, CheckIcon } from "lucide-react";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { ShortcutKeys } from "@/components/ui/shortcut-keys";

import {
  ItemDescriptionContext,
  useItemDescriptionId,
} from "@/components/ui/item";

function ContextMenu({ ...props }: ContextMenuPrimitive.Root.Props) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />;
}

function ContextMenuPortal({
  children,
  ...props
}: ContextMenuPrimitive.Portal.Props) {
  const themeScope = useInternalThemeScope();

  return (
    <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...props}>
      <div className={cn("contents", themeScope)}>{children}</div>
    </ContextMenuPrimitive.Portal>
  );
}

function ContextMenuTrigger({
  className,
  ...props
}: ContextMenuPrimitive.Trigger.Props) {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      className={cn("select-none", className)}
      {...props}
    />
  );
}

function ContextMenuContent({
  className,
  align = "start",
  alignOffset = 4,
  side = "inline-end",
  sideOffset = 0,
  children,
  ...props
}: ContextMenuPrimitive.Popup.Props &
  Pick<
    ContextMenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  const themeScope = useInternalThemeScope();

  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        collisionPadding={FLOATING.collisionPadding}
        className={cn("isolate z-50 outline-none", themeScope)}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <ContextMenuPrimitive.Popup
          data-slot="context-menu-content"
          className={cn(
            "relative z-50 max-h-(--available-height) w-max max-w-(--available-width) min-w-36 origin-(--transform-origin) flex flex-col overflow-hidden rounded-card bg-popover p-1.25 text-popover-foreground shadow-md border border-popover-border surface-popup data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit outline-none data-[side=bottom]:slide-in-from-top-1 data-[side=inline-end]:slide-in-from-start-1 data-[side=inline-start]:slide-in-from-end-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98 data-closed:fill-mode-forwards",
            className,
          )}
          {...props}
        >
          <div
            data-slot="context-menu-scroller"
            className="relative min-h-0 overflow-x-hidden overflow-y-auto scroll-fade-y scroll-py-6"
          >
            {children}
          </div>
        </ContextMenuPrimitive.Popup>
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  );
}

function ContextMenuGroup({ ...props }: ContextMenuPrimitive.Group.Props) {
  return (
    <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
  );
}

function ContextMenuLabel({
  className,
  inset,
  ...props
}: ContextMenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}) {
  return (
    <ContextMenuPrimitive.GroupLabel
      data-slot="context-menu-label"
      data-inset={inset}
      className={cn(
        "px-2 py-1 text-xs font-medium text-muted-foreground data-inset:ps-7.5 pointer-coarse:px-3 pointer-coarse:text-small pointer-coarse:data-inset:ps-11",
        className,
      )}
      {...props}
    />
  );
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: ContextMenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <ContextMenuPrimitive.Item
        data-slot="context-menu-item"
        aria-describedby={description.id || undefined}
        data-inset={inset}
        data-variant={variant}
        className={cn(
          "group/context-menu-item relative flex items-center gap-1.5 rounded-item px-2 py-1 text-sm pointer-coarse:touch-row pointer-coarse:px-3 pointer-coarse:data-inset:ps-11 outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground data-inset:ps-7.5 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive-text dark:data-[variant=destructive]:focus:bg-destructive/20 data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 focus:*:[svg:not([data-icon-tone])]:text-accent-foreground data-[variant=destructive]:*:[svg:not([data-icon-tone])]:text-destructive [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
          className,
        )}
        {...props}
      />
    </ItemDescriptionContext.Provider>
  );
}

function ContextMenuSub({ ...props }: ContextMenuPrimitive.SubmenuRoot.Props) {
  return (
    <ContextMenuPrimitive.SubmenuRoot data-slot="context-menu-sub" {...props} />
  );
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: ContextMenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean;
}) {
  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "flex items-center gap-1.5 rounded-item px-2 py-1 text-sm pointer-coarse:touch-row pointer-coarse:px-3 pointer-coarse:data-inset:ps-11 outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground data-inset:ps-7.5 data-open:bg-state-selected data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="rtl:rotate-180 ms-auto size-4" />
    </ContextMenuPrimitive.SubmenuTrigger>
  );
}

function ContextMenuSubContent({
  ...props
}: React.ComponentProps<typeof ContextMenuContent>) {
  return (
    <ContextMenuContent
      data-slot="context-menu-sub-content"
      className="shadow-lg"
      side="inline-end"
      {...props}
    />
  );
}

function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: ContextMenuPrimitive.CheckboxItem.Props & {
  inset?: boolean;
}) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <ContextMenuPrimitive.CheckboxItem
        data-slot="context-menu-checkbox-item"
        aria-describedby={description.id || undefined}
        data-inset={inset}
        className={cn(
          "relative flex items-center gap-1.5 rounded-item py-1 pe-8 ps-2 text-sm pointer-coarse:touch-row pointer-coarse:ps-3 pointer-coarse:pe-10 pointer-coarse:data-inset:ps-11 outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground data-inset:ps-7.5 data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
          className,
        )}
        checked={checked}
        {...props}
      >
        <span className="pointer-events-none absolute end-2 pointer-coarse:end-3">
          <ContextMenuPrimitive.CheckboxItemIndicator>
            <CheckIcon className="size-4" />
          </ContextMenuPrimitive.CheckboxItemIndicator>
        </span>
        {children}
      </ContextMenuPrimitive.CheckboxItem>
    </ItemDescriptionContext.Provider>
  );
}

function ContextMenuRadioGroup({
  ...props
}: ContextMenuPrimitive.RadioGroup.Props) {
  return (
    <ContextMenuPrimitive.RadioGroup
      data-slot="context-menu-radio-group"
      {...props}
    />
  );
}

/**
 * `ContextMenuRadioItem` — one value of a group. Choosing it closes the menu, by mouse or key. In a menu with
 * several settings a person sets one after another, give each `closeOnClick={false}`.
 *
 * @example
 * <ContextMenuRadioItem value="edit">Can edit</ContextMenuRadioItem>
 */
function ContextMenuRadioItem({
  className,
  children,
  inset,
  closeOnClick = true,
  ...props
}: ContextMenuPrimitive.RadioItem.Props & {
  inset?: boolean;
  /** Whether choosing it closes the menu. @default true */
  closeOnClick?: boolean;
}) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <ContextMenuPrimitive.RadioItem
        data-slot="context-menu-radio-item"
        closeOnClick={closeOnClick}
        aria-describedby={description.id || undefined}
        data-inset={inset}
        className={cn(
          "relative flex items-center gap-1.5 rounded-item py-1 pe-8 ps-2 text-sm pointer-coarse:touch-row pointer-coarse:ps-3 pointer-coarse:pe-10 pointer-coarse:data-inset:ps-11 outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground data-inset:ps-7.5 data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-open:**:[svg:not([data-icon-tone])]:text-accent-foreground",
          className,
        )}
        {...props}
      >
        <span className="pointer-events-none absolute end-2 pointer-coarse:end-3">
          <ContextMenuPrimitive.RadioItemIndicator>
            <CheckIcon className="size-4" />
          </ContextMenuPrimitive.RadioItemIndicator>
        </span>
        {children}
      </ContextMenuPrimitive.RadioItem>
    </ItemDescriptionContext.Provider>
  );
}

function ContextMenuSeparator({
  className,
  ...props
}: ContextMenuPrimitive.Separator.Props) {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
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
function ContextMenuShortcut({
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
      data-slot="context-menu-shortcut"
      className={cn(
        "ms-auto flex shrink-0 items-center text-xs text-muted-foreground group-focus/context-menu-item:text-accent-foreground",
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
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
};
