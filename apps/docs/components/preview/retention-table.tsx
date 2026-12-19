"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { RetentionTable } from "@/components/ui/retention-table";

export function retentionTable(): ReactNode {
  return (
    <Wrapper className="block">
      <RetentionTable
        caption="Still active, by the month people joined"
        cohortLabel="Joined"
        periods={["Week 1", "Week 2", "Week 3", "Week 4"]}
        rows={[
          { label: "September", size: 8, values: [1, 0.875, 0.875, 0.75] },
          { label: "October", size: 7, values: [1, 0.857, 0.714, 0.714] },
          { label: "November", size: 5, values: [0.8, 0.8, 0.6, 0.6] },
          { label: "December", size: 4, values: [0.75, 0.5, null, null] },
        ]}
      />
    </Wrapper>
  );
}
