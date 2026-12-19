"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  AnswerPair,
  AnswerMenu,
  AnswerStep,
  type AnswerField,
  type AnswerInput,
  type AnswerPerson,
  type RequestAnswer,
} from "@/components/ui/answer-menu";
import { TimeZoneProvider } from "@/components/ui/relative-time";

/** The viewer's own zone, so a picked calendar day reads as that day. */
const TIME_ZONE =
  typeof Intl === "undefined"
    ? "UTC"
    : Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Days as "Fri 11 Dec", times as "14:00": the workspace's date format. */
function Dates({ children }: { children: ReactNode }) {
  return (
    <TimeZoneProvider
      timeZone={TIME_ZONE}
      dateFormat={{ dateStyle: "dmy", hourCycle: "h23" }}
    >
      {children}
    </TimeZoneProvider>
  );
}

const PEOPLE: readonly AnswerPerson[] = [
  { id: "priya", name: "Priya Nair" },
  { id: "ravi", name: "Ravi Menon", canOpen: false },
];

/** Reads an answer's people route; Ravi cannot open the item, so he is listed disabled. */
async function loadPeople(_route: string, query: string) {
  await new Promise((resolve) => setTimeout(resolve, 150));
  const q = query.trim().toLowerCase();
  return PEOPLE.filter((person) => person.name.toLowerCase().includes(q));
}

/** Sends an answer: the demo waits as a server would, then resolves. */
async function send(_id: string, _input: AnswerInput) {
  await new Promise((resolve) => setTimeout(resolve, 800));
}

const APPROVE: RequestAnswer = {
  id: "approve",
  label: "Approve",
  line: "The discount applies to the order now.",
  kind: "primary",
  needs: "none",
};

const ASK_CHANGES: RequestAnswer = {
  id: "changes",
  label: "Ask for changes",
  line: "Scout gets your note and sends a new version.",
  kind: "neutral",
  needs: "note",
};

const NEW_DATE: RequestAnswer = {
  id: "new-date",
  label: "New date",
  line: "The task moves to the day you pick.",
  kind: "neutral",
  needs: "date",
  confirm: "Move to {date}",
};

const HAND_OVER: RequestAnswer = {
  id: "hand-over",
  label: "Hand over",
  line: "Someone else decides, with your note.",
  kind: "neutral",
  needs: "person_note",
  people: {
    route: "/api/v1/requests/41/people",
    first: { id: "creator", label: "The creator" },
  },
  confirm: "Ask {person}",
};

const BLOCKED: RequestAnswer = {
  id: "blocked",
  label: "Blocked",
  line: "Say what is in the way, and who can help.",
  kind: "neutral",
  needs: "reason_person",
  people: { route: "/api/v1/requests/41/people", first: null },
  confirm: "Send",
};

const DECLINE: RequestAnswer = {
  id: "decline",
  label: "Decline",
  line: "The order keeps the standard price. Scout is told why.",
  kind: "decline",
  needs: "note",
};

/** Respond with six answers, each with its line; R opens the list. */
export function answerMenu(): ReactNode {
  const [answered, setAnswered] = useState<string | null>(null);
  return (
    <Wrapper className="min-h-48 flex-col">
      <Dates>
        <AnswerMenu
          answers={[
            APPROVE,
            ASK_CHANGES,
            NEW_DATE,
            HAND_OVER,
            BLOCKED,
            DECLINE,
          ]}
          loadPeople={loadPeople}
          onAnswer={async (id, input) => {
            await send(id, input);
            setAnswered(id);
          }}
        />
      </Dates>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {answered ? `Answered: ${answered}` : "Press R, or Respond."}
      </p>
    </Wrapper>
  );
}

/** The server's sentence, under the list, when an answer did not go through. */
export function answerMenuError(): ReactNode {
  return (
    <Wrapper className="min-h-48">
      <AnswerMenu
        answers={[APPROVE, ASK_CHANGES, DECLINE]}
        shortcut={null}
        error="Couldn’t send your answer. Try again."
        onAnswer={async () => {
          await send("", {});
          throw new Error("rejected");
        }}
      />
    </Wrapper>
  );
}

