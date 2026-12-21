"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Meter, MeterRow } from "@/components/ui/meter";
import { SettingsCard } from "@/components/ui/settings-row";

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

/** The same, as rows of a settings card. */
export function meterRow(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <SettingsCard className="mx-auto w-full max-w-md">
        <MeterRow
          label="Monthly allowance"
          value="62% used"
          percent={62}
          meta="Resets on 1 January"
        />
        <MeterRow label="Sales agent" value="84% used" percent={84} />
        <MeterRow
          label="Research agent"
          value="100% used"
          percent={100}
          meta="It starts again on 1 January"
        />
      </SettingsCard>
    </Wrapper>
  );
}
