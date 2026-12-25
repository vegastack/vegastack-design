// @vegastack composer-surface@0.205.11 sha256-8MEOyZoBiLckLlx7q0EnkfD8YYOU6Sth1tO5eFKdMzI=

"use client";

import * as React from "react";

/** The composer round a control is turned off, and the control with it (`ModelEffortMenu`). */
export const ComposerDisabledContext = React.createContext(false);

/** Where a menu stands from its trigger: `DropdownMenuContent`'s `sideOffset` and `alignOffset`. */
export interface ComposerMenuOffset {
  /** `sideOffset` with `side="top"`: 8px above the card's top edge, however tall the card is. */
  side: number;
  /** `alignOffset` with `align="start"`: level with the card's own start edge. */
  align: number;
}

/** The gap between the card and a menu over it. */
const MENU_GAP = 8;

/**
 * `useComposerMenuOffset` — a menu opened from the actions row stands over the whole card, not over
 * its button. Measured from the card as it will be, so a menu that opens it is in place at once.
 * Outside a composer it is 8px above the trigger.
 *
 * @example
 * const offset = useComposerMenuOffset(open, trigger);
 * <DropdownMenuContent side="top" sideOffset={offset.side} alignOffset={offset.align}>…</DropdownMenuContent>
 */
export function useComposerMenuOffset(
  open: boolean,
  trigger: React.RefObject<HTMLElement | null>,
): ComposerMenuOffset {
  const [offset, setOffset] = React.useState<ComposerMenuOffset>({
    side: MENU_GAP,
    align: 0,
  });
  React.useLayoutEffect(() => {
    const button = trigger.current;
    const parts = button?.closest("[data-slot=composer-parts]");
    if (!open || !button || !parts) return;
    const measure = () => {
      const from = button.getBoundingClientRect();
      const card = parts.getBoundingClientRect();
      const rtl = getComputedStyle(button).direction === "rtl";
      // 1px: the card's own border, outside its parts.
      const side = Math.round(from.top - card.top) + 1 + MENU_GAP;
      const align =
        Math.round(rtl ? from.right - card.right : card.left - from.left) - 1;
      setOffset((was) =>
        was.side === side && was.align === align ? was : { side, align },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(parts);
    return () => observer.disconnect();
  }, [open, trigger]);
  return offset;
}
