// @vegastack health-picker@0.205.10 sha256-PjdP4IP3bPczN6kYWIvG4VHKHN7u+pITFZn4qf9GsZM=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { HealthIndicator, type Health } from "@/components/ui/health-indicator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/* ---
How is it going? One of three, picked with the update it goes with: the health's own glyph and
words (`HealthIndicator`) as a row of pills. "No update" is never a choice; it is what a place says
when nobody has posted.
--- */

/** The three healths a person can pick. */
export type HealthPickerValue = Exclude<Health, "none">;

const CHOICES: readonly HealthPickerValue[] = [
  "on_track",
  "at_risk",
  "off_track",
];

/** Props accepted by `HealthPicker`. */
export interface HealthPickerProps extends Omit<
  React.ComponentProps<typeof ToggleGroup>,
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "multiple"
  | "children"
  | "deselectable"
  | "orientation"
> {
  /** The health chosen; `null` before anyone picks. */
  value: HealthPickerValue | null;
  /** Called with the health the person picks. Pressing the picked one again keeps it. */
  onValueChange: (value: HealthPickerValue) => void;
}

/**
 * `HealthPicker` — On track, At risk or Off track, one chosen: three pills, each the health's glyph
 * and its words. Sits over an update's text.
 *
 * @example
 * <HealthPicker value={health} onValueChange={setHealth} />
 */
export function HealthPicker({
  value,
  onValueChange,
  className,
  "aria-label": ariaLabel = "How is it going?",
  ...props
}: HealthPickerProps) {
  return (
    <ToggleGroup
      data-slot="health-picker"
      aria-label={props["aria-labelledby"] ? undefined : ariaLabel}
      size="sm"
      shape="pill"
      spacing={1}
      {...props}
      deselectable={false}
      value={value === null ? [] : [value]}
      onValueChange={(next) => {
        const health = next[0] as HealthPickerValue | undefined;
        if (health) onValueChange(health);
      }}
      className={cn("flex-wrap", className)}
    >
      {CHOICES.map((health) => (
        <ToggleGroupItem
          key={health}
          value={health}
          data-health={health}
          className="px-2.5 font-normal pointer-coarse:h-9"
        >
          <HealthIndicator health={health} className="gap-1.5 text-small" />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
