"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Badge } from "@/components/ui/badge";
import type { ChipHue } from "@/components/ui/chip";
import { StageDot } from "@/components/ui/stage-dot";

const STAGES: { label: string; hue: ChipHue }[] = [
  { label: "Enquiry", hue: "gray" },
  { label: "Qualified", hue: "blue" },
  { label: "Proposal", hue: "purple" },
  { label: "Negotiation", hue: "orange" },
  { label: "Won", hue: "green" },
  { label: "No decision", hue: "gray" },
];

/** A stage in a list: the dot beside its name. */
export function stageDot(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-2">
      {STAGES.map((stage) => (
        <span key={stage.label} className="flex items-center gap-2 text-sm">
          <StageDot hue={stage.hue} />
          {stage.label}
        </span>
      ))}
    </Wrapper>
  );
}

/** The outlined stage badge: `Badge variant="outline"` with a `StageDot` inside. */
export function stageDotBadge(): ReactNode {
  return (
    <Wrapper>
      {STAGES.slice(0, 4).map((stage) => (
        <Badge key={stage.label} variant="outline">
          <StageDot hue={stage.hue} />
          {stage.label}
        </Badge>
      ))}
    </Wrapper>
  );
}

const HUES: ChipHue[] = [
  "neutral",
  "blue",
  "cyan",
  "green",
  "lime",
  "yellow",
  "orange",
  "red",
  "pink",
  "magenta",
  "purple",
  "gray",
];

/** Every hue, each named for assistive tech since it stands alone. */
export function stageDotHues(): ReactNode {
  return (
    <Wrapper>
      {HUES.map((hue) => (
        <StageDot key={hue} hue={hue} label={hue} />
      ))}
    </Wrapper>
  );
}
