"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/helpers` (dogfoods the registry).
import { BackgroundWork, HelpersBlock } from "@/components/ui/helpers";
import { StepRow, type ChatToolPart } from "@/components/ui/work-log";

const subagent = (
  callId: string,
  title: string,
  output: Record<string, unknown>,
  state: ChatToolPart["state"] = "output-available",
): ChatToolPart => ({
  type: "dynamic-tool",
  toolName: "vegastack__start_subagent",
  toolCallId: callId,
  state,
  input: { title },
  output: { title, ...output },
  preliminary: output.status === "running" || output.status === "waiting",
  callProviderMetadata: { vegastack: { verb: "Comparing" } },
});

const LIVE = [
  subagent("s1", "Lobby fittings", {
    status: "running",
    now: "Comparing 14 lamps",
    durationMs: 41_000,
  }),
  subagent(
    "s2",
    "Room fittings",
    { status: "waiting", durationMs: 18_000 },
    "approval-requested",
  ),
  subagent("s3", "Terrace fittings", {
    status: "done",
    outcome: "done",
    result: "6 lamps found",
    durationMs: 52_000,
  }),
  subagent("s4", "Drivers", {
    status: "stopped",
    reason: "Stopped by you",
    durationMs: 9_000,
  }),
  subagent("s5", "Track spots", {
    status: "failed",
    reason: "The price list was empty",
    durationMs: 12_000,
  }),
];

const noop = () => {};

const step = (id: string, past: string, result?: string) => (
  <StepRow
    key={id}
    step={{
      id,
      kind: "read",
      text: { live: past, past },
      status: "done",
      result,
    }}
  />
);

function Frame({ children }: { children: ReactNode }) {
  return (
    <Wrapper className="items-start justify-start bg-background">
      <div className="w-full max-w-180">{children}</div>
    </Wrapper>
  );
}

/** One row per helper: where it stands, its job, what it does now or found, and how long it took. A press opens its steps in place. */
export function helpers(): ReactNode {
  return (
    <Frame>
      <HelpersBlock
        parts={LIVE}
        renderSteps={(callId) => (
          <>
            {step(`${callId}-1`, "Opened the fixture schedule")}
            {step(`${callId}-2`, "Compared the lamps", "6 of 14 match")}
          </>
        )}
      />
    </Frame>
  );
}

/** Finished helpers whose answer said how their part went: done, partly done, couldn't finish, or nothing. */
export function helpersOutcomes(): ReactNode {
  return (
    <Frame>
      <HelpersBlock
        parts={[
          subagent("o1", "Lobby fittings", {
            status: "done",
            outcome: "done",
            result: "24 lamps matched",
            durationMs: 52_000,
          }),
          subagent("o2", "Room fittings", {
            status: "done",
            outcome: "partial",
            outcomeReason: "2 of 3 catalogues",
          }),
          subagent("o3", "Terrace fittings", {
            status: "done",
            outcome: "couldnt",
            outcomeReason: "The price list was empty",
          }),
          subagent("o4", "Drivers", { status: "done", outcome: "unknown" }),
        ]}
      />
    </Frame>
  );
}

export function helpersBackground(): ReactNode {
  return (
    <Wrapper className="flex-col items-start justify-start bg-background">
      <BackgroundWork
        live
        label="4 helpers · 3 done, 1 running"
        meta="1m 20s"
        onOpen={noop}
      />
      <BackgroundWork
        attention
        label="11 commands done, 1 failed"
        onOpen={noop}
      />
      <BackgroundWork
        label="Finished 4 helpers, opened 6 sites, 1 couldn't finish"
        onOpen={noop}
      />
    </Wrapper>
  );
}
