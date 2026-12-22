"use client";

import type { ReactNode } from "react";
import { FileText } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import {
  ThreadBlockRow,
  ThreadBlock,
  ThreadLine,
  type ThreadLineProps,
} from "@/components/ui/thread-block";
import { FileChip } from "@/components/ui/file-chip";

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
        <ThreadBlockRow
          verb="Read"
          subject="pune-site-plan.pdf"
          meta="12 pages"
        />
        <ThreadBlockRow
          verb="Wrote"
          subject="pune-site-boq.xlsx"
          meta="24 rows"
        />
      </ThreadBlock>
    </Wrapper>
  );
}

/** Transparent with a hairline by default; `surface="tonal"` (one tonal step, no hairline) only over a busy ground. */
export function threadBlockSurfaces(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch gap-3 bg-background">
      <ThreadBlock
        className="w-full max-w-160"
        icon={<FileText aria-hidden="true" strokeWidth={1.5} />}
        title="Pune site BOQ"
        kindLabel="Spreadsheet"
        meta="Default · transparent"
        actions={<Button size="sm">Open</Button>}
      >
        Read 12 pages, wrote 24 rows.
      </ThreadBlock>
      <ThreadBlock
        surface="tonal"
        className="w-full max-w-160"
        icon={<FileText aria-hidden="true" strokeWidth={1.5} />}
        title="Pune site BOQ"
        kindLabel="Spreadsheet"
        meta="Tonal"
        actions={<Button size="sm">Open</Button>}
      >
        Read 12 pages, wrote 24 rows.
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

const noop = () => {};
const assistant = { name: "Assistant" };
const sales = { name: "Sales" };

/** The approval's descriptor: what will happen, and to whom. */
function ReminderDetails(): ReactNode {
  const rows = [
    ["Novo Drivers", "PO 2291 · 9 days late · to dispatch@novodrivers.in"],
    ["Brightline", "PO 2288 · 4 days late · to orders@brightline.co.in"],
    ["Lumex", "PO 2301 · 2 days late · to sales@lumex.in"],
    ["Orion LED", "PO 2279 · 12 days late · to support@orionled.in"],
  ];
  return (
    <div className="flex flex-col gap-1.5">
      <dl className="flex flex-col gap-1.5 sm:gap-1">
        {rows.map(([who, what]) => (
          <div
            key={who}
            className="flex flex-col sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-4"
          >
            <dt className="truncate text-muted-foreground">{who}</dt>
            <dd className="min-w-0 text-pretty">{what}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        Sent from priya@regentlighting.in · each one names the PO and the site
        date
      </p>
    </div>
  );
}

/** Every state a thread line takes, each named for its capture. */
const LINES: Record<string, ThreadLineProps> = {
  starting: {
    title: "Draft reply to Arjun Mehta",
    time: "now",
    agent: assistant,
    state: { kind: "working", words: "Starting" },
    onStop: noop,
  },
  working: {
    title: "Compare Marina Bay driver quotes",
    time: "4m",
    agent: assistant,
    state: {
      kind: "working",
      words: "Reading 3 supplier PDFs",
      meta: "step 1 of 4",
    },
    onStop: noop,
  },
  thinking: {
    title: "Compare Marina Bay driver quotes",
    time: "5m",
    agent: assistant,
    state: {
      kind: "working",
      thinking: true,
      words: "Weighing it up",
      meta: "12s",
    },
    onStop: noop,
  },
  "needs-you-choices": {
    title: "Compare Marina Bay driver quotes",
    time: "waiting 12m",
    state: {
      kind: "needs-you",
      words:
        "Novo or Brightline for the lobby? Novo is ₹1,840 a unit with a 6-week lead; Brightline is ₹2,120 with 2 weeks, inside the 20 Jan site date.",
      choices: [
        { id: "novo", label: "Novo", onSelect: noop },
        { id: "brightline", label: "Brightline", onSelect: noop },
      ],
    },
    onOpen: noop,
  },
  "approval-details": {
    title: "Send reminders to late suppliers",
    time: "waiting 1h",
    state: {
      kind: "needs-you",
      words: "Approve sending 4 emails",
      approval: {
        details: <ReminderDetails />,
        onApprove: noop,
        onDeny: noop,
        defaultOpen: true,
      },
    },
    onOpen: noop,
  },
  "waiting-on": {
    title: "Book the Taj Goa site visit",
    time: "8m",
    agent: assistant,
    state: { kind: "waiting-on", words: "Waiting on Arjun Mehta" },
  },
  failed: {
    title: "Import last year's fixtures sheet",
    time: "Tue",
    state: {
      kind: "failed",
      words:
        "Didn't finish · the sheet has two header rows (rows 1–2), so it read 0 of 312 rows",
    },
    onRetry: noop,
  },
  stopped: {
    title: "Find hotel references for façade contractors",
    time: "2:14 PM",
    state: { kind: "stopped", words: "Stopped by Priya Raman" },
    onContinue: noop,
  },
  ready: {
    title: "Lobby BOQ, rev C",
    time: "8:51",
    state: { kind: "ready" },
    summary:
      "46 lines, ₹38.2 L before GST; two fittings swapped for in-stock ones",
    artifacts: (
      <>
        <FileChip
          name="Lobby BOQ rev C.xlsx"
          size={48_200}
          mimeType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onOpen={noop}
        />
        <FileChip
          name="Why two fittings changed.pdf"
          size={182_000}
          onOpen={noop}
        />
      </>
    ),
  },
  idle: {
    title: "Summarise Tuesday's site walk",
    time: "Tue",
    state: { kind: "idle" },
    summary:
      "Three snags logged; two need a supplier call, tasks made for Arjun",
  },
  resolved: {
    title: "Summarise the Taj Goa kickoff",
    time: "9 Dec",
    state: { kind: "resolved", words: "Resolved automatically" },
    onReopen: noop,
  },
};

function Lines({ only }: { only?: readonly string[] }): ReactNode {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      {Object.entries(LINES)
        .filter(([key]) => !only || only.includes(key))
        .map(([key, props]) => (
          <ThreadLine key={key} data-demo={key} {...props} />
        ))}
    </div>
  );
}

/** Threads under the agent's reply: one working, one waiting on you with its choices. */
export function threadLine(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch bg-background p-4 sm:p-6">
      <div className="flex w-full max-w-2xl flex-col gap-3 self-center">
        <p className="text-sm text-foreground">
          On it. Two threads, so you can keep talking to me here:
        </p>
        <ThreadLine {...LINES.working!} />
        <ThreadLine
          {...LINES["approval-details"]!}
          state={{
            kind: "needs-you",
            words:
              "Approve sending 4 emails: Novo Drivers, Brightline, Lumex and Orion LED",
            approval: {
              details: <ReminderDetails />,
              onApprove: noop,
              onDeny: noop,
            },
          }}
          time="waiting 6m"
        />
      </div>
    </Wrapper>
  );
}

/** Every state: starting, working, a thinking verb, needs you (choices, approval), waiting on someone, failed, stopped, ready, idle, resolved. */
export function threadLineStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch bg-background p-4 sm:p-6">
      <Lines />
    </Wrapper>
  );
}

