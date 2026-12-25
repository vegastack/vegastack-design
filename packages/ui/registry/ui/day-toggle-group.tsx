// @vegastack day-toggle-group@0.205.10 sha256-Lh6B4GiEwVuPiat/+6OQtv0a0CUCxo1ulaYJQ+uwWSI=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/* ------------------------------------------------------------------------------------------------
 * DayToggleGroup — pick days of the week (DS-3.7): working days, a schedule's days. Seven chips, the
 * chosen ones filled. A day is its ISO number, 1 for Monday to 7 for Sunday, on web and phone; the
 * names come from the reader's language.
 * ----------------------------------------------------------------------------------------------*/

const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;

/** A day's name; 1 January 2024 was a Monday. */
function dayName(day: number, locale: string, weekday: "short" | "long") {
  return new Intl.DateTimeFormat(locale, { weekday, timeZone: "UTC" }).format(
    Date.UTC(2024, 0, day),
  );
}

/** Props accepted by `DayToggleGroup`. */
export interface DayToggleGroupProps extends Omit<
  React.ComponentProps<typeof ToggleGroup>,
  | "children"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "multiple"
  | "variant"
  | "spacing"
  | "wrap"
  | "shape"
  | "deselectable"
> {
  /** The chosen days, 1 (Monday) to 7 (Sunday). */
  value: readonly number[];
  /** Called with the new days, in week order. */
  onValueChange: (value: number[]) => void;
  /** The day the row starts on, 1 to 7. @default 1 */
  weekStartsOn?: number;
  /** The language of the day names. @default "en" */
  locale?: string;
}

/**
 * `DayToggleGroup` — the days of a week as chips, the chosen ones filled. Name it with
 * `aria-label` or `aria-labelledby`.
 *
 * @example
 * <DayToggleGroup aria-label="Working days" value={days} onValueChange={setDays} />
 */
export function DayToggleGroup({
  value,
  onValueChange,
  weekStartsOn = 1,
  locale = "en",
  size = "sm",
  className,
  ...props
}: DayToggleGroupProps) {
  const start = DAYS.indexOf(weekStartsOn as (typeof DAYS)[number]);
  const order =
    start > 0 ? [...DAYS.slice(start), ...DAYS.slice(0, start)] : DAYS;
  return (
    <ToggleGroup
      data-slot="day-toggle-group"
      multiple
      variant="solid"
      size={size}
      spacing={1}
      value={value.map(String)}
      onValueChange={(next) => onValueChange(next.map(Number).sort())}
      className={cn("grid w-full max-w-[21rem] grid-cols-7", className)}
      {...props}
    >
      {order.map((day) => (
        <ToggleGroupItem
          key={day}
          value={String(day)}
          aria-label={dayName(day, locale, "long")}
          className="w-full min-w-0 px-0"
        >
          {dayName(day, locale, "short")}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
