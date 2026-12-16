// @vegastack file-chip@0.174.0 sha256-iC5PjwMZBFJrnjwH2OTdo1wi5St0LmH1wFP1k3Hlrj4=

"use client";

import * as React from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { AppLink } from "@/components/ui/link-provider";
import { Spinner } from "@/components/ui/spinner";
import { FileTypeIcon, fileKindOf, formatBytes } from "@/lib/file-kind";
import { DRIVE_KIND, driveKindOf } from "@/lib/resource-kind";

/* ------------------------------------------------------------------------------------------------
 * FileChip — one file in a row or a list: its type's icon (or a small thumbnail for an image), its
 * name and its size. A Google Doc, Sheet or Slides deck shows Google's mark for it. It opens the
 * file (`onOpen`, or a link with `href`); while it uploads a spinner stands in for the icon, and an
 * upload that failed shows a warning icon with the name kept.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `FileChip`. */
export interface FileChipProps {
  /** The file's name, as people saved it. */
  name: string;
  /** Its size in bytes, shown as "2.4 MB". @default undefined */
  size?: number | null;
  /** Its MIME type: picks the icon (the name's extension when absent). @default undefined */
  mimeType?: string | null;
  /** An image's thumbnail: a 20px picture instead of the icon. @default undefined */
  thumbnailUrl?: string | null;
  /** Opens the file (in the app's viewer). @default undefined */
  onOpen?: () => void;
  /** Where the file opens, when it is a link. Ignored with `onOpen`. @default undefined */
  href?: string;
  /**
   * `uploading` shows a spinner in place of the icon; `failed` a warning icon, and the chip says
   * the upload failed.
   * @default undefined
   */
  status?: "uploading" | "failed";
  /** Extra classes on the chip. @default undefined */
  className?: string;
}

/** A link the chip may follow: a path in the app, or an `http(s)` address; never `javascript:` or `data:`. */
function safeHref(href: string | undefined): string | null {
  if (!href) return null;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  const url = URL.parse(href);
  return url && (url.protocol === "https:" || url.protocol === "http:")
    ? href
    : null;
}

const FRAME =
  "inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-chip border border-border px-2 text-sm font-normal text-foreground";

/**
 * A file in a row: its icon or thumbnail, name and size, opening it.
 *
 * @example
 * <FileChip name="Q3 pricing.pdf" size={2_516_582} mimeType="application/pdf" onOpen={() => view(id)} />
 * <FileChip name="Q3 plan" mimeType="application/vnd.google-apps.document" href="https://docs.google.com/document/d/1x" />
 */
export function FileChip({
  name,
  size,
  mimeType,
  thumbnailUrl,
  onOpen,
  href,
  status,
  className,
}: FileChipProps) {
  const [thumbFailed, setThumbFailed] = React.useState<string | null>(null);
  const drive = driveKindOf(mimeType);
  const kind = fileKindOf(mimeType, name);
  const thumb =
    kind === "image" && thumbnailUrl && thumbFailed !== thumbnailUrl
      ? thumbnailUrl
      : null;
  const DriveIcon = drive ? DRIVE_KIND[drive].icon : null;

  const icon =
    status === "uploading" ? (
      <Spinner data-slot="file-chip-icon" />
    ) : status === "failed" ? (
      <CircleAlert
        aria-hidden
        data-slot="file-chip-icon"
        className="text-destructive-text"
      />
    ) : thumb ? (
      <img
        src={thumb}
        alt=""
        width={20}
        height={20}
        decoding="async"
        loading="lazy"
        data-slot="file-chip-thumbnail"
        className="rounded-mark object-cover"
        ref={(node) => {
          if (node?.complete && node.naturalWidth === 0) setThumbFailed(thumb);
        }}
        onError={() => setThumbFailed(thumb)}
      />
    ) : DriveIcon && drive ? (
      <DriveIcon
        aria-hidden
        data-slot="file-chip-icon"
        data-drive-kind={drive}
        className={DRIVE_KIND[drive].tint}
      />
    ) : (
      <FileTypeIcon kind={kind} tinted data-slot="file-chip-icon" />
    );

  const bytes = size != null && size > 0 ? formatBytes(size) : null;
  const body = (
    <>
      {/* The one glyph box (`glyph-box`): an icon fills it, a thumbnail is a solid mark at 87.5%,
          so a photo is never larger than a file type's icon beside it. */}
      <span data-slot="file-chip-glyph" className="glyph-box">
        {icon}
      </span>
      <span className="min-w-0 truncate">{name}</span>
      {status === "failed" ? (
        <span className="shrink-0 text-xs text-destructive-text">
          Upload failed
        </span>
      ) : bytes ? (
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {bytes}
        </span>
      ) : null}
      {drive && drive !== "folder" ? (
        <span className="sr-only">, {DRIVE_KIND[drive].noun}</span>
      ) : null}
    </>
  );
  const shared = {
    "data-slot": "file-chip",
    "data-kind": drive ?? kind,
    "data-status": status,
    "aria-busy": status === "uploading" || undefined,
  } as const;

  if (onOpen && status !== "uploading") {
    return (
      <Button
        {...shared}
        variant="outline"
        size="sm"
        onClick={onOpen}
        className={cn(FRAME, "justify-start", className)}
      >
        {body}
      </Button>
    );
  }
  const link = safeHref(href);
  if (link && !status) {
    return (
      <Button
        {...shared}
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<AppLink href={link} />}
        className={cn(FRAME, "justify-start", className)}
      >
        {body}
      </Button>
    );
  }
  return (
    <span {...shared} className={cn(FRAME, className)}>
      {body}
    </span>
  );
}
