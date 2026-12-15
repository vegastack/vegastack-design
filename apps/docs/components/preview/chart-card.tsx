"use client";

import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/ui/chart-card";
import { SourceList } from "@/components/ui/source-list";
import type { ChartPayload } from "@/lib/chart-spec";
import type { DateFormat } from "@/lib/date-time";

/** The workspace's date order, as the analytics pages pass it ("26 Jan"). */
const DMY: DateFormat = { dateStyle: "dmy", hourCycle: "h23" };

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
        dateFormat={DMY}
        payload={ACTIVE_PEOPLE}
        subtitle="People who used VegaStack each day"
        info="Someone is active on a day they use VegaStack, reading included. Agents never count."
        onAskAi={() => undefined}
      />
    </Wrapper>
  );
}

/** A range that starts before the number was recorded, and the card the Assistant is asked about. */
export function chartCardEarly(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <ChartCard
        dateFormat={DMY}
        payload={{
          ...ACTIVE_PEOPLE,
          rows: ACTIVE_PEOPLE.rows.map((r, i) =>
            i < 8 ? { ...r, active: null, previous: null } : r,
          ),
          meta: { basis: "measured", countsFrom: DAYS[8]! },
        }}
        subtitle="People who used VegaStack each day"
        onAskAi={() => undefined}
      />
      <ChartCard
        dateFormat={DMY}
        payload={ACTIVE_PEOPLE}
        subtitle="People who used VegaStack each day"
        attached
        onAskAi={() => undefined}
      />
    </Wrapper>
  );
}

export function chartCardAgent(): ReactNode {
  return (
    <Wrapper className="block">
      <ChartCard
        dateFormat={DMY}
        payload={ASSIGNED}
        layout="chat"
        generatedByAi
        onAskAi={() => undefined}
        footer={
          <Button variant="secondary" size="sm">
            Open in Tasks
            <ArrowUpRight aria-hidden />
          </Button>
        }
      />
    </Wrapper>
  );
}

const PRICES: ChartPayload = {
  spec: {
    version: 1,
    kind: "bar",
    title: "Entry plan price per seat, monthly",
    summary:
      "Asana's entry plan costs the most per seat; Notion and Linear match.",
    x: "tool",
    y: "price",
  },
  columns: [
    { field: "tool", label: "Tool", type: "string" },
    { field: "price", label: "Price", type: "number", format: "usd" },
  ],
  rows: [
    { tool: "Notion", price: 10_000_000 },
    { tool: "Linear", price: 10_000_000 },
    { tool: "Asana", price: 10_990_000 },
  ],
  meta: { basis: "agent", source: "notion.com, linear.app and 1 more" },
};

export function chartCardProvenance(): ReactNode {
  return (
    <Wrapper className="block">
      <ChartCard
        dateFormat={DMY}
        payload={PRICES}
        layout="chat"
        subtitle={PRICES.spec.summary}
        generatedByAi
        onAskAi={() => undefined}
        provenance={
          <div className="flex flex-col gap-1">
            <p className="text-xs text-muted-foreground">
              Values written by the agent
            </p>
            <SourceList
              sources={[
                { href: "https://www.notion.com/pricing", title: "Pricing" },
                { href: "https://linear.app/pricing", title: "Pricing" },
                { href: "https://asana.com/pricing", title: "Pricing" },
              ]}
            />
          </div>
        }
      />
    </Wrapper>
  );
}

export function chartCardStates(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
      <ChartCard title="Active people" state="loading" height={150} />
      <ChartCard
        dateFormat={DMY}
        title="Tasks completed"
        state="empty"
        emptyText="No tasks completed in this range."
        emptyAction={
          <Button variant="secondary" size="sm">
            Clear filters
          </Button>
        }
      />
      <ChartCard
        dateFormat={DMY}
        title="Provider cost"
        state="error"
        onRetry={() => undefined}
      />
    </Wrapper>
  );
}
