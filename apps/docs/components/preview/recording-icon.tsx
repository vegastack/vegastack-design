"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { Duration } from "@/components/ui/relative-time";
// Copied INTO apps/docs via `shadcn add @vegastack/meeting-icon` (dogfoods the registry) → auto-scanned.
import {
  RecordingIcon,
  RECORDING_ACTIONS,
  RecordingActionIcon,
  RecordingDot,
  RecordingTile,
  type RecordingAction,
  type RecordingTileKind,
} from "@/components/ui/recording-icon";

const ROWS = [
  { title: "Site visit notes", status: "processed", speakerCount: 1 },
  { title: "Weekly sync", status: "processed", speakerCount: 4 },
  { title: "Client review", status: "transcribing", speakerCount: null },
] as const;

export function recordingIcon(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <ul className="flex w-full max-w-72 flex-col gap-1">
        {ROWS.map((row) => (
          <li
            key={row.title}
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <RecordingIcon
              status={row.status}
              speakerCount={row.speakerCount}
            />
            <span className="truncate text-foreground">{row.title}</span>
          </li>
        ))}
      </ul>
    </Wrapper>
  );
}

const ACTIONS = Object.keys(RECORDING_ACTIONS) as RecordingAction[];

export function recordingIconRecordingActions(): ReactNode {
  return (
    <Wrapper>
      {ACTIONS.map((action) => (
        <Button key={action} variant="outline" size="sm">
          <RecordingActionIcon action={action} />
          {RECORDING_ACTIONS[action].label}
        </Button>
      ))}
    </Wrapper>
  );
}

const TILE_ROWS: { title: string; meta: string; kind: RecordingTileKind }[] = [
  { title: "Halo weekly", meta: "Manoj · 42:18", kind: "meeting" },
  { title: "Banquet layout, final", meta: "Priya · 0:48", kind: "clip" },
  { title: "Site walk, Bay 3", meta: "Anu · 3:05", kind: "voice" },
];

export function recordingIconTiles(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <ul className="flex w-full max-w-80 flex-col gap-1">
        {TILE_ROWS.map((row) => (
          <li key={row.title} className="flex min-h-13 items-center gap-3">
            <RecordingTile kind={row.kind} />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm">{row.title}</span>
              <span className="truncate text-small text-muted-foreground">
                {row.meta}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Wrapper>
  );
}

/** The dot before a running recording's time: live, silent or offline, and paused. */
export function recordingIconDot(): ReactNode {
  return (
    <Wrapper className="gap-8 text-sm font-medium">
      <span className="flex items-center gap-2">
        <RecordingDot />
        Recording <Duration value={245} clock />
      </span>
      <span className="flex items-center gap-2">
        <RecordingDot state="warning" />
        No sound <Duration value={245} clock />
      </span>
      <span className="flex items-center gap-2 text-muted-foreground">
        <RecordingDot state="paused" />
        Paused <Duration value={245} clock />
      </span>
    </Wrapper>
  );
}
