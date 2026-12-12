"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { SuggestionChip } from "@/components/ui/suggestion-chip";

function SuggestionDemo(): ReactNode {
  const [value, setValue] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  if (value) return <p className="text-sm">Project: {value}</p>;
  if (dismissed)
    return <p className="text-sm text-muted-foreground">No project yet.</p>;
  return (
    <SuggestionChip
      label="Lighting retrofit"
      reason="From the meeting's title"
      onClick={() => setValue("Lighting retrofit")}
      onDismiss={() => setDismissed(true)}
    />
  );
}

export function suggestionChip(): ReactNode {
  return (
    <Wrapper>
      <SuggestionDemo />
    </Wrapper>
  );
}

/** Without a reason or a ×, saving, and disabled. */
export function suggestionChipStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-2">
      <SuggestionChip label="Sales" onClick={() => {}} />
      <SuggestionChip
        label="Thu 15:00 · Weekly sync"
        onClick={() => {}}
        onDismiss={() => {}}
        pending
      />
      <SuggestionChip
        label="Design"
        onClick={() => {}}
        onDismiss={() => {}}
        disabled
      />
    </Wrapper>
  );
}
