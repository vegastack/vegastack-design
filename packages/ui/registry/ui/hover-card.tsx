// @vegastack hover-card@0.211.0 sha256-kpi17KwZdwUTRBnLtu5GH1aoxotXIC73cGZUvZFJPXU=

"use client";

import * as React from "react";
import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card";
import { cn, FLOATING } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";

type Card = {
  parent: Card | null;
  actions: { current: PreviewCardPrimitive.Root.Actions | null };
};
const CardContext = React.createContext<Card | null>(null);
/** The cards on show: one, and the cards opened inside it. */
const shown = new Set<Card>();

/** In the page while its card is: what is open now closes any other card, however it was opened. */
function OneCardOpen({ open }: { open: boolean }) {
  const card = React.useContext(CardContext);
  React.useEffect(() => {
    if (!open || !card) return;
    const around = new Set<Card>();
    for (let c: Card | null = card; c; c = c.parent) around.add(c);
    for (const other of [...shown])
      if (!around.has(other)) other.actions.current?.close();
    shown.add(card);
    return () => void shown.delete(card);
  }, [open, card]);
  return null;
}

/** One card is open at a time: a card opened by the pointer closes the one the keyboard opened. */
function HoverCard({
  actionsRef,
  children,
  ...props
}: PreviewCardPrimitive.Root.Props) {
  const parent = React.useContext(CardContext);
  const own = React.useRef<PreviewCardPrimitive.Root.Actions | null>(null);
  const actions = actionsRef ?? own;
  const card = React.useMemo<Card>(
    () => ({ parent, actions }),
    [parent, actions],
  );

  return (
    <CardContext.Provider value={card}>
      <PreviewCardPrimitive.Root
        data-slot="hover-card"
        actionsRef={actions}
        {...props}
      >
        {children}
      </PreviewCardPrimitive.Root>
    </CardContext.Provider>
  );
}

function HoverCardTrigger({ ...props }: PreviewCardPrimitive.Trigger.Props) {
  return (
    <PreviewCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
  );
}

function HoverCardContent({
  className,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 4,
  anchor,
  ...props
}: PreviewCardPrimitive.Popup.Props &
  Pick<
    PreviewCardPrimitive.Positioner.Props,
    "align" | "alignOffset" | "anchor" | "side" | "sideOffset"
  >) {
  const themeScope = useInternalThemeScope();

  return (
    <PreviewCardPrimitive.Portal data-slot="hover-card-portal">
      <PreviewCardPrimitive.Positioner
        render={(box, { open }) => (
          <div {...box}>
            <OneCardOpen open={open} />
            {box.children}
          </div>
        )}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        side={side}
        sideOffset={sideOffset}
        collisionPadding={FLOATING.collisionPadding}
        className={cn("isolate z-50", themeScope)}
      >
        <PreviewCardPrimitive.Popup
          data-slot="hover-card-content"
          className={cn(
            "z-50 w-64 origin-(--transform-origin) rounded-card bg-popover p-2.5 text-sm text-popover-foreground shadow-md border border-popover-border surface-popup outline-hidden data-open:duration-quick data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit data-instant:duration-0 data-[side=bottom]:slide-in-from-top-1 data-[side=inline-end]:slide-in-from-start-1 data-[side=inline-start]:slide-in-from-end-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98",
            className,
          )}
          {...props}
        />
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  );
}

export { HoverCard, HoverCardTrigger, HoverCardContent };
