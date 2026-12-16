"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { FileText, Presentation } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import {
  RecordBrief,
  type RecordBriefState,
} from "@/components/ui/record-brief";

const NOW = Date.parse("2026-12-15T10:00:00+05:30");
const TEXT =
  "ABC Contractors is waiting on a revised quote for the 24 W downlight, and the signed BOQ for Metro Depot is a day late. Ravi's site visit at Hotel Pune on Thursday is the next step.";
const SOURCES = [
  { id: "call", label: "Call with Vikram Rao, 13 Dec" },
  { id: "task", label: "Task: Collect signed BOQ for Metro Depot" },
];
const ACTIONS = [
  {
    id: "quote",
    label: "Draft revised quote",
    icon: <FileText />,
    onSelect: () => undefined,
  },
  {
    id: "visit",
    label: "Prepare site visit",
    icon: <Presentation />,
    onSelect: () => undefined,
  },
];
const AGENT = {
  name: "Sales agent",
  kind: "agent",
  face: { v: 1, preset: "squish", palette: "violet" },
} as const;

/** A ready brief: two sentences, Updated and regenerate, sources on hover, two actions. */
export function recordBrief(): ReactNode {
  return (
    <Wrapper className="block p-6">
      <RecordBrief
        className="mx-auto max-w-reading"
        state="ready"
        now={NOW}
        text={TEXT}
        updatedAt={NOW - 2 * 3_600_000}
        onRegenerate={() => undefined}
        sources={SOURCES}
        actions={ACTIONS}
      />
    </Wrapper>
  );
}

/** First generation: the words stream in on `stream-word`. Press Regenerate to replay it. */
export function recordBriefStreaming(): ReactNode {
  const words = TEXT.split(" ");
  const [count, setCount] = React.useState(words.length);
  const [run, setRun] = React.useState(0);
  React.useEffect(() => {
    if (run === 0) return;
    setCount(0);
    const id = window.setInterval(
      () =>
        setCount((n) => {
          if (n >= words.length) {
            window.clearInterval(id);
            return n;
          }
          return n + 1;
        }),
      70,
    );
    return () => window.clearInterval(id);
  }, [run, words.length]);
  const done = count >= words.length;
  const state: RecordBriefState =
    run > 0 && count === 0 ? "loading" : done ? "ready" : "generating";
  return (
    <Wrapper className="block p-6">
      <div className="mx-auto flex max-w-reading flex-col gap-3">
        <RecordBrief
          state={state}
          now={NOW}
          text={words.slice(0, count).join(" ")}
          updatedAt={done ? NOW : undefined}
          onRegenerate={() => setRun((r) => r + 1)}
          sources={SOURCES}
          actions={ACTIONS}
        />
        <Button
          variant="secondary"
          size="sm"
          className="w-fit"
          onClick={() => setRun((r) => r + 1)}
        >
          Replay the stream
        </Button>
      </div>
    </Wrapper>
  );
}

/** Loading (the bolt, its room held), stale (new activity since), and failed (a quiet line). */
export function recordBriefStates(): ReactNode {
  return (
    <Wrapper className="block p-6">
      <div className="mx-auto flex max-w-reading flex-col gap-6">
        <RecordBrief state="loading" now={NOW} />
        <RecordBrief
          state="stale"
          now={NOW}
          text={TEXT}
          updatedAt={NOW - 3 * 86_400_000}
          onRegenerate={() => undefined}
        />
        <RecordBrief state="failed" now={NOW} onRegenerate={() => undefined} />
      </div>
    </Wrapper>
  );
}

/** An agent's change, with Undo, Redo after it, See changes and ×: the home for an agent run's undo. */
export function recordBriefChanges(): ReactNode {
  const [undone, setUndone] = React.useState(false);
  const [shown, setShown] = React.useState(true);
  return (
    <Wrapper className="block p-6">
      <div className="mx-auto flex max-w-reading flex-col gap-3">
        <RecordBrief
          state="ready"
          now={NOW}
          text={TEXT}
          updatedAt={NOW - 20 * 60_000}
          onRegenerate={() => undefined}
          changes={
            shown
              ? {
                  agent: AGENT,
                  summary: "Sales agent filled in 3 fields",
                  undone,
                  onUndo: () => setUndone(true),
                  onRedo: () => setUndone(false),
                  changesHref: "#run",
                  onDismiss: () => setShown(false),
                }
              : undefined
          }
        />
        {shown ? null : (
          <Button
            variant="secondary"
            size="sm"
            className="w-fit"
            onClick={() => setShown(true)}
          >
            Show the change again
          </Button>
        )}
      </div>
    </Wrapper>
  );
}
