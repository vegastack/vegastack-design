// @vegastack reference-chip@0.205.10 sha256-RLVMVfPT07xlv363fmueZKEfu03ayUmwlmkXdiQAuds=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

/* ---
A record's system reference is 40 characters nobody reads and everybody pastes. `ReferenceChip`
shows enough of it to recognise ("SYS-0192F7A4…0002") and copies all of it. The whole chip is the
button; it wears no copy icon, and its accessible name says the full reference, since the short one
is only a drawing of it. The copy is confirmed in a toast, whose region says it aloud; a browser that refuses the
clipboard gets the full reference in the toast instead of a false "copied".
--- */

/** `SYS-0192F7A4-7C31-…-653838F60002` → `SYS-0192F7A4…0002`; a short reference stays whole. */
export function shortReference(value: string): string {
  const head = value.slice(0, 12);
  return value.length <= head.length + 5 ? value : `${head}…${value.slice(-4)}`;
}

/** The words `ReferenceChip` says. */
export interface ReferenceChipLabels {
  /** The chip's accessible name. @default "Copy reference {value}" */
  copy: (value: string) => string;
  /** The toast, which its region also says aloud. @default "Reference copied" */
  copied: string;
  /** The toast when the browser refuses the clipboard; the full reference is under it. @default "Couldn't copy the reference" */
  failed: string;
}

const DEFAULT_LABELS: ReferenceChipLabels = {
  copy: (value) => `Copy reference ${value}`,
  copied: "Reference copied",
  failed: "Couldn't copy the reference",
};

/** Props accepted by `ReferenceChip`. */
export interface ReferenceChipProps extends Omit<
  React.ComponentProps<typeof Button>,
  | "value"
  | "children"
  | "variant"
  | "size"
  | "shape"
  | "render"
  | "onClick"
  | "aria-label"
> {
  /** The full reference: what is copied and what the accessible name says. */
  value: string;
  /** What the chip shows. @default shortReference(value) */
  short?: string;
  /** The words said. @default English */
  labels?: Partial<ReferenceChipLabels>;
}

/**
 * `ReferenceChip` — a record's system reference, shown short and copied whole on a click, with a
 * toast.
 *
 * @example
 * <ReferenceChip value="SYS-0192F7A4-7C31-7B02-9E11-653838F60002" />
 */
export function ReferenceChip({
  value,
  short = shortReference(value),
  labels: labelsProp,
  className,
  ...props
}: ReferenceChipProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      toast.add({ title: labels.failed, description: value, type: "error" });
      return;
    }
    toast.add({ title: labels.copied, type: "success" });
  };
  return (
    <Button
      variant="ghost"
      size="xs"
      data-slot="reference-chip"
      aria-label={labels.copy(value)}
      {...props}
      onClick={copy}
      className={cn(
        "h-6 max-w-full min-w-0 rounded-inline bg-state-tile px-1.5 font-mono font-normal text-muted-foreground tabular-nums hover:text-foreground",
        className,
      )}
    >
      <span className="min-w-0 truncate">{short}</span>
    </Button>
  );
}