/** Long titles and long words: the title truncates first; the question wraps; another agent's name stays whole. */
export function threadLineLong(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch bg-background p-4 sm:p-6">
      <div className="flex w-full max-w-2xl flex-col gap-2">
        <ThreadLine
          data-demo="long-working"
          title="Compare every Marina Bay Tower driver quote against the revised rev D lighting layout and the site budget"
          time="1h 12m"
          agent={sales}
          agentLabel="Sales"
          state={{
            kind: "working",
            words:
              "Reading the last 6 emails with Ananya Das about the Sobha clubhouse revised quote",
            meta: "step 3 of 7",
          }}
          onStop={noop}
        />
        <ThreadLine
          data-demo="long-choices"
          title="Choose the façade fixture for the Sobha City clubhouse entrance canopy and the drop-off"
          time="waiting 2d"
          state={{
            kind: "needs-you",
            words:
              "Which fixture for the canopy? All four meet the IP66 rating; they differ by lead time and price per unit.",
            choices: [
              { id: "a", label: "Novo Linear 1200 (₹1,840)", onSelect: noop },
              { id: "b", label: "Brightline Slim (₹2,120)", onSelect: noop },
              { id: "c", label: "Lumex Arc", onSelect: noop },
              { id: "d", label: "Orion LED Wallwash 900", onSelect: noop },
            ],
          }}
          onOpen={noop}
        />
        <ThreadLine
          data-demo="long-forward"
          title="Find hotel references for façade contractors in Mumbai and Pune"
          time="9m"
          agent={assistant}
          forward="Sent. It'll use this from its next step."
          state={{ kind: "working", words: "Searching the web" }}
          onStop={noop}
        />
      </div>
    </Wrapper>
  );
}

/** Right to left: the mark, the title and the time mirror; the words stay in order. */
export function threadLineRtl(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch bg-background p-4 sm:p-6">
      <div dir="rtl" className="flex w-full max-w-2xl flex-col gap-2">
        <ThreadLine
          title="مقارنة عروض أسعار السائقين"
          time="4 د"
          agent={assistant}
          state={{
            kind: "working",
            words: "قراءة 3 ملفات",
            meta: "الخطوة 1 من 4",
          }}
          onStop={noop}
        />
        <ThreadLine
          title="إرسال تذكيرات للموردين المتأخرين"
          time="ينتظر 12 د"
          state={{
            kind: "needs-you",
            words: "نوفو أم برايتلاين للردهة؟",
            choices: [
              { id: "novo", label: "نوفو", onSelect: noop },
              { id: "bl", label: "برايتلاين", onSelect: noop },
            ],
          }}
          onOpen={noop}
        />
        <ThreadLine
          title="استيراد جدول التركيبات"
          time="الثلاثاء"
          state={{
            kind: "failed",
            words: "لم يكتمل · الجدول يحتوي على صفّي عناوين",
          }}
          onRetry={noop}
        />
      </div>
    </Wrapper>
  );
}

/** `variant="compact"` (DS-2.43): the threads a reply links to — the status glyph, the title, the status word and its reason, the time and Open; no buttons. */
export function threadLineCompact(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch bg-background p-4 sm:p-6">
      <div className="flex w-full max-w-2xl flex-col gap-2 self-center">
        <ThreadLine
          variant="compact"
          href="#q-212"
          title="Check Halo quote Q-212"
          time="12m"
          state={{
            kind: "needs-you",
            words: "Post the result in #sales-quotes?",
          }}
        />
        <ThreadLine
          variant="compact"
          href="#q-219"
          title="Check quote Q-219 for Orchid"
          time="now"
          state={{ kind: "working", words: "Reading Price list v7" }}
        />
        <ThreadLine
          variant="compact"
          href="#q-207"
          title="Check quote Q-207"
          time="08:52"
          summary="No differences from v7"
          state={{ kind: "idle" }}
        />
        <ThreadLine
          variant="compact"
          href="#monday"
          title="Monday price-list check"
          time="Mon"
          state={{
            kind: "failed",
            words: "Didn't finish · Couldn't reach the AI model",
          }}
        />
      </div>
    </Wrapper>
  );
}
