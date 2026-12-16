"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { MessageSquare } from "lucide-react";
import { Wrapper } from "./wrapper";
import {
  RecordFiles,
  type RecordFile,
  type RecordFileUpload,
} from "@/components/ui/record-files";
import { useDemoNow } from "@/lib/demo-now";

const HOUR = 3_600_000;

function initialFiles(now: number): RecordFile[] {
  return [
    {
      id: "spec",
      name: "spec-sheet.pdf",
      contentType: "application/pdf",
      size: 2_310_000,
      addedAt: now - 3 * HOUR,
      file: {
        id: "spec",
        name: "spec-sheet.pdf",
        contentType: "application/pdf",
        pdfSrc: "/preview/spec-sheet.pdf",
        downloadHref: "/preview/spec-sheet.pdf",
      },
    },
    {
      id: "photo",
      name: "site-photo.svg",
      contentType: "image/svg+xml",
      size: 184_000,
      addedAt: now - 30 * HOUR,
      thumb: { src: "/preview/landscape.svg" },
      file: {
        id: "photo",
        name: "site-photo.svg",
        contentType: "image/svg+xml",
        src: "/preview/landscape.svg",
        downloadHref: "/preview/landscape.svg",
      },
      source: { icon: <MessageSquare />, label: "From a comment" },
      removable: false,
    },
    {
      id: "notes",
      name: "kickoff-notes.md",
      contentType: "text/markdown",
      size: 4_200,
      addedAt: now - 9 * 24 * HOUR,
    },
  ];
}

/** A record's files: list or grid, Upload, Remove with Undo, a click opens the viewer. */
export function recordFiles(): ReactNode {
  // The hydration-stable instant: `Date.now()` here differed between the server and the
  // browser, and every file's `<time dateTime>` failed to hydrate.
  const now = useDemoNow();
  const [files, setFiles] = React.useState<RecordFile[]>(() =>
    initialFiles(now),
  );
  const [uploads, setUploads] = React.useState<RecordFileUpload[]>([]);
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <RecordFiles
        files={files}
        uploads={uploads}
        onUpload={(picked) =>
          setUploads((current) => [
            ...current,
            ...picked.map((file, index) => ({
              id: `${file.name}-${Date.now()}-${index}`,
              name: file.name,
              type: file.type,
              progress: 40,
            })),
          ])
        }
        onCancelUpload={(id) =>
          setUploads((current) => current.filter((job) => job.id !== id))
        }
        onRemove={(file) =>
          setFiles((current) => current.filter((f) => f.id !== file.id))
        }
      />
    </Wrapper>
  );
}

/** Uploading (with a failure to try again), loading, failed, empty and read-only. */
/** One state of the states preview, named, so two empty states never read as one repeated line. */
function State({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <p className="text-xs font-medium text-muted-foreground">{name}</p>
      {children}
    </section>
  );
}

export function recordFilesStates(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-stretch gap-8 bg-background">
      <State name="Uploading">
        <RecordFiles
          files={[]}
          uploads={[
            {
              id: "a",
              name: "floor-plan.pdf",
              type: "application/pdf",
              progress: 62,
            },
            {
              id: "b",
              name: "render.mov",
              type: "video/quicktime",
              progress: null,
              error: "The file is over 2 GB.",
            },
          ]}
          onUpload={() => {}}
          onCancelUpload={() => {}}
          onRetryUpload={() => {}}
        />
      </State>
      <State name="Loading">
        <RecordFiles files={null} />
      </State>
      <State name="Couldn't load">
        <RecordFiles files={null} error onRetryLoad={() => {}} />
      </State>
      <State name="Empty, with Upload">
        <RecordFiles files={[]} onUpload={() => {}} />
      </State>
      <State name="Empty, read only">
        <RecordFiles files={[]} canEdit={false} />
      </State>
    </Wrapper>
  );
}
