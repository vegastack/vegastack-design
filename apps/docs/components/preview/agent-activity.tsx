"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/agent-activity` (dogfoods the registry) → auto-scanned.
import {
  AgentActivity,
  type AgentActivityState,
} from "@/components/ui/agent-activity";
import { AgentFace } from "@/components/ui/agent-face";
import { Button } from "@/components/ui/button";
import { AgentDirectoryCard } from "@/components/ui/agent-directory-card";
import {
  Composer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerInput,
  ComposerNotice,
  ComposerSubmit,
} from "@/components/ui/composer";
import { LiveLine, WorkSummary } from "@/components/ui/chat-work-log";
import { EmptyHero, EmptyHeroMark } from "@/components/ui/empty-hero";
import { NavTree, NavTreeItem, NavTreeSection } from "@/components/ui/nav-tree";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { RecordBrief } from "@/components/ui/record-brief";
import { TimeZoneProvider } from "@/components/ui/relative-time";
import { MessageSquare } from "lucide-react";
import { ThreadRow } from "@/components/ui/thread-row";

const scout = { name: "Scout" };
const ledger = {
  name: "Ledger",
  face: {
    v: 1 as const,
    preset: "squish" as const,
    palette: "violet" as const,
  },
};

/**
 * A real run, scripted: the words change only when the step changes. The steps and their lengths
 * are what a quote check takes; nothing loops.
 */
const RUN: readonly {
  state: AgentActivityState;
  label?: string;
  ms: number;
}[] = [
  { state: "thinking", ms: 1600 },
  { state: "working", label: "Reading 3 files", ms: 2200 },
  { state: "working", label: "Searching the web", ms: 2000 },
  { state: "working", label: "Checking 14 line items", ms: 2000 },
  { state: "working", label: "Writing the answer", ms: 1400 },
  { state: "done", ms: 0 },
];

/** Steps `RUN` once from `start` (a counter: each change replays the run). */
function useRun(start: number) {
  const [step, setStep] = useState(-1);
  useEffect(() => {
    if (start === 0) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let at = 0;
    RUN.forEach((_, index) => {
      timers.push(setTimeout(() => setStep(index), at));
      at += RUN[index]!.ms;
    });
    return () => timers.forEach(clearTimeout);
  }, [start]);
  return step < 0
    ? { state: "idle" as AgentActivityState, label: undefined }
    : RUN[step]!;
}

/** A turn in motion: the message lifts in, the agent thinks, works through real steps, settles. */
export function agentActivity(): ReactNode {
  function Demo(): ReactNode {
    const [start, setStart] = useState(0);
    const run = useRun(start);
    const sent = start > 0;
    return (
      <div className="flex w-full max-w-120 flex-col gap-3">
        <ol className="flex min-h-28 flex-col justify-end gap-3">
          {sent ? (
            <li
              key={start}
              className="max-w-[80%] self-end rounded-bubble bg-muted px-3 py-2 text-sm motion-send"
            >
              Can you check the Marriott quote against the spec?
            </li>
          ) : null}
          {sent ? (
            <li className="flex min-h-7 items-center gap-2 text-sm">
              {/* The face holds its still pose: the bolt is the row's one moving thing. */}
              <AgentFace
                name={scout.name}
                size={20}
                state={
                  run.state === "done"
                    ? "replied"
                    : run.state === "failed"
                      ? "failed"
                      : run.state === "queued"
                        ? "scheduled"
                        : run.state
                }
                label=""
              />
              <AgentActivity state={run.state} label={run.label} />
            </li>
          ) : null}
          {run.state === "done" ? (
            <li className="animate-in text-sm text-foreground duration-stream-word fade-in-0">
              Two lines differ from the spec: the lobby downlights are 3000K,
              not 2700K.
            </li>
          ) : null}
        </ol>
        {/* Offered only when nothing is running: before the first send, and once it is done. */}
        {!sent || run.state === "done" ? (
          <Button
            size="sm"
            variant="outline"
            className="self-start"
            onClick={() => setStart((n) => n + 1)}
          >
            {sent ? "Send again" : "Send"}
          </Button>
        ) : null}
      </div>
    );
  }
  return (
    <Wrapper className="items-stretch">
      <Demo />
    </Wrapper>
  );
}

