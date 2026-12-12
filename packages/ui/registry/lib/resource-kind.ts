// @vegastack resource-kind@0.159.0 sha256-PHKjjTEvnEnL/WXPSlt1m/qS1xQPMdvSc55o3xI9ZhQ=

import {
  FileText,
  Folder,
  Presentation,
  Sheet,
  type LucideIcon,
} from "lucide-react";

/**
 * resource-kind — the one map from a Google Drive file's type to what it is: a Doc, a Sheet, a
 * Slides deck or a folder. `ResourcePill` names and draws a Drive file by it, and `FileChip` shows
 * the Docs, Sheets or Slides mark with it, so the two never disagree.
 */

/** A Google Drive file that is one of Google's own kinds. */
export type DriveKind = "doc" | "sheet" | "slides" | "folder";

const BY_MIME: Readonly<Record<string, DriveKind>> = {
  "application/vnd.google-apps.document": "doc",
  "application/vnd.google-apps.spreadsheet": "sheet",
  "application/vnd.google-apps.presentation": "slides",
  "application/vnd.google-apps.folder": "folder",
};

/**
 * A Drive file's Google kind by its MIME type; null for any other file (a PDF, an image, an
 * upload).
 *
 * @example
 * driveKindOf("application/vnd.google-apps.spreadsheet") // "sheet"
 * driveKindOf("application/pdf")                         // null
 */
export function driveKindOf(
  mimeType: string | null | undefined,
): DriveKind | null {
  if (!mimeType) return null;
  const type = mimeType.toLowerCase();
  return Object.hasOwn(BY_MIME, type) ? BY_MIME[type]! : null;
}

/**
 * Each Google kind's icon, the word people read for it ("Google Doc") and its mark's ink — the
 * status family's `-text` ink, the tint `FileTypeIcon` gives a document, sheet or deck.
 */
export const DRIVE_KIND: Readonly<
  Record<DriveKind, { icon: LucideIcon; noun: string; tint: string }>
> = {
  doc: { icon: FileText, noun: "Google Doc", tint: "text-info-text" },
  sheet: { icon: Sheet, noun: "Google Sheet", tint: "text-success-text" },
  slides: {
    icon: Presentation,
    noun: "Google Slides",
    tint: "text-warning-text",
  },
  folder: { icon: Folder, noun: "Drive folder", tint: "text-muted-foreground" },
};
