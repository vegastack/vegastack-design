"use client";

import type { ReactNode } from "react";
import { Lamp, PlayIcon, TriangleAlert } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Badge } from "@/components/ui/badge";
import { MediaCard, MediaCardSkeleton } from "@/components/ui/media-card";
import { FILE_KIND_HUE, FileTypeIcon, type FileKind } from "@/lib/file-kind";
import {
  RowActionsMenu,
  type RowAction,
} from "@/components/ui/data-table-parts";

const IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'><rect width='16' height='9' fill='%23d6d3d1'/><circle cx='8' cy='4.5' r='2.5' fill='%23a8a29e'/></svg>";

const actions: RowAction[] = [
  { label: "Copy link", onSelect: () => {} },
  { type: "separator" },
  { label: "Delete", destructive: true, onSelect: () => {} },
];

const pill = (
  <Badge variant="warning">
    <TriangleAlert aria-hidden />3 missing specs
  </Badge>
);

export function mediaCard(): ReactNode {
  return (
    <Wrapper className="block max-w-sm">
      <MediaCard
        href="#aurora"
        image={IMG}
        fallback={<Lamp aria-hidden />}
        title="Aurora Downlight"
        meta="8 products · 3 sub-families"
        badge={pill}
        timestamp="2h ago"
        actions={<RowActionsMenu label="Aurora Downlight" actions={actions} />}
      />
    </Wrapper>
  );
}

export function mediaCardFallback(): ReactNode {
  return (
    <Wrapper className="block max-w-sm">
      <MediaCard
        href="#beacon"
        image={null}
        fallback={<Lamp aria-hidden />}
        title="Beacon Track"
        meta="5 products"
        timestamp="3d ago"
      />
    </Wrapper>
  );
}

export function mediaCardLarge(): ReactNode {
  return (
    <Wrapper className="block max-w-xs">
      <MediaCard
        size="lg"
        href="#cove"
        image={IMG}
        fallback={<Lamp aria-hidden />}
        title="Cove Linear"
        meta="12 products · 4 sub-families"
        badge={pill}
        actions={<RowActionsMenu label="Cove Linear" actions={actions} />}
      />
    </Wrapper>
  );
}

export function mediaCardPlain(): ReactNode {
  return (
    <Wrapper className="block max-w-sm">
      <MediaCard title="Send quote to Arora Builders" meta="Due today · High" />
    </Wrapper>
  );
}

const BLUR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'><rect width='16' height='9' fill='%23a8a29e'/></svg>";

/** `imagePlaceholder` blurs under the image until it loads; `imageSrcSet`/`imageSizes` pass through. */
export function mediaCardPlaceholder(): ReactNode {
  return (
    <Wrapper className="block max-w-sm">
      <MediaCard
        size="lg"
        href="#aurora"
        image={IMG}
        imageSrcSet={`${IMG} 480w`}
        imageSizes="384px"
        imagePlaceholder={BLUR}
        title="Aurora Downlight"
        meta="8 products · 3 sub-families"
      />
    </Wrapper>
  );
}

/**
 * The `badge` beside the title: with and without one, and a long title that truncates before the
 * badge, which never shrinks.
 */
export function mediaCardTitleBadge(): ReactNode {
  return (
    <Wrapper className="grid max-w-sm grid-cols-1 gap-3">
      <MediaCard
        href="#aurora"
        image={IMG}
        fallback={<Lamp aria-hidden />}
        title="Aurora Downlight"
        meta="8 products · 3 sub-families"
        badge={pill}
        timestamp="2h ago"
      />
      <MediaCard
        href="#beacon"
        image={IMG}
        fallback={<Lamp aria-hidden />}
        title="Beacon Track"
        meta="5 products"
        timestamp="3d ago"
      />
      <MediaCard
        href="#harbor"
        image={IMG}
        fallback={<Lamp aria-hidden />}
        title="Harbor Architectural Bollard with Integrated Emergency Driver"
        meta="6 products · 2 sub-families"
        badge={pill}
        timestamp="5h ago"
      />
    </Wrapper>
  );
}

