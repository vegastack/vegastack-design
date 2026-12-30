"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { MadeCard } from "@/components/ui/made-card";

const ROWS = [
  ["1", "Driver hum, reception pendants", "Ravi"],
  ["2", "Wall-washer aim, east wall", "Priya"],
  ["3", "Corridor 2 dimmer at 40% flickers", "Ravi"],
] as const;

function PagePreview(): ReactNode {
  return (
    <>
      <p className="font-medium text-foreground/80">What the lobby needs</p>
      <p>
        Warm, even light on the east wall for arrivals after dark, three
        pendants over the reception desk at 3000K, and dimmable downlights on
        two circuits so the evening scene can drop to 30%.
      </p>
    </>
  );
}

function TablePreview(): ReactNode {
  return (
    <table className="w-full table-fixed border-collapse text-start">
      <colgroup>
        <col className="w-11" />
        <col />
        <col className="w-25" />
      </colgroup>
      <thead>
        <tr className="text-xs text-muted-foreground">
          <th className="pb-1 text-start font-normal">#</th>
          <th className="pb-1 text-start font-normal">Snag</th>
          <th className="pb-1 text-start font-normal">Owner</th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map(([n, snag, owner]) => (
          <tr key={n} className="border-t border-chat-hairline">
            <td className="py-1.5 text-muted-foreground tabular-nums">{n}</td>
            <td className="truncate py-1.5">{snag}</td>
            <td className="truncate py-1.5 text-muted-foreground">{owner}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A page the agent made: the title, its place, Open, and the first lines fading at the foot. */
export function madeCard(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MadeCard
        kind="page"
        title="Halo lobby lighting brief"
        meta="Page · Library › Halo Hotels"
        href="#brief"
        preview={<PagePreview />}
      />
    </Wrapper>
  );
}

/** A page and a table, as one answer shows them. */
export function madeCardKinds(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-2 bg-background">
      <MadeCard
        kind="page"
        title="Halo lobby lighting brief"
        meta="Page · Library › Halo Hotels"
        href="#brief"
        preview={<PagePreview />}
      />
      <MadeCard
        kind="table"
        title="Halo snag list"
        meta="Table · 14 rows · Library › Halo Hotels"
        href="#snags"
        preview={<TablePreview />}
      />
    </Wrapper>
  );
}

/** A deck and a file: Open shows them in the viewer beside the thread. */
export function madeCardFiles(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-2 bg-background">
      <MadeCard
        kind="deck"
        title="Lobby relight pitch.pptx"
        meta="Deck · 12 slides · Library › Halo Hotels"
        onOpen={() => {}}
        preview={
          <div className="flex aspect-video flex-col gap-1 surface-grain stage-tone p-6">
            <p className="text-lg font-medium">A calmer lobby after dark</p>
            <p className="text-muted-foreground">Halo Hotels, Pune</p>
          </div>
        }
      />
      <MadeCard
        kind="file"
        title="Q4 dealer orders.xlsx"
        meta="Spreadsheet · 86 KB"
        onOpen={() => {}}
      />
    </Wrapper>
  );
}

/** An automation the agent offers from its answer: Set up opens the form, filled in. */
export function madeCardAutomation(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <MadeCard
        kind="automation"
        title="Late deliveries"
        meta="Automation · Repeats this answer"
        onOpen={() => {}}
        labels={{ open: "Set up", openNamed: (title) => `Set up ${title}` }}
        preview={
          <p>List the deliveries that are late, with supplier and days late.</p>
        }
      />
    </Wrapper>
  );
}
