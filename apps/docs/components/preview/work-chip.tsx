"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/chat-chip` (dogfoods the registry) → auto-scanned.
import { WorkChip } from "@/components/ui/work-chip";
import { TextSpinner } from "@/components/ui/text-spinner";
import { StatusGlyph } from "@/components/ui/status-glyph";

export function workChip(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-start gap-2 bg-background">
      <WorkChip
        icon={<TextSpinner label="" />}
        label="3 Subagents running"
        meta="1m 20s"
        onClick={() => {}}
      />
      <WorkChip
        label="7 background commands done, 3 running"
        onClick={() => {}}
      />
      <WorkChip
        tone="attention"
        icon={<StatusGlyph status="failed" size={14} label={null} />}
        label="11 commands done, 1 failed"
        href="#chat-chip"
      />
      <WorkChip label="4 files" />
    </Wrapper>
  );
}

export function workChipTones(): ReactNode {
  return (
    <Wrapper className="gap-2 bg-background">
      <WorkChip label="4 files" />
      <WorkChip tone="attention" label="2 of 3 Subagents done, 1 failed" />
    </Wrapper>
  );
}
