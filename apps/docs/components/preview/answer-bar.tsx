"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { AnswerBar } from "@/components/ui/answer-bar";

const NEEDS = {
  state: "needs" as const,
  word: "Needs you",
};

/** At the top of a task opened from the Inbox: why it is here, then every answer as a pill. */
export function answerBar(): ReactNode {
  const [answered, setAnswered] = useState<string | null>(null);
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="w-full max-w-180">
        <AnswerBar
          status={{ ...NEEDS, reason: "Was due Mon 7 Dec. How is it going?" }}
          answers={[
            { id: "done", label: "Done" },
            { id: "still", label: "Still on it" },
            { id: "date", label: "New date" },
            { id: "hand", label: "Hand over" },
            { id: "blocked", label: "Blocked" },
          ]}
          onAnswer={setAnswered}
        />
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {answered ? `Answered: ${answered}` : "Not answered."}
      </p>
    </Wrapper>
  );
}

/** One answer: the bar keeps to one line, the pill at its end. */
export function answerBarOne(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="w-full max-w-180">
        <AnswerBar
          status={{
            ...NEEDS,
            reason: "Meeting notes drafted 4 tasks from this meeting",
          }}
          answers={[{ id: "confirm", label: "Confirm 4 tasks" }]}
          onAnswer={() => {}}
        />
      </div>
    </Wrapper>
  );
}

/** Floating at a page's foot (the phone's answer bar on the web): two answers, the rest under ⋯. */
export function answerBarFloating(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="w-full max-w-96">
        <AnswerBar
          placement="floating"
          status={{ ...NEEDS, reason: "6 of 13" }}
          answers={[
            { id: "done", label: "Done" },
            { id: "still", label: "Still on it" },
            { id: "date", label: "New date" },
            { id: "hand", label: "Hand over" },
          ]}
          onAnswer={() => {}}
        />
      </div>
    </Wrapper>
  );
}

/** Sending an answer: its pill shows progress and the others wait. */
export function answerBarPending(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="w-full max-w-180">
        <AnswerBar
          status={{ ...NEEDS, reason: "Anika Shah asks to join Halo Hotels" }}
          answers={[
            { id: "approve", label: "Approve" },
            { id: "deny", label: "Deny" },
          ]}
          pending="approve"
          onAnswer={() => {}}
        />
      </div>
    </Wrapper>
  );
}
