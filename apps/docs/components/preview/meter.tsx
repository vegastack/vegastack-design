"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Meter } from "@/components/ui/meter";

export function meter(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-start gap-6 md:grid-cols-3">
      <Meter
        label="Monthly allowance"
        value="$45.82"
        of="of $100.00"
        percent={46}
        rows={[{ label: "Your key (not in allowance)", value: "$3.40" }]}
      />
      <Meter
        label="Monthly allowance"
        value="$86.10"
        of="of $100.00"
        percent={86}
        rows={[{ label: "Alert sent to Owners and Admins", value: "80%" }]}
      />
      <Meter
        label="Monthly allowance"
        value="$104.20"
        of="of $100.00"
        percent={104}
        rows={[
          { label: "New runs on VegaStack key paused", value: "Since Jan 27" },
        ]}
      />
    </Wrapper>
  );
}
