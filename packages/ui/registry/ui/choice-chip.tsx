// @vegastack choice-chip@0.205.10 sha256-fCzHbpP219TQk5/vGZP9H5KbXX2uRnFg3zuBQsW4GXI=

"use client";

import * as React from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { cn } from "@vegastack/design";
import { RadioGroup } from "@/components/ui/radio-group";
import { toggleVariants } from "@/components/ui/toggle";

/* ------------------------------------------------------------------------------------------------
 * ChoiceChip — a radio option drawn as a chip: one of a few short words in a form (a report's
 * category). The chosen chip is filled, `Toggle variant="solid"`'s own look; the others are
 * outlined. The chip is the radio itself, so the group is one tab stop and the arrows choose.
 * ----------------------------------------------------------------------------------------------*/

/** Props for `ChoiceChipGroup`: `RadioGroup`'s own. */
export type ChoiceChipGroupProps = React.ComponentProps<typeof RadioGroup>;

/**
 * `ChoiceChipGroup` — the radio group holding `ChoiceChip`s, side by side and wrapping. A `Field`'s
 * label names it; outside a `Field`, name it with `aria-label` or `aria-labelledby`.
 *
 * @example
 * <Field>
 *   <FieldLabel>Category</FieldLabel>
 *   <ChoiceChipGroup value={category} onValueChange={setCategory}>
 *     <ChoiceChip value="broken">Something's broken</ChoiceChip>
 *     <ChoiceChip value="idea">Idea</ChoiceChip>
 *   </ChoiceChipGroup>
 * </Field>
 */
export function ChoiceChipGroup({ className, ...props }: ChoiceChipGroupProps) {
  return (
    <RadioGroup
      data-slot="choice-chip-group"
      className={cn("flex flex-wrap gap-2", className)}
      {...props}
    />
  );
}

/** Props for `ChoiceChip`. */
export interface ChoiceChipProps {
  /** The option's value. */
  value: string;
  /** The option's words. */
  children: React.ReactNode;
  /** Shown but not choosable. @default false */
  disabled?: boolean;
  /** Classes for the chip. @default undefined */
  className?: string;
}

/**
 * `ChoiceChip` — one option in a `ChoiceChipGroup`: 32px tall, 36 on a phone.
 *
 * @example
 * <ChoiceChip value="idea">Idea</ChoiceChip>
 */
export function ChoiceChip({
  value,
  children,
  disabled = false,
  className,
}: ChoiceChipProps) {
  return (
    <RadioPrimitive.Root
      value={value}
      disabled={disabled}
      render={(chipProps: React.ComponentProps<"span">, state) => (
        <span
          {...chipProps}
          // Inside a `Field` Base UI would name every chip after the field; a chip is its words.
          aria-labelledby={undefined}
          // The solid toggle's chosen look reads `data-state`.
          data-state={state.checked ? "on" : "off"}
        />
      )}
      data-slot="choice-chip"
      className={cn(
        toggleVariants({ variant: "solid" }),
        "cursor-pointer select-none max-sm:h-9 max-sm:px-3 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
    >
      {children}
    </RadioPrimitive.Root>
  );
}
