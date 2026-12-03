// @vegastack range-picker@0.155.0 sha256-/4Y6WreTr10TmeVz6hSDM7DQxxnsbQYWZydsCzTgvi0=

"use client";

import * as React from "react";
import { CalendarRange, ChevronDown } from "lucide-react";
import { cn } from "@vegastack/design";
import {
  parseCalendarDay,
  toCalendarDay,
  type DateFormat,
} from "@/lib/date-time";
import {
  ANALYTICS_RANGE_PRESETS,
  clampRange,
  earliestDay,
  formatRange,
  resolvePreset,
  todayIn,
  type AnalyticsRange,
  type AnalyticsRangePreset,
} from "@/lib/analytics-range";
import { Button } from "@/components/ui/button";
import {
  DateRangePicker,
  type DateRange,
} from "@/components/ui/date-range-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { useDateFormat } from "@/components/ui/relative-time";

/* ------------------------------------------------------------------------------------------------
 * RangePicker — the range control every analytics page, card and drill-down uses (plan §19.3):
 * Last 7, 30 and 90 days, This month, Last month, This quarter, Year to date, and always Custom
 * range (any start and end within the last 365 days); Compare to previous period; and the note
 * that days are counted in the workspace's time zone. The value is `AnalyticsRange`, the same
 * object agents' tools take, so a page's address, its export and the Assistant agree.
 * ----------------------------------------------------------------------------------------------*/

/** Props for `RangePicker`. */
export interface RangePickerProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "onChange" | "defaultValue"
> {
  /** The range (controlled). */
  value: AnalyticsRange;
  /** A new range was chosen. */
  onValueChange: (range: AnalyticsRange) => void;
  /**
   * The workspace's time zone: decides "today" and is named in the note.
   * @default the runtime's zone
   */
  timeZone?: string;
  /**
   * The workspace's date order for the range's label. The custom range's own dates follow the
   * provider's (`TimeZoneProvider`), like every date component.
   * @default the provider's date format
   */
  dateFormat?: DateFormat;
  /**
   * Show the Compare to previous period switch.
   * @default true
   */
  showCompare?: boolean;
  /**
   * Show the time zone note.
   * @default true
   */
  showTimeZone?: boolean;
}

/**
 * The analytics range: presets, Custom range, comparison and the time zone.
 *
 * @example
 * const [range, setRange] = React.useState(() => defaultRange(todayIn(zone)));
 * <RangePicker value={range} onValueChange={setRange} timeZone={zone} />
 */
export function RangePicker({
  value,
  onValueChange,
  timeZone,
  dateFormat: dateFormatProp,
  showCompare = true,
  showTimeZone = true,
  className,
  ...props
}: RangePickerProps) {
  const compareId = React.useId();
  // The workspace's date order from the provider, as the custom range's own dates use it.
  const providerFormat = useDateFormat();
  const dateFormat = dateFormatProp ?? providerFormat;
  // "Today" is read again whenever the menu or the calendar opens and on every choice, so a page
  // left open past the workspace's midnight never resolves a preset to yesterday.
  const [, refresh] = React.useReducer((n: number) => n + 1, 0);
  const today = todayIn(timeZone);
  // The first click of a custom range is a draft until the second completes it.
  const [draft, setDraft] = React.useState<DateRange | undefined>();
  // A new range from the parent replaces any unfinished one.
  React.useEffect(
    () => setDraft(undefined),
    [value.preset, value.from, value.to],
  );
  const zone =
    timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC";
  // Custom range opens the calendar once the menu has closed (and handed focus back), so the
  // choice and the dates are one step.
  const [calendarOpen, setCalendarOpen] = React.useState(false);
  const calendarNext = React.useRef(false);
  const custom = value.preset === "custom";
  // Away from a custom range, the calendar has nothing to open for.
  React.useEffect(() => {
    if (!custom) setCalendarOpen(false);
  }, [custom]);

  const choose = (preset: string) => {
    const today = todayIn(timeZone);
    if (preset === "custom") {
      setDraft(undefined);
      calendarNext.current = true;
      onValueChange({ ...value, preset: "custom" });
      return;
    }
    onValueChange({
      ...value,
      preset: preset as AnalyticsRangePreset,
      ...resolvePreset(preset as AnalyticsRangePreset, today),
    });
  };

  const from = parseCalendarDay(value.from);
  const to = parseCalendarDay(value.to);

  return (
    <div
      data-slot="range-picker"
      className={cn("flex flex-wrap items-center gap-x-3 gap-y-2", className)}
      {...props}
    >
      <DropdownMenu
        onOpenChange={(open) => open && refresh()}
        onOpenChangeComplete={(open) => {
          if (open || !calendarNext.current) return;
          calendarNext.current = false;
          setCalendarOpen(true);
        }}
      >
        <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
          <CalendarRange aria-hidden />
          {custom ? "Custom range" : formatRange(value, dateFormat)}
          <ChevronDown aria-hidden className="text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-48">
          <DropdownMenuRadioGroup value={value.preset} onValueChange={choose}>
            {ANALYTICS_RANGE_PRESETS.map((p) => (
              <DropdownMenuRadioItem key={p.id} value={p.id} closeOnClick>
                {p.label}
              </DropdownMenuRadioItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuRadioItem
              value="custom"
              closeOnClick
              // Already a custom range: choosing it again reopens the calendar.
              onClick={() => {
                calendarNext.current = true;
              }}
            >
              Custom range
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {custom ? (
        <DateRangePicker
          className="w-auto"
          open={calendarOpen}
          // Closed before the second click: the unfinished range is dropped, and today re-read.
          onOpenChange={(open) => {
            setCalendarOpen(open);
            if (!open) setDraft(undefined);
            refresh();
          }}
          value={draft ?? (from && to ? { from, to } : undefined)}
          // Read at the moment the calendar draws, so its bounds are never yesterday's.
          disabledDates={(date: Date) => {
            const day = toCalendarDay(date);
            const now = todayIn(timeZone);
            return day > now || day < earliestDay(now);
          }}
          onValueChange={(r) => {
            if (!r?.from || !r.to) {
              setDraft(r);
              return;
            }
            setDraft(undefined);
            const next = clampRange(
              { from: toCalendarDay(r.from), to: toCalendarDay(r.to) },
              todayIn(timeZone),
            );
            if (next) onValueChange({ ...value, preset: "custom", ...next });
          }}
        />
      ) : null}
      {showCompare ? (
        <label
          htmlFor={compareId}
          className="inline-flex min-h-6 items-center gap-2 text-sm"
        >
          <Switch
            id={compareId}
            size="sm"
            checked={value.compare}
            onCheckedChange={(compare) => onValueChange({ ...value, compare })}
          />
          Compare to previous period
        </label>
      ) : null}
      {showTimeZone ? (
        <span
          data-slot="range-picker-zone"
          className="text-xs text-muted-foreground"
        >
          Days in {zone.replace(/_/g, " ")}
        </span>
      ) : null}
    </div>
  );
}
