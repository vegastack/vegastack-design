"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { DecisionLine, type Decision } from "@/components/ui/decision-line";

const DECISIONS: Decision[] = [
  {
    id: "assignee",
    sentence: (
      <>
        for <b>Priya</b>
      </>
    ),
    fill: "sure",
    reason: "Priya owns Halo Hotels",
  },
  {
    id: "due",
    sentence: (
      <>
        due <b>Fri 25 Dec</b>
      </>
    ),
    fill: "check",
    reason: "You typed “before Christmas”",
  },
  {
    id: "place",
    sentence: (
      <>
        in <b>Halo Pune rollout</b>
      </>
    ),
    fill: "sure",
  },
  {
    id: "priority",
    sentence: (
      <>
        <b>High</b> priority
      </>
    ),
    fill: "sure",
  },
];

/** At most three, the rest behind "+n more"; an unsure value ends it in amber. */
export function decisionLine(): ReactNode {
  return (
    <Wrapper className="block">
      <DecisionLine decisions={DECISIONS} />
    </Wrapper>
  );
}

/** Each value a button that puts it in its field; ✕ dismisses them. */
export function decisionLineAccept(): ReactNode {
  return (
    <Wrapper className="block">
      <DecisionLine
        label="Suggested:"
        decisions={DECISIONS.slice(0, 2)}
        onAccept={() => {}}
        onDismiss={() => {}}
      />
    </Wrapper>
  );
}
