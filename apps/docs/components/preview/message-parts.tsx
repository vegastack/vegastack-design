"use client";

import { useState, type ReactNode } from "react";
import {
  BookOpen,
  Brain,
  CalendarDays,
  FileText,
  Globe,
  Mail,
  Pencil,
  Users,
  Search,
  Sparkles,
  SquareCheck,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/message-parts` (dogfoods the registry) → auto-scanned.
import { Button } from "@/components/ui/button";
import { Citation } from "@/components/ui/cited-list";
import {
  Message,
  MessageContent,
  MessageGroup,
  MessageHeader,
} from "@/components/ui/message";
import { MarkdownView } from "@/components/ui/markdown-view";
import {
  MessageParts,
  type ChatMessageLike,
  ReplyRow,
  type ReplyRating,
  MessageActivity,
  MessageActivityFold,
  MessageActivityGroup,
  MessageActivityNote,
  MessageActivityResults,
  MessageActivityStep,
  MessageBubble,
  MessageChange,
  MessageDisclaimer,
  MessageAsk,
  MessageNotice,
  MessagePlan,
  MessageSources,
  MessageStatus,
  MessageTime,
  MessageStep,
  MessageSteps,
  MessageSystemNote,
  MessageVersionSwitch,
} from "@/components/ui/message-parts";
import { StepRow, type ChatDetail } from "@/components/ui/work-log";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { SourceList } from "@/components/ui/source-list";

const assistant = { name: "Assistant", kind: "agent" as const };

function AgentHeader({ name = "Assistant" }: { name?: string }): ReactNode {
  return (
    <MessageHeader className="gap-2 px-0">
      <PersonAvatar person={{ ...assistant, name }} size="sm" />
      {name}
    </MessageHeader>
  );
}

function Actions({
  reveal,
  time,
  usage,
}: {
  reveal?: "hover" | "always";
  time?: string;
  usage?: string;
}): ReactNode {
  // The reply's one row: Copy · Try again · 👍 · 👎 · ⋯ (Quote, React, Add to page, who answered).
  const [rating, setRating] = useState<ReplyRating>(null);
  return (
    <ReplyRow
      reveal={reveal}
      time={time}
      usage={usage}
      text={ANSWER}
      onRetry={() => {}}
      rating={rating}
      onRate={setRating}
      onQuote={() => {}}
      onReact={() => {}}
      onAddToPage={() => {}}
      model="Answered by Sonnet 5.5 · Medium"
    />
  );
}

/** A site's icon, drawn inline so the docs call no site. A host serves real ones from its proxy. */
function siteIcon(hue: number, shape: "circle" | "square" = "square"): string {
  const mark =
    shape === "circle"
      ? `<circle cx='8' cy='8' r='6' fill='oklch(0.62 0.17 ${hue})'/>`
      : `<rect x='2' y='2' width='12' height='12' rx='3' fill='oklch(0.62 0.17 ${hue})'/><path d='M5 8h6M8 5v6' stroke='white' stroke-width='1.6' stroke-linecap='round'/>`;
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'>${mark}</svg>`)}`;
}

const WEB_SOURCES = [
  {
    href: "https://www.ies.org/standards/tm-21",
    title:
      "TM-21-21 — Projecting long-term luminous flux maintenance of LED packages",
    site: "ies.org",
    icon: siteIcon(250),
  },
  {
    href: "https://www.energystar.gov/lm80",
    title: "LM-80 test reports: what they cover and what they don't",
    site: "energystar.gov",
    icon: siteIcon(150, "circle"),
  },
  {
    href: "https://hi-hyperlite.com/lm80-tm21",
    title: "LM-80 & TM-21 reports: predicting high bay lifespan",
    site: "hi-hyperlite.com",
    icon: siteIcon(30),
  },
  {
    href: "https://example.org/missing",
    title: null,
    site: "lighting-research.example",
    // A favicon that fails to load falls back to the globe.
    icon: "/favicon-that-does-not-exist.png",
  },
];

const ANSWER = `LED lifetime claims rest on two documents. **LM-80** measures how a package's light output falls over at least 6,000 hours [[2]], and **TM-21** projects that data forward — never more than six times the tested hours [[1]].