/** Every state, inline: the mark and its words. */
export function agentActivityStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-3 text-sm">
      <div data-activity-state="thinking">
        <AgentActivity state="thinking" />
      </div>
      <div data-activity-state="working">
        <AgentActivity state="working" label="Reading 3 files" />
      </div>
      <div data-activity-state="queued">
        <AgentActivity state="queued" />
      </div>
      <div data-activity-state="needs-you">
        <AgentActivity state="needs-you" />
      </div>
      <div data-activity-state="done">
        <AgentActivity state="done" />
      </div>
      <div data-activity-state="failed">
        <AgentActivity state="failed" />
      </div>
      <p className="text-xs text-muted-foreground">Idle draws nothing.</p>
    </Wrapper>
  );
}

/** Done settles once — only when work turns into done, never when a page opens on a finished run. */
export function agentActivitySettle(): ReactNode {
  function Demo(): ReactNode {
    const [state, setState] = useState<AgentActivityState>("working");
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    return (
      <div className="flex min-h-7 items-center gap-4 text-sm">
        <AgentActivity
          state={state}
          label={state === "working" ? "Updating 2 tasks" : undefined}
        />
        <Button
          size="xs"
          variant="ghost"
          onClick={() => {
            if (state === "working") setState("done");
            else {
              setState("working");
              clearTimeout(timer.current);
              timer.current = setTimeout(() => setState("done"), 2400);
            }
          }}
        >
          {state === "working" ? "Finish" : "Run again"}
        </Button>
      </div>
    );
  }
  return (
    <Wrapper>
      <Demo />
    </Wrapper>
  );
}

/** The three sizes: a dot for the tightest places, the inline line, and the face itself. */
export function agentActivitySizes(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-4 text-sm">
      <div className="flex items-center gap-6">
        <span className="flex items-center gap-2">
          <AgentActivity size="dot" state="thinking" />
          <span className="text-muted-foreground">Dot · thinking</span>
        </span>
        <span className="flex items-center gap-2">
          <AgentActivity size="dot" state="working" />
          <span className="text-muted-foreground">Dot · working</span>
        </span>
      </div>
      <div className="flex items-center gap-6">
        <AgentActivity state="thinking" />
        <AgentActivity state="working" label="Searching the web" />
      </div>
      <div className="flex items-center gap-6">
        <AgentActivity
          size="face"
          surface="var(--card)"
          state="thinking"
          agent={ledger}
        />
        <AgentActivity
          size="face"
          surface="var(--card)"
          state="working"
          agent={scout}
        />
        <AgentActivity
          size="face"
          surface="var(--card)"
          state="needs-you"
          agent={{ name: "Atlas" }}
        />
        <AgentActivity
          size="face"
          surface="var(--card)"
          state="idle"
          agent={{ name: "Iris" }}
        />
      </div>
    </Wrapper>
  );
}

/** An agent on a record: its face in a state ring, with the words or on its own. */
export function agentActivityRing(): ReactNode {
  const sales = { name: "Sales agent" };
  const quote = { name: "Quote check" };
  return (
    <Wrapper className="flex-col items-start gap-3 text-small">
      <AgentActivity state="working" agent={sales} label="Drafting the quote" />
      <AgentActivity
        state="working"
        agent={sales}
        showName
        label="Drafting the quote"
      />
      <AgentActivity state="needs-you" agent={sales} showName />
      <AgentActivity state="queued" agent={quote} label="After Sales agent" />
      <span className="flex items-center gap-2">
        <AgentActivity size="mark" state="working" agent={sales} />
        <AgentActivity size="mark" state="needs-you" agent={quote} />
        <AgentActivity size="mark" state="idle" agent={{ name: "Atlas" }} />
      </span>
    </Wrapper>
  );
}

