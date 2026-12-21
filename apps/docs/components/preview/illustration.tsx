"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Illustration } from "@/components/ui/illustration";

const SKETCHES = [
  "sketch-tasks",
  "sketch-inbox",
  "sketch-library",
  "sketch-recordings",
  "sketch-agent",
  "sketch-search",
  "sketch-permission",
  "sketch-connect",
  "sketch-sales",
  "sketch-spaces",
  "sketch-projects",
  "sketch-products",
  "sketch-lost",
  "sketch-closed",
  "sketch-broken",
  "sketch-offline",
  "sketch-invite",
  "sketch-morning",
  "sketch-done",
] as const;

/** The sketches: an empty, waiting or finished moment each, in its own tone. */
export function illustration(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-5 gap-6">
      {SKETCHES.map((name) => (
        <figure key={name} className="flex flex-col items-center gap-1">
          <Illustration name={name} size={120} />
          <figcaption className="text-xs text-muted-foreground">
            {name.slice(7)}
          </figcaption>
        </figure>
      ))}
    </Wrapper>
  );
}

/** Check-in (64px) and thread (40px) drawings; a thread drawing takes the agent's colour. */
export function illustrationLineArt(): ReactNode {
  return (
    <Wrapper className="flex flex-wrap items-center gap-8">
      <Illustration name="checkin-morning" size={64} />
      <Illustration name="checkin-evening" size={64} />
      <Illustration name="checkin-done" size={64} />
      <Illustration name="checkin-question" size={64} />
      <span className="flex items-center gap-4 [--agent:var(--tag-purple-text)]">
        <Illustration name="thread-brief" size={40} />
        <Illustration name="thread-result" size={40} />
        <Illustration name="thread-question" size={40} />
      </span>
    </Wrapper>
  );
}