### What to ask a supplier for

1. The LM-80 report for the exact package and drive current.
2. The TM-21 projection, with the sample size and case temperature.
3. The in-situ temperature of the fixture [[3]].

A claim of *L70 > 100,000 h* from a 6,000-hour test is outside TM-21's limit, so treat it as marketing.`;

function Answer(): ReactNode {
  return (
    <MarkdownView
      typeScale="reading"
      citation={(n) => {
        const source = WEB_SOURCES[n - 1];
        if (!source) return null;
        return {
          label: `Source ${n}: ${source.title ?? source.site}`,
          content: (
            <a
              href={source.href}
              target="_blank"
              rel="noreferrer noopener"
              className="flex max-w-72 flex-col gap-0.5 text-sm no-underline"
            >
              <span className="font-medium text-foreground">
                {source.title}
              </span>
              <span className="text-xs text-muted-foreground">
                {source.site} ↗
              </span>
            </a>
          ),
        };
      }}
    >
      {ANSWER}
    </MarkdownView>
  );
}

// A fixed clock, so the server render and the browser agree on every timestamp.
const NOW = Date.parse("2026-11-10T10:00:00Z");
const TEN_MINUTES_AGO = NOW - 10 * 60_000;

export function messageParts(): ReactNode {
  // A whole turn: the person's message and its time, then the agent's answer with its activity,
  // its sources, its actions and its time on hover.
  return (
    <Wrapper className="items-start justify-start">
      <MessageGroup className="w-full max-w-md gap-6">
        <Message align="end">
          <MessageContent className="gap-1">
            <MessageBubble>
              {
                "How long do LM-80 and TM-21 let a supplier claim?\nOur high bay says 100,000 h."
              }
            </MessageBubble>
            <MessageTime date={TEN_MINUTES_AGO} now={NOW} />
          </MessageContent>
        </Message>
        <Message>
          <MessageContent>
            <AgentHeader />
            <MessageActivity
              icon={<Sparkles />}
              summary="Searched the web · 2 searches"
              ms={14_000}
            >
              <MessageActivityNote>
                Planning a search for LM-80 and TM-21.
              </MessageActivityNote>
              <MessageActivityStep
                icon={<Search />}
                label="Searched the web"
                detail="TM-21 projection limit"
                meta="3 results"
              >
                <MessageActivityResults results={WEB_SOURCES.slice(0, 3)} />
              </MessageActivityStep>
            </MessageActivity>
            <Answer />
            <SourceList sources={WEB_SOURCES.slice(0, 3)} />
            <div className="flex items-center gap-2">
              <Actions />
              <MessageTime date={TEN_MINUTES_AGO} now={NOW} reveal="hover" />
            </div>
          </MessageContent>
        </Message>
      </MessageGroup>
    </Wrapper>
  );
}

export function messagePartsBubble(): ReactNode {
  // A person's message: the muted surface, foreground text, their line breaks kept.
  return (
    <Wrapper className="items-start justify-start">
      <MessageGroup className="w-full max-w-md gap-4">
        <Message align="end">
          <MessageContent className="gap-1">
            <MessageBubble>Search the web for TM-21.</MessageBubble>
            <MessageTime date={TEN_MINUTES_AGO} now={NOW} />
          </MessageContent>
        </Message>
        <Message align="end">
          <MessageContent className="gap-1">
            <MessageBubble>
              {
                "Compare these two high bays:\n- 150 W, 160 lm/W, IP65\n- 200 W, 150 lm/W, IP66\n\nWhich lasts longer at 45 °C ambient, and how sure can we be?"
              }
            </MessageBubble>
            <MessageTime date={NOW - 3 * 86_400_000} now={NOW} />
          </MessageContent>
        </Message>
      </MessageGroup>
    </Wrapper>
  );
}

