"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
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
  "sketch-people",
  "sketch-disconnected",
  "sketch-expired",
  "sketch-cancelled",
] as const;

/** The sketches: each empty or end state's art, in its own tone. */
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

/** Draws itself on once, then rests; Draw again remounts it. */
function DrawDemo(): ReactNode {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <Illustration key={run} name="sketch-people" draw />
      <Button size="sm" variant="outline" onClick={() => setRun(run + 1)}>
        Draw again
      </Button>
    </div>
  );
}

export function illustrationDraw(): ReactNode {
  return (
    <Wrapper>
      <DrawDemo />
    </Wrapper>
  );
}
