"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { DayToggleGroup } from "@/components/ui/day-toggle-group";

function DaysDemo({
  weekStartsOn,
  locale,
}: {
  weekStartsOn?: number;
  locale?: string;
}): ReactNode {
  const [days, setDays] = useState([1, 2, 3, 4, 5]);
  return (
    <DayToggleGroup
      aria-label="Working days"
      value={days}
      onValueChange={setDays}
      weekStartsOn={weekStartsOn}
      locale={locale}
    />
  );
}

export function dayToggleGroup(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <DaysDemo />
    </Wrapper>
  );
}

/** A week from Sunday, in German. */
export function dayToggleGroupLocale(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <DaysDemo weekStartsOn={7} locale="de" />
    </Wrapper>
  );
}
