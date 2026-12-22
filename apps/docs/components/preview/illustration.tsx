"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { Illustration, ILLUSTRATION_NAMES } from "@/components/ui/illustration";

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
  "sketch-projects",
  "sketch-products",
  "sketch-lost",
  "sketch-closed",
  "sketch-broken",
  "sketch-offline",
  "sketch-invite",
  "sketch-morning",
  "sketch-done",
  "sketch-key",
  "sketch-phone",
  "sketch-door",
  "sketch-space-home",
  "sketch-trash",
] as const;

/** The sketches: an empty, waiting or finished moment each, in its own tone. */
export function illustration(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-3 gap-6 md:grid-cols-5">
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

/** Any size: the picture grows, the line keeps its weight. */
export function illustrationSizes(): ReactNode {
  return (
    <Wrapper className="flex flex-wrap items-end justify-center gap-8">
      <Illustration name="sketch-door" size={64} />
      <Illustration name="sketch-door" size={160} />
      <Illustration name="sketch-door" size={400} className="max-w-full" />
    </Wrapper>
  );
}

type Run = { key: number; mode: "draw" | "erase" };

/** Draw again remounts the drawings; Erase runs the exit. */
function RunButtons({
  run,
  setRun,
}: {
  run: Run;
  setRun: (run: Run) => void;
}): ReactNode {
  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={() => setRun({ key: run.key + 1, mode: "draw" })}
      >
        Draw again
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setRun({ ...run, mode: "erase" })}
      >
        Erase
      </Button>
    </div>
  );
}

/** Draws itself on once, then rests; Erase runs it back. */
export function illustrationDraw(): ReactNode {
  const [run, setRun] = useState<Run>({ key: 0, mode: "draw" });
  return (
    <Wrapper className="flex-col gap-4">
      <Illustration key={run.key} name="sketch-people" animate={run.mode} />
      <RunButtons run={run} setRun={setRun} />
    </Wrapper>
  );
}

/** Each family's size in use. */
const USE_SIZE = { sketch: 120, checkin: 64, thread: 40 } as const;

/** The whole set, each drawing at its size in use. */
export function illustrationGallery(): ReactNode {
  const [run, setRun] = useState<Run>({ key: 0, mode: "draw" });
  return (
    <Wrapper className="flex-col gap-4">
      <div className="grid w-full grid-cols-2 gap-6 [--agent:var(--tag-purple-text)] sm:grid-cols-4 lg:grid-cols-6">
        {ILLUSTRATION_NAMES.map((name) => (
          <figure
            key={name}
            className="flex min-w-0 flex-col items-center justify-end gap-1"
          >
            <Illustration
              key={run.key}
              name={name}
              size={USE_SIZE[name.split("-")[0] as keyof typeof USE_SIZE]}
              animate={run.mode}
            />
            <figcaption className="max-w-full truncate text-xs text-muted-foreground">
              {name}
            </figcaption>
          </figure>
        ))}
      </div>
      <RunButtons run={run} setRun={setRun} />
    </Wrapper>
  );
}
