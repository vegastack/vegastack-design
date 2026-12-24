"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { CalendarDays, Landmark, UserRound } from "lucide-react";
import {
  RequestCard,
  type RequestCardAnswer,
  type RequestCardProps,
} from "@/components/ui/request-card";

const ALLOW: RequestCardAnswer[] = [
  { id: "once", label: "Allow", line: "Only this change", kind: "primary" },
  {
    id: "decline",
    label: "Don't allow",
    line: "Nothing changes",
    kind: "decline",
  },
];
const noop = () => {};

const BANK = {
  logo: <Landmark aria-hidden="true" />,
  title: "Change where Halo is paid?",
  facts: [
    { label: "Account", from: "•••• 4417", value: "•••• 9902" },
    { label: "Branch code", from: "•••• 0112", value: "•••• 0348" },
    { label: "From", value: "Priya Shah's email, today, 08:41" },
  ],
  onAnswer: noop,
} satisfies Partial<RequestCardProps>;

const ADMIN = {
  logo: <UserRound aria-hidden="true" />,
  title: "Make Priya Shah an Admin?",
  facts: [{ label: "Role", from: "Member", value: "Admin" }],
  onAnswer: noop,
} satisfies Partial<RequestCardProps>;

function Frame({ children }: { children: ReactNode }) {
  return (
    <Wrapper className="flex-col items-stretch bg-background">
      <div className="grid w-full max-w-170 gap-3">{children}</div>
    </Wrapper>
  );
}

/** Something only a person decides: the change as its title, the old value and the new, two answers. */
export function requestCard(): ReactNode {
  return (
    <Frame>
      <RequestCard {...BANK} answers={ALLOW} />
    </Frame>
  );
}

/** What changes, when lines don't say it: the host's own words as the body. */
export function requestCardBody(): ReactNode {
  return (
    <Frame>
      <RequestCard
        logo={<UserRound aria-hidden="true" />}
        title="Send this as Priya?"
        answers={[
          { id: "once", label: "Send", kind: "primary" },
          { id: "decline", label: "Don't send", kind: "decline" },
        ]}
        onAnswer={noop}
      >
        <p className="px-4 py-1 text-sm leading-5.5">
          The lobby samples reach you on Wednesday. I will call to agree who
          signs for them.
        </p>
      </RequestCard>
    </Frame>
  );
}

/** Three answers in the open; in a narrow card the first takes the whole width. */
export function requestCardThree(): ReactNode {
  return (
    <Frame>
      <RequestCard
        logo={<CalendarDays aria-hidden="true" />}
        title="Move the walk-through to Thursday?"
        facts={[
          {
            label: "When",
            from: "Wed 23 Sep, 11:00",
            value: "Thu 24 Sep, 11:00",
          },
        ]}
        answers={[
          { id: "yes", label: "Move it", kind: "primary" },
          { id: "other", label: "Another time", kind: "neutral" },
          { id: "no", label: "Don't move it", kind: "decline" },
        ]}
        onAnswer={noop}
      />
    </Frame>
  );
}

/** A reader who can't answer: who it waits for, in place of the buttons. */
export function requestCardWaiting(): ReactNode {
  return (
    <Frame>
      <RequestCard {...ADMIN} answers={[]} waitingFor="Waiting for Arjun" />
    </Frame>
  );
}

/** Answering (the buttons hold), and an answer someone else gave first. */
export function requestCardStates(): ReactNode {
  return (
    <Frame>
      <RequestCard {...ADMIN} answers={ALLOW} pending />
      <RequestCard
        {...ADMIN}
        answers={ALLOW}
        error="Already answered by Arjun."
      />
    </Frame>
  );
}

/** Answered: one line. Allowed with a way in, the allowed work running, and work that couldn't finish. */
export function requestCardSettled(): ReactNode {
  const settled = {
    title: ADMIN.title,
    onAnswer: noop,
    state: "settled",
    answers: [],
  } satisfies Partial<RequestCardProps>;
  return (
    <Frame>
      <RequestCard
        {...settled}
        settledWords="Made Priya Shah an Admin at 09:12"
        settledLink={{ href: "#", label: "Open" }}
      />
      <RequestCard
        {...settled}
        settledStatus="declined"
        settledWords="You didn't allow it"
      />
      <RequestCard
        {...settled}
        settledWords="Allowed by you"
        result="running"
      />
      <RequestCard
        {...settled}
        settledWords="Allowed by you"
        result="failed"
        resultWords="the role was changed by someone else."
        retryable
        onRetry={noop}
      />
    </Frame>
  );
}
