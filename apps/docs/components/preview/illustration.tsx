"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import {
  Illustration,
  ILLUSTRATION_NAMES,
  type IllustrationName,
} from "@/components/ui/illustration";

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
] as const;

/** The ten sketches: each empty state's art, in its own tone. */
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

/** Each family's size in use. */
const USE_SIZE = { sketch: 120, checkin: 64, thread: 40 } as const;
const familyOf = (name: IllustrationName) =>
  name.split("-")[0] as keyof typeof USE_SIZE;

/**
 * The whole set drawing itself on (`animate="draw"`); Replay remounts it, Erase runs the exit. Under
 * reduced motion each drawing only fades.
 */
export function illustrationGallery(): ReactNode {
  const [run, setRun] = useState<{ key: number; mode: "draw" | "erase" }>({
    key: 0,
    mode: "draw",
  });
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
              size={USE_SIZE[familyOf(name)]}
              animate={run.mode}
            />
            <figcaption className="truncate text-xs text-muted-foreground">
              {name}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="flex gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setRun((r) => ({ key: r.key + 1, mode: "draw" }))}
        >
          Replay
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={run.mode === "erase"}
          onClick={() => setRun((r) => ({ key: r.key, mode: "erase" }))}
        >
          Erase
        </Button>
      </div>
    </Wrapper>
  );
}

/** An empty state's sketch drawing on as it first appears. */
export function illustrationDraw(): ReactNode {
  const [key, setKey] = useState(0);
  return (
    <Wrapper className="flex-col gap-4">
      <Illustration key={key} name="sketch-inbox" animate="draw" />
      <Button variant="ghost" size="sm" onClick={() => setKey((k) => k + 1)}>
        Replay
      </Button>
    </Wrapper>
  );
}