export function messagePartsWhoSpeaks(): ReactNode {
  // Who is speaking, at a glance: a system note is a small muted centred line, the person's own
  // message a filled bubble, the agent's reply plain text with no bubble.
  return (
    <Wrapper className="items-start justify-start">
      <MessageGroup className="w-full max-w-md gap-6">
        <MessageSystemNote>Asha added Ravi to this chat</MessageSystemNote>
        <Message align="end">
          <MessageContent className="gap-1">
            <MessageBubble>Which site is the BOQ for?</MessageBubble>
            <MessageTime date={TEN_MINUTES_AGO} now={NOW} />
          </MessageContent>
        </Message>
        <Message>
          <MessageContent>
            <AgentHeader />
            <MarkdownView typeScale="reading">
              {"The **Pune** site. Mumbai's plan isn't in the thread yet."}
            </MarkdownView>
          </MessageContent>
        </Message>
        <MessageSystemNote>Ravi renamed the chat to Pune BOQ</MessageSystemNote>
      </MessageGroup>
    </Wrapper>
  );
}

export function messagePartsActivity(): ReactNode {
  // Done, opened: notes in muted text, steps, a search open on its results, a failed step's reason.
  return (
    <Wrapper className="items-start justify-start">
      <MessageActivity
        defaultOpen
        icon={<Sparkles />}
        summary="Searched the web · 2 searches"
        ms={14_000}
        className="w-full max-w-md"
      >
        <MessageActivityNote>
          Planning a search for LM-80 and TM-21, then reading the standard
          itself.
        </MessageActivityNote>
        <MessageActivityStep
          defaultOpen
          icon={<Search />}
          label="Searched the web"
          detail="TM-21 projection limit"
          meta="4 results"
        >
          <MessageActivityResults results={WEB_SOURCES} />
        </MessageActivityStep>
        <MessageActivityStep
          icon={<Search />}
          label="Searched the web"
          detail="LM-80 6000 hours test duration"
          meta="2 results"
        >
          <MessageActivityResults results={WEB_SOURCES.slice(1, 3)} />
        </MessageActivityStep>
        <MessageActivityStep
          icon={<Globe />}
          label="Opened"
          detail="ies.org/standards/tm-21"
        />
        <MessageActivityStep
          status="failed"
          icon={<Globe />}
          label="Opened"
          detail="hi-hyperlite.com/lm80-tm21"
          error="The site didn't answer."
        />
        <MessageActivityStep
          icon={<BookOpen />}
          label="Used skill"
          detail="Datasheet check"
        />
        <MessageActivityStep
          icon={<Brain />}
          label="Saved to memory"
          detail="Prefers TM-21 numbers over supplier claims"
        />
      </MessageActivity>
    </Wrapper>
  );
}

export function messagePartsActivityRunning(): ReactNode {
  // Working: the current step shimmers with a live timer, open for the person who asked.
  return (
    <Wrapper className="items-start justify-start">
      <MessageActivity
        defaultOpen
        running
        startedAt={Date.now() - 6_000}
        icon={<Sparkles />}
        summary="Searching the web"
        className="w-full max-w-md"
      >
        <MessageActivityNote>
          Planning a search for LM-80 and TM-21.
        </MessageActivityNote>
        <MessageActivityStep
          status="running"
          label="Searching the web"
          detail="TM-21 projection limit"
        />
      </MessageActivity>
    </Wrapper>
  );
}

