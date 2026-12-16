"use client";

import { type ReactNode, useState } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { FrameStrip, type FrameStripFrame } from "@/components/ui/frame-strip";

const STILLS = [
  "/preview/landscape.svg",
  "/preview/cover-river-delta.webp",
  "/preview/spaces-before.webp",
  "/preview/landscape.svg",
  "/preview/cover-river-delta.webp",
  "/preview/spaces-before.webp",
  "/preview/landscape.svg",
];

const FRAMES: FrameStripFrame[] = STILLS.map((src, i) => ({
  id: `f${i}`,
  at: [7_000, 83_000, 142_000, 305_000, 611_000, 1_204_000, 3_725_000][i]!,
  src,
}));

/** The frames an agent looked at: tap a still to play from there; its expand button opens it. */
export function frameStrip(): ReactNode {
  const [said, setSaid] = useState("");
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <div className="flex max-w-180 flex-col gap-3">
        <FrameStrip
          recording="R-12"
          frames={FRAMES}
          playHref={(frame) => `#play-${Math.floor(frame.at / 1000)}`}
          onOpen={(frame, { index }) =>
            setSaid(`Open frame ${index + 1} (${frame.id}) in the viewer`)
          }
          actions={
            <>
              <Button size="sm" variant="outline">
                Attach to task
              </Button>
              <Button size="sm" variant="ghost">
                Save to Library
              </Button>
            </>
          }
        />
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {said}
        </p>
      </div>
    </Wrapper>
  );
}

/** Stills past their life are muted tiles that still play. */
export function frameStripExpired(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <div className="max-w-180">
        <FrameStrip
          recording="R-9 · Site walk"
          frames={FRAMES.slice(0, 4).map((frame, i) => ({
            ...frame,
            expired: i > 0,
          }))}
          onPlay={() => {}}
        />
      </div>
    </Wrapper>
  );
}
