"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { DeltaText, InlineBar } from "@/components/ui/number-cells";
import { chartChange } from "@/lib/chart-format";

export function numberCells(): ReactNode {
  return (
    <Wrapper className="grid w-full max-w-md grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 text-sm">
      <InlineBar value={24} max={30} text="24" />
      <DeltaText change={chartChange(31, 22, "number")} suffix="vs previous" />
      <InlineBar value={3} max={30} text="3" />
      <DeltaText
        change={chartChange(37, 31, "number", "down")}
        suffix="vs previous"
      />
      <InlineBar value={0} max={30} text="0" />
      <DeltaText
        change={chartChange(5_000_000, 5_000_000, "usd")}
        suffix="vs previous"
      />
    </Wrapper>
  );
}