/** In a chat list: one status per row, the real step while it works. */
export function agentActivityInRows(): ReactNode {
  return (
    <Wrapper className="items-stretch p-2">
      <div className="flex w-full max-w-160 flex-col">
        <ThreadRow
          title="Marriott lobby quote"
          summary="Scout wants to email the quote to Priya"
          time="2m"
          href="#"
          status={{ kind: "needs-you" }}
        />
        <ThreadRow
          title="Weekly sales summary"
          summary="Pulling last week's orders from the sheet"
          time="5m"
          href="#"
          status={{ kind: "working", label: "Reading 2 sheets" }}
        />
        <ThreadRow
          title="Pune site downlights"
          summary="Asked for the latest BOQ"
          time="now"
          href="#"
          status={{ kind: "working", thinking: true }}
        />
      </div>
    </Wrapper>
  );
}

/** An agent with nothing yet: a still dot-matrix agent, one sentence, one action. No loop. */
export function agentActivityIdle(): ReactNode {
  return (
    <Wrapper className="flex-col gap-3 py-8 text-center">
      <EmptyHeroMark
        mark="agents"
        className="gap-0.5 [&>span]:size-1 [&>span[data-lit]]:bg-muted-foreground"
      />
      <p className="max-w-sm text-sm text-balance text-muted-foreground">
        No runs yet. Scout's work shows here as it happens.
      </p>
      <Button size="sm" variant="outline">
        Give Scout a task
      </Button>
    </Wrapper>
  );
}

/* The character pieces of R15, one preview each: every motion is tied to a real change, plays once
 * (or loops only while the state lasts), and is still under reduced motion. */

const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
/** One fixed instant and zone, so the static docs page shows the same times on the server and in the browser. */
const PREVIEW_NOW = Date.UTC(2026, 11, 20, 9, 0);
const HOUR = 3_600_000;

/** The sidebar's chats: the busy chat's 16px face breathes and carries the presence dot; the rest are plain. */
export function characterSidebar(): ReactNode {
  return (
    <Wrapper className="items-start justify-start">
      <div className="w-60">
        <NavTree>
          <NavTreeSection label="Chats">
            <NavTreeItem
              href="#"
              label="Weekly sales summary"
              icon={
                <AgentActivity
                  size="face"
                  surface="var(--card)"
                  state="working"
                  agent={ledger}
                  faceSize={16}
                  label="Reading 2 sheets"
                />
              }
            />
            <NavTreeItem
              href="#"
              label="Marriott lobby quote"
              icon={
                <AgentActivity
                  size="face"
                  surface="var(--card)"
                  state="needs-you"
                  agent={scout}
                  faceSize={16}
                />
              }
            />
            <NavTreeItem
              href="#"
              label="Pune site downlights"
              icon={<MessageSquare strokeWidth={1.5} />}
            />
          </NavTreeSection>
        </NavTree>
      </div>
    </Wrapper>
  );
}

/** The live line: new step words fade in, the step count rises as each step lands. */
export function characterLiveLine(): ReactNode {
  // Each step's live words and the finished summary's past tense: the line shows the live words
  // while the run lasts, and only a finished run offers "Run again".
  const STEPS = [
    "Reading 3 files",
    "Searching the web",
    "Checking 14 line items",
    "Writing the answer",
  ];
  const DONE = "Searched the web, checked 14 line items";
  function Demo(): ReactNode {
    const [step, setStep] = useState(0);
    const [started, setStarted] = useState(() => ago(4_000));
    const done = step >= STEPS.length;
    useEffect(() => {
      if (done) return;
      const t = setTimeout(() => setStep((s) => s + 1), 2000);
      return () => clearTimeout(t);
    }, [step, done]);
    return (
      <div className="flex w-full max-w-120 flex-col gap-3 ps-6">
        {done ? (
          <WorkSummary
            summary={`${DONE} · ${STEPS.length} steps · 0:12`}
            open={false}
            animate
          />
        ) : (
          <LiveLine
            words={STEPS[step]!}
            steps={step}
            startedAt={started}
            agentName="Scout"
          />
        )}
        {done ? (
          <Button
            size="xs"
            variant="ghost"
            className="-ms-2 w-fit"
            onClick={() => {
              setStarted(ago(0));
              setStep(0);
            }}
          >
            Run again
          </Button>
        ) : null}
      </div>
    );
  }
  return (
    <Wrapper className="items-stretch">
      <Demo />
    </Wrapper>
  );
}

