"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { RangePicker } from "@/components/ui/range-picker";
import {
  defaultRange,
  formatRange,
  previousPeriod,
  todayIn,
  type AnalyticsRange,
} from "@/lib/analytics-range";

function Demo() {
  const zone = "Asia/Kolkata";
  const [range, setRange] = React.useState<AnalyticsRange>(() =>
    defaultRange(todayIn(zone)),
  );
  const prev = previousPeriod(range);
  return (
    <div className="flex w-full flex-col gap-3">
      <RangePicker value={range} onValueChange={setRange} timeZone={zone} />
      <p className="text-xs text-muted-foreground">
        {range.from} to {range.to}
        {range.compare
          ? `, compared with ${prev.from} to ${prev.to}`
          : ""} · {formatRange(range)}
      </p>
    </div>
  );
}

export function rangePicker(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <Demo />
    </Wrapper>
  );
}

function ChipsDemo() {
  const zone = "Asia/Kolkata";
  const [range, setRange] = React.useState<AnalyticsRange>(() =>
    defaultRange(todayIn(zone)),
  );
  return (
    <RangePicker
      appearance="chips"
      showTimeZone={false}
      value={range}
      onValueChange={setRange}
      timeZone={zone}
    />
  );
}

export function rangePickerChips(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <ChipsDemo />
    </Wrapper>
  );
}
