"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/plan-card` (dogfoods the registry) → auto-scanned.
import {
  PlanCard,
  type PlanCardState,
  type PlanData,
  type PlanSpec,
} from "@/components/ui/plan-card";

const noop = () => {};

const PLAN: PlanSpec = {
  agent: {
    id: "ops",
    name: "Ops assistant",
    face: { v: 1, preset: "cairn", palette: "mist" },
  },
  version: 1,
  title: "Clean up overdue tasks in Ops",
  goal: "Every task due before today is in Backlog with a note.",
  steps: [
    {
      text: "Find tasks in Ops due before today",
      effect: "read",
      touches: "12 tasks",
    },
    {
      text: "Move them to Backlog",
      effect: "change",
      touches: "12 tasks",
      detail: "One status change per task; nothing else on the task moves.",
    },
    { text: "Add a note “Moved by Ops assistant, 12 Nov”", effect: "change" },
    { text: "Post a summary in #ops", effect: "send", touches: "#ops" },
  ],
  assumptions: ["Overdue means due date before today."],
  outOfScope: ["Touch other spaces", "Email anyone"],
  willAsk: "1 post to #ops (moving is already allowed)",
  risk: "medium",
  riskReason: "changes 12 items, posts to a channel",
};

const REVISED: PlanSpec = {
  ...PLAN,
  version: 2,
  steps: [
    PLAN.steps[0]!,
    PLAN.steps[1]!,
    { ...PLAN.steps[2]!, change: "changed" },
    { text: "Email each task's owner", effect: "send", change: "removed" },
    {
      text: "Post a summary in #ops-weekly",
      effect: "send",
      touches: "#ops-weekly",
      change: "new",
    },
  ],
  revisionNote: "Dropped the email step and moved the summary to #ops-weekly.",
};

const LONG: PlanSpec = {
  ...PLAN,
  title: "Close out the Q4 launch",
  goal: "Every launch task is done or handed over, and the team has the report.",
  steps: [
    { text: "Read the launch board", effect: "read", touches: "48 tasks" },
    { text: "Draft the handover notes", effect: "draft" },
    { text: "Close the finished tasks", effect: "change", touches: "31 tasks" },
    { text: "Reassign the open ones", effect: "change", touches: "9 tasks" },
    { text: "Archive the old drafts", effect: "remove", touches: "6 files" },
    { text: "Create the report PDF", effect: "draft" },
    {
      text: "Email it to the launch team",
      effect: "send",
      touches: "8 people",
    },
    { text: "Renew the dashboard seat", effect: "spend", touches: "$12" },
    { text: "Post the wrap-up in #launch", effect: "send", touches: "#launch" },
  ],
  assumptions: ["Done means closed on the launch board, not just merged."],
  outOfScope: [
    "Touch tasks outside the launch board",
    "Change the launch date",
  ],
  willAsk: "The email to 8 people, the post to #launch and the $12 seat",
  risk: "high",
  riskReason: "removes files, emails 8 people and spends money",
};

const answers = {
  onAccept: noop,
  onAcceptAndAllow: noop,
  onRequestChanges: noop,
  onReject: noop,
};

function Column({
  children,
  narrow = false,
}: {
  children: ReactNode;
  narrow?: boolean;
}): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch justify-start gap-3">
      <div
        className={
          narrow
            ? "flex w-full max-w-90 flex-col gap-3"
            : "flex w-full max-w-180 flex-col gap-3"
        }
      >
        {children}
      </div>
    </Wrapper>
  );
}

export function planCard(): ReactNode {
  function Demo(): ReactNode {
    const [state, setState] = useState<PlanCardState>("pending");
    const [busy, setBusy] = useState(false);
    const answer = (next: PlanCardState) => () => {
      setBusy(true);
      setTimeout(() => {
        setBusy(false);
        setState(next);
      }, 800);
    };
    return (
      <PlanCard
        plan={PLAN}
        state={state}
        answeredBy="you"
        busy={busy}
        onAccept={answer("accepted")}
        onAcceptAndAllow={answer("accepted_allowed")}
        onRequestChanges={answer("changes_requested")}
        onReject={answer("rejected")}
      />
    );
  }
  return (
    <Column>
      <Demo />
    </Column>
  );
}

