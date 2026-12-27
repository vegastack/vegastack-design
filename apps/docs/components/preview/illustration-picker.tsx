"use client";
import { useState, type ReactNode } from "react";
import type { IllustrationName } from "@/components/ui/illustration";
import { IllustrationPicker } from "@/components/ui/illustration-picker";
import { Wrapper } from "./wrapper";

/** A form's thank-you page while it is written: press the drawing to choose another. */
export function illustrationPicker(): ReactNode {
  return <ThankYou initial="sketch-done" />;
}

/** No drawing chosen: a quiet button in its place. */
export function illustrationPickerNone(): ReactNode {
  return <ThankYou initial={null} />;
}

function ThankYou({ initial }: { initial: IllustrationName | null }) {
  const [art, setArt] = useState<IllustrationName | null>(initial);
  return (
    <Wrapper>
      <div className="flex flex-col items-center gap-2 text-center">
        <IllustrationPicker value={art} onValueChange={setArt} />
        <p className="text-base font-medium">Thank you</p>
        <p className="text-sm text-muted-foreground">Your response was sent.</p>
      </div>
    </Wrapper>
  );
}
