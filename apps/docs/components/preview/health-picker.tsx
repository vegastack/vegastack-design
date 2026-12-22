"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  HealthPicker,
  type HealthPickerValue,
} from "@/components/ui/health-picker";

/** Nothing picked yet, then one of three. */
export function healthPicker(): ReactNode {
  const [health, setHealth] = React.useState<HealthPickerValue | null>(null);
  return (
    <Wrapper>
      <HealthPicker value={health} onValueChange={setHealth} />
    </Wrapper>
  );
}

/** Each choice picked, and the picker held while its update posts. */
export function healthPickerStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-4">
      {(["on_track", "at_risk", "off_track"] as const).map((value) => (
        <HealthPicker
          key={value}
          aria-label={`Health, ${value.replace("_", " ")} picked`}
          value={value}
          onValueChange={() => {}}
        />
      ))}
      <HealthPicker
        aria-label="Health, held"
        disabled
        value="on_track"
        onValueChange={() => {}}
      />
    </Wrapper>
  );
}
