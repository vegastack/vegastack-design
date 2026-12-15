"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { FunnelChart } from "@/components/ui/funnel-chart";
import { stageColor, type StageInput } from "@/lib/stage-color";

export function funnelChart(): ReactNode {
  return (
    <Wrapper className="block">
      <FunnelChart
        aria-label="Invite to use"
        steps={[
          { label: "Invited", value: 26 },
          { label: "Joined", value: 24 },
          { label: "Active in week 1", value: 21 },
          { label: "Active in week 4", value: 16 },
        ]}
      />
    </Wrapper>
  );
}

/** A deal pipeline: each stage's bar in its one colour from `stageColor` (R17). */
const PIPELINE = [
  { name: "Lead" },
  { name: "Qualified" },
  { name: "Quote", hue: "purple" },
  { name: "Negotiation" },
  { name: "Won", outcome: "won" },
] satisfies StageInput[];

const COUNTS = [42, 31, 22, 15, 11];

export function funnelChartStages(): ReactNode {
  return (
    <Wrapper className="block">
      <FunnelChart
        aria-label="Deals by stage, this quarter"
        steps={PIPELINE.map((stage, i) => ({
          label: stage.name,
          value: COUNTS[i]!,
          color: stageColor(stage, { stages: PIPELINE }).color,
        }))}
      />
    </Wrapper>
  );
}
