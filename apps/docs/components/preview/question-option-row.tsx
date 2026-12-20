"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { QuestionOptionRow } from "@/components/ui/question-option-row";

const OPTIONS = ["Ready for it", "Getting there", "Could use a hand"];

/** The check-in's three options: click one, or press 1, 2 or 3. */
export function questionOptionRow(): ReactNode {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <Wrapper className="flex-col items-stretch">
      <div
        role="radiogroup"
        aria-label="How does today look, with Kestrel at 11?"
        className="mx-auto grid w-full max-w-110 gap-1.5"
      >
        {OPTIONS.map((option, index) => (
          <QuestionOptionRow
            key={option}
            index={index}
            selected={picked === option}
            onSelect={() => setPicked(option)}
          >
            {option}
          </QuestionOptionRow>
        ))}
      </div>
    </Wrapper>
  );
}

/** At rest, picked, a long answer and turned off. */
export function questionOptionRowStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div
        role="radiogroup"
        aria-label="Want to talk through what could wait?"
        className="mx-auto grid w-full max-w-110 gap-1.5"
      >
        <QuestionOptionRow onSelect={() => {}}>Yes, let’s</QuestionOptionRow>
        <QuestionOptionRow selected onSelect={() => {}}>
          Not now
        </QuestionOptionRow>
        <QuestionOptionRow onSelect={() => {}}>
          Move the Halo NDA to Friday and remind me to call Rohit at ten
        </QuestionOptionRow>
        <QuestionOptionRow disabled onSelect={() => {}}>
          Leave it
        </QuestionOptionRow>
      </div>
    </Wrapper>
  );
}
