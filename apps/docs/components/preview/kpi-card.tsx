"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { KpiCard, KpiGrid } from "@/components/ui/kpi-card";
import { chartChange, formatUsd } from "@/lib/chart-format";

const TREND = [12, 15, 14, 18, 17, 21, 24, 22, 27, 31, 29, 34];

export function kpiCard(): ReactNode {
  return (
    <Wrapper className="items-start">
      <KpiCard
        className="w-60"
        label="Hours recorded"
        metric="hours-recorded"
        value="9.6"
        unit="h"
        hint="Meeting and clip recording time in the range."
        delta={{
          text: "↑ 2.1 h",
          vs: "vs previous",
          direction: "up",
          goodDirection: "up",
        }}
        basis="measured"
        asOf="02:10"
        spark={TREND}
      />
    </Wrapper>
  );
}

/** The change line: up good, up bad, no better way, estimated, since a date, too little data. */
export function kpiCardChange(): ReactNode {
  return (
    <Wrapper className="block p-4">
      <KpiGrid className="w-full">
        <KpiCard
          label="Up, good"
          value="31"
          delta={{
            text: "↑ 9",
            vs: "vs previous",
            direction: "up",
            goodDirection: "up",
          }}
          basis="measured"
          asOf="02:10"
          metric="hours-recorded"
          spark={[2, 7, 5, 10, 7]}
        />
        <KpiCard
          label="Up, bad"
          value="37"
          delta={{
            text: "↑ 6",
            vs: "vs previous",
            direction: "up",
            goodDirection: "down",
          }}
          basis="measured"
          asOf="02:10"
        />
        <KpiCard
          label="No better way"
          value="304"
          delta={{
            text: "↑ 17",
            vs: "vs previous",
            direction: "up",
          }}
          basis="measured"
          asOf="02:10"
        />
        <KpiCard
          label="Estimated"
          value="4.82"
          unit="GB"
          delta={{
            text: "↑ 0.31 GB",
            vs: "vs previous",
            direction: "up",
          }}
          basis="estimated"
          asOf="02:40"
        />
        <KpiCard
          label="No comparison"
          value="15"
          unit="of 22"
          notice="No comparison before 2 Dec"
          basis="measured"
        />
        <KpiCard
          label="Too little data"
          value={null}
          empty="Too few views"
          basis="measured"
        />
      </KpiGrid>
    </Wrapper>
  );
}

/** Key numbers in one grid, secondary ones in another: each balanced, never a ragged last row. */
export function kpiCardGrid(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch gap-3">
      <KpiGrid className="w-full">
        <KpiCard
          label="Runs"
          metric="runs"
          value="1,284"
          delta={{ text: "↑ 12%", direction: "up", goodDirection: "up" }}
          spark={TREND}
        />
        <KpiCard
          label="Success"
          metric="successful-runs"
          value="97.8%"
          tone="success"
          delta={{ text: "No change", direction: "flat" }}
          spark={[97, 98, 97, 98, 98, 97, 98]}
        />
        <KpiCard
          label="Provider cost"
          value="$41.20"
          metric="cost"
          delta={{ text: "↓ 8%", direction: "down", goodDirection: "down" }}
          spark={[52, 49, 47, 46, 44, 43, 41]}
        />
        <KpiCard label="Median run" metric="run-time" value="4.2 s" />
      </KpiGrid>
      <KpiGrid className="w-full">
        <KpiCard label="Slowest runs (p95)" value="12 s" />
        <KpiCard label="Waiting on you" value="3" />
        <KpiCard label="Helpful" value={null} empty="Needs 5 ratings" />
      </KpiGrid>
    </Wrapper>
  );
}

/** Tone by threshold: the value and the spark take the status family; words still carry it. */
export function kpiCardTones(): ReactNode {
  return (
    <Wrapper className="items-start gap-3">
      <KpiCard
        className="w-48"
        label="Success"
        value="98%"
        tone="success"
        spark={[96, 97, 98, 98]}
      />
      <KpiCard
        className="w-48"
        label="Success"
        value="84%"
        tone="warning"
        spark={[92, 90, 87, 84]}
      />
      <KpiCard
        className="w-48"
        label="Success"
        value="61%"
        tone="danger"
        spark={[80, 72, 66, 61]}
      />
    </Wrapper>
  );
}

/** Edge cases: a long label, a big value, no value, and a narrow container. */
export function kpiCardEdges(): ReactNode {
  return (
    <Wrapper className="items-start gap-3">
      <KpiCard
        className="w-40"
        label="Median time to decide on an approval request"
        value="1 h 12 min"
      />
      <KpiCard
        className="w-40"
        label="Tokens"
        value="1,284,903,112"
        series={3}
      />
      <KpiCard
        className="w-40"
        label="Helpful"
        value={null}
        empty="Needs 5 ratings"
      />
      <div className="w-36">
        <KpiGrid>
          <KpiCard label="Runs" value="12" />
          <KpiCard label="Waiting" value="0" />
        </KpiGrid>
      </div>
    </Wrapper>
  );
}

