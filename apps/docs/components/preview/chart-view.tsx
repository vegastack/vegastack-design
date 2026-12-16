"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Chart } from "@/components/ui/chart-view";
import type { ChartPayload } from "@/lib/chart-spec";

// Deterministic samples in the shape the server sends: the spec, declared columns, rows and meta.
const DAYS = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(Date.UTC(2027, 0, 18 + i));
  return d.toISOString().slice(0, 10);
});
const ACTIVE = [6, 7, 7, 6, 5, 1, 1, 7, 8, 9, 8, 6, 2, 1];
const PREVIOUS = [5, 6, 7, 7, 6, 1, 0, 6, 7, 7, 8, 7, 1, 1];

const CHART_TREND: ChartPayload = {
  spec: {
    version: 1,
    kind: "area",
    title: "Active people",
    summary: "Weekdays hold at 6 to 9 people; weekends drop to 1.",
    x: "day",
    xFormat: "date:day",
    y: "active",
    compare: { field: "previous", label: "Previous 14 days" },
  },
  columns: [
    { field: "day", label: "Day", type: "date" },
    { field: "active", label: "Last 14 days", type: "number" },
    { field: "previous", label: "Previous 14 days", type: "number" },
  ],
  rows: DAYS.map((day, i) => ({
    day,
    active: ACTIVE[i]!,
    previous: PREVIOUS[i]!,
  })),
  meta: {
    basis: "measured",
    source: "People · Active",
    range: { from: DAYS[0]!, to: DAYS[13]! },
  },
};

const STACKED: ChartPayload = {
  spec: {
    version: 1,
    kind: "stacked-bar",
    title: "Recordings by kind",
    summary: "Meetings are most recordings every week.",
    x: "week",
    series: [{ field: "meetings" }, { field: "clips" }, { field: "voice" }],
  },
  columns: [
    { field: "week", label: "Week", type: "string" },
    { field: "meetings", label: "Meetings", type: "number" },
    { field: "clips", label: "Clips", type: "number" },
    { field: "voice", label: "Voice notes", type: "number" },
  ],
  rows: [
    { week: "W1", meetings: 6, clips: 1, voice: 0 },
    { week: "W2", meetings: 24, clips: 3, voice: 1 },
    { week: "W3", meetings: 21, clips: 3, voice: 0 },
    { week: "W4", meetings: 25, clips: 2, voice: 1 },
    { week: "W5", meetings: 16, clips: 2, voice: 0 },
  ],
  meta: { basis: "measured" },
};

const RANKED: ChartPayload = {
  spec: {
    version: 1,
    kind: "ranked",
    title: "People you work with most",
    summary: "Priya Raman and Karan Shah, mostly shared tasks and meetings.",
    x: "person",
    series: [
      { field: "tasks" },
      { field: "comments" },
      { field: "mentions" },
      { field: "meetings" },
    ],
  },
  columns: [
    { field: "person", label: "Person", type: "string" },
    { field: "tasks", label: "Shared tasks", type: "number" },
    { field: "comments", label: "Comments", type: "number" },
    { field: "mentions", label: "Mentions", type: "number" },
    { field: "meetings", label: "Meetings together", type: "number" },
  ],
  rows: [
    { person: "Priya Raman", tasks: 9, comments: 6, mentions: 3, meetings: 4 },
    { person: "Karan Shah", tasks: 4, comments: 7, mentions: 2, meetings: 6 },
    { person: "Ishita Verma", tasks: 3, comments: 3, mentions: 2, meetings: 2 },
    { person: "Arjun Mehta", tasks: 2, comments: 3, mentions: 1, meetings: 3 },
  ],
  meta: { basis: "measured", source: "Your activity" },
};

const DONUT: ChartPayload = {
  spec: {
    version: 1,
    kind: "donut",
    title: "Files and recordings by kind",
    summary: "Attachments and meeting audio are over half the storage.",
    x: "kind",
    y: "bytes",
  },
  columns: [
    { field: "kind", label: "Kind", type: "string" },
    { field: "bytes", label: "Stored", type: "number", format: "bytes" },
  ],
  rows: [
    { kind: "Attachments", bytes: 529_530_880 },
    { kind: "Meeting audio", bytes: 491_782_144 },
    { kind: "Library files", bytes: 361_758_720 },
    { kind: "Product images", bytes: 226_492_416 },
  ],
  meta: { basis: "measured", observedAt: "2027-02-02T02:10:00Z" },
};

const STATS: ChartPayload = {
  spec: {
    version: 1,
    kind: "stats",
    title: "This week",
    summary: "15 active people, 31 tasks completed and $45.82 provider cost.",
    x: "label",
    y: "value",
    compare: { field: "previous" },
    unit: "unit",
    basis: "basis",
    better: "better",
  },
  columns: [
    { field: "label", label: "Measure", type: "string" },
    { field: "value", label: "Value", type: "number" },
    { field: "previous", label: "Previous", type: "number" },
    { field: "unit", label: "Unit", type: "string" },
    { field: "basis", label: "Basis", type: "string" },
    { field: "better", label: "Better", type: "string" },
  ],
  rows: [
    {
      label: "Active people",
      value: 15,
      previous: 13,
      unit: "number",
      basis: "measured",
    },
    {
      label: "Tasks completed",
      value: 31,
      previous: 22,
      unit: "number",
      basis: "measured",
    },
    {
      label: "Provider cost",
      value: 45_820_000,
      previous: 38_100_000,
      unit: "usd",
      basis: "estimated",
      better: "down",
    },
  ],
  meta: { basis: "measured" },
};

export function chartView(): ReactNode {
  return (
    <Wrapper className="block">
      <Chart payload={CHART_TREND} />
    </Wrapper>
  );
}

export function chartViewStacked(): ReactNode {
  return (
    <Wrapper className="block">
      <Chart payload={STACKED} />
    </Wrapper>
  );
}

export function chartViewRanked(): ReactNode {
  return (
    <Wrapper className="block">
      <Chart payload={RANKED} />
    </Wrapper>
  );
}

export function chartViewDonut(): ReactNode {
  return (
    // A donut and its key are as wide as they need: centred in the frame, not hugging its
    // start edge with the rest empty (C21).
    <Wrapper>
      <div className="w-full max-w-xl">
        <Chart payload={DONUT} />
      </div>
    </Wrapper>
  );
}

export function chartViewStats(): ReactNode {
  return (
    <Wrapper className="block">
      <Chart payload={STATS} />
    </Wrapper>
  );
}

export function chartViewTable(): ReactNode {
  return (
    <Wrapper className="block">
      <Chart payload={CHART_TREND} view="table" />
    </Wrapper>
  );
}
