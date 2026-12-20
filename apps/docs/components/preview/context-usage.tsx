"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/context-usage` (dogfoods the registry) → auto-scanned.
import { ContextRing, ContextUsage } from "@/components/ui/context-usage";

const PARTS = [
  { id: "instructions", label: "Instructions and tools", tokens: 15_700 },
  { id: "memory", label: "Memory", tokens: 2_100 },
  { id: "conversation", label: "Conversation", tokens: 6_900 },
  { id: "tools", label: "Tool results", tokens: 1_200 },
];

export function contextUsageRing(): ReactNode {
  return (
    <Wrapper>
      <ContextRing
        used={25_900}
        window={200_000}
        parts={PARTS}
        onSummarize={() => new Promise((done) => setTimeout(done, 1200))}
      />
    </Wrapper>
  );
}

export function contextUsageRingTones(): ReactNode {
  return (
    <Wrapper className="gap-2">
      <ContextRing used={40_000} window={200_000} parts={PARTS} />
      <ContextRing used={156_000} window={200_000} parts={PARTS} />
      <ContextRing used={184_000} window={200_000} parts={PARTS} />
    </Wrapper>
  );
}

export function contextUsageRingSummarize(): ReactNode {
  function Demo(): ReactNode {
    const [used, setUsed] = useState(184_000);
    const [summarizing, setSummarizing] = useState(false);
    return (
      <ContextRing
        used={used}
        window={200_000}
        parts={[
          {
            id: "instructions",
            label: "Instructions and tools",
            tokens: 15_700,
          },
          { id: "conversation", label: "Conversation", tokens: used - 15_700 },
        ]}
        summarizing={summarizing}
        onSummarize={() => {
          setSummarizing(true);
          setTimeout(() => {
            setUsed(48_000);
            setSummarizing(false);
          }, 1200);
        }}
      />
    );
  }
  return (
    <Wrapper>
      <Demo />
    </Wrapper>
  );
}

export function contextUsageRingReadOnly(): ReactNode {
  return (
    <Wrapper>
      <ContextRing used={62_000} window={200_000} parts={PARTS} />
    </Wrapper>
  );
}

function Frame({ children }: { children: ReactNode }): ReactNode {
  return (
    <Wrapper className="items-start">
      <div className="w-80 rounded-card border border-border bg-popover p-4 text-popover-foreground">
        {children}
      </div>
    </Wrapper>
  );
}

export function contextUsage(): ReactNode {
  return (
    <Frame>
      <ContextUsage
        used={25_900}
        window={200_000}
        parts={PARTS}
        onSummarize={() => {}}
      />
    </Frame>
  );
}

export function contextUsageOther(): ReactNode {
  return (
    <Frame>
      <ContextUsage used={30_000} window={200_000} parts={PARTS} />
    </Frame>
  );
}

export function contextUsageEmpty(): ReactNode {
  return (
    <Frame>
      <ContextUsage used={null} window={200_000} onSummarize={() => {}} />
    </Frame>
  );
}

/** `variant="panel"`: a side panel's Details — one line, the bar, compact rows. */
export function contextUsageSide(): ReactNode {
  return (
    <Wrapper className="items-start">
      <div className="w-80 border-s bg-background px-4 py-3">
        <ContextUsage
          variant="panel"
          used={37_500}
          window={400_000}
          parts={PARTS}
        />
      </div>
    </Wrapper>
  );
}