/**
 * `imageBadge`: a chip over the image's bottom end — a video's play mark and duration — that
 * reads over any picture and never takes the click.
 */
export function mediaCardImageBadge(): ReactNode {
  return (
    <Wrapper className="grid max-w-lg grid-cols-2 gap-3">
      <MediaCard
        size="lg"
        href="#walkthrough"
        image={IMG}
        fallback={<Lamp aria-hidden />}
        title="Site walk-through.mp4"
        meta="Video · 24 MB"
        imageBadge={
          <>
            <PlayIcon aria-hidden />
            1:24
          </>
        }
        actions={
          <RowActionsMenu label="Site walk-through.mp4" actions={actions} />
        }
      />
      <MediaCard
        size="lg"
        href="#install"
        image={null}
        fallback={<Lamp aria-hidden />}
        title="Install briefing.mp4"
        meta="Video · 8 MB"
        imageBadge={
          <>
            <PlayIcon aria-hidden />
            0:42
          </>
        }
      />
    </Wrapper>
  );
}

const FILES: readonly { name: string; kind: FileKind; meta: string }[] = [
  {
    name: "Q3 lighting schedule",
    kind: "spreadsheet",
    meta: "Sheet · Opened 5 hr ago",
  },
  { name: "Bay 3 quote", kind: "pdf", meta: "PDF · Opened yesterday" },
  {
    name: "Site walk-through",
    kind: "video",
    meta: "Video · Opened 2 days ago",
  },
];

/**
 * COL-33: `hue` — each card waits in its type's colour, a flat fill with the type icon, until its
 * image loads (these three have none yet).
 */
export function mediaCardTypeColour(): ReactNode {
  return (
    <Wrapper className="grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
      {FILES.map((file) => (
        <MediaCard
          key={file.name}
          size="lg"
          href={`#${file.kind}`}
          image={null}
          hue={FILE_KIND_HUE[file.kind]}
          fallback={<FileTypeIcon kind={file.kind} className="text-inherit" />}
          title={file.name}
          meta={file.meta}
        />
      ))}
    </Wrapper>
  );
}

/** Things with a look of their own: "Type · Opened …", and the ⋯ takes the time's place. */
export function mediaCardThumbnail(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 gap-x-4 gap-y-6 bg-background sm:grid-cols-2 lg:grid-cols-3">
      <MediaCard
        variant="thumbnail"
        href="#pendant"
        image={IMG}
        title="Pendant close-up.jpg"
        meta="Image"
        timestamp="Opened 40 min ago"
        actions={
          <RowActionsMenu label="Pendant close-up.jpg" actions={actions} />
        }
      />
      <MediaCard
        variant="thumbnail"
        href="#family"
        image={null}
        fallback={<Lamp aria-hidden />}
        title="Lumo downlight"
        meta="8 products · 3 sub-families"
        actions={<RowActionsMenu label="Lumo downlight" actions={actions} />}
      />
      <MediaCard
        variant="thumbnail"
        href="#checklist"
        kind="page"
        image={null}
        title="Site visit checklist for the Pune lobby and corridors"
        meta="Page"
        timestamp="Opened yesterday"
        actions={
          <RowActionsMenu label="Site visit checklist" actions={actions} />
        }
      />
      <MediaCard
        variant="thumbnail"
        ratio="1/1"
        onOpen={() => {}}
        image={IMG}
        title="Front.jpg"
        meta="Image"
      />
      <MediaCard
        variant="thumbnail"
        ratio="16/9"
        href="#video"
        image={IMG}
        imageBadge={
          <>
            <PlayIcon aria-hidden />
            1:24
          </>
        }
        title="Lobby mock-up.mp4"
        meta="Video"
        timestamp="Opened 20 min ago"
      />
      <MediaCardSkeleton />
    </Wrapper>
  );
}
