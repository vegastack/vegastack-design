"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { FunnelChart } from "@/components/ui/funnel-chart";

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
