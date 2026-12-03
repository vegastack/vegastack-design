"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { StackBar } from "@/components/ui/stack-bar";

export function stackBar(): ReactNode {
  return (
    <Wrapper className="block max-w-md">
      <StackBar
        total="304 open"
        label="Open tasks by status"
        segments={[
          { key: "backlog", label: "Backlog", value: 18, tone: "neutral" },
          { key: "todo", label: "Todo", value: 251 },
          { key: "progress", label: "In progress", value: 25 },
          { key: "review", label: "In review", value: 10 },
        ]}
      />
    </Wrapper>
  );
}

export function stackBarOutcomes(): ReactNode {
  return (
    <Wrapper className="block max-w-md">
      <StackBar
        total="412 runs"
        label="Run outcomes"
        segments={[
          { key: "finished", label: "Finished", value: 371, tone: "success" },
          { key: "stopped", label: "Stopped", value: 22, tone: "warning" },
          { key: "approval", label: "Needs approval", value: 11, tone: "info" },
          { key: "failed", label: "Failed", value: 8, tone: "danger" },
          { key: "declined", label: "Declined", value: 0, tone: "neutral" },
        ]}
      />
    </Wrapper>
  );
}
