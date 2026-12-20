"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Logo } from "@/components/ui/logo";
import {
  RequestCard,
  type RequestCardAnswer,
  type RequestCardProps,
} from "@/components/ui/request-card";

const ONCE: RequestCardAnswer = {
  id: "once",
  label: "Allow once",
  line: "Only this post",
  kind: "primary",
};
const ALWAYS: RequestCardAnswer[] = [
  {
    id: "always:place",
    label: "Always allow in #sales-quotes",
    line: "Quote check posts in #sales-quotes without asking",
    kind: "neutral",
  },
  {
    id: "always:kind",
    label: "Always allow all Slack posts",
    line: "Quote check posts anywhere in Slack without asking",
    kind: "neutral",
  },
];
const DENY: RequestCardAnswer = {
  id: "decline",
  label: "Deny",
  line: "Quote check is told no",
  kind: "decline",
};
const BLOCK: RequestCardAnswer[] = [
  {
    id: "block:place",
    label: "Block in #sales-quotes",
    line: "Quote check never posts in #sales-quotes",
    kind: "decline",
  },
  {
    id: "block:kind",
    label: "Block all Slack posts",
    line: "Quote check never posts in Slack",
    kind: "decline",
  },
];
const noop = () => {};

const ASK = {
  logo: <Logo provider="slack" name="Slack" size={24} aria-hidden />,
  label: "Quote check wants to post in #sales-quotes",
  title: "“Halo Q-212 checked: margin 21.4%, above the 18% floor.”",
  onAnswer: noop,
} satisfies Partial<RequestCardProps>;
const SETTLED = {
  ...ASK,
  logo: <Logo provider="slack" name="Slack" size={16} aria-hidden />,
  state: "settled",
  answers: [],
} satisfies Partial<RequestCardProps>;

function Frame({ children }: { children: ReactNode }) {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="w-full max-w-170">{children}</div>
    </Wrapper>
  );
}

/** A permission ask: Allow once ▾ (with Always allow in #sales-quotes) and Deny ▾ (a note, then Block). */
export function requestCard(): ReactNode {
  return (
    <Frame>
      <RequestCard {...ASK} answers={[ONCE, ALWAYS[0]!, DENY, ...BLOCK]} />
    </Frame>
  );
}

/** Allowed three times: the server lists Always allow first, and it is the filled pill. */
export function requestCardRepeat(): ReactNode {
  return (
    <Frame>
      <RequestCard
        {...ASK}
        hint="You've allowed this 3 times"
        answers={[...ALWAYS, ONCE, DENY, ...BLOCK]}
      />
    </Frame>
  );
}

/** An every-time ask: Allow once and Deny only, plain pills, the reason as a footnote. */
export function requestCardEveryTime(): ReactNode {
  return (
    <Frame>
      <RequestCard
        {...ASK}
        answers={[ONCE, DENY]}
        footnote="Posts to Slack ask every time in this workspace."
      />
    </Frame>
  );
}

/** From an automation's run: no Allow once; Always allow saves for the automation. */
export function requestCardAutomation(): ReactNode {
  return (
    <Frame>
      <RequestCard
        {...ASK}
        hint="From an automatic run · When a quote is ready to send"
        answers={[...ALWAYS, DENY, ...BLOCK]}
      />
    </Frame>
  );
}

/** A reader who can't answer: who it waits for, in place of the pills. */
export function requestCardWaiting(): ReactNode {
  return (
    <Frame>
      <RequestCard {...ASK} answers={[]} waitingFor="Waiting for Priya" />
    </Frame>
  );
}

/** Answering (the pills hold), and an answer someone else gave first. */
export function requestCardStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="grid w-full max-w-170 gap-3">
        <RequestCard {...ASK} answers={[ONCE, ALWAYS[0]!, DENY]} pending />
        <RequestCard
          {...ASK}
          answers={[ONCE, ALWAYS[0]!, DENY]}
          error="Already answered by Priya."
        />
      </div>
    </Wrapper>
  );
}

/** Settled: allowed once and done. */
export function requestCardAllowed(): ReactNode {
  return (
    <Frame>
      <RequestCard
        {...SETTLED}
        settledWords="Allowed once by you"
        result="done"
        resultWords="Posted in #sales-quotes"
      />
    </Frame>
  );
}

/** Settled with a saved rule: a second line links to Agent permissions. */
export function requestCardSaved(): ReactNode {
  return (
    <Frame>
      <RequestCard
        {...SETTLED}
        settledWords="Always allowed in #sales-quotes by you"
        savedWords="Saved for your runs of Quote check."
        savedHref="#"
      />
    </Frame>
  );
}

/** Settled while the allowed work runs. */
export function requestCardRunning(): ReactNode {
  return (
    <Frame>
      <RequestCard
        {...SETTLED}
        settledWords="Allowed once by you"
        result="running"
      />
    </Frame>
  );
}

/** Settled, the work couldn't finish: destructive ink and Try again. */
export function requestCardFailed(): ReactNode {
  return (
    <Frame>
      <RequestCard
        {...SETTLED}
        settledWords="Allowed once by you"
        result="failed"
        resultWords="the agent didn't do it."
        retryable
        onRetry={noop}
      />
    </Frame>
  );
}

/** Settled: denied. */
export function requestCardDenied(): ReactNode {
  return (
    <Frame>
      <RequestCard
        {...SETTLED}
        settledStatus="declined"
        settledWords="Denied by you"
      />
    </Frame>
  );
}

/** The other kinds: the server's answers as small pills, in its order. */
export function requestCardKinds(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="grid w-full max-w-170 gap-3">
        <RequestCard
          kind="reminder"
          label="Reminder from Priya"
          title="Send Halo the revised quote by Friday"
          answers={[
            {
              id: "done",
              label: "Mark done",
              line: "The task is done",
              kind: "primary",
            },
            {
              id: "snooze",
              label: "Remind me tomorrow",
              line: "Ask again tomorrow",
              kind: "neutral",
            },
          ]}
          onAnswer={noop}
        />
        <RequestCard
          kind="blocked"
          label="Install plan is blocked"
          title="Waiting on the purchase order from Halo"
          facts={[{ label: "Blocked by", value: "PO-4471" }]}
          answers={[
            {
              id: "unblock",
              label: "Unblock",
              line: "Carry on without it",
              kind: "primary",
            },
            {
              id: "ask",
              label: "Ask Rohit",
              line: "Email Rohit for the PO",
              kind: "neutral",
            },
          ]}
          onAnswer={noop}
        />
        <RequestCard
          kind="agent-ask"
          label="Sales agent needs your OK"
          title="Move the Halo deal to Negotiation"
          answers={[
            {
              id: "yes",
              label: "Move it",
              line: "Update the stage",
              kind: "primary",
            },
            {
              id: "no",
              label: "Not now",
              line: "Leave the stage",
              kind: "decline",
            },
          ]}
          onAnswer={noop}
        />
      </div>
    </Wrapper>
  );
}
