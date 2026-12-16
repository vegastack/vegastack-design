"use client";

import type { ReactNode } from "react";
import { Lamp } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Thumbnail } from "@/components/ui/thumbnail";
import {
  FILE_KIND_HUE,
  FILE_KIND_LABEL,
  FileTypeIcon,
  type FileKind,
} from "@/lib/file-kind";

const IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'><rect width='4' height='3' fill='%23d6d3d1'/><circle cx='2' cy='1.5' r='0.8' fill='%23a8a29e'/></svg>";

export function thumbnail(): ReactNode {
  return (
    <Wrapper>
      <Thumbnail src={IMG} alt="Aurora Downlight" />
      <Thumbnail alt="" fallback={<Lamp aria-hidden />} />
    </Wrapper>
  );
}

export function thumbnailSizes(): ReactNode {
  return (
    <Wrapper>
      <Thumbnail src={IMG} alt="" size="sm" />
      <Thumbnail src={IMG} alt="" />
      <Thumbnail alt="" size="sm" fallback={<Lamp aria-hidden />} />
      <Thumbnail alt="" fallback={<Lamp aria-hidden />} />
    </Wrapper>
  );
}

export function thumbnailFallback(): ReactNode {
  return (
    <Wrapper>
      <Thumbnail src="/does-not-exist.png" alt="" />
      <Thumbnail alt="" />
    </Wrapper>
  );
}

const BLUR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'><rect width='4' height='3' fill='%23a8a29e'/></svg>";

/** `placeholder` blurs under the image until it loads; `srcSet` and `sizes` pass through. */
export function thumbnailPlaceholder(): ReactNode {
  return (
    <Wrapper>
      <Thumbnail
        src={IMG}
        srcSet={`${IMG} 48w`}
        sizes="48px"
        placeholder={BLUR}
        alt=""
      />
      <Thumbnail src={IMG} placeholder={BLUR} alt="" size="sm" />
    </Wrapper>
  );
}

const KINDS: readonly FileKind[] = [
  "document",
  "spreadsheet",
  "pdf",
  "presentation",
  "image",
  "video",
  "audio",
  "design",
  "archive",
];

/**
 * COL-33: a thumbnail waits in its type's colour — a flat tag-hue fill with the type icon until the
 * image loads, and while there is none — so a loading grid reads by type, never as grey boxes.
 */
export function thumbnailTypeColour(): ReactNode {
  return (
    <Wrapper className="flex-wrap gap-4">
      {KINDS.map((kind) => (
        <figure key={kind} className="flex flex-col items-center gap-1.5">
          <Thumbnail
            alt=""
            hue={FILE_KIND_HUE[kind]}
            fallback={<FileTypeIcon kind={kind} className="text-inherit" />}
          />
          <figcaption className="text-xs text-muted-foreground">
            {FILE_KIND_LABEL[kind]}
          </figcaption>
        </figure>
      ))}
    </Wrapper>
  );
}
