"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/media-group` (dogfoods the registry) → auto-scanned.
import { MediaGroup, type MediaGroupItem } from "@/components/ui/media-group";
import { AttachmentPreview } from "@/components/ui/attachment";
import { FilePreview } from "@/components/ui/file-preview";

const NAMES = [
  "render-lobby",
  "render-aisle",
  "render-reception",
  "render-dock",
  "render-office",
  "render-corridor",
  "render-plant",
] as const;

function picture(name: (typeof NAMES)[number]): MediaGroupItem {
  const src = `/preview/${name}.svg`;
  return {
    id: name,
    name: `${name}.svg`,
    contentType: "image/svg+xml",
    src,
    downloadHref: src,
    width: 1200,
    height: name === "render-lobby" ? 900 : 800,
  };
}

const pictures = (count: number) => NAMES.slice(0, count).map(picture);

/** One picture shows whole, at its own shape. */
export function mediaGroup(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MediaGroup items={pictures(1)} />
    </Wrapper>
  );
}

/** Two to four: a grid of square tiles. */
export function mediaGroupGrid(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-6 bg-background">
      <MediaGroup items={pictures(2)} />
      <MediaGroup items={pictures(3)} />
      <MediaGroup items={pictures(4)} />
    </Wrapper>
  );
}

/** Five or more: a carousel with a counter; arrows on hover, ← and →, swipe on touch. */
export function mediaGroupCarousel(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MediaGroup items={pictures(7)} />
    </Wrapper>
  );
}

/** A video tile wears a play mark; the viewer plays it. */
export function mediaGroupVideo(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MediaGroup
        items={[
          picture("render-office"),
          {
            id: "walkthrough",
            name: "walkthrough.mp4",
            contentType: "video/mp4",
            src: "/preview/media-player-demo.mp4",
            downloadHref: "/preview/media-player-demo.mp4",
            thumb: { src: "/preview/render-dock.svg" },
          },
        ]}
      />
    </Wrapper>
  );
}

/** One scope, one viewer: the pictures and the file card below page through together. */
export function mediaGroupOneViewer(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-3 bg-background">
      <AttachmentPreview>
        <MediaGroup items={pictures(3)} />
        <FilePreview
          url="/preview/fixture-schedule.xlsx"
          mediaType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          filename="fixture-schedule.xlsx"
          size={26_474}
          className="w-full"
        />
      </AttachmentPreview>
    </Wrapper>
  );
}
