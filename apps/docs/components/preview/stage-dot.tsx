"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Badge } from "@/components/ui/badge";
import type { ChipHue } from "@/components/ui/chip";
import { StageDot } from "@/components/ui/stage-dot";
import {
  STAGE_PALETTE,
  stageColor,
  type StageHue,
  type StageInput,
} from "@/lib/stage-color";

/** A deal pipeline: Enquiry configured gray, Proposal pink; the rest take the stage hues by place. */
const STAGES = [
  { name: "Enquiry", hue: "gray" },
  { name: "Qualified" },
  { name: "Proposal", hue: "pink" },
  { name: "Negotiation" },
  { name: "Won", outcome: "won" },
  { name: "Lost", outcome: "lost" },
] satisfies StageInput[];

/** A stage in a list: the dot in `stageColor`'s colour beside its name, which stays ink. */
export function stageDot(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-2">
      {STAGES.map((stage) => (
        <span key={stage.name} className="flex items-center gap-2 text-sm">
          <StageDot hue={stageColor(stage, { stages: STAGES }).hue} />
          {stage.name}
        </span>
      ))}
    </Wrapper>
  );
}

/** The outlined stage chip: `Badge variant="outline"` with the stage's `StageDot` inside. */
export function stageDotBadge(): ReactNode {
  return (
    <Wrapper>
      {STAGES.map((stage) => (
        <Badge key={stage.name} variant="outline">
          <StageDot hue={stageColor(stage, { stages: STAGES }).hue} />
          {stage.name}
        </Badge>
      ))}
    </Wrapper>
  );
}

/** The tag hues, then the stage hues a stage takes by its place. */
const HUES: (ChipHue | StageHue)[] = [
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
  ...STAGE_PALETTE,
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
