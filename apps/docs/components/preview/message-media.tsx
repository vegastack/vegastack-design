"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  MessageMedia,
  type MessageMediaItem,
} from "@/components/ui/message-media";

const image = (name: string): MessageMediaItem => ({
  kind: "image",
  url: "/preview/landscape.svg",
  mediaType: "image/svg+xml",
  name,
  width: 1600,
  height: 900,
});

/** One image at its own shape; a click opens the lightbox. */
export function messageMedia(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MessageMedia items={[image("Hero banner.png")]} />
    </Wrapper>
  );
}

/** Two, three and five images: side by side, one tall and two stacked, a 2×2 with +N. */
export function messageMediaGrid(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-6 bg-background">
      <MessageMedia items={[image("Option A.png"), image("Option B.png")]} />
      <MessageMedia
        items={[image("Cover.png"), image("Detail.png"), image("Back.png")]}
      />
      <MessageMedia
        items={["One", "Two", "Three", "Four", "Five", "Six"].map((n) =>
          image(`${n}.png`),
        )}
      />
    </Wrapper>
  );
}

/** A recording's stills with their moments; a still plays the recording from there. */
export function messageMediaFrames(): ReactNode {
  const [at, setAt] = React.useState<number | null>(null);
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MessageMedia
        items={[
          {
            kind: "frames",
            url: "/preview/media-player-demo.mp4",
            name: "R-12 · Weekly sync",
            frames: [7, 83, 164, 402, 765, 1310].map((seconds) => ({
              url: "/preview/landscape.svg",
              at: seconds,
            })),
          },
        ]}
        onSeek={(_, seconds) => setAt(seconds)}
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {at === null ? "Pick a still." : `Playing from ${at}s`}
      </p>
    </Wrapper>
  );
}

/** A video inline, a file's preview, and a file part still streaming. */
export function messageMediaKinds(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MessageMedia
        items={[
          {
            kind: "video",
            url: "/preview/media-player-demo.mp4",
            mediaType: "video/mp4",
            name: "Install walkthrough.mp4",
          },
          {
            kind: "file",
            url: "/preview/spec-sheet.pdf",
            mediaType: "application/pdf",
            name: "spec-sheet.pdf",
          },
        ]}
        pending={1}
      />
    </Wrapper>
  );
}
