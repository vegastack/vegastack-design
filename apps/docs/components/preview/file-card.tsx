"use client";

import type { ReactNode } from "react";
import {
  DownloadIcon,
  LibraryIcon,
  LinkIcon,
  MessageSquareIcon,
  TrashIcon,
} from "lucide-react";
import { AttachmentPreview } from "@/components/ui/attachment";
import { Wrapper } from "./wrapper";
import { AttachmentGroup } from "@/components/ui/attachment";
import type { FileViewerItem } from "@/components/ui/file-viewer";
import { FileCard } from "@/components/ui/file-card";
import { FileTile } from "@/components/ui/file-tile";

const LANDSCAPE: FileViewerItem = {
  id: "landscape",
  name: "landscape.svg",
  contentType: "image/svg+xml",
  src: "/preview/landscape.svg",
  thumb: {
    src: "/preview/landscape.svg",
    blur: "/preview/landscape-blur.svg",
  },
  downloadHref: "/preview/landscape.svg",
};

const SPEC: FileViewerItem = {
  id: "spec",
  name: "spec-sheet.pdf",
  contentType: "application/pdf",
  pdfSrc: "/preview/spec-sheet.pdf",
  downloadHref: "/preview/spec-sheet.pdf",
};

/** A Download link to the file's own URL, a divider and Remove. */
const menuFor = (href: string) => [
  {
    label: "Download",
    icon: <DownloadIcon aria-hidden />,
    render: <a href={href} download />,
  },
  { type: "separator" as const },
  {
    label: "Remove",
    icon: <TrashIcon aria-hidden />,
    destructive: true,
    onSelect: () => {},
  },
];

const REMOVE = menuFor("").slice(2);

/** Cards in a `cards` group: the viewer opens on click, paging through the files. */
export function fileCard(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full">
        <AttachmentGroup layout="cards" role="list" aria-label="Files">
          <FileCard
            name={LANDSCAPE.name}
            contentType={LANDSCAPE.contentType}
            thumb={LANDSCAPE.thumb}
            descriptions={["820 KB", "Asha Rao · 2 days ago"]}
            file={LANDSCAPE}
            actions={menuFor(LANDSCAPE.downloadHref)}
          />
          <FileCard
            name={SPEC.name}
            contentType={SPEC.contentType}
            descriptions={["64 KB", "Asha Rao · today"]}
            file={SPEC}
            actions={menuFor(SPEC.downloadHref)}
          />
          <FileCard
            name="beam-30deg-with-a-long-photometry-file-name.ies"
            contentType="application/octet-stream"
            descriptions={["4 KB", "Ravi Nair · last week"]}
            actions={menuFor("/preview/spec-sheet.pdf")}
          />
        </AttachmentGroup>
      </div>
    </Wrapper>
  );
}

/** `href` makes the whole card a link: a download, a page, an external site. */
export function fileCardLinks(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-xl">
        <AttachmentGroup layout="list" role="list" aria-label="Linked files">
          <FileCard
            name="install-guide.zip"
            contentType="application/zip"
            descriptions={["12 MB · downloads"]}
            href="/preview/spec-sheet.pdf"
            download
          />
          <FileCard
            name="Mounting bracket"
            icon={<LinkIcon aria-hidden />}
            descriptions={["Accessory · opens in a new tab"]}
            href="https://design.vegastack.com"
            target="_blank"
            actions={REMOVE}
          />
        </AttachmentGroup>
      </div>
    </Wrapper>
  );
}

/** A muted card: the media dims, and the description says why. */
export function fileCardMuted(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-xl">
        <AttachmentGroup layout="list" role="list" aria-label="Files">
          <FileCard
            name="old-datasheet.pdf"
            contentType="application/pdf"
            descriptions={["Replaced by spec-sheet.pdf"]}
            muted
            actions={REMOVE}
          />
        </AttachmentGroup>
      </div>
    </Wrapper>
  );
}

/** A file an agent made: "Made by" and the agent's name, as the card's last line. */
export function fileCardMadeBy(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-xl">
        <AttachmentGroup layout="list" role="list" aria-label="Files">
          <FileCard
            name="pune-site-boq.xlsx"
            contentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            descriptions={["24 rows"]}
            madeBy={{ id: null, name: "Scout", face: null, status: "active" }}
          />
        </AttachmentGroup>
      </div>
    </Wrapper>
  );
}

