"use client";

import { useEffect, useRef, type ReactNode } from "react";
// Copied INTO apps/docs via `shadcn add @vegastack/question-card` (dogfoods the registry) → auto-scanned.
import {
  QuestionAnswers,
  QuestionCard,
  type QuestionData,
  type QuestionFormQuestion,
} from "@/components/ui/question-card";

/* The thread's questions, as the design draws them (screens/thread-parts.tsx › QUESTIONS). */
const THREAD: QuestionData = {
  interactionId: "halo-q212",
  state: "open",
  questions: [
    {
      id: "price",
      prompt: "Which price should line 2 use?",
      allowOther: true,
      recommended: "v7",
      options: [
        {
          id: "v7",
          label: "Price list v7 · ₹2,145",
          description:
            "The quote goes up by ₹165 a unit; margin rises to 23.1%.",
        },
        {
          id: "keep",
          label: "Keep Priya's ₹1,980",
          description:
            "Nothing changes; margin stays at 21.4%, above the 18% floor.",
        },
      ],
    },
    {
      id: "discount",
      prompt: "Should the 12% off cover installation too?",
      allowOther: true,
      recommended: "fixtures",
      options: [
        {
          id: "fixtures",
          label: "Fixtures only",
          description: "Installation stays at full price; margin 21.4%.",
        },
        {
          id: "both",
          label: "Fixtures and installation",
          description: "Margin falls to 19.8%, still above the floor.",
        },
      ],
    },
    {
      id: "to",
      prompt: "Who should the reply go to?",
      allowOther: true,
      recommended: "all",
      options: [
        {
          id: "all",
          label: "Rohit and projects@halohotels.in",
          description: "Reply all, as Rohit's last email did.",
        },
        { id: "rohit", label: "Rohit only" },
      ],
    },
  ],
};
const ONE: QuestionData = { ...THREAD, questions: [THREAD.questions[0]!] };
const FALLBACK =
  "If nobody answers by Wed 16 Dec, it goes with the recommended answers.";

const BATCH: QuestionFormQuestion[] = [
  {
    header: "Colour",
    question: "Which colour temperature should the IP65 range use?",
    options: [
      {
        label: "4000 K",
        description: "Neutral white, the current default for outdoor fittings.",
      },
      {
        label: "3000 K",
        description: "Warmer; needs new samples before the quote goes out.",
      },
    ],
  },
  {
    header: "Notify",
    question: "Who should hear about the change?",
    multiSelect: true,
    options: [
      { label: "Assignee", description: "The person it is for." },
      { label: "Followers", description: "Everyone following the task." },
      { label: "Channel", description: "The project's channel." },
    ],
  },
];

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const frame = () => new Promise((done) => requestAnimationFrame(done));
const never = () => new Promise<void>(() => {});

/**
 * Opens the card on question `step` (from 1) with the first option picked on each, as the design
 * draws it; `other` picks "Something else" and types into it. Preview-only: it presses the card's
 * own rows and buttons, the way a person would.
 */
function Stage({
  step = 1,
  other,
  children,
}: {
  step?: number;
  other?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    const click = (selector: string) =>
      ref.current?.querySelector<HTMLElement>(selector)?.click();
    void (async () => {
      for (let at = 1; at <= step && live; at += 1) {
        await frame();
        if (at === step && other) click('[data-other=""]');
        else click('[data-slot="question-option-row"]');
        if (at < step) {
          await frame();
          click('[data-slot="question-card-send"]');
        }
      }
      if (other && live) {
        await frame();
        const box = ref.current?.querySelector("textarea");
        if (box) {
          const set = Object.getOwnPropertyDescriptor(
            HTMLTextAreaElement.prototype,
            "value",
          )?.set;
          set?.call(box, other);
          box.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [step, other]);
  return (
    <div ref={ref} className="w-full max-w-170">
      {children}
    </div>
  );
}

function Column({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-stretch p-6">{children}</div>
  );
}

/** Several questions, the first open: "1 of 3", Skip and Next. */
export function questionCard(): ReactNode {
  return (
    <Column>
      <Stage step={1}>
        <QuestionCard
          mode="thread"
          data={THREAD}
          fallback={FALLBACK}
          onSubmit={never}
          onSkip={never}
        />
      </Stage>
    </Column>
  );
}

/** One question: Skip and Send. */
export function questionCardOne(): ReactNode {
  return (
    <Column>
      <Stage step={1}>
        <QuestionCard
          mode="thread"
          data={ONE}
          fallback={FALLBACK}
          onSubmit={never}
          onSkip={never}
        />
      </Stage>
    </Column>
  );
}

/** The middle of three: "2 of 3"; an earlier dot goes back. */
export function questionCardMiddle(): ReactNode {
  return (
    <Column>
      <Stage step={2}>
        <QuestionCard
          mode="thread"
          data={THREAD}
          fallback={FALLBACK}
          onSubmit={never}
          onSkip={never}
        />
      </Stage>
    </Column>
  );
}

/** The last of three: Send all, and the fallback date the agent sent. */
export function questionCardLast(): ReactNode {
  return (
    <Column>
      <Stage step={3}>
        <QuestionCard
          mode="thread"
          data={THREAD}
          fallback={FALLBACK}
          onSubmit={never}
          onSkip={never}
        />
      </Stage>
    </Column>
  );
}

/** "Something else" opens a field in place. */
export function questionCardSomethingElse(): ReactNode {
  return (
    <Column>
      <Stage step={1} other="Use ₹2,050, the price we agreed for Orchid">
        <QuestionCard
          mode="thread"
          data={ONE}
          onSubmit={never}
          onSkip={never}
        />
      </Stage>
    </Column>
  );
}

/** No options to pick from: the text field is the question. */
export function questionCardOpen(): ReactNode {
  return (
    <Column>
      <QuestionCard
        mode="thread"
        data={{
          ...ONE,
          questions: [
            {
              id: "city",
              prompt: "Which city do you fly from?",
              allowOther: true,
              options: [],
            },
          ],
        }}
        onSubmit={never}
        onSkip={never}
      />
    </Column>
  );
}

/** Answered: the card settles into one line. */
export function questionCardAnswered(): ReactNode {
  return (
    <Column>
      <QuestionCard
        mode="thread"
        data={{ ...ONE, state: "answered", answers: { price: "v7" } }}
        onSubmit={never}
        onSkip={never}
      />
    </Column>
  );
}

/** A form: several answers, own words and a note; the first option recommended. */
export function questionCardForm(): ReactNode {
  return (
    <Column>
      <Stage step={1}>
        <QuestionCard
          mode="form"
          questions={BATCH}
          recommended
          onSubmit={async () => {
            await wait(600);
            return null;
          }}
        />
      </Stage>
    </Column>
  );
}

/** A reader who may not answer: the form is locked. */
export function questionCardFormDisabled(): ReactNode {
  return (
    <Column>
      <QuestionCard
        mode="form"
        questions={BATCH}
        disabled
        onSubmit={async () => null}
      />
    </Column>
  );
}

/** A form's answers, read back. */
export function questionCardAnswers(): ReactNode {
  return (
    <Column>
      <QuestionAnswers
        questions={BATCH}
        answers={[
          { selected: ["3000 K"] },
          {
            selected: ["Assignee", "Channel"],
            notes: "Only the channel for tasks due this week.",
          },
        ]}
      />
    </Column>
  );
}
