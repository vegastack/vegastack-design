"use client";

import type { ComponentProps, ReactNode } from "react";
import { TimeZoneProvider } from "@/components/ui/relative-time";
import { Wrapper } from "./wrapper";
import { Empty } from "@/components/ui/empty";
import { ThreadRow, ThreadRowSkeleton } from "@/components/ui/thread-row";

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
/** One fixed instant and zone, so the static docs page renders the same times on the server and in the browser. */
const PREVIEW_NOW = Date.UTC(2026, 11, 20, 9, 0);

function Frame(props: ComponentProps<typeof Wrapper>): ReactNode {
  return (
    <TimeZoneProvider timeZone="UTC" referenceNow={PREVIEW_NOW}>
      <Wrapper {...props} />
    </TimeZoneProvider>
  );
}

export function threadRow(): ReactNode {
  return (
    <Frame className="items-stretch p-2">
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
            until: new Date(PREVIEW_NOW + 3 * DAY).toISOString(),
          }}
          actions={ACTIONS}
        />
      </div>
    </Frame>
  );
}

/** An automation is one row: the automation's name, then Last run · Next. */
export function threadRowAutomation(): ReactNode {
  const now = PREVIEW_NOW;
  return (
    <Frame className="items-stretch p-2">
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
    </Frame>
  );
}

/** Loading rows, and the list with no threads. */
export function threadRowStates(): ReactNode {
  return (
    <Frame className="flex-col items-stretch p-2">
      <div className="flex w-full max-w-160 flex-col">
        <ThreadRowSkeleton />
        <ThreadRowSkeleton />
      </div>
      <Empty tier="page" art="sketch-inbox" title="No threads yet" />
    </Frame>
  );
}

const assistantAgent = { name: "Assistant" };
const salesAgent = { name: "Sales" };

