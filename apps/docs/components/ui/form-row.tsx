// @vegastack form-row@0.205.10 sha256-U79ghdMuLjAX0BpCf8AOLs/nrjbINQ/aedWhrCHu3dc=

import * as React from "react";
import { cn } from "@vegastack/design";

/* ---
`FormRow` is one row of a form that fills itself (smart-input.md): the label, then the value as it
was filled (a `Chip variant="value"` holding a `FillValue`, or any control). Web: the label 120px,
the row 36px; under 40rem the label sits above.
--- */

/** Props accepted by `FormRow`. */
export interface FormRowProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The field's name. */
  label: React.ReactNode;
  /** The value: a value chip, a picker's trigger. */
  children: React.ReactNode;
}

/**
 * `FormRow` — a label and the value as it was filled.
 *
 * @example
 * <FormRow label="Due">
 *   <Pick trigger={<button><FillValue fill="check">Fri 25 Dec</FillValue></button>} question="When is it due?">…</Pick>
 * </FormRow>
 */
export function FormRow({
  label,
  children,
  className,
  ...props
}: FormRowProps) {
  return (
    <div
      data-slot="form-row"
      {...props}
      className={cn(
        "flex min-h-9 flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-3",
        className,
      )}
    >
      <span className="w-30 shrink-0 text-muted-foreground">{label}</span>
      <span className="flex min-w-0 flex-1 items-center">{children}</span>
    </div>
  );
}
