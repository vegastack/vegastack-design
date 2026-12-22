"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { Item, ItemContent } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
// Copied INTO apps/docs via `shadcn add @vegastack/stat` (dogfoods the registry) → auto-scanned.
import {
  Stat,
  StatDelta,
  StatGroup,
  StatLabel,
  StatSkeleton,
  StatValue,
} from "@/components/ui/stat";
import { Empty } from "@/components/ui/empty";

export function stat(): ReactNode {
  // Record-highlights voice: 12/500 muted labels over 14/500 values, honest empties.
  return (
    <Wrapper>
      <div className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3">
        <Stat>
          <StatLabel>Estimated ARR</StatLabel>
          <StatValue>$1M–$10M</StatValue>
        </Stat>
        <Stat>
          <StatLabel>Employee range</StatLabel>
          <StatValue>11–50</StatValue>
        </Stat>
        <Stat>
          <StatLabel>Connection strength</StatLabel>
          <Empty tier="inline" title="No connection" />
        </Stat>
      </div>
    </Wrapper>
  );
}

export function statTiles(): ReactNode {
  // Dashboard-tile voice: lg values on the type-scale cap + delta lines.
  return (
    <Wrapper>
      <div className="grid grid-cols-2 gap-x-10 gap-y-6 sm:grid-cols-3">
        <Stat size="lg">
          <StatLabel metric="active-companies">Active companies</StatLabel>
          <StatValue>1,284</StatValue>
          <StatDelta intent="up" goodDirection="up">
            ↑ 12% this month
          </StatDelta>
        </Stat>
        <Stat size="lg">
          <StatLabel metric="churned">Churned</StatLabel>
          <StatValue>17</StatValue>
          <StatDelta intent="down" goodDirection="down">
            ↓ 3 vs last month
          </StatDelta>
        </Stat>
        <Stat size="lg">
          <StatLabel metric="open-deals">Open deals</StatLabel>
          <StatValue>62</StatValue>
          <StatDelta>No change</StatDelta>
        </Stat>
      </div>
    </Wrapper>
  );
}

const LINKED_TILES = [
  { label: "Overdue tasks", value: 3, href: "#tasks-overdue" },
  { label: "Due this week", value: 12, href: "#tasks-this-week" },
  { label: "Meetings to review", value: 0, href: "#meetings-review" },
  { label: "Products missing photos", value: 1284, href: "#products-photos" },
];

/**
 * Linked stat tiles (DS-59): each count is a whole-tile link to the list it counts. The name reads
 * label first — "Overdue tasks 3" — because it follows DOM order. Loading keeps each tile's box.
 */
export function statLinkedTiles(): ReactNode {
  return <StatLinkedTilesDemo />;
}

function StatLinkedTilesDemo(): ReactNode {
  const [loading, setLoading] = useState(false);
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-4">
      <div className="@container w-full">
        <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
          {LINKED_TILES.map((tile) => (
            <Item
              key={tile.label}
              variant="outline"
              render={<a href={tile.href} />}
            >
              <ItemContent>
                <Stat size="lg">
                  <StatLabel>{tile.label}</StatLabel>
                  {loading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <StatValue>{tile.value.toLocaleString("en-US")}</StatValue>
                  )}
                </Stat>
              </ItemContent>
            </Item>
          ))}
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        aria-pressed={loading}
        onClick={() => setLoading((value) => !value)}
      >
        Show loading
      </Button>
    </Wrapper>
  );
}

export function statSkeleton(): ReactNode {
  return (
    <Wrapper>
      <div className="grid w-full max-w-lg grid-cols-2 gap-4">
        {Array.from({ length: 2 }, (_, i) => (
          <Item key={i} variant="outline">
            <ItemContent>
              <StatSkeleton size="lg" />
            </ItemContent>
          </Item>
        ))}
      </div>
    </Wrapper>
  );
}

/**
 * `StatGroup` — one hairline-divided row of inline stats, each cell a link to the list it counts.
 * It follows its own width: one row from 24rem, a 2×2 grid below. The second strip shows a loading
 * and a failed value; an all-zero group with `hideWhenAllZero` renders nothing at all.
 */
export function statGroup(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-4">
      <StatGroup
        items={[
          { label: "Overdue", value: 1, href: "#overdue" },
          { label: "Today", value: 3, href: "#today" },
          { label: "Upcoming", value: 12, href: "#upcoming" },
          { label: "Waiting on you", value: 2, href: "#waiting" },
        ]}
      />
      <div className="w-full max-w-80">
        <StatGroup
          size="md"
          items={[
            { label: "Drafts", value: 475 },
            { label: "Missing specs", value: 122 },
            { label: "Published", value: undefined },
            { label: "Archived", value: null },
          ]}
        />
      </div>
      <StatGroup
        hideWhenAllZero
        items={[
          { label: "Overdue", value: 0 },
          { label: "Today", value: 0 },
        ]}
      />
    </Wrapper>
  );
}
