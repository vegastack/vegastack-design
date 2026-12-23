"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/chat-card` (dogfoods the registry) → auto-scanned.
import { ChatCard } from "@/components/ui/chat-card";
import { Button } from "@/components/ui/button";

export function chatCard(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <ChatCard
        title="Send this email?"
        meta="Gmail · sm@vegastack.com"
        actions={
          <>
            <Button size="sm">Allow once</Button>
            <Button size="sm" variant="outline">
              Always…
            </Button>
            <Button size="sm" variant="ghost">
              Decline
            </Button>
          </>
        }
        footnote="William asked because emails to new people need your OK."
      >
        Weekly supplier summary to the sales team, with the comparison sheet
        attached.
      </ChatCard>
    </Wrapper>
  );
}

/** A card for something to open: no question, one action. */
export function chatCardOpen(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <ChatCard
        title="Supplier comparison"
        meta="Sheet · 4 suppliers"
        actions={
          <Button size="sm" variant="outline">
            Open
          </Button>
        }
      >
        Prices, lead times and minimum orders, side by side.
      </ChatCard>
    </Wrapper>
  );
}