/** A long wait names who waits on what. */
export function characterWaiting(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <div className="w-full max-w-120 ps-6">
        <LiveLine
          words="Fetching invoices from Xero"
          startedAt={ago(95_000)}
          lastEventAt={ago(52_000)}
          stuck
          waitingOn="Xero"
          agentName="Scout"
          onStop={() => {}}
          onKeepWaiting={() => {}}
        />
      </div>
    </Wrapper>
  );
}

/** Changes that happened while away arrive once on first view: Needs you, then the unread dot. */
export function characterArrived(): ReactNode {
  function Demo(): ReactNode {
    const [view, setView] = useState(1);
    return (
      <div className="flex w-full max-w-160 flex-col gap-2">
        <div key={view} className="flex flex-col">
          <ThreadRow
            title="Marriott lobby quote"
            summary="Scout wants to email the quote to Priya"
            time="2m"
            href="#"
            status={{ kind: "needs-you" }}
            fresh
          />
          <ThreadRow
            title="Weekly sales summary"
            summary="Made the summary and updated 2 tasks"
            time="8m"
            href="#"
            status={{ kind: "unread" }}
            fresh
          />
          <ThreadRow
            title="Daily digest"
            time="9:00 AM"
            href="#"
            origin={{
              kind: "automation",
              name: "Daily digest",
              lastRunAt: new Date(PREVIEW_NOW - HOUR).toISOString(),
              nextRunAt: new Date(PREVIEW_NOW + 20 * HOUR).toISOString(),
              agent: ledger,
            }}
          />
        </div>
        <Button
          size="xs"
          variant="ghost"
          className="w-fit"
          onClick={() => setView((v) => v + 1)}
        >
          Open the list again
        </Button>
      </div>
    );
  }
  return (
    <TimeZoneProvider timeZone="UTC" referenceNow={PREVIEW_NOW}>
      <Wrapper className="items-stretch p-2">
        <Demo />
      </Wrapper>
    </TimeZoneProvider>
  );
}

/** An agent's card while it has live work: one activity line, the avatar still. */
export function characterAgentCard(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2">
      <AgentDirectoryCard
        name="Expense checker"
        href="#"
        avatar={
          <PersonAvatar
            person={{ name: "Expense checker", kind: "agent" }}
            size="lg"
          />
        }
        job="Checks expense claims against the travel policy and flags what needs a receipt."
        place="Workspace · Finance team"
        activity={{ state: "working", label: "Working on 2 chats" }}
        chat={{ href: "#" }}
      />
      <AgentDirectoryCard
        name="Supplier follow-ups"
        href="#"
        avatar={
          <PersonAvatar
            person={{ name: "Supplier follow-ups", kind: "agent" }}
            size="lg"
          />
        }
        job="Chases suppliers for delivery dates every Monday and updates the order table."
        place="Space · Bay 3"
        activity={{ state: "idle" }}
        chat={{ href: "#" }}
      />
    </Wrapper>
  );
}

/** A record while its agent is still editing: the brief's change line leads with the bolt. */
export function characterRecordRun(): ReactNode {
  function Demo(): ReactNode {
    const [live, setLive] = useState(true);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => {
      timer.current = setTimeout(() => setLive(false), 3000);
      return () => clearTimeout(timer.current);
    }, []);
    return (
      <div className="flex w-full max-w-reading flex-col gap-3">
        <RecordBrief
          state="ready"
          now={Date.now()}
          text="ABC Contractors is close to signing the lobby order; the spec check came back clean. Send the revised quote to Priya this week."
          updatedAt={Date.now() - 20 * 60_000}
          onRegenerate={() => undefined}
          changes={{
            agent: { name: "Sales agent", kind: "agent", face: ledger.face },
            summary: live
              ? "Sales agent is filling in 3 fields"
              : "Sales agent filled in 3 fields",
            live,
            onUndo: live ? undefined : () => undefined,
            changesHref: "#run",
          }}
        />
        {live ? null : (
          <Button
            size="xs"
            variant="ghost"
            className="w-fit"
            onClick={() => {
              setLive(true);
              clearTimeout(timer.current);
              timer.current = setTimeout(() => setLive(false), 3000);
            }}
          >
            Run again
          </Button>
        )}
      </div>
    );
  }
  return (
    <Wrapper className="items-stretch">
      <Demo />
    </Wrapper>
  );
}