export function messagePartsActivityError(): ReactNode {
  // Done with a step that didn't finish: the closed line keeps the warning; the step says why and
  // what to do next. Consecutive reads fold into one row.
  return (
    <Wrapper className="items-start justify-start">
      <MessageActivity
        defaultOpen
        icon={<Sparkles />}
        summary="Worked for 14s · 4 steps"
        warning="1 didn't finish"
        className="w-full max-w-xl"
      >
        <MessageActivityNote label="Thinking" ms={3_000}>
          I'll check what's open for Q4 first, then update the late ones and
          tell Ana.
        </MessageActivityNote>
        <MessageActivityStep
          icon={<Search />}
          verb="Searched the workspace"
          target="“Q4 launch”"
          summary="6 results"
          ms={1_200}
        />
        <MessageActivityFold
          icon={<FileText />}
          verb="Read 5 records"
          names={["TTB-12", "TTB-14", "TTB-15", "TTB-16", "TTB-17"]}
          ms={400}
        >
          {["TTB-12", "TTB-14", "TTB-15", "TTB-16", "TTB-17"].map((ref) => (
            <MessageActivityStep
              key={ref}
              icon={<FileText />}
              verb="Read"
              target={ref}
            />
          ))}
        </MessageActivityFold>
        <MessageActivityStep
          icon={<Pencil />}
          verb="Updated"
          target="TTB-12"
          summary="Status → Done"
          ms={2_000}
        />
        <MessageActivityStep
          status="failed"
          verb="Sent email to"
          target="ana@example.com"
          summary="didn't send"
          reason="Gmail isn't connected for you."
          action={
            <Button variant="link" size="xs" className="px-0">
              Connect Gmail
            </Button>
          }
        />
      </MessageActivity>
    </Wrapper>
  );
}

export function messagePartsActivityThinking(): ReactNode {
  // Only thinking: the closed line is the time it took; open, the provider's summary, cut with
  // Show more past 1,200 characters.
  return (
    <Wrapper className="items-start justify-start">
      <MessageActivity
        defaultOpen
        icon={<Sparkles />}
        summary="Thought for 6s"
        className="w-full max-w-xl"
      >
        <MessageActivityNote label="Thinking" ms={6_000}>
          {THINKING}
        </MessageActivityNote>
      </MessageActivity>
    </Wrapper>
  );
}

export function messagePartsActivityOneStep(): ReactNode {
  // One step: the closed line names it.
  return (
    <Wrapper className="items-start justify-start">
      <MessageActivity
        icon={<Pencil />}
        summary="Updated task TTB-12"
        ms={3_000}
        className="w-full max-w-xl"
      >
        <MessageActivityStep
          icon={<Pencil />}
          verb="Updated"
          target="TTB-12"
          summary="Status → Done"
          ms={3_000}
        />
      </MessageActivity>
    </Wrapper>
  );
}

export function messagePartsActivitySubagents(): ReactNode {
  // Helpers nest under the step that started them, each opening on its own steps.
  return (
    <Wrapper className="items-start justify-start">
      <MessageActivity
        defaultOpen
        icon={<Sparkles />}
        summary="Worked for 48s · 2 steps"
        className="w-full max-w-xl"
      >
        <MessageActivityStep
          icon={<Search />}
          verb="Searched tickets"
          target="“open, this week”"
          summary="38 results"
          ms={900}
        />
        <MessageActivityStep
          defaultOpen
          icon={<Users />}
          verb="Ran helpers"
          summary="4 of 4 done"
          ms={41_000}
        >
          <MessageActivityGroup label="Helpers" summary="Helpers: 4 of 4 done">
            <MessageActivityStep
              defaultOpen
              icon={<Users />}
              verb="Triaged"
              target="Billing tickets"
              summary="12 tickets"
              ms={18_000}
            >
              <MessageActivityGroup label="Steps">
                <MessageActivityStep
                  icon={<FileText />}
                  verb="Read"
                  target="12 tickets"
                  ms={2_000}
                />
                <MessageActivityStep
                  icon={<Pencil />}
                  verb="Labelled"
                  target="12 tickets"
                  summary="Billing"
                  ms={4_000}
                />
              </MessageActivityGroup>
            </MessageActivityStep>
            <MessageActivityStep
              icon={<Users />}
              verb="Triaged"
              target="Login tickets"
              summary="9 tickets"
              ms={15_000}
            />
            <MessageActivityStep
              icon={<Users />}
              verb="Triaged"
              target="Export tickets"
              summary="11 tickets"
              ms={21_000}
            />
            <MessageActivityStep
              icon={<Users />}
              verb="Triaged"
              target="Other tickets"
              summary="6 tickets"
              ms={12_000}
            />
          </MessageActivityGroup>
        </MessageActivityStep>
      </MessageActivity>
    </Wrapper>
  );
}

