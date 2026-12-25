"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/media-group` (dogfoods the registry) → auto-scanned.
import { MediaGroup, type MediaGroupItem } from "@/components/ui/media-group";
import { AttachmentPreview } from "@/components/ui/attachment";
import { FilePreview } from "@/components/ui/file-preview";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Download,
  FileText,
  Images,
  LibraryBig,
  MailOpen,
  Package,
} from "lucide-react";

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

/** Two to four: rows of one height, each picture at its own shape. */
export function mediaGroupGrid(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-6 bg-background">
      <MediaGroup items={pictures(2)} />
      <MediaGroup items={pictures(3)} />
      <MediaGroup items={pictures(4)} />
    </Wrapper>
  );
}

/** A picture of any shape: its size is written on it, with a line round its edge. */
function shape(width: number, height: number, tone: string): MediaGroupItem {
  const src = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${tone}"/><rect x="20" y="20" width="${width - 40}" height="${height - 40}" fill="none" stroke="#fff" stroke-width="8"/></svg>`,
  )}`;
  const name = `${width} by ${height}.svg`;
  return {
    id: name,
    name,
    contentType: "image/svg+xml",
    src,
    downloadHref: src,
    width,
    height,
  };
}

const banner = shape(1536, 512, "#1f2937");
const wide = shape(2048, 512, "#374151");
const square = shape(1024, 1024, "#4b5563");
const tall = shape(1080, 1920, "#6b7280");

/** Pictures of different shapes: each whole, none cut. */
export function mediaGroupShapes(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-6 bg-background">
      <MediaGroup items={[banner, square]} />
      <MediaGroup items={[wide, square]} />
      <MediaGroup items={[tall, banner, square]} />
      <MediaGroup items={[tall]} />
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
    <Wrapper className="flex-col flex-nowrap items-stretch gap-4 bg-background">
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
            duration: "0:12",
          },
        ]}
      />
      <MediaGroup
        items={[
          {
            id: "walkthrough-single",
            name: "walkthrough.mp4",
            contentType: "video/mp4",
            src: "/preview/media-player-demo.mp4",
            downloadHref: "/preview/media-player-demo.mp4",
            thumb: { src: "/preview/render-dock.svg" },
            width: 1200,
            height: 800,
            duration: "0:12",
            title: "Loading dock, evening scene",
          },
        ]}
        viewerActions={(item) => (
          <Button variant="ghost" aria-label={`Save ${item.name} to Library`}>
            <LibraryBig aria-hidden />
            <span>Save to Library</span>
          </Button>
        )}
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

const noop = () => {};

function UseInItems({ count }: { count: number }): ReactNode {
  return (
    <>
      <DropdownMenuItem>
        <FileText />
        Add to a page…
      </DropdownMenuItem>
      <DropdownMenuItem>
        <Images />
        Add to Halo Pune: lobby and rooms (deal)
      </DropdownMenuItem>
      <DropdownMenuItem>
        <Package />
        Set as product picture…
      </DropdownMenuItem>
      <DropdownMenuItem>
        <MailOpen />
        Attach to the reply to Rohit
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem>
        <Download />
        Download {count > 1 ? `all ${count}` : ""}
      </DropdownMenuItem>
    </>
  );
}

/** One action row under the set: Save to Library · Use in… ▾ · Make variations. */
export function mediaGroupActions(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MediaGroup
        items={pictures(4)}
        onSave={noop}
        useIn={<UseInItems count={4} />}
        onVariations={noop}
      />
    </Wrapper>
  );
}

/** One picture, with the same row. */
export function mediaGroupSingleActions(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MediaGroup
        items={pictures(1)}
        onSave={noop}
        useIn={<UseInItems count={1} />}
        onVariations={noop}
      />
    </Wrapper>
  );
}

/** Use in… open: the record this thread is about first, Download last. */
export function mediaGroupUseIn(): ReactNode {
  return (
    <Wrapper className="min-h-200 flex-col flex-nowrap items-stretch bg-background">
      <MediaGroup
        items={pictures(4)}
        onSave={noop}
        useIn={<UseInItems count={4} />}
        useInOpen
        onVariations={noop}
      />
    </Wrapper>
  );
}

/** Saved: Save becomes where it went, with a check. */
export function mediaGroupSaved(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MediaGroup
        items={pictures(4)}
        onSave={noop}
        saved="In Library · Halo › Concepts"
        useIn={<UseInItems count={4} />}
        onVariations={noop}
      />
    </Wrapper>
  );
}
