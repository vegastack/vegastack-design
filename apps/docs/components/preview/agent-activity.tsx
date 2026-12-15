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
import { EmptyHeroMark } from "@/components/ui/empty-hero";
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
        <Button
          size="sm"
          variant="outline"
          className="self-start"
          disabled={sent && run.state !== "done"}
          onClick={() => setStart((n) => n + 1)}
        >
          {sent ? "Send again" : "Send"}
        </Button>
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

/** The three sizes: a dot for the tightest places, the inline line, and the ring on a face. */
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
        <AgentActivity size="face-ring" state="thinking" agent={ledger} />
        <AgentActivity size="face-ring" state="working" agent={scout} />
        <AgentActivity
          size="face-ring"
          state="needs-you"
          agent={{ name: "Atlas" }}
        />
        <AgentActivity size="face-ring" state="idle" agent={{ name: "Iris" }} />
      </div>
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