export function messagePartsActivityLong(): ReactNode {
  // A 70-step run: the timeline keeps the first 60 and ends with the count of the rest.
  return (
    <Wrapper className="items-start justify-start">
      <MessageActivity
        defaultOpen
        icon={<Sparkles />}
        summary="Worked for 4m · 70 steps"
        omitted={10}
        className="w-full max-w-xl"
      >
        {Array.from({ length: 60 }, (_, index) => (
          <MessageActivityStep
            key={index}
            icon={index % 3 === 0 ? <Mail /> : <Pencil />}
            verb={index % 3 === 0 ? "Drafted reply to" : "Updated"}
            target={`TTB-${100 + index}`}
            ms={600 + ((index * 137) % 2_400)}
          />
        ))}
      </MessageActivity>
    </Wrapper>
  );
}

const THINKING = `${"The person wants every task due before today in Ops moved to Backlog with a note. I'll search Ops for tasks with a due date before today, read the ones that come back to check none is already closed, then move them and add the note. ".repeat(7)}Last, I'll post one summary line.`;

export function messagePartsStreaming(): ReactNode {
  // Mid-answer: `aria-busy` sits on the text alone, so the status beside it is never held back.
  return (
    <Wrapper className="items-start justify-start">
      <Message className="max-w-sm">
        <MessageContent>
          <AgentHeader />
          <MessageStatus>Reading 2 meeting notes…</MessageStatus>
          <p aria-busy>In the 28 Oct review you agreed to keep</p>
        </MessageContent>
      </Message>
    </Wrapper>
  );
}

export function messagePartsSteps(): ReactNode {
  return (
    <Wrapper className="items-start justify-start">
      <MessageSteps
        defaultOpen
        summary="3 steps · Searched the web, 1 failed"
        className="w-full max-w-sm"
      >
        <MessageStep label="Searched the web" meta="4 results" />
        <MessageStep
          status="failed"
          label="Opened acme.com"
          error="The site didn't answer."
        />
        <MessageStep status="running" label="Reading datasheet.pdf…" />
        <MessageStep status="stopped" label="Compared the rates" />
      </MessageSteps>
    </Wrapper>
  );
}

export function messagePartsPlan(): ReactNode {
  return (
    <Wrapper className="items-start justify-start">
      <MessagePlan
        aria-label="Plan"
        className="w-full max-w-sm"
        items={[
          { id: "read", label: "Read the BOQ sheet", state: "done" },
          { id: "first", label: "Match lines 1–9", state: "done" },
          { id: "second", label: "Match lines 10–20", state: "doing" },
          { id: "rate", label: "Fetch the project rates", state: "failed" },
          { id: "check", label: "Check the totals", state: "stopped" },
          { id: "rows", label: "Update the rows", state: "todo" },
        ]}
      />
    </Wrapper>
  );
}

export function messagePartsChanges(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch justify-start gap-2">
      <MessageChange
        action={
          <Button size="xs" variant="ghost">
            Undo
          </Button>
        }
      >
        Created task SR-41 Test 3000 K samples
      </MessageChange>
      <MessageChange
        action={
          <Button size="xs" variant="ghost">
            View changes
          </Button>
        }
      >
        12 changes
      </MessageChange>
      <MessageAsk>Assistant asked BOQ processor</MessageAsk>
    </Wrapper>
  );
}

export function messagePartsNotice(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch justify-start gap-2">
      <MessageNotice
        action={
          <Button size="xs" variant="outline">
            Reply privately
          </Button>
        }
      >
        1 more source is private to you.
      </MessageNotice>
      <MessageStatus
        status="error"
        action={
          <Button size="xs" variant="outline">
            Try again
          </Button>
        }
      >
        The answer stopped partway.
      </MessageStatus>
    </Wrapper>
  );
}

