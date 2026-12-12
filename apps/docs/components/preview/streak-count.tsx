"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  StreakCount,
  StreakDays,
  type StreakDay,
} from "@/components/ui/streak-count";

/** Four weeks ending on a Friday: Monday to Friday worked, the weekend off. */
function fourWeeks(): StreakDay[] {
  const end = Date.UTC(2026, 11, 11);
  return Array.from({ length: 28 }, (_, index) => {
    const date = new Date(end - (27 - index) * 86_400_000);
    const weekday = date.getUTCDay();
    const workDay = weekday !== 0 && weekday !== 6;
    const day = date.toISOString().slice(0, 10);
    return {
      day,
      workDay,
      countedBy: !workDay
        ? null
        : day === "2026-11-19"
          ? "forgiven"
          : index < 6 && weekday === 3
            ? null
            : "check_in",
    };
  });
}

function CountDemo() {
  const [loading, setLoading] = React.useState(true);
  return (
    <StreakCount
      count={12}
      days={fourWeeks()}
      daysLoading={loading}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 500);
      }}
    />
  );
}

export function streakCount(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <CountDemo />
    </Wrapper>
  );
}

export function streakCountVariants(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <StreakCount count={12} />
      <StreakCount variant="row" count={25} className="max-w-xs" />
      <div className="flex gap-6 text-sm">
        <span className="flex gap-2">
          Priya <StreakCount variant="cell" count={12} />
        </span>
        <span className="flex gap-2">
          Ravi <StreakCount variant="cell" count={null} />
        </span>
      </div>
    </Wrapper>
  );
}

export function streakDays(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <StreakDays count={12} days={fourWeeks()} />
      <StreakDays count={0} days={[]} loading />
    </Wrapper>
  );
}
