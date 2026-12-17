"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/file-preview` (dogfoods the registry) → auto-scanned.
import { FilePreview } from "@/components/ui/file-preview";
import { FileViewer, type FileViewerItem } from "@/components/ui/file-viewer";
import { AttachmentPreview } from "@/components/ui/attachment";

function textUrl(text: string, type = "text/plain") {
  return `data:${type};charset=utf-8,${encodeURIComponent(text)}`;
}

const MARKDOWN = `# Open tasks

- **P9 skip test** — To do, no due date
- **Review Q3 discount approvals** — overdue since Monday
- **Office lighting survey** — waiting on the floor plans

## This week

1. Send the revised quote to Harbour Road
2. Book the photometry check for the warehouse bays
3. Confirm the LED drivers with the supplier

> Two items need a decision from Asha before Friday.

| Task | Owner | Due |
| --- | --- | --- |
| Quote | Manoj | Thu |
| Photometry | Simran | Fri |
`;

const CSV = `Fixture,Room,Lux,UGR,Watts
LED panel 600,Open office,500,19,36
Downlight 150,Corridor,150,22,12
Linear 1200,Meeting room,500,19,40
High bay 150,Warehouse,300,25,150
Track spot,Reception,300,19,18
Batten 1500,Plant room,200,25,45
Wall washer,Lobby,200,22,24
`;

const FILES = {
  markdown: {
    url: textUrl(MARKDOWN, "text/markdown"),
    mediaType: "text/markdown",
    filename: "open-tasks.md",
    size: new Blob([MARKDOWN]).size,
  },
  csv: {
    url: textUrl(CSV, "text/csv"),
    mediaType: "text/csv",
    filename: "fixture-schedule.csv",
    size: new Blob([CSV]).size,
  },
  pdf: {
    url: "/preview/spec-sheet.pdf",
    mediaType: "application/pdf",
    filename: "spec-sheet.pdf",
    size: 48_213,
  },
  image: {
    url: "/preview/landscape.svg",
    mediaType: "image/svg+xml",
    filename: "site-photo.svg",
    size: 2_640,
  },
  sheet: {
    url: "/preview/fixture-schedule.xlsx",
    mediaType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    filename: "fixture-schedule.xlsx",
    size: 26_474,
  },
  doc: {
    url: "/preview/site-survey.docx",
    mediaType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    filename: "site-survey.docx",
    size: 2_256,
  },
  video: {
    url: "/preview/media-player-demo.mp4",
    mediaType: "video/mp4",
    filename: "walkthrough.mp4",
    size: 1_204_000,
    poster: "/preview/landscape.svg",
  },
  audio: {
    url: "/preview/media-player-demo.wav",
    mediaType: "audio/wav",
    filename: "site-notes.wav",
    size: 441_000,
  },
  damaged: {
    url: "/preview/spec-sheet.pdf",
    mediaType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    filename: "budget.xlsx",
    size: 48_213,
  },
  other: {
    url: "/preview/missing.zip",
    mediaType: "application/zip",
    filename: "drawings.zip",
    size: 4_212_000,
  },
  broken: {
    url: "/preview/no-such-file.md",
    mediaType: "text/markdown",
    filename: "notes.md",
    size: 830,
  },
} as const;

type FileKey = keyof typeof FILES;

const scout = {
  id: null,
  name: "Scout",
  face: null,
  status: "active",
} as const;

/** Previews that open the side viewer, as a chat would. */
function Previews({ keys }: { keys: readonly FileKey[] }) {
  const items: FileViewerItem[] = keys.map((key) => {
    const file = FILES[key];
    return {
      id: key,
      name: file.filename,
      contentType: file.mediaType,
      size: file.size,
      src: file.url,
      pdfSrc: file.mediaType === "application/pdf" ? file.url : null,
      downloadHref: file.url,
    };
  });
  const [index, setIndex] = React.useState<number | null>(null);
  return (
    <>
      {keys.map((key, position) => (
        <FilePreview
          key={key}
          {...FILES[key]}
          madeBy={key === "markdown" ? scout : undefined}
          onOpen={() => setIndex(position)}
          className="w-full"
        />
      ))}
      <FileViewer
        mode="side"
        items={items}
        index={index}
        onIndexChange={setIndex}
        onOpenChange={(open) => !open && setIndex(null)}
      />
    </>
  );
}

export function filePreview(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-3 bg-background">
      <Previews keys={["markdown", "pdf"]} />
    </Wrapper>
  );
}

export function filePreviewKinds(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-3 bg-background">
      <Previews keys={["csv", "image", "other"]} />
    </Wrapper>
  );
}

/** Office files: a spreadsheet's first rows with its sheet tabs, a document's first page. */
export function filePreviewOffice(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-3 bg-background">
      <Previews keys={["sheet", "doc"]} />
    </Wrapper>
  );
}

/** A video's poster and an audio file's player. */
export function filePreviewMedia(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-3 bg-background">
      <Previews keys={["video", "audio"]} />
    </Wrapper>
  );
}

/**
 * No `onOpen`: every card joins the `AttachmentPreview` around them, so one viewer pages through
 * the spreadsheet, the document, the video and the PDF in reading order.
 */
export function filePreviewOneViewer(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-3 bg-background">
      <AttachmentPreview>
        {(["sheet", "doc", "video", "pdf"] as const).map((key) => (
          <FilePreview key={key} {...FILES[key]} className="w-full" />
        ))}
      </AttachmentPreview>
    </Wrapper>
  );
}

export function filePreviewError(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-3 bg-background">
      <Previews keys={["broken", "damaged"]} />
    </Wrapper>
  );
}