/** One step, drawn as it shows in the menu. */
function Step({
  answer,
  fields,
}: {
  answer: RequestAnswer;
  fields?: readonly AnswerField[];
}) {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <Wrapper className="flex-col">
      <div className="w-full max-w-80 rounded-overlay border border-popover-border bg-popover p-3 text-popover-foreground shadow-md">
        <Dates>
          <AnswerStep
            key={sent ?? "step"}
            answer={answer}
            fields={fields}
            loadPeople={loadPeople}
            onBack={() => setSent(null)}
            onSubmit={(input) => setSent(JSON.stringify(input))}
          />
        </Dates>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {sent ? `Sent: ${sent}` : "Nothing changes until the named button."}
      </p>
    </Wrapper>
  );
}

/** Hand over: The creator first, then the people the route lists; a note; "Ask Priya". */
export function answerMenuHandOver(): ReactNode {
  return <Step answer={HAND_OVER} />;
}

/** Blocked: the reason is required, the person is not. */
export function answerMenuBlocked(): ReactNode {
  return <Step answer={BLOCKED} />;
}

/** New date: the calendar inline; the button names the day ("Move to Fri 11 Dec"). */
export function answerMenuNewDate(): ReactNode {
  return <Step answer={NEW_DATE} />;
}

/** A `fields` answer: one choice and one text field, each under its label. */
export function answerMenuFields(): ReactNode {
  return (
    <Step
      answer={{
        id: "send-back",
        label: "Send back",
        line: "The task goes back to Ravi with what is missing.",
        kind: "neutral",
        needs: "fields",
        fields: [
          {
            key: "reason",
            label: "What is missing",
            type: "choice",
            required: true,
            options: [
              { id: "photos", label: "Photos of the samples" },
              { id: "prices", label: "The new prices" },
              { id: "other", label: "Something else" },
            ],
          },
          {
            key: "note",
            label: "Note for Ravi",
            type: "text",
            required: false,
          },
        ],
      }}
    />
  );
}

/** A `fields` answer with no field: the line and the named button, nothing else. */
export function answerMenuConfirm(): ReactNode {
  return (
    <Step
      answer={{
        id: "connect",
        label: "Connect the mailbox",
        line: "Scout reads the sales mailbox again from where it stopped.",
        kind: "primary",
        needs: "fields",
        fields: [],
        confirm: "Connect",
      }}
    />
  );
}

/** One or two answers: the first filled, the second outline. No key answers. */
export function answerMenuPair(): ReactNode {
  const [answered, setAnswered] = useState<string | null>(null);
  return (
    <Wrapper className="flex-col">
      <AnswerPair
        answers={[
          {
            id: "done",
            label: "Done",
            line: "Ravi's task is finished.",
            kind: "primary",
            needs: "none",
          },
          {
            id: "send-back",
            label: "Send back",
            line: "The task goes back to Ravi with what is missing.",
            kind: "neutral",
            needs: "fields",
            fields: [
              {
                key: "reason",
                label: "What is missing",
                type: "choice",
                required: true,
                options: [
                  { id: "photos", label: "Photos of the samples" },
                  { id: "prices", label: "The new prices" },
                ],
              },
              {
                key: "note",
                label: "Note for Ravi",
                type: "text",
                required: false,
              },
            ],
          },
        ]}
        onAnswer={async (id, input) => {
          await send(id, input);
          setAnswered(id);
        }}
      />
      <AnswerPair
        answers={[
          {
            id: "acknowledge",
            label: "Got it",
            line: "Scout stops reminding you.",
            kind: "primary",
            needs: "none",
          },
        ]}
        onAnswer={async (id, input) => {
          await send(id, input);
          setAnswered(id);
        }}
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {answered ? `Answered: ${answered}` : "Nothing answered yet."}
      </p>
    </Wrapper>
  );
}

/** Each answer opens its one optional note; the named button is enabled before anything is typed. */
export function answerMenuPairOptionalNote(): ReactNode {
  const note: AnswerField = {
    key: "note",
    label: "Note for Priya",
    type: "text",
    required: false,
  };
  return (
    <Wrapper>
      <AnswerPair
        answers={[
          {
            id: "done",
            label: "Done",
            line: "Priya is told it is unblocked.",
            kind: "primary",
            needs: "fields",
            fields: [note],
          },
          {
            id: "cant-help",
            label: "Can't help",
            line: "Priya is told to ask someone else.",
            kind: "decline",
            needs: "fields",
            fields: [note],
          },
        ]}
        onAnswer={send}
      />
    </Wrapper>
  );
}
