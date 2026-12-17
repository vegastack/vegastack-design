"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/chat-work-log` (dogfoods the registry).
import {
  ErrorRow,
  LiveLine,
  StuckRow,
  WorkLog,
  WorkSummary,
} from "@/components/ui/chat-work-log";

const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

const PARTS = [
  { type: "reasoning", text: "Looking for Indian makers of LED downlights." },
  {
    type: "dynamic-tool",
    toolName: "web_search",
    toolCallId: "c1",
    state: "output-available" as const,
    input: { query: "LED downlight manufacturers India" },
    output: {},
    resultProviderMetadata: {
      vegastack: {
        verb: "Searched the web",
        subject: "“LED downlight manufacturers India”",
        meta: "12 results",
        durationMs: 2100,
      },
    },
  },
  {
    type: "dynamic-tool",
    toolName: "web_open",
    toolCallId: "c2",
    state: "output-available" as const,
    input: { url: "https://regent-lighting.in" },
    output: {},
    resultProviderMetadata: {
      vegastack: {
        verb: "Opened",
        subject: "regent-lighting.in",
        durationMs: 1800,
      },
    },
  },
  {
    type: "dynamic-tool",
    toolName: "slack__search_messages",
    toolCallId: "c3",
    state: "output-error" as const,
    input: { query: "from:" },
    errorText: "the query was malformed",
    callProviderMetadata: {
      vegastack: { verb: "Couldn't call", subject: "Slack search" },
    },
  },
  {
    type: "dynamic-tool",
    toolName: "tasks_read",
    toolCallId: "c4",
    state: "input-available" as const,
    input: { id: 193 },
    callProviderMetadata: {
      vegastack: { verb: "Reading", subject: "task R-193 · Prospect research" },
    },
  },
];

function Live() {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex w-full max-w-180 flex-col">
      <LiveLine
        words="Reading task R-193"
        startedAt={ago(9_000)}
        open={open}
        onToggle={() => setOpen(!open)}
      />
      <WorkLog parts={PARTS} detail="normal" open={open} />
    </div>
  );
}

export function chatWorkLog(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background ps-10">
      <Live />
    </Wrapper>
  );
}

function Settled({ verbose }: { verbose?: boolean }) {
  const [open, setOpen] = useState(Boolean(verbose));
  return (
    <div className="flex w-full max-w-180 flex-col">
      <WorkSummary
        summary="Worked for 41s · searched once, opened 1 site, read 1 task · 1 call couldn't run"
        open={open}
        onToggle={() => setOpen(!open)}
      />
      <WorkLog
        parts={PARTS.slice(0, 4)}
        detail={verbose ? "verbose" : "summary"}
        open={open}
      />
    </div>
  );
}

export function chatWorkLogSettled(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background ps-10">
      <Settled />
    </Wrapper>
  );
}

export function chatWorkLogVerbose(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background ps-10">
      <Settled verbose />
    </Wrapper>
  );
}

const ONE_STEP = [
  {
    type: "dynamic-tool",
    toolName: "web_search",
    toolCallId: "q1",
    state: "output-available" as const,
    output: {},
    resultProviderMetadata: {
      vegastack: {
        verb: "Searched the web",
        subject: "“Regent Lighting dealers in Pune”",
        meta: "8 results",
        durationMs: 1200,
      },
    },
  },
];

/** One quick step: its own row stands in for the summary line, its result under it. */
export function chatWorkLogSingleStep(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background ps-10">
      <div className="flex w-full max-w-180 flex-col">
        <WorkSummary
          summary="Worked for 1s · searched once"
          parts={ONE_STEP}
          open={false}
          renderResult={() => (
            <div className="flex flex-wrap gap-1.5">
              {["regent-lighting.in", "justdial.com", "indiamart.com"].map(
                (site) => (
                  <span
                    key={site}
                    className="rounded-chip bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                  >
                    {site}
                  </span>
                ),
              )}
            </div>
          )}
        />
      </div>
    </Wrapper>
  );
}

/** A step's result under its row, on the message's text column. */
export function chatWorkLogResult(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background ps-10">
      <div className="flex w-full max-w-180 flex-col">
        <WorkLog
          parts={PARTS.slice(0, 2)}
          renderResult={(step) =>
            step.toolCallId === "c1" ? (
              <div className="grid max-w-80 grid-cols-3 gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="aspect-video rounded-tile bg-muted" />
                ))}
              </div>
            ) : null
          }
        />
      </div>
    </Wrapper>
  );
}

export function chatWorkLogStuck(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background ps-10">
      <div className="w-full max-w-180">
        <LiveLine
          words="Running 4 Subagents"
          startedAt={ago(422_000)}
          lastEventAt={ago(40_000)}
          stuck
          waitingOn="4 Subagents"
          onStop={() => {}}
          onKeepWaiting={() => {}}
        />
      </div>
    </Wrapper>
  );
}

export function chatWorkLogNotices(): ReactNode {
  return (
    <Wrapper className="flex-col items-start justify-start bg-background">
      <ErrorRow
        words="Couldn't finish: Google refused the slide update (a table needs a cell location)."
        changed="Nothing else was changed."
        action={{ label: "Try this step again", onClick: () => {} }}
      />
      <StuckRow
        words="Paused: this workspace reached today's usage limit."
        action={{ label: "See limits", onClick: () => {} }}
      />
    </Wrapper>
  );
}
