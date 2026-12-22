"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MiniStages } from "@/components/ui/mini-stages";

const STAGES = ["Lead", "Qualified", "Proposal", "Negotiation", "Won"] as const;

/** A deal at Proposal: the passed stages filled, the current one marked, the rest empty. */
export function miniStages(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <div className="w-full max-w-xs">
        <MiniStages
          stages={STAGES}
          current={2}
          label="Proposal, stage 3 of 5"
        />
      </div>
    </Wrapper>
  );
}

/** The track in a card with no cover: title, the track, one line. */
export function miniStagesCard(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <Card className="w-full max-w-xs">
        <CardHeader>
          <CardTitle>Halo lobby rollout</CardTitle>
          <CardDescription>₹42.6 L · closes in March</CardDescription>
        </CardHeader>
        <CardContent>
          <MiniStages
            stages={STAGES}
            current={2}
            label="Proposal, stage 3 of 5"
          />
        </CardContent>
      </Card>
    </Wrapper>
  );
}

/** A deal's own page: every stage named under its segment from 1024px. */
export function miniStagesNames(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <MiniStages
        variant="names"
        stages={STAGES}
        current={2}
        label="Proposal, stage 3 of 5"
      />
    </Wrapper>
  );
}