/** Rows in a side panel's Files section: 44px, the name, one meta line, the source as an icon. */
export function fileCardRow(): ReactNode {
  return (
    <Wrapper className="items-start">
      <div className="w-80 rounded-card border bg-background px-4 py-3">
        <AttachmentPreview>
          <ul role="list" className="-mx-2 flex min-w-0 flex-col gap-0.5">
            <FileCard
              variant="row"
              name="spec-sheet.pdf"
              contentType="application/pdf"
              descriptions={["2.2 MB", "3w ago"]}
              source={{ icon: <MessageSquareIcon />, label: "From a comment" }}
              file={SPEC}
              actions={menuFor("/preview/spec-sheet.pdf")}
            />
            <FileCard
              variant="row"
              name="landscape.svg"
              contentType="image/svg+xml"
              thumb={LANDSCAPE.thumb}
              descriptions={["48 KB", "2d ago"]}
              source={{ icon: <LibraryIcon />, label: "From the Library" }}
              file={LANDSCAPE}
              actions={menuFor("/preview/landscape.svg")}
            />
          </ul>
        </AttachmentPreview>
      </div>
    </Wrapper>
  );
}

/** `upload`: a file still uploading, laid out as the card it becomes. */
export function fileCardUpload(): ReactNode {
  return (
    <Wrapper>
      <div className="w-full max-w-xl">
        <AttachmentGroup layout="list" role="list" aria-label="Files">
          <FileCard
            size="grid"
            name="spec-sheet.pdf"
            contentType="application/pdf"
            descriptions={["64 KB"]}
            file={SPEC}
          />
          <FileCard
            size="grid"
            name="install-guide.pdf"
            contentType="application/pdf"
            upload={{ progress: 64, onCancel: () => {} }}
          />
          <FileCard
            size="grid"
            name="site-photo.jpg"
            contentType="image/jpeg"
            upload={{ progress: null, onCancel: () => {} }}
          />
          <FileCard
            size="grid"
            name="warranty-scan.tiff"
            contentType="image/tiff"
            upload={{
              progress: 20,
              error: "Upload failed. Check your connection and retry.",
              onCancel: () => {},
              onRetry: () => {},
            }}
          />
        </AttachmentGroup>
      </div>
    </Wrapper>
  );
}

const NOTES = `# Halo lobby rollout

- Fixtures ship in two lots
- Ravi walks the east wall at 0:31
- Priya confirms the 12% discount`;

/** `size="lg"`: the file previewed in place, as a thread shows a file an agent made. */
export function fileCardLarge(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-3 bg-background">
      <FileCard
        size="lg"
        url={`data:text/markdown;charset=utf-8,${encodeURIComponent(NOTES)}`}
        mediaType="text/markdown"
        filename="halo-rollout.md"
        bytes={NOTES.length}
      />
    </Wrapper>
  );
}

/** `size="row"`: the designed row — a 28px tile in the file's type colour, the name, its size at the end. */
export function fileCardSizeRow(): ReactNode {
  return (
    <Wrapper className="items-start">
      <div className="w-[400px] rounded-card border bg-background px-4 py-3">
        <AttachmentPreview>
          <ul role="list" className="-mx-2 flex min-w-0 flex-col">
            <FileCard
              size="row"
              name="Halo lobby layout.pdf"
              contentType="application/pdf"
              descriptions={["2.4 MB"]}
              file={SPEC}
              actions={menuFor("/preview/spec-sheet.pdf")}
            />
            <FileCard
              size="row"
              name="Fixture schedule.xlsx"
              contentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              descriptions={["86 KB"]}
              href="/preview/fixture-schedule.xlsx"
              download
            />
            <FileCard
              size="row"
              name="Orchid drawing markup.png"
              contentType="image/png"
              descriptions={["1.1 MB"]}
              file={LANDSCAPE}
            />
          </ul>
        </AttachmentPreview>
      </div>
    </Wrapper>
  );
}

/**
 * `size="chip"`: files under a thread's words — a 28px tile in the type colour, the name over its
 * size, as wide as the name; a long name stops at 240px.
 */
export function fileCardSizeChip(): ReactNode {
  return (
    <Wrapper className="items-start">
      <div className="flex w-full max-w-xl flex-col gap-2 rounded-card border bg-background p-4">
        <p className="text-sm">
          Here is the revised layout, with the quote for 48 fittings.
        </p>
        <AttachmentPreview>
          <div role="list" aria-label="Files" className="flex flex-wrap gap-2">
            <FileCard
              size="chip"
              name="clubhouse-layout-v2.pdf"
              contentType="application/pdf"
              descriptions={["860 KB"]}
              file={SPEC}
              actions={menuFor("/preview/spec-sheet.pdf")}
            />
            <FileCard
              size="chip"
              name="quote-Q-212.xlsx"
              contentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              descriptions={["48 KB"]}
              href="/preview/fixture-schedule.xlsx"
              download
            />
            <FileCard
              size="chip"
              name="PO terms, draft"
              icon={<FileTile kind="page" size={28} aria-hidden />}
              descriptions={["Page"]}
              href="#po-terms"
            />
            <FileCard
              size="chip"
              name="Clubhouse lobby lighting schedule, revision 4, for the walkthrough.docx"
              contentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              descriptions={["1.2 MB"]}
              href="#schedule"
            />
          </div>
        </AttachmentPreview>
      </div>
    </Wrapper>
  );
}
