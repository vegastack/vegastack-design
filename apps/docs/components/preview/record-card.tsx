"use client";

import type { ReactNode } from "react";
import { CircleCheck, FileText, FolderKanban, Handshake } from "lucide-react";
import { Wrapper } from "./wrapper";
import { RecordCard } from "@/components/ui/record-card";

/** A task an agent created: kind, title, one meta line and its status; the card opens it. */
export function recordCard(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <RecordCard
        kind="Task"
        icon={<CircleCheck />}
        title="Send the Q3 pricing to Acme"
        meta="J-142 · Due Fri"
        status={{ group: "unstarted", label: "Todo" }}
        href="#task-j-142"
      />
      <RecordCard
        kind="Google Doc"
        icon={<FileText />}
        title="Q3 pricing"
        meta="Edited 3h"
        href="#q3-pricing"
      />
    </Wrapper>
  );
}

/** Compact, for a row of several results. */
export function recordCardCompact(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-1.5 bg-background">
      <RecordCard
        size="compact"
        kind="Project"
        icon={<FolderKanban />}
        title="Website relaunch"
        status={{ group: "started", label: "In progress" }}
        href="#project"
      />
      <RecordCard
        size="compact"
        kind="Deal"
        icon={<Handshake />}
        title="Acme — 40 seats"
        meta="₹12,00,000"
        status={{ group: "won", label: "Won", hue: "green" }}
        href="#deal"
      />
    </Wrapper>
  );
}

/** What a step did: the verb leads the meta line ("Created · Task · #57"). */
export function recordCardVerb(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <RecordCard
        verb="created"
        kind="Task"
        icon={<CircleCheck />}
        title="Measure lobby ceiling"
        meta="#57"
        status={{ group: "unstarted", label: "Todo" }}
        href="#task-57"
      />
      <RecordCard
        verb="updated"
        kind="Project"
        icon={<FolderKanban />}
        title="Harbour Road warehouse"
        meta="Due date moved to Fri"
        href="#project"
      />
      <RecordCard
        size="compact"
        verb="created"
        kind="Google Doc"
        icon={<FileText />}
        title="Site survey"
        href="#doc"
      />
    </Wrapper>
  );
}

/**
 * A record the reader may not open, one that is gone and one in the Trash: the same words as an
 * `InlineChip`. The restricted card is passed a title on purpose; it never shows.
 */
export function recordCardAccess(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <RecordCard
        verb="updated"
        state="restricted"
        kind="Task"
        icon={<CircleCheck />}
        title="Board pay review"
        meta="#61"
        href="#task-61"
      />
      <RecordCard
        verb="created"
        state="deleted"
        kind="Task"
        icon={<CircleCheck />}
        title="Old fixture list"
      />
      <RecordCard
        verb="created"
        state="trashed"
        kind="Task"
        icon={<CircleCheck />}
        title="Draft quote for Acme"
        meta="#58"
        href="#task-58"
      />
    </Wrapper>
  );
}

/** Loading, and a record whose part says nothing about it: never nothing. */
export function recordCardStates(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <RecordCard kind="Task" title="Loading" state="loading" />
      <RecordCard kind="Google Doc" title={null} />
    </Wrapper>
  );
}