export function messagePartsVersions(): ReactNode {
  function Demo(): ReactNode {
    const [version, setVersion] = useState(2);
    return (
      <MessageVersionSwitch
        current={version}
        total={2}
        previousLabel="Previous answer"
        nextLabel="Next answer"
        label="Answers"
        onPrevious={() => setVersion((value) => value - 1)}
        onNext={() => setVersion((value) => value + 1)}
      />
    );
  }
  return (
    <Wrapper>
      <Demo />
    </Wrapper>
  );
}

export function messagePartsRecordSources(): ReactNode {
  // Records an answer rests on (meetings, tasks), and the disclaimer for a surface without a
  // composer line to carry it.
  return (
    <Wrapper className="flex-col items-stretch justify-start gap-2">
      <MessageSources>
        <Citation icon={<CalendarDays />} href="#">
          Range review 28 Oct
        </Citation>
        <Citation icon={<SquareCheck />} href="#">
          SR-9 Order 3000 K samples
        </Citation>
      </MessageSources>
      <MessageDisclaimer>Generated by AI · can make mistakes</MessageDisclaimer>
    </Wrapper>
  );
}

/* A whole turn, drawn from its AI SDK parts (MessageParts). */

const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

const words = (
  verb: string,
  subject: string,
  meta?: string,
  durationMs?: number,
) => ({
  vegastack: { verb, subject, meta, durationMs },
});

const WORK = [
  {
    type: "reasoning",
    text: "Looking for Indian makers of LED downlights that sell to the same buyers as Regent, then splitting the research so each helper takes a pair.",
  },
  {
    type: "dynamic-tool",
    toolName: "web_search",
    toolCallId: "w1",
    state: "output-available",
    input: { query: "LED downlight manufacturers India" },
    output: {},
    resultProviderMetadata: words(
      "Searched the web",
      "“LED downlight manufacturers India”",
      "12 results",
      2100,
    ),
  },
  {
    type: "dynamic-tool",
    toolName: "web_open",
    toolCallId: "w2",
    state: "output-available",
    input: { url: "https://regent-lighting.in" },
    output: {},
    resultProviderMetadata: words(
      "Opened",
      "regent-lighting.in",
      undefined,
      1800,
    ),
  },
  {
    type: "dynamic-tool",
    toolName: "tasks_read",
    toolCallId: "w3",
    state: "output-available",
    input: { id: 193 },
    output: {},
    resultProviderMetadata: words(
      "Read",
      "task R-193 · Prospect research",
      undefined,
      900,
    ),
  },
];

const subagent = (
  callId: string,
  title: string,
  output: Record<string, unknown>,
  state = "output-available",
) => ({
  type: "dynamic-tool",
  toolName: "vegastack__start_subagent",
  toolCallId: callId,
  state,
  input: { title },
  output: { title, ...output },
  preliminary: output.status === "running" || output.status === "waiting",
  callProviderMetadata: { vegastack: { verb: "Researching" } },
});

const LIVE_SUBAGENTS = [
  subagent("s1", "Hublit and Halonix", {
    status: "running",
    now: "Reading Halonix's catalogue",
    durationMs: 41_000,
  }),
  subagent(
    "s2",
    "Bhagwati and Instapower",
    { status: "waiting", steps: 2 },
    "approval-requested",
  ),
  subagent("s3", "Wipro Lighting", {
    status: "done",
    outcome: "done",
    result: "18 downlights",
    durationMs: 52_000,
  }),
  subagent("s4", "Surya Roshni", {
    status: "stopped",
    reason: "Ran out of steps",
  }),
];

const SETTLED_SUBAGENTS = [
  subagent("s1", "Hublit and Halonix", {
    status: "done",
    outcome: "done",
    result: "31 downlights",
    durationMs: 71_000,
    costMicroUsd: 1_500,
  }),
  subagent("s2", "Bhagwati and Instapower", {
    status: "done",
    outcome: "done",
    result: "Makes drivers, not fittings",
    durationMs: 63_000,
    costMicroUsd: 1_500,
  }),
  subagent("s3", "Wipro Lighting", {
    status: "done",
    outcome: "done",
    result: "18 downlights",
    durationMs: 52_000,
    costMicroUsd: 1_500,
  }),
  subagent("s4", "Surya Roshni", {
    status: "stopped",
    reason: "ran out of steps",
    costMicroUsd: 1_500,
  }),
];