export function planCardRevised(): ReactNode {
  return (
    <Column>
      <PlanCard plan={REVISED} {...answers} />
    </Column>
  );
}

export function planCardLong(): ReactNode {
  return (
    <Column>
      <PlanCard plan={LONG} {...answers} />
    </Column>
  );
}

export function planCardStates(): ReactNode {
  return (
    <Column>
      <PlanCard plan={PLAN} {...answers} busy />
      <PlanCard plan={PLAN} canAnswer={false} waitingFor="Manoj" />
      <PlanCard plan={PLAN} state="accepted" answeredBy="Priya" />
      <PlanCard plan={PLAN} state="accepted_allowed" answeredBy="Priya" />
      <PlanCard plan={PLAN} state="changes_requested" answeredBy="Priya" />
      <PlanCard plan={PLAN} state="rejected" answeredBy="Priya" />
      <PlanCard plan={PLAN} state="replaced" replacedBy={3} />
      <PlanCard plan={PLAN} state="expired" />
      <PlanCard plan={PLAN} {...answers} error="Couldn't answer. Try again." />
    </Column>
  );
}

export function planCardNarrow(): ReactNode {
  return (
    <Column narrow>
      <PlanCard plan={REVISED} {...answers} />
      <PlanCard plan={PLAN} state="accepted" answeredBy="Priya" />
    </Column>
  );
}

/* ---------------------------------------------------------------- mode="thread" */

const THREAD_COLUMN = "flex-col flex-nowrap items-stretch gap-3 bg-background";

/** The design's plan card (agent-thread-asks › Plan card): three steps still to run, three pills. */
const THREAD_PLAN: PlanData = {
  id: "plan-q212",
  version: 1,
  state: "waiting",
  title: "Check Halo's quote Q-212",
  goal: "Post the margin at 12% off in #sales-quotes.",
  steps: [
    { n: 1, text: "Read Q-212 and Price list v7", effect: "read" },
    { n: 2, text: "Work out the margin at 12%" },
    {
      n: 3,
      text: "Post the result in #sales-quotes",
      effect: "send",
      touches: "#sales-quotes",
    },
  ],
  willChange: ["1 Slack post"],
  wont: ["change the quote", "email Halo"],
  needsOk: [{ step: 3, words: "posting in #sales-quotes" }],
};

const threadAnswers = {
  onApprove: noop,
  onKeepPlanning: noop,
  onReject: noop,
};

export function planCardThread(): ReactNode {
  return (
    <Wrapper className={THREAD_COLUMN}>
      <PlanCard mode="thread" data={THREAD_PLAN} {...threadAnswers} />
    </Wrapper>
  );
}

export function planCardThreadApprove(): ReactNode {
  return (
    <Wrapper className={THREAD_COLUMN}>
      <PlanCard
        mode="thread"
        data={{
          ...THREAD_PLAN,
          steps: THREAD_PLAN.steps.slice(0, 2),
          willChange: [],
          needsOk: [],
        }}
        {...threadAnswers}
      />
    </Wrapper>
  );
}

export function planCardThreadStates(): ReactNode {
  return (
    <Wrapper className={THREAD_COLUMN}>
      <PlanCard
        mode="thread"
        data={{
          ...THREAD_PLAN,
          version: 2,
          steps: [
            ...THREAD_PLAN.steps.slice(0, 2),
            {
              ...THREAD_PLAN.steps[2]!,
              detail: "One post, in the channel's thread.",
            },
          ],
          changedFrom: {
            version: 1,
            added: [2],
            removed: ["Email Rohit"],
            edited: [],
          },
        }}
        {...threadAnswers}
      />
      <PlanCard mode="thread" data={THREAD_PLAN} />
      <PlanCard
        mode="thread"
        data={{
          ...THREAD_PLAN,
          state: "approved",
          answer: { by: "you", at: "09:20", mode: "run" },
        }}
      />
      <PlanCard mode="thread" data={{ ...THREAD_PLAN, state: "rejected" }} />
      <PlanCard mode="thread" data={{ ...THREAD_PLAN, state: "superseded" }} />
      <PlanCard
        mode="thread"
        data={{ ...THREAD_PLAN, state: "changes_requested" }}
      />
      <PlanCard mode="thread" data={{ ...THREAD_PLAN, state: "expired" }} />
    </Wrapper>
  );
}
