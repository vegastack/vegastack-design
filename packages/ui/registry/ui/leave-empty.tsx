// @vegastack leave-empty@0.205.10 sha256-I61nLwOkLcA/MkmXa3Hk5RjeNjIiH0ngrOaTgNXiME0=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

/* ---
`LeaveEmpty` is a picker's "None fits" row: it leaves the field empty, because an empty field
beats a wrong guess (smart-input.md). A dashed ring leads it, where the options show a face or a mark.
--- */

/** Props accepted by `LeaveEmpty`. */
export interface LeaveEmptyProps extends Omit<
  React.ComponentProps<"button">,
  "onSelect"
> {
  /** The row's words. @default "None fits" */
  label?: React.ReactNode;
  /** Leave the field empty. */
  onSelect: () => void;
  /** It is the current answer (the field is empty). @default false */
  selected?: boolean;
}

/**
 * `LeaveEmpty` — "None fits": leaves the field empty.
 *
 * @example
 * <LeaveEmpty onSelect={() => setAssignee(null)} />
 */
export function LeaveEmpty({
  label = "None fits",
  onSelect,
  selected = false,
  className,
  ...props
}: LeaveEmptyProps) {
  return (
    <button
      type="button"
      data-slot="leave-empty"
      data-pick-option=""
      aria-pressed={selected}
      onClick={onSelect}
      {...props}
      className={cn(
        "flex min-h-9 w-full items-center gap-2.5 rounded-item px-2 py-1.5 text-start text-sm text-muted-foreground state-layer hover:text-foreground",
        className,
      )}
    >
      <span className="flex w-5 shrink-0 justify-center">
        <span
          aria-hidden
          className="size-5 rounded-full border border-dashed border-foreground/25"
        />
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  );
}
