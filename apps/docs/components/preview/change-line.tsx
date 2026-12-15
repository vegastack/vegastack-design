"use client";

import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { ChangeLine } from "@/components/ui/change-line";

export function changeLine(): ReactNode {
  return (
    <Wrapper className="block">
      <ChangeLine
        lead="This week"
        items={[
          {
            value: "9",
            label: "people active",
            change: { text: "↓ 2", direction: "down", goodDirection: "up" },
          },
          {
            value: "7",
            label: "tasks completed",
            change: { text: "↓ 3", direction: "down", goodDirection: "up" },
          },
          {
            value: "11",
            label: "recordings",
            change: { text: "↑ 4", direction: "up", goodDirection: "up" },
          },
          {
            value: "52",
            label: "AI chats",
            change: { text: "↑ 18", direction: "up", goodDirection: "up" },
          },
          { value: "+64 MB", label: "stored" },
        ]}
        action={
          <Button variant="secondary" size="sm">
            <Sparkles aria-hidden className="text-info" />
            Ask AI
          </Button>
        }
      />
    </Wrapper>
  );
}
