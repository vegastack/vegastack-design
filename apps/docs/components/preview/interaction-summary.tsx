"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ACTIVITY_TYPE_ICONS } from "@/components/ui/activity-type-chips";
import {
  ConnectionsList,
  InteractionCounts,
  InteractionSummary,
  InteractionSummarySkeleton,
  InteractionTiles,
  StrengthMeter,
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
    strength: 5,
  },
  {
    id: "m",
    person: { name: "Manoj K", hue: "green" },
    count: 6,
    lastAt: daysAgo(9),
    strength: 3,
  },
  {
    id: "a",
    person: { name: "Asha Rao", hue: "purple" },
    count: 1,
    lastAt: daysAgo(60),
    strength: 1,
  },
];

const icon = (key: keyof typeof ACTIVITY_TYPE_ICONS) => {
  const Icon = ACTIVITY_TYPE_ICONS[key];
  return <Icon />;
};

// The seeded types by their icons; "Demo" is a workspace's own type, so it reads by its name.
const BY_TYPE = [
  { id: "c", name: "Call", count: 9, icon: icon("call") },
  { id: "w", name: "WhatsApp", count: 6, icon: icon("whatsapp") },
  { id: "e", name: "Email", count: 4, icon: icon("email") },
  { id: "m", name: "Meeting", count: 2, icon: icon("meeting") },
  { id: "s", name: "Site visit", count: 0, icon: icon("site_visit") },
  { id: "n", name: "Note", count: 3, icon: icon("note") },
  { id: "d", name: "Demo", count: 1 },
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

/** The five strength bands, Very weak to Very strong; hover one for its word. */
export function interactionSummaryStrength(): ReactNode {
  return (
    <Wrapper>
      {([1, 2, 3, 4, 5] as const).map((level) => (
        <StrengthMeter key={level} level={level} />
      ))}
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
