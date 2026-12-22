// @vegastack sheet@0.186.0 sha256-CyjntLDaC/TjjPMwueJjXf4j3arzOsZ/2rxlO5LVKQQ=

"use client";

import * as React from "react";
import type { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "@vegastack/design";
import {
  Drawer,
  DrawerAction,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerSection,
  type DrawerSectionProps,
  DrawerSectionDescription,
  DrawerSectionLabel,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

type SheetSide = "top" | "right" | "bottom" | "left";

/** The drawer's swipe direction for each edge. */
const DIRECTION = {
  top: "up",
  right: "right",
  bottom: "down",
  left: "left",
} as const;

/** The drawer width nearest to each sheet width. */
const SIZE = { sm: "sm", default: "sm", lg: "lg", xl: "xl" } as const;

/** The side is a prop of the content here, and of the root on a `Drawer`: the content reports it. */
const SheetSideContext = React.createContext<(side: SheetSide) => void>(
  () => {},
);

/**
 * `Sheet` — the old name of `Drawer`, kept while apps move: the same parts, drawn and driven by
 * `Drawer` (OVL-33). `npx vegastack-design rename --map r2` moves a project over.
 *
 * @deprecated Use `Drawer` with `swipeDirection="right"`.
 */
function Sheet({
  onOpenChange,
  ...props
}: Omit<DialogPrimitive.Root.Props, "handle">) {
  const [side, setSide] = React.useState<SheetSide>("right");
  return (
    <SheetSideContext.Provider value={setSide}>
      <Drawer
        swipeDirection={DIRECTION[side]}
        onOpenChange={onOpenChange as never}
        {...props}
      />
    </SheetSideContext.Provider>
  );
}

/** @deprecated Use `DrawerContent`; its `side` is `swipeDirection` on `Drawer`. */
function SheetContent({
  side = "right",
  size = "default",
  showCloseButton = true,
  showOverlay: _showOverlay,
  ...props
}: DialogPrimitive.Popup.Props & {
  side?: SheetSide;
  showCloseButton?: boolean;
  size?: keyof typeof SIZE;
  closeLabel?: string;
  /** Ignored: a modal drawer has its backdrop and a non-modal one has none. */
  showOverlay?: boolean;
}) {
  const report = React.useContext(SheetSideContext);
  React.useLayoutEffect(() => report(side), [report, side]);
  return (
    <DrawerContent
      data-slot="sheet-content"
      data-side={side}
      size={SIZE[size]}
      showCloseButton={showCloseButton}
      {...(props as React.ComponentProps<typeof DrawerContent>)}
    />
  );
}

/** @deprecated Use `DrawerFooter`. */
function SheetFooter({
  className,
  ...props
}: React.ComponentProps<typeof DrawerFooter>) {
  return (
    <DrawerFooter
      className={cn("sm:*:data-[slot=sheet-cancel]:me-auto", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetContent,
  SheetFooter,
  /** @deprecated Use `DrawerTrigger`. */
  DrawerTrigger as SheetTrigger,
  /** @deprecated Use `DrawerClose`. */
  DrawerClose as SheetClose,
  /** @deprecated Use `DrawerHeader`. */
  DrawerHeader as SheetHeader,
  /** @deprecated Use `DrawerAction`. */
  DrawerAction as SheetAction,
  /** @deprecated Use `DrawerBody`. */
  DrawerBody as SheetBody,
  /** @deprecated Use `DrawerTitle`. */
  DrawerTitle as SheetTitle,
  /** @deprecated Use `DrawerDescription`. */
  DrawerDescription as SheetDescription,
  /** @deprecated Use `DrawerSection`. */
  DrawerSection as SheetSection,
  /** @deprecated Use `DrawerSectionProps`. */
  type DrawerSectionProps as SheetSectionProps,
  /** @deprecated Use `DrawerSectionLabel`. */
  DrawerSectionLabel as SheetSectionLabel,
  /** @deprecated Use `DrawerSectionDescription`. */
  DrawerSectionDescription as SheetSectionDescription,
};
