"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { FileGlyph, FileLine, FileTile } from "@/components/ui/file-tile";
import type { FileShownKind } from "@/lib/file-kind";

const KINDS: FileShownKind[] = [
  "spreadsheet",
  "pdf",
  "document",
  "presentation",
  "image",
  "audio",
  "video",
  "archive",
  "code",
  "other",
  "page",
  "table",
  "link",
  "folder",
  "skill",
];

/** Every colour role: video magenta, tables cyan, the rarely scanned kinds gray. */
export function fileTile(): ReactNode {
  return (
    <Wrapper>
      {KINDS.map((kind) => (
        <FileTile key={kind} kind={kind} />
      ))}
    </Wrapper>
  );
}

/** Detected from a MIME type and a name; CAD, calendar, contact and encrypted files keep their glyph. */
export function fileTileDetected(): ReactNode {
  return (
    <Wrapper>
      <FileTile
        contentType="application/octet-stream"
        name="Q3 forecast.xlsx"
      />
      <FileTile contentType="application/json" name="export.json" />
      <FileTile name="Aurora 24W.ies" />
      <FileTile name="Lobby plan.dwg" />
      <FileTile name="Site visit.ics" />
      <FileTile name="Priya Nair.vcf" />
      <FileTile name="Signed.p7m" />
    </Wrapper>
  );
}

/** A file with its name, type and size, as the composer and a sent message draw it. */
export function fileLine(): ReactNode {
  return (
    <Wrapper>
      <FileLine
        name="Lobby drawings.pdf"
        contentType="application/pdf"
        size="4.2 MB"
      />
      <FileLine name="Fixtures.xlsx" detail="Uploading 62%" />
    </Wrapper>
  );
}

/** The glyph alone, in the text colour: running text, a menu item. */
export function fileGlyph(): ReactNode {
  return (
    <Wrapper className="text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <FileGlyph name="brief.pdf" /> brief.pdf
      </span>
      <span className="inline-flex items-center gap-1.5">
        <FileGlyph name="Q3 forecast.xlsx" /> Q3 forecast.xlsx
      </span>
      <span className="inline-flex items-center gap-1.5">
        <FileGlyph kind="folder" /> Site photos
      </span>
    </Wrapper>
  );
}