const TURN_ANSWER = `Here's what I found. **Halonix** and **Wipro Lighting** are the closest to Regent: both sell commercial downlights through distributors in the same cities.

- Hublit is consumer-first and rarely bids on projects.
- Bhagwati makes drivers, not fittings — a supplier, not a rival.

I couldn't finish Surya Roshni: its helper ran out of steps. Want me to retry it?`;

function liveTurn(): ChatMessageLike {
  return {
    id: "live",
    role: "assistant",
    parts: [...WORK, ...LIVE_SUBAGENTS],
    metadata: {
      turn: {
        state: "running",
        startedAt: ago(80_000),
        waitingOn: "subagents",
      },
    },
  };
}

const SETTLED_TURN: ChatMessageLike = {
  id: "settled",
  role: "assistant",
  parts: [
    ...WORK,
    ...SETTLED_SUBAGENTS,
    { type: "text", text: TURN_ANSWER, state: "done" },
  ],
  metadata: {
    turn: {
      state: "done",
      workedMs: 41_000,
      summary: "Worked for 41s · searched once, opened 1 site, read 1 task",
    },
  },
};

function DetailSwitch({
  detail,
  onChange,
}: {
  detail: ChatDetail;
  onChange: (detail: ChatDetail) => void;
}) {
  return (
    <div className="flex gap-1" role="group" aria-label="Reader setting">
      {(["summary", "normal", "verbose"] as const).map((level) => (
        <Button
          key={level}
          size="xs"
          variant={detail === level ? "secondary" : "ghost"}
          aria-pressed={detail === level}
          onClick={() => onChange(level)}
        >
          {level[0]!.toUpperCase() + level.slice(1)}
        </Button>
      ))}
    </div>
  );
}

function Turn({ live, initial }: { live: boolean; initial: ChatDetail }) {
  const [detail, setDetail] = useState<ChatDetail>(initial);
  const [message] = useState(() => (live ? liveTurn() : SETTLED_TURN));
  return (
    <div className="flex w-full max-w-180 flex-col gap-4">
      <DetailSwitch detail={detail} onChange={setDetail} />
      <MessageParts
        message={message}
        detail={detail}
        live={live}
        renderHelperSteps={(callId) => (
          <StepRow
            step={{
              id: `${callId}-1`,
              kind: "read",
              text: {
                live: "Reading its catalogue",
                past: "Read its catalogue",
              },
              status: "done",
            }}
          />
        )}
      />
    </div>
  );
}

export function messagePartsTurn(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background">
      <Turn live initial="normal" />
    </Wrapper>
  );
}

export function messagePartsTurnSettled(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background">
      <Turn live={false} initial="summary" />
    </Wrapper>
  );
}

export function messagePartsTurnSummary(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background">
      <Turn live initial="summary" />
    </Wrapper>
  );
}

/** The first part of the reply is done and the model is thinking again: the line is back. */
export function messagePartsTurnThinkingAgain(): ReactNode {
  const [message] = useState((): ChatMessageLike => ({
    id: "thinking-again",
    role: "assistant",
    parts: [
      ...WORK,
      {
        type: "text",
        text: "**Halonix** and **Wipro Lighting** are the closest to Regent: both sell commercial downlights through distributors in the same cities. I'll check Surya Roshni next.",
        state: "done",
      },
    ],
    metadata: {
      turn: {
        state: "running",
        startedAt: ago(80_000),
        waitingOn: "model",
      },
    },
  }));
  return (
    <Wrapper className="items-start justify-start bg-background">
      <div className="w-full max-w-180">
        <MessageParts message={message} live />
      </div>
    </Wrapper>
  );
}

