"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/ui/chart-card";
import type { ChartPayload } from "@/lib/chart-spec";

const DAYS = Array.from({ length: 14 }, (_, i) =>
  new Date(Date.UTC(2027, 0, 18 + i)).toISOString().slice(0, 10),
);
const ACTIVE = [6, 7, 7, 6, 5, 1, 1, 7, 8, 9, 8, 6, 2, 1];
const PREVIOUS = [5, 6, 7, 7, 6, 1, 0, 6, 7, 7, 8, 7, 1, 1];

const ACTIVE_PEOPLE: ChartPayload = {
  spec: {
    version: 1,
    kind: "line",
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
  meta: { basis: "measured", countsFrom: "2027-01-18" },
};

const ASSIGNED: ChartPayload = {
  spec: {
    version: 1,
    kind: "bar",
    title: "Tasks assigned each day",
    summary: "14 tasks in two weeks; 6 on the busiest day.",
    x: "day",
    xFormat: "date:day",
    y: "assigned",
  },
  columns: [
    { field: "day", label: "Day", type: "date" },
    { field: "assigned", label: "Assigned", type: "number" },
  ],
  rows: DAYS.map((day, i) => ({
    day,
    assigned: [2, 0, 0, 2, 1, 6, 1, 2, 0, 0, 0, 0, 0, 0][i]!,
  })),
  meta: {
    basis: "agent",
    source: "Tasks · Assigned to you",
    range: { from: DAYS[0]!, to: DAYS[13]! },
  },
};

export function chartCard(): ReactNode {
  return (
    <Wrapper className="block">
      <ChartCard
        payload={ACTIVE_PEOPLE}
        info="Someone is active on a day they use VegaStack, reading included. Agents never count."
        onAskAi={() => undefined}
      />
    </Wrapper>
  );
}

export function chartCardAgent(): ReactNode {
  return (
    <Wrapper className="block">
      <ChartCard
        payload={ASSIGNED}
        layout="chat"
        generatedByAi
        onAskAi={() => undefined}
        footer={
          <Button variant="link" size="sm" className="h-auto p-0 text-xs">
            Open in Tasks
          </Button>
        }
      />
    </Wrapper>
  );
}

export function chartCardStates(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <ChartCard title="Active people" state="loading" height={150} />
      <ChartCard
        title="Tasks completed"
        state="empty"
        emptyText="No tasks completed in this range."
        emptyAction={
          <Button variant="outline" size="sm">
            Clear filters
          </Button>
        }
      />
      <ChartCard
        title="Provider cost"
        state="error"
        onRetry={() => undefined}
      />
    </Wrapper>
  );
}
