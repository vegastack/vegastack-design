"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  ThreadListEmpty,
  ThreadRow,
  ThreadRowSkeleton,
} from "@/components/ui/thread-row";

const priya = { id: "p1", name: "Priya Shah" };
const arjun = { id: "p2", name: "Arjun Mehta" };
const simran = { id: "p3", name: "Simran Kaur" };
const noop = () => {};
const ACTIONS = [
  { id: "pin" as const, onSelect: noop },
  { id: "rename" as const, onSelect: noop },
  { id: "share" as const, onSelect: noop },
  { id: "read" as const, onSelect: noop },
  { id: "delete" as const, onSelect: noop },
];
const DAY = 86_400_000;

/** A thread list: one status per row, where each thread came from, and ⋯ on hover. */
export function threadRow(): ReactNode {
  return (
    <Wrapper className="items-stretch p-2">
      <div className="flex w-full max-w-160 flex-col">
        <ThreadRow
          title="Marriott lobby quote"
          summary="Scout wants to email the quote to Priya"
          time="2m"
          href="#"
          status={{ kind: "needs-you" }}
          people={[priya, arjun]}
          peopleCount={2}
          actions={ACTIONS}
        />
        <ThreadRow
          title="Weekly sales summary"
          summary="Pulling last week's orders from the sheet"
          time="5m"
          href="#"
          status={{ kind: "working", label: "Reading 2 sheets" }}
          origin={{ kind: "slack" }}
          sharedBy={simran}
          actions={ACTIONS}
        />
        <ThreadRow
          title="Pune site downlights"
          summary="Made the BOQ and updated two tasks"
          time="1h"
          href="#"
          status={{ kind: "unread" }}
          produced={{ files: 1, records: 2 }}
          startedBy={arjun}
          pinned
          actions={ACTIONS}
        />
        <ThreadRow
          title="Follow up with Halonix"
          summary="Waiting for their reply"
          time="Yesterday"
          href="#"
          status={{
            kind: "waiting",
            until: new Date(Date.now() + 3 * DAY).toISOString(),
          }}
          actions={ACTIONS}
        />
      </div>
    </Wrapper>
  );
}

/** An automation is one row: the automation's name, then Last run · Next. */
export function threadRowAutomation(): ReactNode {
  const now = Date.now();
  return (
    <Wrapper className="items-stretch p-2">
      <div className="flex w-full max-w-160 flex-col">
        <ThreadRow
          title="Daily digest"
          time="9:00 AM"
          href="#"
          origin={{
            kind: "automation",
            name: "Daily digest",
            lastRunAt: new Date(now - DAY / 4).toISOString(),
            nextRunAt: new Date(now + DAY).toISOString(),
          }}
          actions={ACTIONS}
        />
        <ThreadRow
          title="Monthly AR chase"
          time="Dec 1"
          href="#"
          origin={{
            kind: "automation",
            name: "Monthly AR chase",
            lastRunAt: new Date(now - 11 * DAY).toISOString(),
            nextRunAt: null,
            paused: true,
          }}
          actions={ACTIONS}
        />
      </div>
    </Wrapper>
  );
}

/** Loading rows, and the list with no threads. */
export function threadRowStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch p-2">
      <div className="flex w-full max-w-160 flex-col">
        <ThreadRowSkeleton />
        <ThreadRowSkeleton />
      </div>
      <ThreadListEmpty />
    </Wrapper>
  );
}
