"use client";

import * as React from "react";
import type { ReactNode } from "react";
import {
  DownloadIcon,
  RowsIcon,
  ImportIcon,
  TableIcon,
  UploadIcon,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { JobPanel, type Job, type JobFile } from "@/components/ui/job-panel";

const nothing = () => {};

const IMPORTING: Job = {
  id: "import",
  state: "running",
  icon: <ImportIcon />,
  title: "Importing contacts",
  detail: "144 of 480",
  progress: { value: 144, max: 480 },
};

const IMPORTED: Job = {
  id: "import",
  state: "done",
  title: "452 contacts imported",
  detail: "28 were already here",
  actions: [
    { label: "View", href: "#contacts" },
    { label: "Undo", onClick: nothing },
  ],
};

const FILES: JobFile[] = [
  {
    id: "lobby",
    name: "lobby-east-elevation.jpg",
    contentType: "image/jpeg",
    thumbnailUrl: "/preview/landscape.svg",
    state: "done",
  },
  {
    id: "survey",
    name: "quarterly-site-survey-final-2026.pdf",
    contentType: "application/pdf",
    state: "uploading",
    percent: 64,
  },
  { id: "luminaire", name: "luminaire-LX200.ies", state: "finishing" },
  {
    id: "walkthrough",
    name: "walkthrough.mov",
    contentType: "video/quicktime",
    state: "waiting",
  },
];

const UPLOADING: Job = {
  id: "upload",
  state: "running",
  icon: <UploadIcon />,
  title: "Uploading 4 files",
  detail: "1 of 4 · About 2 minutes left",
  progress: { value: 46, max: 100 },
  onCancel: nothing,
  files: FILES,
};

/** A box the panel sits in, bottom-end, instead of the viewport corner. */
function Stage({
  jobs,
  height = "h-44",
  children,
}: {
  jobs: readonly Job[];
  height?: string;
  children?: ReactNode;
}) {
  return (
    <Wrapper className="block p-0">
      <div className={`relative w-full overflow-hidden ${height}`}>
        {children}
        <JobPanel
          className="absolute max-w-[calc(100%-var(--spacing)*8)]"
          jobs={jobs}
          onClose={nothing}
          dismissMs={0}
        />
      </div>
    </Wrapper>
  );
}

/** Runs an import to its result, so the whole change can be seen; the close hides it meanwhile. */
export function jobPanel() {
  return <JobPanelDemo />;
}

function JobPanelDemo() {
  const [done, setDone] = React.useState<number | null>(144);
  const [hidden, setHidden] = React.useState(false);
  React.useEffect(() => {
    if (done === null || done >= 480) return;
    const timer = window.setTimeout(() => setDone(done + 24), 500);
    return () => window.clearTimeout(timer);
  }, [done]);
  const ended = done !== null && done >= 480;
  const jobs: Job[] =
    done === null || (hidden && !ended)
      ? []
      : [
          ended
            ? IMPORTED
            : {
                ...IMPORTING,
                detail: `${done} of 480`,
                progress: { value: done, max: 480 },
              },
        ];
  return (
    <Wrapper className="block p-0">
      <div className="relative h-56 w-full overflow-hidden p-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setHidden(false);
            setDone(0);
          }}
        >
          Import contacts
        </Button>
        <JobPanel
          className="absolute max-w-[calc(100%-var(--spacing)*8)]"
          jobs={jobs}
          onClose={() => (ended ? setDone(null) : setHidden(true))}
        />
      </div>
    </Wrapper>
  );
}

export function jobPanelRunning() {
  return <Stage jobs={[IMPORTING]} />;
}

export function jobPanelDone() {
  return <Stage jobs={[IMPORTED]} />;
}

export function jobPanelStates() {
  const states: Job[] = [
    {
      id: "waiting",
      state: "waiting",
      title: "Importing contacts",
      detail: "Waiting",
      onCancel: nothing,
    },
    {
      id: "unknown",
      state: "running",
      icon: <DownloadIcon />,
      title: "Exporting Site visits",
      detail: "Writing the file",
    },
    {
      id: "paused",
      state: "paused",
      title: "Uploading 6 photos",
      detail: "3 of 6 · Waiting for connection",
      progress: { value: 3, max: 6 },
      onCancel: nothing,
    },
    {
      id: "one",
      state: "done",
      title: "6 photos uploaded",
      detail: "Orbit Hotels Pune",
      actions: [{ label: "View", href: "#photos" }],
    },
    {
      id: "partial",
      state: "partial",
      title: "Changed 212 of 214 deals",
      detail: "2 are locked by someone else",
      actions: [
        { label: "View", href: "#deals" },
        { label: "Undo", onClick: nothing },
      ],
    },
    {
      id: "failed",
      state: "failed",
      title: "Couldn't import contacts",
      detail: "The file has no column with a name",
      actions: [{ label: "Choose file", onClick: nothing }],
    },
    {
      id: "cancelled",
      state: "cancelled",
      title: "Import cancelled",
      detail: "120 of 480 contacts were imported",
      actions: [{ label: "Undo", onClick: nothing }],
    },
  ];
  return (
    <Wrapper className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
      {states.map((job) => (
        <div key={job.id} className="relative h-32">
          <JobPanel
            className="absolute start-0 end-0 bottom-auto w-auto max-w-none"
            jobs={[job]}
            onClose={nothing}
            dismissMs={0}
          />
        </div>
      ))}
    </Wrapper>
  );
}

export function jobPanelUploads() {
  return <Stage height="h-72" jobs={[UPLOADING]} />;
}

export function jobPanelFailedFile() {
  return (
    <Stage
      height="h-72"
      jobs={[
        {
          id: "upload",
          state: "partial",
          title: "3 of 4 files uploaded",
          detail: "Orbit Hotels Pune",
          actions: [
            { label: "Try again", onClick: nothing },
            { label: "View", href: "#files" },
          ],
          onRetryFile: nothing,
          onChooseFile: nothing,
          files: [
            FILES[0]!,
            {
              ...FILES[1]!,
              state: "failed",
              error: "The connection was lost",
            },
            { ...FILES[2]!, state: "interrupted" },
            { ...FILES[3]!, state: "cancelled" },
          ],
        },
      ]}
    />
  );
}

export function jobPanelSeveral() {
  return (
    <Stage
      height="h-112"
      jobs={[
        UPLOADING,
        {
          id: "rows",
          state: "running",
          icon: <RowsIcon />,
          title: "Changing 214 deals",
          detail: "96 of 214",
          progress: { value: 96, max: 214 },
          onCancel: nothing,
        },
        IMPORTED,
        {
          id: "table",
          state: "running",
          icon: <TableIcon />,
          title: "Exporting Site visits",
          detail: "Writing the file",
        },
      ]}
    />
  );
}