/** While the agent works, the composer invites a steer; reconnecting is the agent's Pulse. */
export function characterComposer(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <div className="w-full max-w-xl">
        <Composer state="running" onSubmit={() => {}} onStop={() => {}}>
          <ComposerNotice tone="progress">
            Reconnecting — Scout kept working
          </ComposerNotice>
          <ComposerInput
            placeholder="Ask Scout anything…"
            workingPlaceholder="Steer Scout…"
          />
          <ComposerActions>
            <ComposerActionsEnd>
              <ComposerSubmit />
            </ComposerActionsEnd>
          </ComposerActions>
        </Composer>
      </div>
    </Wrapper>
  );
}

/** The empty agent directory: the mark draws itself in on the first view ever, then is still. */
export function characterEmptyDraw(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch gap-2">
      <EmptyDrawDemo />
    </Wrapper>
  );
}

function EmptyDrawDemo(): ReactNode {
  // Stands in for the app's per-person store (a user preference).
  const store = useRef(new Set<string>());
  const [view, setView] = useState(0);
  return (
    <>
      <EmptyHero
        key={view}
        mark="agents"
        title="No agents yet"
        description="Agents take on the routine work in your spaces. Make one, or start from a template."
        action={<Button size="sm">New agent</Button>}
        drawIn={{
          storageKey: "empty.agents.drawn",
          seen: (key) => store.current.has(key),
          markSeen: (key) => void store.current.add(key),
        }}
      />
      <div className="flex gap-2">
        <Button size="xs" variant="ghost" onClick={() => setView((v) => v + 1)}>
          Visit again
        </Button>
        <Button
          size="xs"
          variant="ghost"
          onClick={() => {
            store.current.clear();
            setView((v) => v + 1);
          }}
        >
          Reset first view
        </Button>
      </div>
    </>
  );
}

/** The face at work: an "Agents at work" card, a 48px agent header and a 24px dense row. */
export function agentActivityFace(): ReactNode {
  const rows = [
    { agent: ledger, state: "working" as const, words: "Reading 2 sheets" },
    {
      agent: scout,
      state: "thinking" as const,
      words: "Planning the follow-ups",
    },
    { agent: { name: "Atlas" }, state: "idle" as const, words: "Ready" },
  ];
  return (
    <Wrapper className="flex-col items-stretch gap-6">
      <section
        data-face-shot="card"
        className="flex w-full max-w-sm flex-col gap-4 rounded-card bg-surface p-5"
      >
        <h3 className="text-base font-medium text-foreground">
          Agents at work
        </h3>
        <ul className="flex flex-col gap-4">
          {rows.map((row) => (
            <li key={row.agent.name} className="flex items-center gap-3">
              <AgentActivity
                size="face"
                state={row.state}
                agent={row.agent}
                faceSize={40}
                surface="var(--surface)"
                label={row.words}
              />
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-medium text-foreground">
                  {row.agent.name}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {row.words}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <header data-face-shot="header" className="flex items-center gap-4 px-1">
        <AgentActivity
          size="face"
          state="working"
          agent={ledger}
          faceSize={48}
          surface="var(--card)"
          label="Working on 2 chats"
        />
        <span className="flex min-w-0 flex-col">
          <span className="text-lg font-semibold text-foreground">Ledger</span>
          <span className="text-sm text-muted-foreground">
            Working on 2 chats
          </span>
        </span>
      </header>
      <div
        data-face-shot="row"
        className="flex w-full max-w-sm items-center gap-2 rounded-item px-2 py-1.5"
      >
        <AgentActivity
          size="face"
          state="working"
          agent={scout}
          faceSize={24}
          surface="var(--card)"
          label="Reading 3 files"
        />
        <span className="min-w-0 flex-1 truncate text-sm text-foreground">
          Scout
        </span>
        <span className="text-xs text-muted-foreground">Reading 3 files</span>
      </div>
    </Wrapper>
  );
}
