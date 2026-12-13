"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ConnectionIcon } from "@/components/ui/connection-icon";
import {
  RequestLine,
  ThreadRequestCard,
  type ThreadRequestAnswer,
} from "@/components/ui/thread-request-card";

const ONCE: ThreadRequestAnswer = {
  id: "once",
  label: "Allow once",
  line: "Only this post",
  kind: "primary",
};
const ALWAYS: ThreadRequestAnswer[] = [
  {
    id: "always:place",
    label: "Always allow in #sales",
    line: "Scout posts in #sales without asking",
    kind: "neutral",
  },
  {
    id: "always:kind",
    label: "Always allow all Slack posts",
    line: "Scout posts anywhere in Slack without asking",
    kind: "neutral",
  },
];
const DECLINE: ThreadRequestAnswer[] = [
  {
    id: "decline",
    label: "Decline",
    line: "Scout is told no",
    kind: "decline",
  },
  {
    id: "block:place",
    label: "Block in #sales",
    line: "Scout never posts in #sales",
    kind: "decline",
  },
  {
    id: "block:kind",
    label: "Block all Slack posts",
    line: "Scout never posts in Slack",
    kind: "decline",
  },
];
const FACTS = [
  { label: "Channel", value: "#sales" },
  { label: "Message", value: "The weekly summary is up in the Sales sheet." },
];
const slack = <ConnectionIcon connectionKey="slack" />;
const noop = () => {};

/** Allow once, Always allow ▾ in two widths, and a quiet Decline ▾ with Decline with a note and Block. */
export function threadRequestCard(): ReactNode {
  return (
    <Wrapper className="items-start">
      <ThreadRequestCard
        className="w-full max-w-160"
        icon={slack}
        label="Scout wants to post in Slack"
        title="Post the weekly summary in #sales"
        facts={FACTS}
        answers={[ONCE, ...ALWAYS, ...DECLINE]}
        onAnswer={noop}
      />
    </Wrapper>
  );
}

/** Allowed three times: the server lists Always allow first, and it is the filled button. */
export function threadRequestCardAlwaysFirst(): ReactNode {
  return (
    <Wrapper className="items-start">
      <ThreadRequestCard
        className="w-full max-w-160"
        icon={slack}
        label="Scout wants to post in Slack"
        title="Post the weekly summary in #sales"
        answers={[...ALWAYS, ONCE, ...DECLINE]}
        alwaysFirst
        allowedThriceLine="You've allowed this 3 times"
        onAnswer={noop}
      />
    </Wrapper>
  );
}

/** A send with no Always allow: Allow once, Save as a draft, Decline, and one sentence why. */
export function threadRequestCardSaveDraft(): ReactNode {
  return (
    <Wrapper className="items-start">
      <ThreadRequestCard
        className="w-full max-w-160"
        icon={<ConnectionIcon connectionKey="gmail" />}
        label="Scout wants to send an email"
        title="Email the quote to priya@marriott.example"
        answers={[
          { ...ONCE, line: "Send this email" },
          {
            id: "save_draft",
            label: "Save as a draft",
            line: "Keep it in Gmail's drafts",
            kind: "neutral",
          },
          DECLINE[0]!,
        ]}
        footnote="Emails to people outside the workspace always ask."
        onAnswer={noop}
      />
    </Wrapper>
  );
}

/** An automation's request: no Allow once, so Always allow is the filled button. */
export function threadRequestCardAutomation(): ReactNode {
  return (
    <Wrapper className="items-start">
      <ThreadRequestCard
        className="w-full max-w-160"
        icon={slack}
        label="Daily digest wants to post in Slack"
        title="Post today's digest in #sales"
        answers={[...ALWAYS, ...DECLINE]}
        onAnswer={noop}
      />
    </Wrapper>
  );
}

/** Answering (the buttons hold), and an answer that didn't go through (they free, with a line). */
export function threadRequestCardStates(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <ThreadRequestCard
        icon={slack}
        label="Scout wants to post in Slack"
        title="Post the weekly summary in #sales"
        answers={[ONCE, ...ALWAYS, ...DECLINE]}
        pending
        onAnswer={noop}
      />
      <ThreadRequestCard
        icon={slack}
        label="Scout wants to post in Slack"
        title="Post the weekly summary in #sales"
        answers={[ONCE, ...ALWAYS, ...DECLINE]}
        error="Couldn't send your answer. Try again."
        onAnswer={noop}
      />
    </Wrapper>
  );
}

/** Settled: the server's words, what it saved, and how the work went. */
export function threadRequestCardSettled(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <RequestLine
        words="Allowed once by Priya Shah"
        result="done"
        resultWords="Posted in #sales"
      />
      <RequestLine
        words="Always allowed by you"
        savedWords="Saved for your runs of Scout."
        savedHref="#"
        result="running"
      />
      <RequestLine
        words="Allowed once by you"
        result="failed"
        resultWords="Slack didn't answer"
        retryable
        onRetry={noop}
      />
      <RequestLine
        status="declined"
        words="Blocked by you"
        savedWords="Saved for your runs of Scout."
        savedHref="#"
      />
    </Wrapper>
  );
}
