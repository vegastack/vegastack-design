"use client";

import type { ReactNode } from "react";
import { FileText } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { ChatRow, ThreadBlock } from "@/components/ui/thread-block";

const scout = {
  id: null,
  name: "Scout",
  face: null,
  status: "active" as const,
};

/** The frame every block in a reply shares: icon, title, kind, who made it, body and actions. */
export function threadBlock(): ReactNode {
  return (
    <Wrapper className="items-start">
      <ThreadBlock
        className="w-full max-w-160"
        icon={<FileText aria-hidden="true" strokeWidth={1.5} />}
        title="Pune site BOQ"
        kindLabel="Spreadsheet"
        meta="24 rows"
        madeBy={scout}
        actions={
          <>
            <Button>Open</Button>
            <Button variant="outline">Download</Button>
          </>
        }
      >
        <ChatRow verb="Read" subject="pune-site-plan.pdf" meta="12 pages" />
        <ChatRow verb="Wrote" subject="pune-site-boq.xlsx" meta="24 rows" />
      </ThreadBlock>
    </Wrapper>
  );
}

/** Settled: the block folds into one muted line, with ✓ or ✗. */
export function threadBlockSettled(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <ThreadBlock
        state="settled"
        title="Email draft"
        settledLine="Sent to Priya Shah · 2:04 PM"
      />
      <ThreadBlock
        state="settled"
        settledStatus="declined"
        title="Slack message"
        settledLine="Discarded"
      />
    </Wrapper>
  );
}
