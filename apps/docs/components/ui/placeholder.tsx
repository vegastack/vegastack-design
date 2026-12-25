// @vegastack placeholder@0.205.10 sha256-8crV1j4hHvVjfnSzwdxF988LcUsQmumliCQ/zRIUuaU=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

/* ---
`Placeholder` is a gap in a draft you're about to send (decision 75; never in an agent's answer):
muted words on a faint wash with a solid underline ("how long") until it is filled, then the value
in ink with a faint solid line, still changeable until you send. Solid, never dotted, so it never
reads as a value smart input decided (`Underline`). Pressing it opens its picker (`onFill`, or the
`Pick` it is the trigger of); while that picker is open it wears the same wash as an open
underline, drawn with a spread shadow so the text never moves.
--- */

/** Props accepted by `Placeholder`. */
export interface PlaceholderProps extends Omit<
  React.ComponentProps<"button">,
  "id" | "value" | "children"
> {
  /** The placeholder's id, the `<id>` of its `{{ph:<id>}}` anchor in the draft. */
  id: string;
  /** What it asks for, in a few words ("how long"): shown while it is empty. */
  label: string;
  /** Its value once filled; empty while `undefined` or `null`. @default undefined */
  value?: React.ReactNode;
  /** Opens its picker. @default undefined */
  onFill?: (id: string) => void;
  /** Its picker is open (a `Pick` trigger also gets this from the popover). @default false */
  open?: boolean;
}

/**
 * `Placeholder` — a gap in a draft to fill before Send: empty (muted, solid underline) or filled.
 *
 * @example
 * The quote holds for <Placeholder id="hold" label="how long" onFill={openPicker} />.
 *
 * @example
 * <Pick question="How long should the quote hold?" trigger={<Placeholder id="hold" label="how long" value="15 days" />}>…</Pick>
 */
export function Placeholder({
  id,
  label,
  value,
  onFill,
  open = false,
  className,
  onClick,
  ...props
}: PlaceholderProps) {
  const empty = value == null || value === "";
  return (
    <button
      type="button"
      data-slot="placeholder"
      data-placeholder-id={id}
      data-empty={empty ? "" : undefined}
      data-open={open || undefined}
      aria-label={empty ? `${label}, to fill` : undefined}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onFill?.(id);
      }}
      className={cn(
        "inline cursor-pointer rounded-mark text-start underline decoration-solid decoration-1 underline-offset-[0.3em] [font:inherit] [text-decoration-skip-ink:none] transition-[background-color,box-shadow,text-decoration-color] duration-quick",
        empty
          ? "bg-foreground/5 px-1 text-muted-foreground decoration-foreground/30 [box-decoration-break:clone] hover:decoration-foreground/60"
          : "text-foreground decoration-foreground/25 hover:decoration-foreground/60",
        "data-open:bg-foreground/7 data-open:shadow-[0_0_0_3px_color-mix(in_oklch,var(--foreground)_7%,transparent)] data-open:decoration-foreground/60 data-popup-open:bg-foreground/7 data-popup-open:shadow-[0_0_0_3px_color-mix(in_oklch,var(--foreground)_7%,transparent)] data-popup-open:decoration-foreground/60",
        className,
      )}
    >
      {empty ? label : value}
    </button>
  );
}
