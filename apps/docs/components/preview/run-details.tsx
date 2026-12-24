"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { RunDetails } from "@/components/ui/run-details";

/** What a run took, folded under its last line. */
export function runDetails(): ReactNode {
  return (
    <Wrapper className="flex-col items-start bg-background">
      <RunDetails
        defaultOpen
        model="Balanced · Sonnet 5.6"
        time="1m 12s"
        cost="$0.14"
        tokens="38,400 in · 1,120 out"
        tries={1}
        runId="run_7Qk2mZ"
      />
    </Wrapper>
  );
}

/** Closed; and a failed run with its error's code, for someone who may not see money. */
export function runDetailsFailed(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-6 bg-background">
      <RunDetails model="Balanced · Sonnet 5.6" runId="run_7Qk2mZ" />
      <RunDetails
        defaultOpen
        model="GPT-6.2 Sol, after Claude Sonnet 5.6 didn't answer"
        time="3m 4s"
        tokens="9,800 in · 0 out"
        tries={3}
        error="model_timeout"
        runId="run_5Hd9xT"
      />
    </Wrapper>
  );
}