/** A conversation's threads in the 320px Threads panel: the mark, two summary lines, and the state line when the state needs one. */
export function threadRowConversation(): ReactNode {
  return (
    <Frame className="items-stretch p-2">
      <div className="flex w-full max-w-80 flex-col">
        <ThreadRow
          data-demo="needs-you"
          title="Compare Marina Bay driver quotes"
          summary="Novo and Brightline both fit; price table done, lead times checked"
          time="12m"
          href="#"
          summaryLines={2}
          state={{
            kind: "needs-you",
            words: "Novo or Brightline for the lobby?",
            choices: [
              { id: "novo", label: "Novo", onSelect: noop },
              { id: "bl", label: "Brightline", onSelect: noop },
            ],
          }}
          onResolve={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          data-demo="approval"
          title="Send reminders to late suppliers"
          summary="4 late POs found; a reminder drafted for each supplier"
          time="1h"
          href="#"
          summaryLines={2}
          state={{
            kind: "needs-you",
            words: "Approve sending 4 emails",
            approval: {
              details:
                "Novo Drivers, Brightline, Lumex and Orion LED, from priya@regentlighting.in",
              onApprove: noop,
              onDeny: noop,
            },
          }}
          onResolve={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          data-demo="failed"
          title="Import last year's fixtures sheet"
          summary="Import Fixtures 2025.xlsx into Products"
          time="Tue"
          href="#"
          summaryLines={2}
          state={{
            kind: "failed",
            words: "Didn't finish · the sheet has two header rows",
          }}
          onRetry={noop}
          onResolve={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          data-demo="working"
          title="Lobby BOQ, rev D"
          summary="Rev D layout read; 12 of 46 lines changed so far"
          time="3m"
          href="#"
          summaryLines={2}
          agent={assistantAgent}
          state={{
            kind: "working",
            thinking: true,
            words: "Piecing it together",
          }}
          onStop={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          data-demo="working-other"
          title="Draft Sobha clubhouse follow-up"
          summary="Sales · Follow-up on the revised ₹48.6 L quote to Ananya Das"
          time="9m"
          href="#"
          summaryLines={2}
          agent={salesAgent}
          state={{ kind: "working", words: "Reading the last 6 emails" }}
          onStop={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          data-demo="waiting-on"
          title="Book the Taj Goa site visit"
          summary="Two slots held for Thursday; the venue needs a name"
          time="8m"
          href="#"
          summaryLines={2}
          agent={assistantAgent}
          state={{ kind: "waiting-on", words: "Waiting on Arjun Mehta" }}
          onResolve={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          data-demo="ready"
          title="Lobby BOQ, rev C"
          summary="46 lines at ₹38.2 L before GST; two fittings swapped for in-stock"
          time="8:51"
          href="#"
          summaryLines={2}
          state={{ kind: "ready" }}
          status={{ kind: "unread" }}
          onResolve={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          data-demo="idle"
          title="Summarise Tuesday's site walk"
          summary="Three snags logged; two need a supplier call, tasks made for Arjun"
          time="Tue"
          href="#"
          summaryLines={2}
          state={{ kind: "idle" }}
          onResolve={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          data-demo="stopped"
          title="Find hotel references for façade contractors"
          summary="3 of 5 Mumbai façade firms with hotel work found"
          time="Mon"
          href="#"
          summaryLines={2}
          state={{ kind: "stopped", words: "Stopped by you · 2:14 PM" }}
          onContinue={noop}
          onResolve={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          data-demo="resolved"
          title="Summarise the Taj Goa kickoff"
          summary="11 action items from the kickoff, 6 assigned"
          time="9 Dec"
          href="#"
          summaryLines={2}
          state={{ kind: "resolved", words: "Resolved automatically" }}
          onReopen={noop}
          actions={ACTIONS}
        />
      </div>
    </Frame>
  );
}

/** All threads, full width: one summary line, long titles and a long question. */
export function threadRowConversationLong(): ReactNode {
  return (
    <Frame className="items-stretch p-2">
      <div className="flex w-full max-w-160 flex-col">
        <ThreadRow
          data-demo="long-needs-you"
          title="Choose the façade fixture for the Sobha City clubhouse entrance canopy and the drop-off"
          summary="Four IP66 fixtures shortlisted from three suppliers; prices and lead times compared against the 20 Jan site date"
          time="2d"
          href="#"
          state={{
            kind: "needs-you",
            words:
              "Which fixture for the canopy? All four meet IP66; they differ by lead time and price per unit.",
            choices: [
              { id: "a", label: "Novo Linear 1200", onSelect: noop },
              { id: "b", label: "Brightline Slim", onSelect: noop },
              { id: "c", label: "Lumex Arc", onSelect: noop },
              { id: "d", label: "Orion LED Wallwash 900", onSelect: noop },
            ],
          }}
          onResolve={noop}
          startedBy={arjun}
          actions={ACTIONS}
        />
        <ThreadRow
          data-demo="long-working"
          title="Compare every Marina Bay Tower driver quote against the revised rev D lighting layout"
          summary="Three quotes read; Orion is cheapest but misses the 20 Jan date"
          time="1h 12m"
          href="#"
          agent={assistantAgent}
          state={{
            kind: "working",
            words: "Building the price table from the three supplier PDFs",
            meta: "step 3 of 4",
          }}
          onStop={noop}
          actions={ACTIONS}
        />
      </div>
    </Frame>
  );
}

/** An agent's Threads panel (DS-2.43, `variant="compact"`): the status glyph leads, the time and ⋯ share one box, suggested threads start with a pill. */
export function threadRowAgent(): ReactNode {
  return (
    <Frame className="items-stretch p-2">
      <div className="flex w-full max-w-85 flex-col">
        <ThreadRow
          variant="compact"
          data-demo="needs-you"
          title="Check Halo quote Q-212"
          summary="Margin holds at 21.4% with the 12% discount"
          time="12m"
          href="#"
          state={{
            kind: "needs-you",
            words: "Post the result in #sales-quotes?",
          }}
          onResolve={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          variant="compact"
          data-demo="working"
          title="Check quote Q-219 for Orchid"
          summary="Reading Price list v7"
          time="now"
          href="#"
          state={{ kind: "working", words: "Reading Price list v7" }}
          onStop={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          variant="compact"
          data-demo="suggested"
          title="Re-check Q-212 after approval"
          summary={`#${158} is waiting on your approval`}
          time={null}
          state={{ kind: "suggested", onStart: noop, onDismiss: noop }}
        />
        <ThreadRow
          variant="compact"
          data-demo="suggested-starting"
          title="Re-check last week's quotes against v7"
          summary="Price list v7 changed 14 lines on Monday"
          time={null}
          state={{
            kind: "suggested",
            onStart: noop,
            onDismiss: noop,
            starting: true,
          }}
        />
        <ThreadRow
          variant="compact"
          data-demo="done"
          title="Check quote Q-207"
          summary="No differences from Price list v7"
          time="08:52"
          href="#"
          state={{ kind: "idle" }}
          status={{ kind: "unread" }}
          onResolve={noop}
          actions={ACTIONS}
        />
        <ThreadRow
          variant="compact"
          data-demo="failed"
          title="Monday price-list check"
          summary="Couldn't reach the AI model"
          time="Mon"
          href="#"
          state={{
            kind: "failed",
            words: "Didn't finish · Couldn't reach the AI model",
          }}
          onRetry={noop}
          actions={ACTIONS}
        />
      </div>
    </Frame>
  );
}
