"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  ConnectionsList,
  InteractionCounts,
  InteractionSummary,
  InteractionSummarySkeleton,
  InteractionTiles,
  type Connection,
} from "@/components/ui/interaction-summary";

const NOW = Date.parse("2026-12-12T10:00:00Z");
const daysAgo = (d: number) => new Date(NOW - d * 86_400_000).toISOString();

const CONNECTIONS: Connection[] = [
  {
    id: "p",
    person: { name: "Priya Shah", hue: "blue" },
    count: 14,
    lastAt: daysAgo(2),
    strength: "Very strong",
  },
  {
    id: "m",
    person: { name: "Manoj K", hue: "green" },
    count: 6,
    lastAt: daysAgo(9),
    strength: "Moderate",
  },
  {
    id: "a",
    person: { name: "Asha Rao", hue: "purple" },
    count: 1,
    lastAt: daysAgo(60),
    strength: "Very weak",
  },
];

const BY_TYPE = [
  { id: "c", name: "Call", count: 9 },
  { id: "w", name: "WhatsApp", count: 6 },
  { id: "e", name: "Email", count: 4 },
  { id: "m", name: "Meeting", count: 2 },
  { id: "s", name: "Site visit", count: 0 },
  { id: "n", name: "Note", count: 3 },
];

/** A company's summary: the tiles, the 90-day counts and Connections. */
export function interactionSummary(): ReactNode {
  return (
    <Wrapper className="block">
      <InteractionSummary
        className="w-full max-w-xl"
        first={{
          at: "2026-03-02T09:00:00Z",
          type: "Meeting",
          teammate: "Priya Shah",
        }}
        last={{ at: daysAgo(2), type: "Call", teammate: "Priya Shah" }}
        next={{
          at: new Date(NOW + 3 * 86_400_000).toISOString(),
          title: "Site visit · Hotel Pune",
        }}
        total={24}
        byType={BY_TYPE}
        connections={CONNECTIONS}
        now={NOW}
      />
    </Wrapper>
  );
}

/** A new lead: no interaction yet, so every tile reads None and Connections is empty. */
export function interactionSummaryEmpty(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="flex w-full max-w-xl flex-col gap-4">
        <InteractionTiles />
        <InteractionCounts
          total={0}
          byType={BY_TYPE.map((t) => ({ ...t, count: 0 }))}
        />
        <ConnectionsList connections={[]} />
      </div>
    </Wrapper>
  );
}

/** While the counts load. */
export function interactionSummaryLoading(): ReactNode {
  return (
    <Wrapper className="block">
      <InteractionSummarySkeleton className="w-full max-w-xl" />
    </Wrapper>
  );
}