/** The whole tile is a link to the list behind the number; the hint stays its own button. */
export function kpiCardLinked(): ReactNode {
  return (
    <Wrapper className="items-start gap-3">
      <KpiCard
        className="w-56"
        label="Failures"
        value="28"
        hint="Runs that ended in an error."
        delta={{
          text: "↑ 9 vs last week",
          direction: "up",
          goodDirection: "down",
        }}
        spark={[2, 3, 1, 4, 6, 5, 7]}
        linkRender={<a href="#runs-failed" />}
      />
      <KpiCard
        className="w-56"
        label="Approvals waiting"
        value="3"
        linkRender={<a href="#approvals" />}
      />
    </Wrapper>
  );
}

/** Loading and empty: the skeleton holds the tile's height; a missing value is a muted dash. */
export function kpiCardStates(): ReactNode {
  return (
    <Wrapper className="items-start gap-3">
      <KpiCard className="w-56" label="Runs" value="1,284" loading />
      <KpiCard className="w-56" label="Runs" value={null} empty="No runs yet" />
    </Wrapper>
  );
}

/**
 * A dashboard row as the Analytics overview draws it: one range for every tile (the filter's),
 * one "as of" rule, one sparkline hue, and each delta judged by the metric's good direction.
 */
export function kpiCardDashboard(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4">
      <KpiGrid className="w-full">
        <KpiCard
          label="Active people"
          value="25"
          hint="People who used the workspace in the range."
          delta={{
            text: "↑ 5",
            vs: "vs previous",
            direction: "up",
            goodDirection: "up",
          }}
          spark={[18, 22, 17, 24, 19, 23, 25]}
        />
        <KpiCard
          label="Active spaces"
          value="8"
          delta={{
            text: "↑ 2",
            vs: "vs previous",
            direction: "up",
            goodDirection: "up",
          }}
          spark={[5, 5, 6, 6, 6, 7, 8]}
        />
        <KpiCard
          label="Tasks completed"
          value="151"
          range="Last 7 days"
          delta={{
            text: "↑ 29",
            vs: "vs previous",
            direction: "up",
            goodDirection: "up",
          }}
          spark={[12, 18, 14, 30, 22, 26, 29]}
        />
        <KpiCard
          label="Hours recorded"
          metric="hours-recorded"
          value="10.2"
          unit="h"
          delta={{
            text: "No change",
            vs: "vs previous",
            direction: "flat",
            goodDirection: "up",
          }}
          spark={[1, 2, 1.5, 2, 1, 1.4, 1.3]}
        />
        <KpiCard
          label="Storage"
          value="4.3"
          unit="GB"
          delta={{
            text: "↑ 2.17 GB",
            vs: "vs previous",
            direction: "up",
            goodDirection: "none",
          }}
          basis="estimated"
          asOf="7:00 AM"
          spark={[2.1, 2.4, 2.9, 3.3, 3.8, 4.1, 4.3]}
        />
        <KpiCard
          label="Failed runs"
          value="3"
          delta={{
            text: "↓ 4",
            vs: "vs previous",
            direction: "down",
            goodDirection: "down",
          }}
          spark={[7, 6, 5, 6, 4, 3, 3]}
        />
      </KpiGrid>
    </Wrapper>
  );
}

/**
 * The Storage row as Settings › Analytics draws it with a small workspace's data: six tiles, a
 * label that runs long, a sub-cent monthly cost and its change, and an estimated, overnight count.
 * Each tile keeps one line per row line; six tiles too wide for one row take two rows of three.
 */
export function kpiCardStorageRow(): ReactNode {
  // 100 micro-USD a month, up from 0: a real, sub-cent charge.
  const cost = formatUsd(100);
  const change = chartChange(100, 0, "usd", "down");
  return (
    <Wrapper className="block bg-background p-4">
      <KpiGrid className="w-full">
        <KpiCard
          label="Files and recordings"
          metric="storage-total"
          value="12.4"
          unit="MB"
          hint="Files and recordings kept in the workspace, each stored object counted once, at the last count."
          delta={{
            text: "↑ 2.1 MB",
            vs: "vs previous",
            direction: "up",
            goodDirection: "none",
          }}
          basis="estimated"
          asOf="7:00 AM"
          spark={[8.1, 8.4, 9.2, 9.9, 10.6, 11.8, 12.4]}
        />
        <KpiCard
          label="Database"
          value="3.1"
          unit="MB"
          hint="The workspace’s share of the database, estimated from the size of its rows."
          delta={{
            text: "No change",
            vs: "vs previous",
            direction: "flat",
          }}
          basis="estimated"
          asOf="7:00 AM"
        />
        <KpiCard
          label="Growth"
          value="310"
          unit="KB a day"
          hint="How much files and recordings grew each day on average over the range."
          basis="estimated"
          asOf="7:00 AM"
        />
        <KpiCard
          label="In Trash"
          value="0"
          unit="B"
          hint="Deleted items’ files and recordings in shared spaces, removed for good after 30 days."
          basis="estimated"
          asOf="7:00 AM"
        />
        <KpiCard
          label="Pending uploads"
          value="0"
          unit="B"
          hint="Uploads still in progress in shared spaces and outside any space."
          basis="estimated"
          asOf="7:00 AM"
        />
        <KpiCard
          label="Storage cost"
          metric="storage-cost"
          value={cost}
          unit="a month"
          hint="What storing the workspace’s files and recordings costs a month at the storage provider’s list price."
          delta={{
            text: change.text,
            vs: "vs previous",
            direction: change.direction,
            goodDirection: "down",
          }}
          basis="estimated"
          asOf="7:00 AM"
        />
      </KpiGrid>
    </Wrapper>
  );
}