export function messagePartsTurnVerbose(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background">
      <Turn live initial="verbose" />
    </Wrapper>
  );
}

export function messagePartsTurnTaskList(): ReactNode {
  const message: ChatMessageLike = {
    id: "tasks",
    role: "assistant",
    parts: [
      {
        type: "data-tasklist",
        id: "t1",
        data: {
          id: "t1",
          state: "working",
          startedAt: ago(80_000),
          items: [
            {
              id: "a",
              text: "Find Indian makers similar to Regent",
              status: "completed",
            },
            {
              id: "b",
              text: "Research them with 4 helpers",
              status: "in_progress",
              running: 3,
            },
            { id: "c", text: "Check sources", status: "pending" },
            {
              id: "d",
              text: "Write the findings into a Google Doc",
              status: "pending",
            },
          ],
        },
      },
      ...WORK,
    ],
    metadata: { turn: { state: "running", startedAt: ago(80_000) } },
  };
  return (
    <Wrapper className="items-start justify-start bg-background">
      <div className="w-full max-w-180">
        <MessageParts message={message} live detail="summary" />
      </div>
    </Wrapper>
  );
}

export function messagePartsTurnError(): ReactNode {
  const message: ChatMessageLike = {
    id: "error",
    role: "assistant",
    parts: [
      ...WORK.slice(1, 2),
      {
        type: "dynamic-tool",
        toolName: "slides_update",
        toolCallId: "e1",
        state: "output-error",
        input: {},
        errorText: "a table needs a cell location",
        callProviderMetadata: words("Couldn't update", "Comparison slides"),
      },
    ],
    metadata: {
      turn: {
        state: "failed",
        summary: "Worked for 12s · searched once · 1 step couldn't finish",
        error: {
          words:
            "Couldn't finish: Google refused the slide update (a table needs a cell location).",
          changed: "Nothing else was changed.",
          retryable: true,
        },
      },
    },
  };
  return (
    <Wrapper className="items-start justify-start bg-background">
      <div className="w-full max-w-180">
        <MessageParts message={message} onRetry={() => {}} />
      </div>
    </Wrapper>
  );
}

/** The gap a list with 40px between turns keeps, and the room its clipped items leave (see the docs). */
const TURNS =
  "flex w-full max-w-170 flex-col [&>*+*]:mt-10 [&>*]:-mx-1.5 [&>*]:w-auto [&>*]:overflow-clip [&>*]:px-1.5";

/**
 * One row per reply, on its last message. An older reply's shows on hover and focus inside the gap
 * between turns, its place kept; the latest answer's stays in view; under your own message the time
 * comes first; a reader who may only read gets Copy alone.
 */
export function messagePartsReplyRow(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background">
      <div className={TURNS}>
        <Message className="-mb-7.5 pointer-coarse:-mb-10">
          <MessageContent>
            <p>An older answer: hover it, or tab to it, for its row.</p>
            <Actions reveal="hover" time="09:12" />
          </MessageContent>
        </Message>
        <div className="group/thread-reply flex flex-col items-end">
          <MessageBubble>And line 7?</MessageBubble>
          <ReplyRow align="end" time="09:20" text="And line 7?" />
        </div>
        <Message>
          <MessageContent>
            <p>The latest answer keeps its row in view.</p>
            <Actions time="09:21" usage="1 min · 2.4M tokens" />
          </MessageContent>
        </Message>
        <Message>
          <MessageContent>
            <p>While a rating saves, the writes hold.</p>
            <ReplyRow
              text="While a rating saves, the writes hold."
              onRetry={() => {}}
              rating="up"
              onRate={() => {}}
              pending
            />
          </MessageContent>
        </Message>
        <Message>
          <MessageContent>
            <p>Its changes can still be taken back.</p>
            <ReplyRow
              text="Its changes can still be taken back."
              onRetry={() => {}}
              onRate={() => {}}
              onUndo={() => {}}
            />
          </MessageContent>
        </Message>
      </div>
    </Wrapper>
  );
}
