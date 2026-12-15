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

/** Loading, and a record that was deleted or that the reader cannot see: never nothing. */
export function recordCardStates(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <RecordCard kind="Task" title="Loading" state="loading" />
      <RecordCard kind="Google Doc" title={null} />
    </Wrapper>
  );
}
